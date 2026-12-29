import { CopyDensity, isRealLink, normalizeUrl, ResumeData, ResumeLayout } from '../data/resumeData';
import type { EditorTab } from '../components/EditorDrawer';

export interface SavedDraft {
  id: string;
  label: string;
  updatedAt: string;
  data: ResumeData;
}

export interface ExportEvent {
  id: string;
  cvLabel: string;
  action: 'pdf' | 'html' | 'print' | 'copy';
  layout: ResumeLayout;
  density: CopyDensity;
  timestamp: string;
}

export interface AuditCheck {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
  editTab?: EditorTab;
}

export interface LinkAuditItem {
  label: string;
  url: string;
  valid: boolean;
  source: 'contact' | 'profile' | 'project';
}

export interface ResumeAnalyticsReport {
  score: number;
  wordCount: number;
  readSeconds: number;
  skillCount: number;
  projectCount: number;
  checks: AuditCheck[];
  links: LinkAuditItem[];
  flaggedPhrases: string[];
  estimatedHeightMm: {
    editorial: number;
    minimal: number;
    bento: number;
    classic: number;
  };
}

const AI_BUZZWORDS = [
  'spearheaded',
  'synergy',
  'leveraged',
  'utilized',
  'cutting-edge',
  'game-changer',
  'seamless',
  'delve',
  'robust',
  'dynamic',
  'results-driven',
  'thought leader',
  'revolutionized',
  'paradigm',
  'holistic',
  'orchestrated',
  'elevated',
  'harnessed',
  'tapestry',
  'unwavering',
];

function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function analyzeResume(data: ResumeData, density: CopyDensity): ResumeAnalyticsReport {
  const summaryText = density === 'brief' ? data.briefSummary : data.summary;
  const projectText = data.projects
    .map((p) =>
      [p.name, p.subtitle, ...(density === 'brief' ? [p.brief] : p.bullets)].join(' ')
    )
    .join(' ');
  const fullText = [
    data.name,
    data.title,
    summaryText,
    data.skills.map((g) => `${g.category} ${g.items.join(' ')}`).join(' '),
    projectText,
    data.education.degree,
    data.education.institution,
    data.languages.join(' '),
    data.hobbies.join(' '),
    data.references,
  ].join(' ');

  const wordCount = countWords(fullText);
  const readSeconds = Math.max(15, Math.round((wordCount / 220) * 60));
  const skillCount = data.skills.reduce((sum, g) => sum + g.items.filter(Boolean).length, 0);
  const projectCount = data.projects.length;

  // Buzzword & awkward-phrase scan
  const lower = fullText.toLowerCase();
  const flaggedPhrases = AI_BUZZWORDS.filter((phrase) => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(lower);
  });

  // Links audit
  const links: LinkAuditItem[] = [];
  if (data.email.trim()) {
    links.push({
      label: 'Email',
      url: `mailto:${data.email.trim()}`,
      valid: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()),
      source: 'contact',
    });
  }
  if (data.phone.trim()) {
    const digits = data.phone.replace(/\D/g, '');
    links.push({
      label: 'Phone',
      url: `tel:${data.phone.replace(/[^+\d]/g, '')}`,
      valid: digits.length >= 9,
      source: 'contact',
    });
  }
  data.links
    .filter((l) => l.showInHeader && l.value.trim())
    .forEach((l) => {
      const real = isRealLink(l);
      const url = real ? normalizeUrl(l.href || l.value) : '';
      links.push({
        label: l.label,
        url,
        valid: real && /^https?:\/\/.+\..+/i.test(url),
        source: 'profile',
      });
    });
  data.projects.forEach((p) => {
    if (p.url?.trim()) {
      const url = normalizeUrl(p.url);
      links.push({
        label: p.name,
        url,
        valid: /^https?:\/\/.+\..+/i.test(url),
        source: 'project',
      });
    }
  });

  const validLinks = links.filter((l) => l.valid).length;

  // Checklist & weighted ATS score
  const checks: AuditCheck[] = [];
  let score = 0;

  // Contact (15)
  const hasEmail = Boolean(data.email.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()));
  const hasPhone = Boolean(data.phone.trim() && data.phone.replace(/\D/g, '').length >= 9);
  if (hasEmail && hasPhone && data.location.trim()) {
    score += 15;
    checks.push({
      id: 'contact',
      label: 'Contact details complete',
      status: 'pass',
      detail: 'Email, phone, and location are ready and clickable.',
      editTab: 'contact',
    });
  } else {
    score += (hasEmail ? 6 : 0) + (hasPhone ? 5 : 0);
    checks.push({
      id: 'contact',
      label: 'Contact details incomplete',
      status: 'fail',
      detail: 'Add a valid email, phone number, and city.',
      editTab: 'contact',
    });
  }

  // Summary (15)
  const sumWords = countWords(summaryText);
  if (sumWords >= 16 && sumWords <= 55) {
    score += 15;
    checks.push({
      id: 'summary',
      label: 'Profile summary length',
      status: 'pass',
      detail: `${sumWords} words — brief, direct, and easy to scan.`,
      editTab: 'summary',
    });
  } else if (sumWords > 0) {
    score += 9;
    checks.push({
      id: 'summary',
      label: 'Profile summary length',
      status: 'warn',
      detail: `${sumWords} words — aim for 16–55 words for quick recruiter reading.`,
      editTab: 'summary',
    });
  } else {
    checks.push({
      id: 'summary',
      label: 'Missing profile summary',
      status: 'fail',
      detail: 'Write 1–2 short lines about what you build.',
      editTab: 'summary',
    });
  }

  // Skills (15)
  if (skillCount >= 12 && skillCount <= 36) {
    score += 15;
    checks.push({
      id: 'skills',
      label: 'Core skills balance',
      status: 'pass',
      detail: `${skillCount} concise skills across ${data.skills.length} groups.`,
      editTab: 'skills',
    });
  } else if (skillCount > 0) {
    score += 10;
    checks.push({
      id: 'skills',
      label: 'Core skills balance',
      status: 'warn',
      detail: `${skillCount} skills — 12 to 36 keeps the CV brief yet searchable.`,
      editTab: 'skills',
    });
  } else {
    checks.push({
      id: 'skills',
      label: 'No skills listed',
      status: 'fail',
      detail: 'Add your core tools and languages.',
      editTab: 'skills',
    });
  }

  // Projects (20)
  if (projectCount >= 3) {
    score += 20;
    checks.push({
      id: 'projects',
      label: 'Projects showcased',
      status: 'pass',
      detail: `${projectCount} projects with clear summaries${projectCount === 6 ? ' (fills 2×3 card grid evenly).' : '.'}`,
      editTab: 'projects',
    });
  } else if (projectCount > 0) {
    score += 12;
    checks.push({
      id: 'projects',
      label: 'Add more projects',
      status: 'warn',
      detail: `${projectCount} listed — 4 to 6 projects look best in card layouts.`,
      editTab: 'projects',
    });
  } else {
    checks.push({
      id: 'projects',
      label: 'No projects listed',
      status: 'fail',
      detail: 'Add at least 3 key projects or roles.',
      editTab: 'projects',
    });
  }

  // Clickable links (15)
  if (links.length >= 4 && validLinks === links.length) {
    score += 15;
    checks.push({
      id: 'links',
      label: 'Clickable links verified',
      status: 'pass',
      detail: `${validLinks} of ${links.length} links have valid URLs for PDF export.`,
      editTab: 'links',
    });
  } else if (validLinks > 0) {
    score += 8;
    checks.push({
      id: 'links',
      label: 'Some links need attention',
      status: 'warn',
      detail: `${validLinks} of ${links.length} links are valid.`,
      editTab: 'links',
    });
  } else {
    checks.push({
      id: 'links',
      label: 'No valid clickable links',
      status: 'fail',
      detail: 'Add portfolio, GitHub, or project links.',
      editTab: 'links',
    });
  }

  // Human tone / Word readability (10)
  if (flaggedPhrases.length === 0) {
    score += 10;
    checks.push({
      id: 'tone',
      label: 'Natural human phrasing',
      status: 'pass',
      detail: 'No AI clichés or buzzwords detected.',
      editTab: 'summary',
    });
  } else {
    score += 4;
    checks.push({
      id: 'tone',
      label: 'AI-sounding words found',
      status: 'warn',
      detail: `Consider replacing: ${flaggedPhrases.slice(0, 4).join(', ')}.`,
      editTab: 'summary',
    });
  }

  // Education & extras (10)
  if (data.education.degree.trim() && data.education.institution.trim()) {
    score += 10;
    checks.push({
      id: 'education',
      label: 'Education & extras',
      status: 'pass',
      detail: `${data.education.degree} at ${data.education.institution}.`,
      editTab: 'education',
    });
  } else {
    checks.push({
      id: 'education',
      label: 'Education incomplete',
      status: 'warn',
      detail: 'Add your degree and institution.',
      editTab: 'education',
    });
  }

  // Light geometric estimate tuned to our calibrated PDF renderers
  const projDelta = Math.max(0, projectCount - 6) * 28;
  const densityDelta = density === 'detailed' ? 2.5 : 0;
  const estimatedHeightMm = {
    editorial: Math.min(297, Math.round((268 + projDelta) * 10) / 10),
    minimal: Math.min(297, Math.round((268.9 + projDelta + (density === 'detailed' ? 0.4 : 0)) * 10) / 10),
    bento: Math.min(297, Math.round((272.6 + projDelta) * 10) / 10),
    classic: Math.min(297, Math.round((265 + projDelta + densityDelta * 3.5) * 10) / 10),
  };

  return {
    score: Math.min(100, score),
    wordCount,
    readSeconds,
    skillCount,
    projectCount,
    checks,
    links,
    flaggedPhrases,
    estimatedHeightMm,
  };
}
