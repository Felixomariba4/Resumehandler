import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileDown,
  Link2,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { CopyDensity, ResumeData, ResumeLayout } from '../data/resumeData';
import { analyzeResume, ExportEvent } from '../utils/resumeAnalytics';
import type { EditorTab } from './EditorDrawer';

interface ReviewAnalyticsProps {
  data: ResumeData;
  layout: ResumeLayout;
  density: CopyDensity;
  exportsLog: ExportEvent[];
  onClearLog: () => void;
  onEditTab: (tab: EditorTab) => void;
  onSelectLayout: (layout: ResumeLayout) => void;
}

const ACTION_LABEL: Record<ExportEvent['action'], string> = {
  pdf: 'PDF Export',
  html: 'HTML Export',
  print: 'Print',
  copy: 'Text Copy',
};

export function ReviewAnalytics({
  data,
  layout,
  density,
  exportsLog,
  onClearLog,
  onEditTab,
  onSelectLayout,
}: ReviewAnalyticsProps) {
  const report = analyzeResume(data, density);
  const pdfDownloads = exportsLog.filter((e) => e.action === 'pdf').length;
  const scoreTone =
    report.score >= 90
      ? 'text-[#0F766E]'
      : report.score >= 70
      ? 'text-[#B45309]'
      : 'text-[#B91C1C]';

  const layoutRows: Array<{ id: Exclude<ResumeLayout, 'plaintext'>; name: string; height: number; note: string }> = [
    {
      id: 'editorial',
      name: 'Editorial',
      height: report.estimatedHeightMm.editorial,
      note: 'Best for direct email, startups & clients',
    },
    {
      id: 'minimal',
      name: 'Minimal',
      height: report.estimatedHeightMm.minimal,
      note: 'Airy all-white layout for any role',
    },
    {
      id: 'bento',
      name: 'Bento',
      height: report.estimatedHeightMm.bento,
      note: 'Modern card grid for tech & design',
    },
    {
      id: 'classic',
      name: 'Classic ATS',
      height: report.estimatedHeightMm.classic,
      note: 'Single-column for strict job portals',
    },
  ];

  return (
    <section className="no-print mx-auto flex max-w-[210mm] flex-col gap-4">
      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#71717A]">
            ATS Score
          </p>
          <p className={`mt-1 text-[28px] font-bold leading-none tracking-[-0.03em] ${scoreTone}`}>
            {report.score}
            <span className="text-[13px] font-medium text-[#A1A1AA]">/100</span>
          </p>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#71717A]">
            Word Count
          </p>
          <p className="mt-1 text-[28px] font-bold leading-none tracking-[-0.03em] text-[#09090B]">
            {report.wordCount}
          </p>
          <p className="mt-1.5 text-[11px] text-[#71717A]">~{report.readSeconds}s skim time</p>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#71717A]">
            Active Links
          </p>
          <p className="mt-1 text-[28px] font-bold leading-none tracking-[-0.03em] text-[#09090B]">
            {report.links.filter((l) => l.valid).length}
            <span className="text-[13px] font-medium text-[#A1A1AA]">/{report.links.length}</span>
          </p>
          <p className="mt-1.5 text-[11px] text-[#71717A]">Clickable in PDF</p>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#71717A]">
            PDF Exports
          </p>
          <p className="mt-1 text-[28px] font-bold leading-none tracking-[-0.03em] text-[#09090B]">
            {pdfDownloads}
          </p>
          <p className="mt-1.5 text-[11px] text-[#71717A]">{exportsLog.length} total actions</p>
        </div>
      </div>

      {/* Checklist + Page Fit */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-[13px] font-bold text-[#09090B]">
              <Sparkles className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              CV Quality Review
            </h2>
            <span className="font-mono text-[10.5px] uppercase text-[#71717A]">{density}</span>
          </div>
          <ul className="divide-y divide-[#F4F4F5]">
            {report.checks.map((chk) => (
              <li key={chk.id} className="flex items-start justify-between gap-3 py-2.5">
                <div className="flex items-start gap-2">
                  {chk.status === 'pass' ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D9488]" aria-hidden="true" />
                  ) : chk.status === 'warn' ? (
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-hidden="true" />
                  ) : (
                    <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" aria-hidden="true" />
                  )}
                  <div>
                    <p className="text-[12.5px] font-semibold text-[#09090B]">{chk.label}</p>
                    <p className="text-[11.5px] leading-[1.4] text-[#52525B]">{chk.detail}</p>
                  </div>
                </div>
                {chk.editTab && (
                  <button
                    type="button"
                    onClick={() => onEditTab(chk.editTab!)}
                    className="shrink-0 rounded border border-[#E4E4E7] px-2 py-0.5 text-[11px] font-medium text-[#52525B] hover:border-[#0D9488] hover:text-[#0D9488]"
                  >
                    Edit
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-[13px] font-bold text-[#09090B]">
              <FileDown className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              Single-Page Fit Check
            </h2>
            <span className="font-mono text-[10.5px] text-[#71717A]">A4 297 · Ltr 279mm</span>
          </div>
          <div className="flex flex-col gap-3">
            {layoutRows.map((row) => {
              const a4Pct = Math.min(100, Math.round((row.height / 297) * 100));
              const fitsLetter = row.height <= 276;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => onSelectLayout(row.id)}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    layout === row.id
                      ? 'border-[#0D9488] bg-[#F0FDFA]/60'
                      : 'border-[#E4E4E7] bg-[#FAFAFA] hover:border-[#0D9488]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-semibold text-[#09090B]">{row.name}</span>
                    <span className="font-mono text-[11px] text-[#0F766E]">
                      {row.height}mm · {a4Pct}% A4 · {fitsLetter ? '1p Letter' : 'A4 only'}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7]">
                    <div
                      className="h-full rounded-full bg-[#0D9488]"
                      style={{ width: `${a4Pct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#71717A]">{row.note}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Links Audit + Local Export Activity */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-5">
          <h2 className="mb-3 flex items-center gap-1.5 text-[13px] font-bold text-[#09090B]">
            <Link2 className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
            Clickable PDF Links
          </h2>
          <ul className="divide-y divide-[#F4F4F5] text-[12px]">
            {report.links.map((item, i) => (
              <li key={`${item.label}-${i}`} className="flex items-center justify-between gap-2 py-2">
                <div className="min-w-0">
                  <p className="font-medium text-[#09090B]">{item.label}</p>
                  <p className="truncate font-mono text-[10.5px] text-[#71717A]">
                    {item.url || 'Missing URL'}
                  </p>
                </div>
                {item.valid ? (
                  <a
                    href={item.url}
                    target={item.source === 'contact' ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-[10.5px] text-[#0D9488] hover:underline"
                  >
                    Test
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="shrink-0 font-mono text-[10.5px] text-[#DC2626]">Fix</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-[13px] font-bold text-[#09090B]">
              <Clock className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              Export Activity
            </h2>
            {exportsLog.length > 0 && (
              <button
                type="button"
                onClick={onClearLog}
                className="inline-flex items-center gap-1 text-[11px] text-[#71717A] hover:text-[#DC2626]"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
          {exportsLog.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[#E4E4E7] bg-[#FAFAFA] px-4 py-6 text-center text-[12px] text-[#71717A]">
              No exports yet. Download a PDF, HTML file, or copy text to track activity here.
            </p>
          ) : (
            <ul className="divide-y divide-[#F4F4F5] text-[12px]">
              {exportsLog.slice(0, 8).map((ev) => (
                <li key={ev.id} className="flex items-center justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#09090B]">
                      {ACTION_LABEL[ev.action]} — {ev.cvLabel}
                    </p>
                    <p className="font-mono text-[10.5px] text-[#71717A]">
                      {ev.layout} · {ev.density}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[10.5px] text-[#71717A]">
                    {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
