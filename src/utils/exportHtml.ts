import {
  CopyDensity,
  isRealLink,
  normalizeUrl,
  ResumeData,
  ResumeLayout,
} from '../data/resumeData';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generatePlainText(data: ResumeData, density: CopyDensity = 'brief'): string {
  const lines: string[] = [];
  lines.push(data.name.toUpperCase());
  lines.push(data.title);
  lines.push(
    [
      data.location,
      data.email.trim() || '[Email Address]',
      data.phone.trim() || '[Phone Number]',
    ].join(' | ')
  );

  const linkLine = data.links
    .filter((l) => l.showInHeader && l.value.trim())
    .map((l) => `${l.label}: ${l.value.trim()}`)
    .join(' | ');
  if (linkLine) lines.push(linkLine);

  lines.push('');
  lines.push('PROFILE');
  lines.push(density === 'brief' ? data.briefSummary : data.summary);

  lines.push('');
  lines.push('CORE TECHNICAL SKILLS');
  for (const group of data.skills) {
    lines.push(`${group.category}: ${group.items.join(', ')}`);
  }

  lines.push('');
  lines.push('KEY PROJECTS');
  for (const project of data.projects) {
    lines.push(`${project.name} — ${project.subtitle} [${project.stack.join(' · ')}]`);
    if (project.url) lines.push(project.url);
    if (density === 'brief') {
      lines.push(`- ${project.brief}`);
    } else {
      for (const bullet of project.bullets) {
        lines.push(`- ${bullet}`);
      }
    }
    lines.push('');
  }

  lines.push('EDUCATION');
  lines.push(
    data.education.expectedGraduation
      ? `${data.education.degree} — ${data.education.institution} (${data.education.expectedGraduation})`
      : `${data.education.degree} — ${data.education.institution}`
  );
  if (data.education.focus) {
    lines.push(`Focus: ${data.education.focus}`);
  }

  lines.push('');
  lines.push(`LANGUAGES: ${data.languages.join(', ')}`);
  if (data.hobbies.length > 0) {
    lines.push(`HOBBIES: ${data.hobbies.join(' · ')}`);
  }
  if (data.references) {
    lines.push(`REFERENCES: ${data.references}`);
  }
  const pf = data.links.find((l) => l.id === 'portfolio');
  if (pf && isRealLink(pf)) {
    lines.push('');
    lines.push(`EXPLORE MORE: ${normalizeUrl(pf.href || pf.value)}`);
  }

  return lines.join('\n').trim();
}

export function generateStandaloneHtml(
  data: ResumeData,
  layout: ResumeLayout = 'bento',
  density: CopyDensity = 'brief'
): string {
  const mode = layout === 'classic' ? 'classic' : 'bento';
  const summaryText = density === 'brief' ? data.briefSummary : data.summary;
  const emailDisplay = escapeHtml(data.email.trim() || '[Email Address]');
  const phoneDisplay = escapeHtml(data.phone.trim() || '[Phone Number]');
  const emailHref = data.email.trim() ? `mailto:${escapeHtml(data.email.trim())}` : '';
  const phoneHref = data.phone.trim()
    ? `tel:${escapeHtml(data.phone.trim().replace(/[^+\d]/g, ''))}`
    : '';

  const contactItems: string[] = [
    `<span class="meta-item"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>${escapeHtml(data.location)}</span>`,
    emailHref
      ? `<a class="meta-item link" href="${emailHref}"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>${emailDisplay}</a>`
      : `<span class="meta-item placeholder"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>${emailDisplay}</span>`,
    phoneHref
      ? `<a class="meta-item link" href="${phoneHref}"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>${phoneDisplay}</a>`
      : `<span class="meta-item placeholder"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>${phoneDisplay}</span>`,
  ];

  const linksHtml = data.links
    .filter((l) => l.showInHeader && l.value.trim())
    .map((l) => {
      const real = isRealLink(l);
      const href = real ? normalizeUrl(l.href || l.value) : '';
      const displayVal = escapeHtml(l.value.trim());
      if (real && href) {
        const cls = l.id === 'portfolio' ? 'link-item portfolio-link' : 'link-item';
        const arrow = `<svg class="ext-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`;
        return `<a class="${cls}" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer"><span class="link-label">${escapeHtml(l.label)}:</span> ${displayVal}${arrow}</a>`;
      }
      return `<span class="link-item placeholder"><span class="link-label">${escapeHtml(l.label)}:</span> ${displayVal}</span>`;
    })
    .join('\n        ');

  const skillsHtml = data.skills
    .map(
      (g) => `
        <div class="${mode === 'bento' ? 'skill-card' : 'skill-row'}">
          <h3 class="skill-title">${escapeHtml(g.category)}</h3>
          <div class="tag-row">
            ${g.items.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join('\n            ')}
          </div>
        </div>`
    )
    .join('\n');

  const projectsHtml = data.projects
    .map(
      (p) => `
        <article class="${mode === 'bento' ? 'project-card' : 'project-row'}">
          <div class="project-head">
            <div>
              <h3 class="project-title">${escapeHtml(p.name)}</h3>
              <p class="project-sub">${escapeHtml(p.subtitle)}${p.url ? ` · <a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer" style="color:#0d9488;text-decoration:underline;font-family:var(--mono);font-size:6.3pt;">${escapeHtml(p.urlLabel || 'View')}</a>` : ''}</p>
            </div>
            <div class="tag-row right">
              ${p.stack.map((tech) => `<span class="tag accent-tag">${escapeHtml(tech)}</span>`).join('')}
            </div>
          </div>
          ${
            density === 'brief'
              ? `<p style="font-size:8pt;line-height:1.45;color:#3f3f46;">${escapeHtml(p.brief)}</p>`
              : `<ul class="bullet-list">\n            ${p.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('\n            ')}\n          </ul>`
          }
        </article>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(data.name)} — Resume</title>
  <meta name="description" content="ATS-friendly 1-page resume for ${escapeHtml(data.name)}, ${escapeHtml(data.title)}." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #ffffff;
      --ink: #09090b;
      --muted: #52525b;
      --subtle: #71717a;
      --line: #e4e4e7;
      --surface: #fafafa;
      --accent: #0d9488;
      --accent-soft: #f0fdfa;
      --accent-line: #99f6e4;
      --sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    html, body {
      font-family: var(--sans);
      background: #f4f4f5;
      color: var(--ink);
      font-size: 9.2pt;
      line-height: 1.42;
      -webkit-font-smoothing: antialiased;
    }

    .toolbar {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 50;
      display: flex;
      gap: 8px;
    }

    .print-btn {
      appearance: none;
      border: 1px solid #09090b;
      background: #09090b;
      color: #ffffff;
      font-family: var(--sans);
      font-size: 12px;
      font-weight: 600;
      padding: 10px 16px;
      border-radius: 8px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 8px 24px -8px rgba(9, 9, 11, 0.35);
      transition: background 150ms ease, transform 150ms ease;
    }

    .print-btn:hover {
      background: #0d9488;
      border-color: #0d9488;
      transform: translateY(-1px);
    }

    .sheet {
      width: 210mm;
      min-height: 297mm;
      margin: 24px auto;
      background: var(--bg);
      border: 1px solid var(--line);
      box-shadow: 0 12px 32px -12px rgba(9, 9, 11, 0.1);
      padding: 11mm 13mm 10mm;
      display: flex;
      flex-direction: column;
      gap: 4.5mm;
    }

    /* Header */
    .header {
      border-bottom: 1px solid var(--line);
      padding-bottom: 4.2mm;
    }

    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
    }

    .name {
      font-size: 20.5pt;
      font-weight: 700;
      letter-spacing: -0.03em;
      line-height: 1.08;
      color: var(--ink);
    }

    .role {
      margin-top: 2.2mm;
      font-size: 9.2pt;
      font-weight: 500;
      color: var(--accent);
      letter-spacing: -0.01em;
    }

    .target-note {
      font-family: var(--mono);
      font-size: 6.7pt;
      color: var(--muted);
      border: 1px solid var(--line);
      background: var(--surface);
      padding: 3px 7px;
      border-radius: 4px;
      white-space: nowrap;
      margin-top: 2px;
    }

    .contact-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 14px;
      margin-top: 3.2mm;
      font-size: 7.9pt;
      color: var(--muted);
    }

    .meta-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: var(--muted);
      text-decoration: none;
    }

    .meta-item.link:hover {
      color: var(--accent);
    }

    .meta-item.placeholder,
    .link-item.placeholder {
      color: var(--subtle);
    }

    .ico {
      width: 11px;
      height: 11px;
      color: var(--accent);
      flex-shrink: 0;
    }

    .links-grid {
      margin-top: 2.2mm;
      display: flex;
      flex-wrap: wrap;
      gap: 3px 12px;
      font-family: var(--mono);
      font-size: 6.8pt;
      color: var(--muted);
    }

    .link-item {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      color: var(--muted);
      text-decoration: none;
    }

    .portfolio-link {
      color: #0f766e;
      font-weight: 500;
      text-decoration: underline;
      text-decoration-color: rgba(13, 148, 136, 0.45);
      text-underline-offset: 2px;
    }

    .ext-ico {
      width: 8.5px;
      height: 8.5px;
      color: var(--accent);
      flex-shrink: 0;
    }

    a.link-item:hover {
      color: var(--accent);
      text-decoration: underline;
    }

    .link-label {
      color: var(--ink);
      font-weight: 500;
    }

    /* Section headings */
    .section {
      display: flex;
      flex-direction: column;
      gap: 2.2mm;
    }

    .section-head {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .section-title {
      font-family: var(--mono);
      font-size: 7.3pt;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.09em;
      color: var(--accent);
      white-space: nowrap;
    }

    .section-rule {
      flex: 1;
      height: 1px;
      background: var(--line);
    }

    .summary {
      font-size: 8.3pt;
      line-height: 1.48;
      color: var(--muted);
    }

    /* Skills */
    .skills-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2.8mm;
    }

    .skills-list {
      display: flex;
      flex-direction: column;
      gap: 2mm;
    }

    .skill-card {
      border: 1px solid var(--line);
      background: var(--surface);
      border-radius: 5px;
      padding: 2.8mm 3.2mm;
    }

    .skill-row {
      display: grid;
      grid-template-columns: 145px 1fr;
      gap: 8px;
      align-items: baseline;
      padding-bottom: 1.6mm;
      border-bottom: 1px solid #f4f4f5;
    }

    .skill-title {
      font-size: 7.4pt;
      font-weight: 600;
      color: var(--ink);
      margin-bottom: 1.8mm;
    }

    .skill-row .skill-title {
      margin-bottom: 0;
    }

    .tag-row {
      display: flex;
      flex-wrap: wrap;
      gap: 3px;
    }

    .tag-row.right {
      justify-content: flex-end;
      flex-shrink: 0;
      max-width: 44%;
    }

    .tag {
      font-family: var(--mono);
      font-size: 6.3pt;
      line-height: 1.25;
      color: #27272a;
      background: #ffffff;
      border: 1px solid var(--line);
      border-radius: 3px;
      padding: 1.5px 4.5px;
      white-space: nowrap;
    }

    .accent-tag {
      color: #0f766e;
      background: var(--accent-soft);
      border-color: var(--accent-line);
    }

    /* Projects */
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 2.8mm;
    }

    .projects-list {
      display: flex;
      flex-direction: column;
      gap: 3.1mm;
    }

    .project-card {
      border: 1px solid var(--line);
      background: #ffffff;
      border-radius: 5px;
      padding: 3mm 3.4mm;
      display: flex;
      flex-direction: column;
      gap: 1.8mm;
      break-inside: avoid;
    }

    .project-row {
      border-bottom: 1px solid #f4f4f5;
      padding-bottom: 2.5mm;
      break-inside: avoid;
    }

    .project-row:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .project-head {
      display: flex;
      flex-direction: column;
      gap: 1.4mm;
    }

    .project-row .project-head {
      flex-direction: row;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
    }

    .project-card .tag-row.right {
      justify-content: flex-start;
      max-width: 100%;
    }

    .project-title {
      font-size: 8.8pt;
      font-weight: 700;
      letter-spacing: -0.015em;
      color: var(--ink);
      line-height: 1.2;
    }

    .project-sub {
      font-size: 7.2pt;
      color: var(--subtle);
      margin-top: 1px;
    }

    .bullet-list {
      padding-left: 3.4mm;
      display: flex;
      flex-direction: column;
      gap: 1.1mm;
      font-size: 7.45pt;
      line-height: 1.38;
      color: #3f3f46;
    }

    .bullet-list li::marker {
      color: var(--accent);
    }

    /* Footer Bento */
    .footer-grid {
      display: grid;
      grid-template-columns: 1.65fr 1fr;
      gap: 2.8mm;
      margin-top: auto;
    }

    .footer-card {
      border: 1px solid var(--line);
      background: var(--surface);
      border-radius: 5px;
      padding: 3mm 3.6mm;
    }

    .edu-title {
      font-size: 8.6pt;
      font-weight: 700;
      color: var(--ink);
    }

    .edu-meta {
      margin-top: 1px;
      font-size: 7.8pt;
      color: var(--muted);
    }

    .edu-date {
      font-family: var(--mono);
      font-size: 6.9pt;
      color: var(--accent);
      margin-top: 2px;
    }

    .edu-focus {
      font-size: 7.2pt;
      color: var(--subtle);
      margin-top: 2.5px;
    }

    .lang-row {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-top: 2mm;
    }

    .lang-text {
      font-size: 7.9pt;
      color: var(--ink);
      font-weight: 500;
    }

    .lang-sep {
      color: var(--subtle);
      margin: 0 5px;
    }

    @page {
      size: A4 portrait;
      margin: 0mm;
    }

    @media print {
      html, body {
        width: 210mm;
        height: 297mm;
        background: #ffffff;
        overflow: hidden;
      }

      .toolbar {
        display: none !important;
      }

      .sheet {
        width: 210mm;
        height: 297mm;
        min-height: 297mm;
        max-height: 297mm;
        margin: 0;
        border: none;
        box-shadow: none;
        overflow: hidden;
        page-break-after: avoid;
      }
    }

    @media screen and (max-width: 820px) {
      .sheet {
        width: 100%;
        min-height: auto;
        margin: 0;
        border: none;
        box-shadow: none;
        padding: 20px 18px 80px;
      }
      .skills-grid,
      .projects-grid,
      .footer-grid {
        grid-template-columns: 1fr;
      }
      .header-top {
        flex-direction: column;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button type="button" class="print-btn" onclick="window.print()">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
      Print / Save as PDF
    </button>
  </div>

  <main class="sheet">
    <header class="header">
      <div class="header-top">
        <div style="display:flex;align-items:center;gap:3.5mm;">
          ${
            data.avatarUrl
              ? `<img src="${escapeHtml(
                  data.avatarUrl === '/felix-portrait.jpg'
                    ? 'https://omariba.vercel.app/felix-portrait.jpg'
                    : data.avatarUrl
                )}" alt="${escapeHtml(
                  data.name
                )}" style="width:14mm;height:14mm;border-radius:9999px;object-fit:cover;object-position:top;border:1px solid rgba(13,148,136,0.45);flex-shrink:0;" />`
              : ''
          }
          <div>
            <h1 class="name">${escapeHtml(data.name)}</h1>
            <p class="role">${escapeHtml(data.title)}</p>
          </div>
        </div>
        <span class="target-note">${escapeHtml(data.targetRole)}</span>
      </div>
      <div class="contact-row">
        ${contactItems.join('\n        ')}
      </div>
      <div class="links-grid">
        ${linksHtml}
      </div>
    </header>

    <section class="section">
      <div class="section-head">
        <h2 class="section-title">Profile</h2>
        <span class="section-rule"></span>
      </div>
      <p class="summary">${escapeHtml(summaryText)}</p>
    </section>

    <section class="section">
      <div class="section-head">
        <h2 class="section-title">Core Technical Skills</h2>
        <span class="section-rule"></span>
      </div>
      <div class="${mode === 'bento' ? 'skills-grid' : 'skills-list'}">
        ${skillsHtml}
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2 class="section-title">Key Projects</h2>
        <span class="section-rule"></span>
      </div>
      <div class="${mode === 'bento' ? 'projects-grid' : 'projects-list'}">
        ${projectsHtml}
      </div>
    </section>

    ${
      data.hobbies.length > 0
        ? `<div style="display:flex;justify-content:space-between;align-items:center;border:1px solid var(--line);border-radius:5px;padding:2mm 3.4mm;background:#fff;font-size:7.4pt;">
            <span style="font-family:var(--mono);font-size:6.4pt;text-transform:uppercase;letter-spacing:0.09em;color:var(--accent);font-weight:500;">Hobbies</span>
            <span style="color:#3f3f46;">${escapeHtml(data.hobbies.join(' · '))}</span>
          </div>`
        : ''
    }

    ${(() => {
      const pf = data.links.find((l) => l.id === 'portfolio' && isRealLink(l));
      if (!pf) return '';
      const url = escapeHtml(normalizeUrl(pf.href || pf.value));
      return `<a href="${url}" target="_blank" rel="noopener noreferrer" style="display:flex;justify-content:space-between;align-items:center;gap:12px;border:1px solid #27272a;border-radius:6px;background:#18181b;color:#fff;padding:3mm 4mm;text-decoration:none;">
        <div>
          <div style="font-size:8.6pt;font-weight:700;letter-spacing:-0.015em;">Want to explore my work?</div>
          <div style="font-size:6.8pt;color:#a1a1aa;margin-top:1px;">See live apps, demos, and source code on my portfolio.</div>
        </div>
        <span style="background:#0d9488;color:#fff;font-family:var(--mono);font-size:6.4pt;padding:1.4mm 2.8mm;border-radius:4px;white-space:nowrap;">${escapeHtml(pf.value.trim())} ↗</span>
      </a>`;
    })()}

    <section class="${mode === 'bento' ? 'footer-grid' : 'footer-grid'}">
      <div class="footer-card">
        <h2 class="section-title" style="margin-bottom: 1.8mm;">Education</h2>
        <p class="edu-title">${escapeHtml(data.education.degree)}</p>
        <p class="edu-meta">${escapeHtml(data.education.institution)}</p>
        ${data.education.expectedGraduation ? `<p class="edu-date">${escapeHtml(data.education.expectedGraduation)}</p>` : ''}
        ${data.education.focus ? `<p class="edu-focus">Focus: ${escapeHtml(data.education.focus)}</p>` : ''}
      </div>
      <div class="footer-card">
        <h2 class="section-title" style="margin-bottom: 1.8mm;">Languages</h2>
        <p class="lang-row">
          ${data.languages.map((lang) => `<span class="tag">${escapeHtml(lang)}</span>`).join('\n          ')}
        </p>
        ${data.references ? `<p class="edu-focus" style="margin-top: 2.5mm;">References: ${escapeHtml(data.references)}</p>` : ''}
        <p class="edu-focus" style="margin-top: 1.5mm;">Location: ${escapeHtml(data.location)}</p>
      </div>
    </section>
  </main>
</body>
</html>`;
}
