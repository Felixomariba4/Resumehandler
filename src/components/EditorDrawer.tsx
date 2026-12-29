import { RotateCcw, X } from 'lucide-react';
import { normalizeUrl, ResumeData } from '../data/resumeData';

export type EditorTab = 'contact' | 'links' | 'summary' | 'skills' | 'projects' | 'education';

interface EditorDrawerProps {
  open: boolean;
  activeTab: EditorTab;
  data: ResumeData;
  onTabChange: (tab: EditorTab) => void;
  onClose: () => void;
  onChange: (next: ResumeData) => void;
  onReset: () => void;
}

const TABS: { id: EditorTab; label: string }[] = [
  { id: 'contact', label: 'Contact' },
  { id: 'links', label: 'Links' },
  { id: 'summary', label: 'Profile' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
];

export function EditorDrawer({
  open,
  activeTab,
  data,
  onTabChange,
  onClose,
  onChange,
  onReset,
}: EditorDrawerProps) {
  if (!open) return null;

  const updateLink = (id: string, value: string) => {
    const nextLinks = data.links.map((l) => {
      if (l.id !== id) return l;
      const normalized = normalizeUrl(value);
      return {
        ...l,
        value,
        href: normalized,
        placeholder: !normalized,
      };
    });
    onChange({ ...data, links: nextLinks });
  };

  const toggleLinkVisible = (id: string) => {
    onChange({
      ...data,
      links: data.links.map((l) => (l.id === id ? { ...l, showInHeader: !l.showInHeader } : l)),
    });
  };

  const updateSkillItems = (id: string, raw: string) => {
    const items = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onChange({
      ...data,
      skills: data.skills.map((g) => (g.id === id ? { ...g, items } : g)),
    });
  };

  const updateProjectField = (
    id: string,
    field: 'name' | 'subtitle',
    value: string
  ) => {
    onChange({
      ...data,
      projects: data.projects.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    });
  };

  const updateProjectStack = (id: string, raw: string) => {
    const stack = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onChange({
      ...data,
      projects: data.projects.map((p) => (p.id === id ? { ...p, stack } : p)),
    });
  };

  const updateProjectBullets = (id: string, raw: string) => {
    const bullets = raw
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    onChange({
      ...data,
      projects: data.projects.map((p) => (p.id === id ? { ...p, bullets } : p)),
    });
  };

  return (
    <aside
      className="no-print fixed inset-y-0 right-0 z-40 flex w-full max-w-[400px] flex-col border-l border-[#E4E4E7] bg-white shadow-[-12px_0_32px_-16px_rgba(9,9,11,0.12)]"
      aria-label="Edit resume details"
    >
      <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-3.5">
        <h2 className="text-[14px] font-semibold tracking-tight text-[#09090B]">
          Edit Resume Details
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
            title="Reset all fields to defaults"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
            aria-label="Close editor"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Section tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-[#E4E4E7] px-4 py-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-[#09090B] text-white'
                : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Scrollable form body */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {activeTab === 'contact' && (
          <>
            <div className="flex items-center gap-3 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3">
              {data.avatarUrl ? (
                <img
                  src={data.avatarUrl}
                  alt={data.name}
                  className="h-12 w-12 shrink-0 rounded-full border border-[#0D9488]/50 object-cover object-top"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[12px] font-semibold text-[#71717A]">
                  {data.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="flex flex-1 flex-wrap items-center gap-2">
                <label className="cursor-pointer rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#09090B] transition-colors hover:border-[#0D9488] hover:text-[#0D9488]">
                  Change Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          onChange({ ...data, avatarUrl: reader.result });
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                {data.avatarUrl ? (
                  <button
                    type="button"
                    onClick={() => onChange({ ...data, avatarUrl: '' })}
                    className="text-[11.5px] font-medium text-[#71717A] hover:text-[#09090B]"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onChange({ ...data, avatarUrl: '/felix-portrait.jpg' })}
                    className="text-[11.5px] font-medium text-[#0D9488] hover:underline"
                  >
                    Use Portfolio Photo
                  </button>
                )}
              </div>
            </div>
            <Field label="Full Name">
              <input
                type="text"
                value={data.name}
                onChange={(e) => onChange({ ...data, name: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Headline / Title">
              <input
                type="text"
                value={data.title}
                onChange={(e) => onChange({ ...data, title: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Target Role Label">
              <input
                type="text"
                value={data.targetRole}
                onChange={(e) => onChange({ ...data, targetRole: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Location">
              <input
                type="text"
                value={data.location}
                onChange={(e) => onChange({ ...data, location: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Email Address" hint="Leave blank to keep clean editable placeholder.">
              <input
                type="email"
                placeholder="you@example.com"
                value={data.email}
                onChange={(e) => onChange({ ...data, email: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Phone Number" hint="Example: +254 712 345 678">
              <input
                type="tel"
                placeholder="+254 7XX XXX XXX"
                value={data.phone}
                onChange={(e) => onChange({ ...data, phone: e.target.value })}
                className={inputClass}
              />
            </Field>
          </>
        )}

        {activeTab === 'links' && (
          <div className="space-y-4">
            <p className="text-[12px] leading-relaxed text-[#52525B]">
              Paste any real URL below to make it clickable inside both the web preview and your exported PDF / standalone HTML resume.
            </p>
            {data.links.map((link) => (
              <div
                key={link.id}
                className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3"
              >
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-[12px] font-semibold text-[#09090B]">
                    {link.label}
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleLinkVisible(link.id)}
                    className={`text-[11px] font-medium transition-colors ${
                      link.showInHeader ? 'text-[#0D9488]' : 'text-[#71717A]'
                    }`}
                  >
                    {link.showInHeader ? 'Visible' : 'Hidden'}
                  </button>
                </div>
                <input
                  type="text"
                  value={link.value}
                  onChange={(e) => updateLink(link.id, e.target.value)}
                  placeholder={`https://...`}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="space-y-4">
            <Field
              label="Brief Summary (default)"
              hint="Ultra-concise 1–2 lines for modern Canva-style scanning."
            >
              <textarea
                rows={3}
                value={data.briefSummary}
                onChange={(e) => onChange({ ...data, briefSummary: e.target.value })}
                className={`${inputClass} resize-y`}
              />
            </Field>
            <Field
              label="Detailed Summary"
              hint="Used when switching to Detailed mode."
            >
              <textarea
                rows={4}
                value={data.summary}
                onChange={(e) => onChange({ ...data, summary: e.target.value })}
                className={`${inputClass} resize-y`}
              />
            </Field>
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="space-y-4">
            {data.skills.map((group) => (
              <Field
                key={group.id}
                label={group.category}
                hint="Separate items with commas."
              >
                <textarea
                  rows={3}
                  value={group.items.join(', ')}
                  onChange={(e) => updateSkillItems(group.id, e.target.value)}
                  className={`${inputClass} font-mono text-[12px]`}
                />
              </Field>
            ))}
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="space-y-5">
            {data.projects.map((project) => (
              <div
                key={project.id}
                className="space-y-2.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3"
              >
                <input
                  type="text"
                  value={project.name}
                  onChange={(e) => updateProjectField(project.id, 'name', e.target.value)}
                  className={`${inputClass} font-semibold`}
                  aria-label="Project name"
                />
                <input
                  type="text"
                  value={project.subtitle}
                  onChange={(e) => updateProjectField(project.id, 'subtitle', e.target.value)}
                  className={inputClass}
                  aria-label="Project subtitle"
                />
                <input
                  type="text"
                  value={project.stack.join(', ')}
                  onChange={(e) => updateProjectStack(project.id, e.target.value)}
                  className={`${inputClass} font-mono text-[11.5px]`}
                  aria-label="Tech stack"
                />
                <textarea
                  rows={2}
                  value={project.brief}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      projects: data.projects.map((p) =>
                        p.id === project.id ? { ...p, brief: e.target.value } : p
                      ),
                    })
                  }
                  className={`${inputClass} text-[12px]`}
                  aria-label="Brief 1-line summary"
                  placeholder="Brief 1-line highlight"
                />
                <textarea
                  rows={3}
                  value={project.bullets.join('\n')}
                  onChange={(e) => updateProjectBullets(project.id, e.target.value)}
                  className={`${inputClass} text-[12px]`}
                  aria-label="Detailed bullet points"
                  placeholder="Detailed bullets (one per line)"
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'education' && (
          <div className="space-y-4">
            <Field label="Degree">
              <input
                type="text"
                value={data.education.degree}
                onChange={(e) =>
                  onChange({
                    ...data,
                    education: { ...data.education, degree: e.target.value },
                  })
                }
                className={inputClass}
              />
            </Field>
            <Field label="Institution">
              <input
                type="text"
                value={data.education.institution}
                onChange={(e) =>
                  onChange({
                    ...data,
                    education: { ...data.education, institution: e.target.value },
                  })
                }
                className={inputClass}
              />
            </Field>
            <Field label="Expected Graduation">
              <input
                type="text"
                value={data.education.expectedGraduation}
                onChange={(e) =>
                  onChange({
                    ...data,
                    education: { ...data.education, expectedGraduation: e.target.value },
                  })
                }
                className={inputClass}
              />
            </Field>
            <Field label="Coursework / Focus">
              <input
                type="text"
                value={data.education.focus}
                onChange={(e) =>
                  onChange({
                    ...data,
                    education: { ...data.education, focus: e.target.value },
                  })
                }
                className={inputClass}
              />
            </Field>
            <Field label="Languages" hint="Separate languages with commas.">
              <input
                type="text"
                value={data.languages.join(', ')}
                onChange={(e) =>
                  onChange({
                    ...data,
                    languages: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className={inputClass}
              />
            </Field>
            <Field label="Hobbies" hint="Separate hobbies with commas.">
              <input
                type="text"
                value={data.hobbies.join(', ')}
                onChange={(e) =>
                  onChange({
                    ...data,
                    hobbies: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className={inputClass}
              />
            </Field>
            <Field label="References">
              <input
                type="text"
                value={data.references}
                onChange={(e) => onChange({ ...data, references: e.target.value })}
                className={inputClass}
                placeholder="Available upon request"
              />
            </Field>
          </div>
        )}
      </div>

      <div className="border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3 text-[11.5px] text-[#52525B]">
        Changes auto-save in your browser and export directly into PDF and HTML downloads.
      </div>
    </aside>
  );
}

const inputClass =
  'w-full rounded-md border border-[#E4E4E7] bg-white px-2.5 py-2 text-[13px] text-[#09090B] outline-none transition-colors focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15';

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[12px] font-medium text-[#09090B]">{label}</label>
      {children}
      {hint && <p className="text-[11px] text-[#71717A]">{hint}</p>}
    </div>
  );
}
