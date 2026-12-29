import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  CopyPlus,
  Download,
  FileDown,
  FilePlus2,
  Printer,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  CopyDensity,
  DEFAULT_RESUME_DATA,
  ResumeData,
  ResumeLayout,
} from './data/resumeData';
import { generatePlainText, generateStandaloneHtml } from './utils/exportHtml';
import { downloadResumePdf } from './utils/generatePdf';
import { analyzeResume, ExportEvent, SavedDraft } from './utils/resumeAnalytics';
import { ResumePaper } from './components/ResumePaper';
import { EditorDrawer, EditorTab } from './components/EditorDrawer';
import { ReviewAnalytics } from './components/ReviewAnalytics';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

const DRAFTS_KEY = 'resume-handler-drafts-v1';
const ACTIVE_ID_KEY = 'resume-handler-active-id-v1';
const LOG_KEY = 'resume-handler-exports-v1';
const LEGACY_KEY = 'felix-omariba-ats-resume-v12';

type StudioTab = ResumeLayout | 'review';

const NAV_TABS: { id: StudioTab; label: string }[] = [
  { id: 'editorial', label: 'Editorial' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'bento', label: 'Bento' },
  { id: 'classic', label: 'Classic ATS' },
  { id: 'plaintext', label: 'Plain Text' },
  { id: 'review', label: 'Review' },
];

function createBlankResume(): ResumeData {
  return {
    name: 'Your Full Name',
    title: 'Your Role or Title',
    location: 'City, Country',
    targetRole: 'Full-Time · Remote · Projects',
    avatarUrl: '',
    briefSummary:
      'Write a short 2-line summary of what you build, your main strengths, and the role you are looking for.',
    summary:
      'Write a clear 2-3 sentence summary highlighting your main skills, tools, notable work, and the roles or projects you are open to.',
    email: 'you@example.com',
    phone: '+254 700 000 000',
    links: [
      { id: 'portfolio', label: 'Portfolio', value: 'yourportfolio.com', href: 'https://yourportfolio.com', showInHeader: true },
      { id: 'github', label: 'GitHub', value: 'github.com/username', href: 'https://github.com/username', showInHeader: true },
    ],
    skills: [
      { id: 'core', category: 'Core Skills', items: ['Skill 1', 'Skill 2', 'Skill 3'] },
      { id: 'tools', category: 'Tools', items: ['Tool 1', 'Tool 2', 'Tool 3'] },
    ],
    projects: [
      {
        id: 'proj-1',
        name: 'Project Name',
        subtitle: 'Short project type',
        stack: ['Tech 1', 'Tech 2'],
        brief: 'One clear line describing what this project does and the result.',
        bullets: ['Built the main feature and shipped it to users.', 'Improved speed or reliability with clean code.'],
      },
    ],
    education: {
      degree: 'Your Degree or Certificate',
      institution: 'School or University',
      expectedGraduation: '',
      focus: '',
    },
    languages: ['English'],
    hobbies: ['Reading', 'Building'],
    references: 'Available upon request',
  };
}

function loadInitialDrafts(): SavedDraft[] {
  try {
    const saved = localStorage.getItem(DRAFTS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as SavedDraft[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    const legacy = localStorage.getItem(LEGACY_KEY);
    const seedData = legacy
      ? { ...DEFAULT_RESUME_DATA, ...(JSON.parse(legacy) as Partial<ResumeData>) }
      : DEFAULT_RESUME_DATA;
    return [
      {
        id: 'default-felix',
        label: seedData.name || 'Felix Omariba CV',
        updatedAt: new Date().toISOString(),
        data: seedData,
      },
    ];
  } catch {
    return [
      {
        id: 'default-felix',
        label: 'Felix Omariba CV',
        updatedAt: new Date().toISOString(),
        data: DEFAULT_RESUME_DATA,
      },
    ];
  }
}

function loadInitialLog(): ExportEvent[] {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ExportEvent[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [drafts, setDrafts] = useState<SavedDraft[]>(loadInitialDrafts);
  const [activeId, setActiveId] = useState<string>(() => {
    try {
      return localStorage.getItem(ACTIVE_ID_KEY) || '';
    } catch {
      return '';
    }
  });
  const [tab, setTab] = useState<StudioTab>('editorial');
  const [lastLayout, setLastLayout] = useState<ResumeLayout>('editorial');
  const [density, setDensity] = useState<CopyDensity>('brief');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTab>('contact');
  const [copied, setCopied] = useState(false);
  const [pdfNotice, setPdfNotice] = useState(false);
  const [exportsLog, setExportsLog] = useState<ExportEvent[]>(loadInitialLog);

  const activeDraft = drafts.find((d) => d.id === activeId) || drafts[0];
  const data = activeDraft.data;
  const activeLayout: ResumeLayout = tab === 'review' ? lastLayout : tab;
  const quickScore = analyzeResume(data, density).score;

  useEffect(() => {
    try {
      localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
    } catch {
      // Ignore quota issues
    }
  }, [drafts]);

  useEffect(() => {
    try {
      if (activeDraft?.id) localStorage.setItem(ACTIVE_ID_KEY, activeDraft.id);
    } catch {
      // Ignore storage issues
    }
  }, [activeDraft?.id]);

  useEffect(() => {
    try {
      localStorage.setItem(LOG_KEY, JSON.stringify(exportsLog));
    } catch {
      // Ignore storage issues
    }
  }, [exportsLog]);

  const recordEvent = (action: ExportEvent['action'], usedLayout: ResumeLayout = activeLayout) => {
    setExportsLog((prev) =>
      [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          cvLabel: activeDraft.label,
          action,
          layout: usedLayout,
          density,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 40)
    );
  };

  const handleDataChange = (next: ResumeData) => {
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === activeDraft.id
          ? {
              ...d,
              label: next.name.trim() || d.label,
              updatedAt: new Date().toISOString(),
              data: next,
            }
          : d
      )
    );
  };

  const handleSelectTab = (next: StudioTab) => {
    if (next !== 'review') setLastLayout(next);
    setTab(next);
  };

  const handleNewDraft = () => {
    const id = `cv-${Date.now()}`;
    const blank = createBlankResume();
    setDrafts((prev) => [
      { id, label: `New CV ${prev.length + 1}`, updatedAt: new Date().toISOString(), data: blank },
      ...prev,
    ]);
    setActiveId(id);
    setEditorTab('contact');
    setEditorOpen(true);
  };

  const handleDuplicateDraft = () => {
    const id = `cv-${Date.now()}`;
    const copyData: ResumeData = JSON.parse(JSON.stringify(data));
    setDrafts((prev) => [
      {
        id,
        label: `${activeDraft.label} (Copy)`,
        updatedAt: new Date().toISOString(),
        data: copyData,
      },
      ...prev,
    ]);
    setActiveId(id);
  };

  const handleDeleteDraft = () => {
    if (drafts.length <= 1) return;
    const remaining = drafts.filter((d) => d.id !== activeDraft.id);
    setDrafts(remaining);
    setActiveId(remaining[0].id);
  };

  const handleOpenEditor = (section: EditorTab = 'contact') => {
    setEditorTab(section);
    setEditorOpen(true);
  };

  const handleDownloadPdf = async () => {
    const exportLayout = activeLayout === 'plaintext' ? 'editorial' : activeLayout;
    await downloadResumePdf(data, exportLayout, density);
    recordEvent('pdf', exportLayout);
    setPdfNotice(true);
    setTimeout(() => setPdfNotice(false), 2000);
  };

  const handlePrint = () => {
    recordEvent('print');
    if (tab === 'plaintext' || tab === 'review') {
      setTab(lastLayout === 'plaintext' ? 'editorial' : lastLayout);
      setTimeout(() => window.print(), 80);
      return;
    }
    window.print();
  };

  const handleDownloadHtml = () => {
    const html = generateStandaloneHtml(
      data,
      activeLayout === 'classic' ? 'classic' : 'bento',
      density
    );
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = (data.name || 'resume').trim().replace(/[^a-z0-9]+/gi, '_');
    a.download = `${safeName}_Resume_${density}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    recordEvent('html');
  };

  const handleCopyPlainText = async () => {
    const text = generatePlainText(data, density);
    try {
      await navigator.clipboard.writeText(text);
      recordEvent('copy', 'plaintext');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  const handleReset = () => {
    handleDataChange(DEFAULT_RESUME_DATA);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F4F5] text-[#09090B]">
      {/* Clean 3-zone top bar */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E4E4E7] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={() => handleSelectTab('editorial')}
            className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[14.5px] font-bold tracking-[0.04em] text-[#09090B] transition-colors hover:text-[#0D9488]"
          >
            <img
              src="/logo.png"
              alt="RESUME HANDLER logo"
              className="h-7 w-7 shrink-0 rounded-[7px] object-cover"
            />
            <span>
              RESUME <span className="text-[#0D9488]">HANDLER</span>
            </span>
          </button>

          <nav
            className="hidden items-center gap-5 text-[13px] font-medium lg:flex"
            aria-label="Workspace views"
          >
            {NAV_TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap transition-colors ${
                  tab === item.id
                    ? 'text-[#09090B] underline decoration-[#0D9488] decoration-2 underline-offset-8'
                    : 'text-[#52525B] hover:text-[#09090B]'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'review' && (
                  <span className="font-mono text-[10.5px] font-medium text-[#0D9488]">
                    {quickScore}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <PWAInstallButton />
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#09090B] px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0D9488]"
            >
              {pdfNotice ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Saved PDF
                </>
              ) : (
                <>
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Download PDF
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main print stage */}
      <main
        className={`print-stage mx-auto w-full flex-1 px-4 py-6 transition-[padding] duration-200 sm:px-6 sm:py-7 ${
          editorOpen ? 'lg:pr-[424px]' : ''
        }`}
      >
        {/* Compact CV switcher + controls bar */}
        <div className="no-print mx-auto mb-5 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 text-[12px] text-[#52525B]">
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="cv-draft-select">
              Saved CVs
            </label>
            <select
              id="cv-draft-select"
              value={activeDraft.id}
              onChange={(e) => setActiveId(e.target.value)}
              className="max-w-[170px] rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#09090B] outline-none focus:border-[#0D9488]"
            >
              {drafts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleNewDraft}
              title="Create new blank CV"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#52525B] transition-colors hover:border-[#0D9488] hover:text-[#0D9488]"
            >
              <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleDuplicateDraft}
              title="Duplicate current CV"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#52525B] transition-colors hover:border-[#0D9488] hover:text-[#0D9488]"
            >
              <CopyPlus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {drafts.length > 1 && (
              <button
                type="button"
                onClick={handleDeleteDraft}
                title="Delete current CV"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#52525B] transition-colors hover:border-[#DC2626] hover:text-[#DC2626]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            <div
              className="inline-flex items-center rounded-md border border-[#E4E4E7] bg-white p-0.5"
              role="group"
              aria-label="Copy length"
            >
              <button
                type="button"
                onClick={() => setDensity('brief')}
                className={`whitespace-nowrap rounded-[4px] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                  density === 'brief'
                    ? 'bg-[#09090B] text-white'
                    : 'text-[#52525B] hover:text-[#09090B]'
                }`}
              >
                Brief
              </button>
              <button
                type="button"
                onClick={() => setDensity('detailed')}
                className={`whitespace-nowrap rounded-[4px] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                  density === 'detailed'
                    ? 'bg-[#09090B] text-white'
                    : 'text-[#52525B] hover:text-[#09090B]'
                }`}
              >
                Detailed
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleOpenEditor('contact')}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12px] font-medium text-[#09090B] transition-colors hover:border-[#0D9488] hover:text-[#0D9488]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Edit
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12px] font-medium text-[#09090B] transition-colors hover:border-[#0D9488] hover:text-[#0D9488]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12px] font-medium text-[#09090B] transition-colors hover:border-[#0D9488] hover:text-[#0D9488]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              HTML
            </button>
          </div>
        </div>

        {/* Mobile / tablet tab selector */}
        <div className="no-print mx-auto mb-4 flex max-w-[210mm] items-center gap-1 overflow-x-auto rounded-lg bg-[#E4E4E7]/70 p-1 lg:hidden">
          {NAV_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
                tab === item.id ? 'bg-white text-[#09090B] shadow-sm' : 'text-[#52525B]'
              }`}
            >
              {item.label}
              {item.id === 'review' ? ` (${quickScore})` : ''}
            </button>
          ))}
        </div>

        {tab === 'review' ? (
          <ReviewAnalytics
            data={data}
            layout={lastLayout}
            density={density}
            exportsLog={exportsLog}
            onClearLog={() => setExportsLog([])}
            onEditTab={(t) => handleOpenEditor(t)}
            onSelectLayout={(next) => {
              setLastLayout(next);
              setTab(next);
            }}
          />
        ) : tab === 'plaintext' ? (
          <section className="no-print mx-auto max-w-[210mm] rounded-[6px] border border-[#E4E4E7] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-4 flex items-center justify-between gap-4 border-b border-[#E4E4E7] pb-3">
              <div>
                <h2 className="text-[14px] font-semibold text-[#09090B]">
                  ATS Plain-Text Extraction Preview
                </h2>
                <p className="text-[12px] text-[#52525B]">
                  Exact reading order parsed by applicant tracking systems.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyPlainText}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-[12px] font-medium text-[#09090B] transition-colors hover:border-[#0D9488] hover:text-[#0D9488]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Text
                  </>
                )}
              </button>
            </div>
            <pre className="whitespace-pre-wrap break-words font-mono text-[11.5px] leading-[1.6] text-[#27272A]">
              {generatePlainText(data, density)}
            </pre>
          </section>
        ) : (
          <ResumePaper
            data={data}
            layout={tab}
            density={density}
            onEditField={(section) => handleOpenEditor(section)}
          />
        )}
      </main>

      {/* Bottom credit across every app page */}
      <footer className="no-print mt-auto border-t border-[#E4E4E7] bg-white/80 py-4 text-center">
        <a
          href="https://omariba.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[11px] font-medium tracking-[0.16em] text-[#52525B] transition-colors hover:text-[#0D9488]"
        >
          BY FELIX
        </a>
      </footer>

      <OfflineIndicator />

      <EditorDrawer
        open={editorOpen}
        activeTab={editorTab}
        data={data}
        onTabChange={setEditorTab}
        onClose={() => setEditorOpen(false)}
        onChange={handleDataChange}
        onReset={handleReset}
      />
    </div>
  );
}
