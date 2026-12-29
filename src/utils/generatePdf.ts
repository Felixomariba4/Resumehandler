import { jsPDF } from 'jspdf';
import {
  CopyDensity,
  isRealLink,
  normalizeUrl,
  ResumeData,
  ResumeLayout,
} from '../data/resumeData';

const INK: [number, number, number] = [9, 9, 11];
const DARK_SIDEBAR: [number, number, number] = [24, 24, 27];
const MUTED: [number, number, number] = [82, 82, 91];
const SUBTLE: [number, number, number] = [113, 113, 122];
const LINE: [number, number, number] = [228, 228, 231];
const SURFACE: [number, number, number] = [250, 250, 250];
const TEAL: [number, number, number] = [13, 148, 136];
const TEAL_BRIGHT: [number, number, number] = [45, 212, 191];
const TEAL_DARK: [number, number, number] = [15, 118, 110];
const TEAL_SOFT: [number, number, number] = [240, 253, 250];
const TEAL_LINE: [number, number, number] = [153, 246, 228];

function activeSummary(data: ResumeData, density: CopyDensity): string {
  return density === 'brief' ? data.briefSummary : data.summary;
}

function projectPoints(project: ResumeData['projects'][number], density: CopyDensity): string[] {
  return density === 'brief' ? [project.brief] : project.bullets;
}

function drawSafeLink(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  url: string,
  underline = true,
  color: [number, number, number] = TEAL
) {
  doc.setTextColor(...color);
  doc.textWithLink(text, x, y, { url });
  if (underline) {
    const w = doc.getTextWidth(text);
    doc.setDrawColor(...color);
    doc.setLineWidth(0.2);
    doc.line(x, y + 0.85, x + w, y + 0.85);
  }
}

async function loadCircularAvatarDataUrl(url: string, ringColor = '#0d9488'): Promise<string | null> {
  if (!url || typeof document === 'undefined') return null;
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = url;
    });
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const ratio = Math.max(size / img.naturalWidth, size / img.naturalHeight);
    const dw = img.naturalWidth * ratio;
    const dh = img.naturalHeight * ratio;
    const dx = (size - dw) / 2;
    const dy = (size - dh) * 0.15;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 5;
    ctx.stroke();

    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export async function downloadResumePdf(
  data: ResumeData,
  layout: ResumeLayout,
  density: CopyDensity
): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const ringColor = layout === 'editorial' || layout === 'plaintext' ? '#2dd4bf' : '#0d9488';
  const avatarData = data.avatarUrl
    ? await loadCircularAvatarDataUrl(data.avatarUrl, ringColor)
    : null;

  doc.setLanguage('en-US');

  if (layout === 'minimal') {
    renderStudioMinimalPdf(doc, data, density, avatarData);
  } else if (layout === 'bento') {
    renderBentoPdf(doc, data, density, avatarData);
  } else if (layout === 'classic') {
    renderClassicPdf(doc, data, density, avatarData);
  } else {
    renderEditorialSplitPdf(doc, data, density, avatarData);
  }

  doc.setProperties({
    title: `${data.name} - Resume`,
    subject: `${data.title} (${data.targetRole})`,
    author: data.name,
    keywords: 'full-stack, AI, automation, software engineer, payments, M-Pesa, Python, TypeScript, React, Kotlin, Nairobi',
  });

  const slug = layout === 'plaintext' ? 'editorial' : layout;
  doc.save(`Felix_Omariba_Resume_${slug}_${density}.pdf`);
}

/**
 * 1. Canva Editorial Split — calibrated to fill ~91% (9/10) of full 297mm A4 page
 */
function renderEditorialSplitPdf(
  doc: jsPDF,
  data: ResumeData,
  density: CopyDensity,
  avatarData: string | null
): void {
  const sideW = 70;
  const pageW = 210;
  const pageH = 297;

  // Full-height dark charcoal left sidebar
  doc.setFillColor(...DARK_SIDEBAR);
  doc.rect(0, 0, sideW, pageH, 'F');
  doc.setFillColor(...TEAL);
  doc.rect(0, 0, sideW, 2.6, 'F');

  const sx = 9;
  const sw = sideW - sx * 2;
  let sy = 15;

  // Circular portrait left of name
  if (avatarData) {
    const imgSize = 14.5;
    doc.addImage(avatarData, 'PNG', sx, sy - 3.5, imgSize, imgSize);
    const tx = sx + imgSize + 3.2;
    const tw = sw - imgSize - 3.2;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.6);
    doc.setTextColor(255, 255, 255);
    const nameLines = doc.splitTextToSize(data.name, tw);
    doc.text(nameLines, tx, sy + 0.5);
    const nameBottom = sy + 0.5 + (nameLines.length - 1) * 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...TEAL_BRIGHT);
    const roleLines = doc.splitTextToSize(data.title, tw);
    doc.text(roleLines, tx, nameBottom + 3.8);
    sy = Math.max(sy + imgSize + 1, nameBottom + 3.8 + roleLines.length * 3.1) + 3;
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16.2);
    doc.setTextColor(255, 255, 255);
    const nameLines = doc.splitTextToSize(data.name, sw);
    doc.text(nameLines, sx, sy);
    sy += nameLines.length * 6 + 1.4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...TEAL_BRIGHT);
    const roleLines = doc.splitTextToSize(data.title, sw);
    doc.text(roleLines, sx, sy);
    sy += roleLines.length * 3.5 + 3.2;
  }

  doc.setDrawColor(...TEAL);
  doc.setLineWidth(0.65);
  doc.line(sx, sy, sx + 18, sy);
  sy += 6.5;

  const sideHeading = (label: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.1);
    doc.setTextColor(...TEAL_BRIGHT);
    doc.text(label.toUpperCase(), sx, sy);
    sy += 1.8;
    doc.setDrawColor(63, 63, 70);
    doc.setLineWidth(0.28);
    doc.line(sx, sy, sx + sw, sy);
    sy += 4.3;
  };

  // Contact
  sideHeading('Contact');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(228, 228, 231);
  doc.text(data.location, sx, sy);
  sy += 5;

  if (data.email.trim()) {
    drawSafeLink(doc, data.email.trim(), sx, sy, `mailto:${data.email.trim()}`, false, [228, 228, 231]);
  } else {
    doc.setTextColor(161, 161, 170);
    doc.text('[Email Address]', sx, sy);
  }
  sy += 5;

  if (data.phone.trim()) {
    drawSafeLink(
      doc,
      data.phone.trim(),
      sx,
      sy,
      `tel:${data.phone.trim().replace(/[^+\d]/g, '')}`,
      false,
      [228, 228, 231]
    );
  } else {
    doc.setTextColor(161, 161, 170);
    doc.text('[Phone Number]', sx, sy);
  }
  sy += 6.2;

  // Links
  sideHeading('Links');
  data.links
    .filter((l) => l.showInHeader && l.value.trim())
    .forEach((link) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.1);
      doc.setTextColor(161, 161, 170);
      doc.text(link.label.toUpperCase(), sx, sy);
      sy += 3;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.1);
      if (isRealLink(link)) {
        const href = normalizeUrl(link.href || link.value);
        const display = doc.splitTextToSize(link.value.trim(), sw)[0];
        drawSafeLink(
          doc,
          display,
          sx,
          sy,
          href,
          link.id === 'portfolio',
          link.id === 'portfolio' ? TEAL_BRIGHT : [244, 244, 245]
        );
      } else {
        doc.setTextColor(145, 145, 155);
        doc.text(link.value.trim(), sx, sy);
      }
      sy += 4.6;
    });

  sy += 3.5;

  // Core Skills (all 6 categories, crisp spacing)
  sideHeading('Core Skills');
  data.skills.forEach((group) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(255, 255, 255);
    doc.text(group.category, sx, sy);
    sy += 3.2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(212, 212, 216);
    const skillLines = doc.splitTextToSize(group.items.join(', '), sw);
    doc.text(skillLines, sx, sy);
    sy += skillLines.length * 3.15 + 3.2;
  });

  // Anchor Education, Languages, References safely inside both A4 (297mm) & Letter (279.4mm)
  sy = Math.max(sy + 3, 214);

  sideHeading('Education');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  const degLines = doc.splitTextToSize(data.education.degree, sw);
  doc.text(degLines, sx, sy);
  sy += degLines.length * 3.5 + 0.7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(212, 212, 216);
  doc.text(data.education.institution, sx, sy);
  sy += 3.6;
  if (data.education.expectedGraduation) {
    doc.setTextColor(...TEAL_BRIGHT);
    doc.text(data.education.expectedGraduation, sx, sy);
    sy += 3.6;
  }
  sy += 4.6;

  sideHeading('Languages');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(228, 228, 231);
  doc.text(data.languages.join(', '), sx, sy);
  sy += 7.2;

  if (data.references) {
    sideHeading('References');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(212, 212, 216);
    doc.text(data.references, sx, sy);
  }

  // Right Main White Canvas — spans 14mm to 268mm (~90% of A4 & fits 1 US Letter page!)
  const mainX = sideW + 10.5;
  const mainW = pageW - mainX - 10.5;
  let my = 15;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(...TEAL);
  doc.text('PROFILE', mainX, my);
  my += 2;
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.32);
  doc.line(mainX, my, mainX + mainW, my);
  my += 5.4;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(density === 'brief' ? 9.4 : 8.4);
  doc.setTextColor(...MUTED);
  const sumLines = doc.splitTextToSize(activeSummary(data, density), mainW);
  doc.text(sumLines, mainX, my);
  my += sumLines.length * (density === 'brief' ? 4.6 : 4.0) + 6.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(...TEAL);
  doc.text('SELECTED PROJECTS', mainX, my);
  my += 2;
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.32);
  doc.line(mainX, my, mainX + mainW, my);
  my += 4.6;

  // Dynamic card height fills right canvas cleanly down to ~260mm (footer at 268mm)
  const footerTop = 262;
  const ctaH = 22.5;
  const hobbiesH = data.hobbies.length > 0 ? 10.5 : 0;
  const gapsBelowCards = (data.hobbies.length > 0 ? 4.6 : 0) + ctaH + 4.8;
  const availableForCards = footerTop - gapsBelowCards - my;
  const pGap = 3.8;
  const pW = (mainW - pGap) / 2;
  const pH = Math.max(39, Math.min(48, (availableForCards - pGap * 2) / 3));

  data.projects.forEach((project, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const px = mainX + col * (pW + pGap);
    const py = my + row * (pH + pGap);

    doc.setFillColor(...SURFACE);
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.3);
    doc.roundedRect(px, py, pW, pH, 2.2, 2.2, 'FD');

    // Subtle top accent hairline on card
    doc.setFillColor(...TEAL);
    doc.roundedRect(px + 4.2, py + 4.2, 7.5, 0.9, 0.4, 0.4, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    if (project.url) {
      drawSafeLink(doc, project.name, px + 4.2, py + 10.2, project.url, false, INK);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      const linkLbl = 'Open link';
      const lw = doc.getTextWidth(linkLbl);
      drawSafeLink(doc, linkLbl, px + pW - lw - 4.2, py + 10, project.url, true, TEAL);
    } else {
      doc.setTextColor(...INK);
      doc.text(project.name, px + 4.2, py + 10.2);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(...SUBTLE);
    doc.text(doc.splitTextToSize(project.subtitle, pW - 8.4)[0], px + 4.2, py + 14.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(density === 'brief' ? 7.9 : 6.45);
    doc.setTextColor(63, 63, 70);
    const pts = projectPoints(project, density);
    let ty = py + (density === 'brief' ? 18.6 : 17.8);
    pts.forEach((pt) => {
      const lines = doc.splitTextToSize(density === 'brief' ? pt : `• ${pt}`, pW - 8.4);
      doc.text(lines, px + 4.2, ty);
      ty += lines.length * (density === 'brief' ? 3.7 : 2.75) + (density === 'brief' ? 0.7 : 0.55);
    });

    // Bottom subtle teal stack tag
    doc.setFillColor(...TEAL_SOFT);
    doc.setDrawColor(...TEAL_LINE);
    doc.setLineWidth(0.22);
    const st = project.stack.slice(0, 3).join(', ');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.1);
    const stW = Math.min(doc.getTextWidth(st) + 4, pW - 8.4);
    doc.roundedRect(px + 4.2, py + pH - 7.8, stW, 4.6, 1, 1, 'FD');
    doc.setTextColor(...TEAL_DARK);
    doc.text(st, px + 6.2, py + pH - 4.6);
  });

  my += 3 * pH + 2 * pGap + 4.6;

  // Brief Hobbies strip
  if (data.hobbies.length > 0) {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.3);
    doc.roundedRect(mainX, my, mainW, hobbiesH, 1.8, 1.8, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(...TEAL);
    doc.text('HOBBIES', mainX + 4.5, my + 6.6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(63, 63, 70);
    const hTxt = data.hobbies.join(', ');
    doc.text(hTxt, mainX + mainW - doc.getTextWidth(hTxt) - 4.5, my + 6.6);
    my += hobbiesH + 4.4;
  }

  // Modern dark "Explore More" Portfolio CTA Card (single clean link rect)
  const pf = data.links.find((l) => l.id === 'portfolio');
  if (pf && isRealLink(pf)) {
    const ctaUrl = normalizeUrl(pf.href || pf.value);
    doc.setFillColor(...DARK_SIDEBAR);
    doc.setDrawColor(39, 39, 42);
    doc.roundedRect(mainX, my, mainW, ctaH, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    doc.setTextColor(...TEAL_BRIGHT);
    doc.text('PORTFOLIO', mainX + 6, my + 6.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text('Want to explore my work?', mainX + 6, my + 12.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(161, 161, 170);
    doc.text('View live apps, demos, and source code on my portfolio.', mainX + 6, my + 17.4);

    const btnTxt = pf.value.trim();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.1);
    const btnW = doc.getTextWidth(btnTxt) + 9;
    const btnH = 8.4;
    const btnX = mainX + mainW - btnW - 6;
    const btnY = my + (ctaH - btnH) / 2;
    doc.setFillColor(...TEAL);
    doc.roundedRect(btnX, btnY, btnW, btnH, 1.6, 1.6, 'F');
    doc.setTextColor(255, 255, 255);
    doc.text(btnTxt, btnX + 4.5, btnY + 5.5);
    doc.link(mainX, my, mainW, ctaH, { url: ctaUrl });
  }

  // Bottom anchored footer — safely inside BOTH A4 (297mm) and US Letter (279.4mm)
  const footerY = 268;
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.28);
  doc.line(mainX, footerY - 3.6, mainX + mainW, footerY - 3.6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...SUBTLE);
  doc.text(data.targetRole, mainX, footerY);
  const credit = 'BY FELIX';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.2);
  drawSafeLink(doc, credit, mainX + (mainW - doc.getTextWidth(credit)) / 2, footerY, 'https://omariba.vercel.app', false, SUBTLE);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...SUBTLE);
  doc.text(data.location, mainX + mainW - doc.getTextWidth(data.location), footerY);
}

/**
 * 2. Canva Studio Minimal — calibrated to fill ~91% of full 297mm A4 page
 */
function renderStudioMinimalPdf(
  doc: jsPDF,
  data: ResumeData,
  density: CopyDensity,
  avatarData: string | null
): void {
  const m = 13.5;
  const w = 210 - m * 2;
  const pageH = 297;
  let y = 16.5;

  doc.setFillColor(...TEAL);
  doc.rect(0, 0, 210, 3, 'F');

  const tx = avatarData ? m + 19 : m;
  if (avatarData) {
    doc.addImage(avatarData, 'PNG', m, y - 7.5, 15.5, 15.5);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22.5);
  doc.setTextColor(...INK);
  doc.text(data.name, tx, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...TEAL);
  doc.text(data.title, tx, y + 6);

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(...MUTED);
  doc.text(data.targetRole, m + w - doc.getTextWidth(data.targetRole), y - 1);

  y += 12;

  // Clickable contact bar
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  let cx = m;
  const addInline = (label: string, href?: string, isAccent = false) => {
    const tw = doc.getTextWidth(label);
    if (cx + tw > m + w) {
      cx = m;
      y += 4.3;
    }
    if (href) {
      drawSafeLink(doc, label, cx, y, href, isAccent, isAccent ? TEAL : MUTED);
    } else {
      doc.setTextColor(...MUTED);
      doc.text(label, cx, y);
    }
    cx += tw + 5;
    if (cx < m + w - 4) {
      doc.setTextColor(180, 180, 188);
      doc.text('·', cx - 3, y);
    }
  };

  addInline(data.location);
  addInline(data.email.trim() || '[Email Address]', data.email.trim() ? `mailto:${data.email.trim()}` : undefined);
  addInline(data.phone.trim() || '[Phone Number]', data.phone.trim() ? `tel:${data.phone.trim().replace(/[^+\d]/g, '')}` : undefined);
  data.links
    .filter((l) => l.showInHeader && l.value.trim())
    .forEach((l) => {
      addInline(
        isRealLink(l) ? l.value.trim() : `${l.label}: ${l.value.trim()}`,
        isRealLink(l) ? normalizeUrl(l.href || l.value) : undefined,
        l.id === 'portfolio'
      );
    });

  y += 5;
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.35);
  doc.line(m, y, m + w, y);
  y += 6.2;

  // Summary
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(density === 'brief' ? 9.8 : 8.7);
  doc.setTextColor(...MUTED);
  const sumLines = doc.splitTextToSize(activeSummary(data, density), w);
  doc.text(sumLines, m, y);
  y += sumLines.length * (density === 'brief' ? 4.8 : 4.2) + 5.5;

  // 2-col Skills + Education/Languages/References band
  const leftW = w * 0.62;
  const rightX = m + leftW + 10;
  const topBlockY = y;

  doc.setDrawColor(...LINE);
  doc.line(m, y - 2.5, m + w, y - 2.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(...TEAL);
  doc.text('CORE SKILLS', m, y + 1.8);
  doc.text('EDUCATION & LANGUAGES', rightX, y + 1.8);
  y += 6;

  let ly = y;
  const colW = (leftW - 6) / 2;
  const rows = Math.ceil(data.skills.length / 2);
  for (let r = 0; r < rows; r++) {
    let rowMaxH = 0;
    for (let c = 0; c < 2; c++) {
      const g = data.skills[r * 2 + c];
      if (!g) continue;
      const gx = m + c * (colW + 6);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.4);
      doc.setTextColor(...INK);
      doc.text(g.category, gx, ly);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(...MUTED);
      const items = doc.splitTextToSize(g.items.join(', '), colW);
      doc.text(items, gx, ly + 3.3);
      const h = 3.3 + items.length * 3.1 + 2.4;
      if (h > rowMaxH) rowMaxH = h;
    }
    ly += rowMaxH;
  }

  let ry = topBlockY + 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(...INK);
  doc.text(data.education.degree, rightX, ry);
  ry += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(
    data.education.expectedGraduation
      ? `${data.education.institution} · ${data.education.expectedGraduation}`
      : data.education.institution,
    rightX,
    ry
  );
  ry += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(...INK);
  doc.text('Languages', rightX, ry);
  ry += 3.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.7);
  doc.setTextColor(...MUTED);
  doc.text(data.languages.join(' · '), rightX, ry);
  if (data.references) {
    ry += 5.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(...INK);
    doc.text('References', rightX, ry);
    ry += 3.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(data.references, rightX, ry);
  }

  y = Math.max(ly, ry) + 4.5;
  doc.setDrawColor(...LINE);
  doc.line(m, y, m + w, y);
  y += 6.5;

  // 2x3 Modern Project Cards sized to reach ~284mm with generous inside clearance
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(...TEAL);
  doc.text('SELECTED PROJECTS', m, y);
  y += 4.2;

  const ctaH = 19.5;
  const hobH = data.hobbies.length > 0 ? 9.5 : 0;
  const reserve = hobH + ctaH + 34;
  const pGap = 3.6;
  const pW = (w - pGap) / 2;
  const pH = Math.max(35, Math.min(41, (pageH - reserve - y - pGap * 2) / 3));

  data.projects.forEach((project, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const px = m + col * (pW + pGap);
    const py = y + row * (pH + pGap);

    doc.setFillColor(...SURFACE);
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.3);
    doc.roundedRect(px, py, pW, pH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    if (project.url) {
      drawSafeLink(doc, project.name, px + 4.2, py + 7, project.url, false, INK);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      const lbl = project.urlLabel || 'View';
      drawSafeLink(doc, lbl, px + pW - doc.getTextWidth(lbl) - 4.2, py + 6.8, project.url, true, TEAL);
    } else {
      doc.setTextColor(...INK);
      doc.text(project.name, px + 4.2, py + 7);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...SUBTLE);
    doc.text(project.subtitle, px + 4.2, py + 11);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(density === 'brief' ? 8.3 : 7.05);
    doc.setTextColor(63, 63, 70);
    let ty = py + (density === 'brief' ? 16.6 : 15.8);
    projectPoints(project, density).forEach((pt) => {
      const lines = doc.splitTextToSize(density === 'brief' ? pt : `• ${pt}`, pW - 8.4);
      doc.text(lines, px + 4.2, ty);
      ty += lines.length * (density === 'brief' ? 4.05 : 3.15) + (density === 'brief' ? 0.8 : 0.6);
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.4);
    doc.setTextColor(...TEAL_DARK);
    doc.text(project.stack.join(', '), px + 4.2, py + pH - 4.2);
  });

  y += 3 * pH + 2 * pGap + 5;

  if (data.hobbies.length > 0) {
    doc.setDrawColor(...LINE);
    doc.line(m, y, m + w, y);
    y += 7;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...TEAL);
    doc.text('HOBBIES', m, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    doc.setTextColor(63, 63, 70);
    const hTxt = data.hobbies.join(', ');
    doc.text(hTxt, m + w - doc.getTextWidth(hTxt), y);
    y += 6.5;
  }

  const pf = data.links.find((l) => l.id === 'portfolio');
  if (pf && isRealLink(pf)) {
    const ctaUrl = normalizeUrl(pf.href || pf.value);
    doc.setFillColor(...DARK_SIDEBAR);
    doc.roundedRect(m, y, w, ctaH, 2.4, 2.4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.4);
    doc.setTextColor(255, 255, 255);
    doc.text('Want to explore my work?', m + 6, y + 10.2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(161, 161, 170);
    doc.text('View live apps, demos, and source code on my portfolio.', m + 6, y + 16.4);

    const btnTxt = pf.value.trim();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    const btnW = doc.getTextWidth(btnTxt) + 9.5;
    const btnH = 9;
    const btnX = m + w - btnW - 6;
    const btnY = y + (ctaH - btnH) / 2;
    doc.setFillColor(...TEAL);
    doc.roundedRect(btnX, btnY, btnW, btnH, 1.6, 1.6, 'F');
    doc.setTextColor(255, 255, 255);
    doc.text(btnTxt, btnX + 4.7, btnY + 5.9);
    doc.link(m, y, w, ctaH, { url: ctaUrl });
    y += ctaH;
  }
  const minCredit = 'BY FELIX';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.2);
  drawSafeLink(doc, minCredit, (210 - doc.getTextWidth(minCredit)) / 2, Math.min(274, y + 4.5), 'https://omariba.vercel.app', false, SUBTLE);
}

/**
 * 3. Vercel Bento Grid PDF — calibrated to fill ~91% of full 297mm A4 page
 */
function renderBentoPdf(
  doc: jsPDF,
  data: ResumeData,
  density: CopyDensity,
  avatarData: string | null
): void {
  const m = 12;
  const w = 210 - m * 2;
  const pageH = 297;
  let y = 14;

  const tx = avatarData ? m + 17.5 : m;
  if (avatarData) {
    doc.addImage(avatarData, 'PNG', m, y - 6.5, 14.5, 14.5);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20.5);
  doc.setTextColor(...INK);
  doc.text(data.name, tx, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...TEAL);
  doc.text(data.title, tx, y + 5.5);

  doc.setFont('courier', 'normal');
  doc.setFontSize(6.9);
  doc.setTextColor(...MUTED);
  doc.text(data.targetRole, m + w - doc.getTextWidth(data.targetRole), y - 1);

  y += 11;
  doc.setFontSize(7.6);
  let lx = m;
  const pf = data.links.find((l) => l.id === 'portfolio');
  const pieces: Array<{ text: string; url?: string; accent?: boolean }> = [
    { text: data.location },
    { text: data.email.trim() || '[Email Address]', url: data.email.trim() ? `mailto:${data.email.trim()}` : undefined },
    { text: data.phone.trim() || '[Phone Number]', url: data.phone.trim() ? `tel:${data.phone.trim().replace(/[^+\d]/g, '')}` : undefined },
  ];
  if (pf) pieces.push({ text: pf.value.trim(), url: normalizeUrl(pf.href || pf.value), accent: true });
  data.links
    .filter((l) => l.id !== 'portfolio' && l.showInHeader && l.value.trim())
    .forEach((l) => pieces.push({ text: `${l.label}: ${l.value.trim()}`, url: isRealLink(l) ? normalizeUrl(l.href || l.value) : undefined }));

  pieces.forEach((p, idx) => {
    const tw = doc.getTextWidth(p.text);
    if (lx + tw > m + w) {
      lx = m;
      y += 4;
    }
    if (p.url) {
      drawSafeLink(doc, p.text, lx, y, p.url, Boolean(p.accent), p.accent ? TEAL_DARK : MUTED);
    } else {
      doc.setTextColor(...MUTED);
      doc.text(p.text, lx, y);
    }
    lx += tw + 4.2;
    if (idx < pieces.length - 1 && lx < m + w - 4) {
      doc.setTextColor(180, 180, 185);
      doc.text('·', lx - 2.5, y);
    }
  });

  y += 4.6;
  doc.setDrawColor(...LINE);
  doc.line(m, y, m + w, y);
  y += 5.2;

  doc.setFontSize(density === 'brief' ? 9 : 8.4);
  doc.setTextColor(...MUTED);
  const sum = doc.splitTextToSize(activeSummary(data, density), w);
  doc.text(sum, m, y);
  y += sum.length * (density === 'brief' ? 4.2 : 3.85) + 4.8;

  // 3x2 Bento skill cards
  const sGap = 2.6;
  const sCols = 3;
  const sW = (w - sGap * (sCols - 1)) / sCols;
  const sH = 16.5;
  const sRows = Math.ceil(data.skills.length / sCols);
  data.skills.forEach((g, i) => {
    const col = i % sCols;
    const row = Math.floor(i / sCols);
    const sx = m + col * (sW + sGap);
    const sy = y + row * (sH + sGap);
    doc.setFillColor(...SURFACE);
    doc.setDrawColor(...LINE);
    doc.roundedRect(sx, sy, sW, sH, 1.8, 1.8, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...INK);
    doc.text(g.category, sx + 3.2, sy + 4.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(63, 63, 70);
    const lines = doc.splitTextToSize(g.items.join(', '), sW - 6.4);
    doc.text(lines, sx + 3.2, sy + 8.6);
  });

  y += sRows * (sH + sGap) + 3.6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(...TEAL);
  doc.text('KEY PROJECTS', m, y);
  y += 3.2;

  // 2x3 Bento project cards calibrated precisely to fit 1 A4 page (~286mm)
  const pGap = 3;
  const pW = (w - pGap) / 2;
  const footerH = 18.5;
  const ctaH = 17;
  const hobH = data.hobbies.length > 0 ? 8.8 : 0;
  const bottomReserve = hobH + ctaH + footerH + 36;
  const pH = Math.max(35, Math.min(40, (pageH - bottomReserve - y - pGap * 2) / 3));

  data.projects.forEach((p, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const px = m + col * (pW + pGap);
    const py = y + row * (pH + pGap);

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...LINE);
    doc.roundedRect(px, py, pW, pH, 1.8, 1.8, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    if (p.url) {
      drawSafeLink(doc, p.name, px + 4, py + 6.4, p.url, false, INK);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.3);
      const lbl = p.urlLabel || 'Link';
      drawSafeLink(doc, lbl, px + pW - doc.getTextWidth(lbl) - 4, py + 6.2, p.url, true, TEAL);
    } else {
      doc.setTextColor(...INK);
      doc.text(p.name, px + 4, py + 6.4);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    doc.setTextColor(...SUBTLE);
    doc.text(p.subtitle, px + 4, py + 10.4);

    doc.setFillColor(...TEAL_SOFT);
    doc.setDrawColor(...TEAL_LINE);
    const st = p.stack.join(', ');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.1);
    const stW = Math.min(doc.getTextWidth(st) + 3.6, pW - 8);
    doc.roundedRect(px + 4, py + 12.6, stW, 4.4, 0.9, 0.9, 'FD');
    doc.setTextColor(...TEAL_DARK);
    doc.text(st, px + 5.8, py + 15.6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(density === 'brief' ? 8.1 : 6.75);
    doc.setTextColor(63, 63, 70);
    let by = py + (density === 'brief' ? 21.8 : 20.8);
    projectPoints(p, density).forEach((pt) => {
      const lines = doc.splitTextToSize(density === 'brief' ? pt : `• ${pt}`, pW - 8);
      doc.text(lines, px + 4, by);
      by += lines.length * (density === 'brief' ? 3.85 : 2.95) + (density === 'brief' ? 0.7 : 0.55);
    });
  });

  y += 3 * pH + 2 * pGap + 3.8;

  if (data.hobbies.length > 0) {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...LINE);
    doc.roundedRect(m, y, w, hobH, 1.6, 1.6, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.4);
    doc.setTextColor(...TEAL);
    doc.text('HOBBIES', m + 4, y + 6.4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    doc.setTextColor(63, 63, 70);
    const hTxt = data.hobbies.join(', ');
    doc.text(hTxt, m + w - doc.getTextWidth(hTxt) - 4, y + 6.4);
    y += hobH + 4;
  }

  if (pf && isRealLink(pf)) {
    const ctaUrl = normalizeUrl(pf.href || pf.value);
    doc.setFillColor(...DARK_SIDEBAR);
    doc.roundedRect(m, y, w, ctaH, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    doc.setTextColor(255, 255, 255);
    doc.text('Want to explore my work?', m + 5, y + 8.6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(161, 161, 170);
    doc.text('View live apps, demos, and source code on my portfolio.', m + 5, y + 14);
    const btnTxt = pf.value.trim();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    const btnW = doc.getTextWidth(btnTxt) + 8;
    const btnH = 7.8;
    const btnX = m + w - btnW - 5;
    const btnY = y + (ctaH - btnH) / 2;
    doc.setFillColor(...TEAL);
    doc.roundedRect(btnX, btnY, btnW, btnH, 1.4, 1.4, 'F');
    doc.setTextColor(255, 255, 255);
    doc.text(btnTxt, btnX + 4, btnY + 5.1);
    doc.link(m, y, w, ctaH, { url: ctaUrl });
    y += ctaH + 4.5;
  }

  // Footer Bento row anchored near bottom
  const eW = w * 0.63;
  const lW = w - eW - pGap;
  doc.setFillColor(...SURFACE);
  doc.setDrawColor(...LINE);
  doc.roundedRect(m, y, eW, footerH, 1.8, 1.8, 'FD');
  doc.roundedRect(m + eW + pGap, y, lW, footerH, 1.8, 1.8, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.6);
  doc.setTextColor(...TEAL);
  doc.text('EDUCATION', m + 4, y + 5.8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(...INK);
  doc.text(data.education.degree, m + 4, y + 10.6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(...MUTED);
  doc.text(
    data.education.expectedGraduation
      ? `${data.education.institution} (${data.education.expectedGraduation})`
      : data.education.institution,
    m + 4,
    y + 14.6
  );
  if (data.references) {
    doc.setFontSize(6.8);
    doc.setTextColor(...SUBTLE);
    doc.text(`References: ${data.references}`, m + 4, y + 17.8);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.6);
  doc.setTextColor(...TEAL);
  doc.text('LANGUAGES', m + eW + pGap + 4, y + 5.8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  doc.setTextColor(...INK);
  doc.text(data.languages.join(', '), m + eW + pGap + 4, y + 12.2);

  const bentoCredit = 'BY FELIX';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.2);
  drawSafeLink(doc, bentoCredit, (210 - doc.getTextWidth(bentoCredit)) / 2, Math.min(276.5, y + footerH + 3.6), 'https://omariba.vercel.app', false, SUBTLE);
}

/**
 * 4. Strict single-column ATS Classic PDF — calibrated to fill ~90% of full 297mm A4 page
 */
function renderClassicPdf(
  doc: jsPDF,
  data: ResumeData,
  density: CopyDensity,
  avatarData: string | null
): void {
  const m = 15;
  const w = 210 - m * 2;
  let y = 19;

  const tx = avatarData ? m + 17.5 : m;
  if (avatarData) {
    doc.addImage(avatarData, 'PNG', m, y - 6.5, 14, 14);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20.5);
  doc.setTextColor(...INK);
  doc.text(data.name, tx, y);
  y += 5.8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.8);
  doc.setTextColor(...TEAL);
  doc.text(data.title, tx, y);
  y += 6.2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...MUTED);
  const pf = data.links.find((l) => l.id === 'portfolio');
  let x = m;
  doc.text(`${data.location}  |  `, x, y);
  x += doc.getTextWidth(`${data.location}  |  `);
  if (data.email.trim()) {
    drawSafeLink(doc, data.email.trim(), x, y, `mailto:${data.email.trim()}`, false, MUTED);
    x += doc.getTextWidth(data.email.trim());
  } else {
    doc.text('[Email Address]', x, y);
    x += doc.getTextWidth('[Email Address]');
  }
  doc.setTextColor(...MUTED);
  doc.text('  |  ', x, y);
  x += doc.getTextWidth('  |  ');
  if (data.phone.trim()) {
    drawSafeLink(doc, data.phone.trim(), x, y, `tel:${data.phone.trim().replace(/[^+\d]/g, '')}`, false, MUTED);
  } else {
    doc.text('[Phone Number]', x, y);
  }
  y += 4.6;
  x = m;

  if (pf && isRealLink(pf)) {
    doc.setTextColor(...INK);
    doc.text('Portfolio: ', x, y);
    x += doc.getTextWidth('Portfolio: ');
    drawSafeLink(doc, pf.value.trim(), x, y, normalizeUrl(pf.href || pf.value), true, TEAL);
    x += doc.getTextWidth(pf.value.trim()) + 4;
  }
  const gh = data.links.find((l) => l.id === 'github');
  if (gh && isRealLink(gh)) {
    doc.setTextColor(...MUTED);
    doc.text('|  GitHub: ', x, y);
    x += doc.getTextWidth('|  GitHub: ');
    drawSafeLink(doc, gh.value.trim(), x, y, normalizeUrl(gh.href || gh.value), false, MUTED);
    x += doc.getTextWidth(gh.value.trim()) + 4;
  }
  const tg = data.links.find((l) => l.id === 'telegram');
  if (tg && isRealLink(tg) && x < 140) {
    doc.setTextColor(...MUTED);
    doc.text('|  Telegram: ', x, y);
    x += doc.getTextWidth('|  Telegram: ');
    drawSafeLink(doc, tg.value.trim(), x, y, normalizeUrl(tg.href || tg.value), false, MUTED);
  }

  y += 6.5;
  doc.setDrawColor(...LINE);
  doc.line(m, y, m + w, y);
  y += 8;

  const heading = (title: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...TEAL);
    doc.text(title.toUpperCase(), m, y);
    y += 1.9;
    doc.setDrawColor(...LINE);
    doc.line(m, y, m + w, y);
    y += 5.4;
  };

  heading('Summary');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(density === 'brief' ? 9.8 : 8.8);
  doc.setTextColor(...MUTED);
  const sumLines = doc.splitTextToSize(activeSummary(data, density), w);
  doc.text(sumLines, m, y);
  y += sumLines.length * 4.8 + 7;

  heading('Technical Skills');
  data.skills.forEach((g) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...INK);
    doc.text(`${g.category}: `, m, y);
    const labelW = doc.getTextWidth(`${g.category}: `);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...MUTED);
    const lines = doc.splitTextToSize(g.items.join(', '), w - labelW);
    doc.text(lines, m + labelW, y);
    y += lines.length * 4.2 + 2.6;
  });

  y += 6;
  heading('Key Projects');
  data.projects.forEach((p, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    if (p.url) {
      drawSafeLink(doc, p.name, m, y, p.url, false, INK);
      const nameW = doc.getTextWidth(p.name);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...MUTED);
      const subTxt = ` - ${p.subtitle}  `;
      const subW = doc.getTextWidth(subTxt);
      doc.text(subTxt, m + nameW, y);
      doc.setFontSize(7);
      drawSafeLink(doc, p.urlLabel || 'Link', m + nameW + subW, y, p.url, true, TEAL);
    } else {
      doc.setTextColor(...INK);
      doc.text(`${p.name} - ${p.subtitle}`, m, y);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...TEAL_DARK);
    const st = p.stack.join(', ');
    doc.text(st, m + w - doc.getTextWidth(st), y);
    y += 4.6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(density === 'brief' ? 9 : 8);
    doc.setTextColor(63, 63, 70);
    projectPoints(p, density).forEach((pt) => {
      const lines = doc.splitTextToSize(density === 'brief' ? pt : `- ${pt}`, w);
      doc.text(lines, m, y);
      y += lines.length * 4.2 + 0.9;
    });
    if (idx < data.projects.length - 1) {
      y += density === 'brief' ? 9.5 : 4.2;
    }
  });

  y += 7;
  heading('Education & Extras');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  doc.setTextColor(...INK);
  doc.text(data.education.degree, m, y);
  if (data.education.expectedGraduation) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...TEAL);
    doc.text(data.education.expectedGraduation, m + w - doc.getTextWidth(data.education.expectedGraduation), y);
  }
  y += 4.6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  doc.setTextColor(...MUTED);
  doc.text(
    `${data.education.institution}  |  Languages: ${data.languages.join(', ')}${data.references ? `  |  References: ${data.references}` : ''}`,
    m,
    y
  );
  if (data.hobbies.length > 0) {
    y += 5;
    doc.text(`Hobbies: ${data.hobbies.join(', ')}`, m, y);
  }
  const classicCredit = 'BY FELIX';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.2);
  drawSafeLink(doc, classicCredit, (210 - doc.getTextWidth(classicCredit)) / 2, Math.min(276, y + 6), 'https://omariba.vercel.app', false, SUBTLE);
}
