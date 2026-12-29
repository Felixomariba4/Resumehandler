import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import {
  CopyDensity,
  isRealLink,
  normalizeUrl,
  ResumeData,
  ResumeLayout,
} from '../data/resumeData';

interface ResumePaperProps {
  data: ResumeData;
  layout: ResumeLayout;
  density: CopyDensity;
  onEditField?: (section: 'contact' | 'links' | 'summary' | 'skills' | 'projects' | 'education') => void;
}

export function ResumePaper({ data, layout, density, onEditField }: ResumePaperProps) {
  if (layout === 'editorial') {
    return <EditorialSplitTemplate data={data} density={density} onEditField={onEditField} />;
  }
  if (layout === 'minimal') {
    return <StudioMinimalTemplate data={data} density={density} onEditField={onEditField} />;
  }
  return (
    <BentoOrClassicTemplate
      data={data}
      layout={layout}
      density={density}
      onEditField={onEditField}
    />
  );
}

/**
 * 1. Canva Editorial Split (Modern Two-Tone Sidebar + Crisp White Canvas)
 */
function EditorialSplitTemplate({
  data,
  density,
  onEditField,
}: Omit<ResumePaperProps, 'layout'>) {
  const emailValue = data.email.trim();
  const phoneValue = data.phone.trim();
  const visibleLinks = data.links.filter((l) => l.showInHeader && l.value.trim());
  const portfolio = data.links.find((l) => l.id === 'portfolio');
  const isBrief = density === 'brief';
  const summaryText = isBrief ? data.briefSummary : data.summary;

  return (
    <article
      className="resume-paper mx-auto grid grid-cols-1 overflow-hidden sm:grid-cols-[68mm_1fr] sm:rounded-[4px] print:grid-cols-[68mm_1fr]"
      aria-label={`${data.name} Editorial Split Resume`}
    >
      {/* Left Charcoal Sidebar */}
      <aside className="flex flex-col gap-[3.2mm] border-t-[3px] border-[#0D9488] bg-[#18181B] px-[8mm] py-[8mm] text-[#F4F4F5]">
        <div className="flex items-center gap-[3mm]">
          {data.avatarUrl && (
            <img
              src={data.avatarUrl}
              alt={data.name}
              className="h-[13.5mm] w-[13.5mm] shrink-0 rounded-full border border-[#2DD4BF]/60 object-cover object-top"
            />
          )}
          <div className="min-w-0">
            <h1 className="text-[14.2pt] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              {data.name}
            </h1>
            <p className="mt-[1.2mm] text-[7.6pt] font-medium leading-[1.28] text-[#2DD4BF]">
              {data.title}
            </p>
          </div>
        </div>
        <div className="mt-[2.8mm] h-[2px] w-[15mm] bg-[#0D9488]" aria-hidden="true" />

        {/* Contact */}
        <div>
          <SidebarHeading>Contact</SidebarHeading>
          <div className="flex flex-col gap-[1.7mm] text-[7.5pt] text-[#E4E4E7]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-[10px] w-[10px] shrink-0 text-[#2DD4BF]" aria-hidden="true" />
              {data.location}
            </span>
            {emailValue ? (
              <a
                href={`mailto:${emailValue}`}
                className="inline-flex items-center gap-1.5 break-all transition-colors hover:text-[#2DD4BF]"
              >
                <Mail className="h-[10px] w-[10px] shrink-0 text-[#2DD4BF]" aria-hidden="true" />
                {emailValue}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onEditField?.('contact')}
                className="inline-flex items-center gap-1.5 text-left text-[#A1A1AA] transition-colors hover:text-[#2DD4BF]"
              >
                <Mail className="h-[10px] w-[10px] shrink-0 text-[#2DD4BF]" aria-hidden="true" />
                <span>[Email Address]</span>
              </button>
            )}
            {phoneValue ? (
              <a
                href={`tel:${phoneValue.replace(/[^+\d]/g, '')}`}
                className="inline-flex items-center gap-1.5 font-mono text-[7.2pt] tabular-nums transition-colors hover:text-[#2DD4BF]"
              >
                <Phone className="h-[10px] w-[10px] shrink-0 text-[#2DD4BF]" aria-hidden="true" />
                {phoneValue}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onEditField?.('contact')}
                className="inline-flex items-center gap-1.5 text-left text-[#A1A1AA] transition-colors hover:text-[#2DD4BF]"
              >
                <Phone className="h-[10px] w-[10px] shrink-0 text-[#2DD4BF]" aria-hidden="true" />
                <span>[Phone Number]</span>
              </button>
            )}
          </div>
        </div>

        {/* Links */}
        <div>
          <SidebarHeading>Links</SidebarHeading>
          <div className="flex flex-col gap-[2mm]">
            {visibleLinks.map((link) => {
              const real = isRealLink(link);
              const href = real ? normalizeUrl(link.href || link.value) : '';
              const isPortfolio = link.id === 'portfolio';

              return (
                <div key={link.id} className="leading-[1.25]">
                  <p className="font-mono text-[5.9pt] uppercase tracking-[0.08em] text-[#A1A1AA]">
                    {link.label}
                  </p>
                  {real && href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 break-all font-mono text-[6.7pt] transition-colors hover:text-[#2DD4BF] hover:underline ${
                        isPortfolio
                          ? 'font-medium text-[#2DD4BF] underline decoration-[#2DD4BF]/45 underline-offset-2'
                          : 'text-[#F4F4F5]'
                      }`}
                    >
                      <span>{link.value.trim()}</span>
                      <ExternalLink className="h-[8px] w-[8px] shrink-0 opacity-80" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onEditField?.('links')}
                      className="text-left font-mono text-[6.6pt] text-[#A1A1AA] transition-colors hover:text-[#2DD4BF]"
                    >
                      {link.value.trim()}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Core Skills */}
        <div>
          <SidebarHeading>Core Skills</SidebarHeading>
          <div className="flex flex-col gap-[2mm]">
            {data.skills.map((group) => (
              <div key={group.id}>
                <h3 className="text-[6.8pt] font-semibold text-white">{group.category}</h3>
                <p className="mt-[0.4mm] text-[6.35pt] leading-[1.35] text-[#D4D4D8]">
                  {group.items.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Education */}
        <div>
          <SidebarHeading>Education</SidebarHeading>
          <p className="text-[7.7pt] font-semibold leading-[1.3] text-white">
            {data.education.degree}
          </p>
          <p className="mt-[0.7mm] text-[7.2pt] text-[#D4D4D8]">{data.education.institution}</p>
          {data.education.expectedGraduation && (
            <p className="mt-[0.7mm] font-mono text-[6.7pt] text-[#2DD4BF]">
              {data.education.expectedGraduation}
            </p>
          )}
        </div>

        {/* Languages */}
        <div>
          <SidebarHeading>Languages</SidebarHeading>
          <p className="text-[7.3pt] text-[#E4E4E7]">{data.languages.join(' · ')}</p>
        </div>

        {/* References */}
        {data.references && (
          <div>
            <SidebarHeading>References</SidebarHeading>
            <p className="text-[7.2pt] text-[#D4D4D8]">{data.references}</p>
          </div>
        )}
      </aside>

      {/* Right Crisp White Main Canvas */}
      <div className="flex flex-col justify-between bg-white px-[9.5mm] py-[8mm]">
        <div className="flex flex-col gap-[3.8mm]">
          {/* Profile */}
          <section>
            <SectionHeading title="Profile" />
            <p
              className={`mt-[2.2mm] leading-[1.52] text-[#3F3F46] ${
                isBrief ? 'text-[9pt]' : 'text-[8.1pt]'
              }`}
            >
              {summaryText}
            </p>
          </section>

          {/* Selected Projects — Modern 2x3 Cards */}
          <section>
            <SectionHeading title="Selected Projects" />
            <div className="mt-[2.8mm] grid grid-cols-1 gap-[2.8mm] sm:grid-cols-2 print:grid-cols-2">
              {data.projects.map((project) => (
                <article
                  key={project.id}
                  className="flex break-inside-avoid flex-col justify-between gap-[1.8mm] rounded-[6px] border border-[#E4E4E7] bg-[#FAFAFA]/70 px-[3.4mm] py-[3mm]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-1.5">
                      <h3 className="text-[8.8pt] font-bold leading-[1.2] tracking-[-0.02em] text-[#09090B]">
                        {project.name}
                      </h3>
                      {project.url && (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 text-[#0D9488] transition-colors hover:text-[#0F766E]"
                          title={project.urlLabel || 'Open project'}
                          aria-label={`Open ${project.name}`}
                        >
                          <ExternalLink className="h-[9.5px] w-[9.5px]" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                    <p className="mt-[0.5mm] text-[6.8pt] text-[#71717A]">{project.subtitle}</p>
                    {isBrief ? (
                      <p className="mt-[1.6mm] text-[7.5pt] leading-[1.42] text-[#3F3F46]">
                        {project.brief}
                      </p>
                    ) : (
                      <ul className="mt-[1.4mm] list-disc space-y-[0.7mm] pl-[3.2mm] text-[6.9pt] leading-[1.35] text-[#3F3F46] marker:text-[#0D9488]">
                        {project.bullets.map((bullet, i) => (
                          <li key={i}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-[2.5px] pt-[0.6mm]">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-[3px] border border-[#99F6E4] bg-[#F0FDFA] px-[4px] py-[1px] font-mono text-[5.8pt] leading-[1.2] text-[#0F766E]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Ultra-brief Hobbies */}
          {data.hobbies.length > 0 && (
            <section className="flex items-center justify-between gap-3 rounded-[6px] border border-[#E4E4E7] bg-white px-[3.6mm] py-[2.4mm]">
              <h2 className="shrink-0 font-mono text-[6.6pt] font-medium uppercase tracking-[0.09em] text-[#0D9488]">
                Hobbies
              </h2>
              <p className="text-right text-[7.8pt] font-medium text-[#3F3F46]">
                {data.hobbies.join(' · ')}
              </p>
            </section>
          )}

          {/* Modern Explore Portfolio Card */}
          {portfolio && isRealLink(portfolio) && (
            <a
              href={normalizeUrl(portfolio.href || portfolio.value)}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex break-inside-avoid items-center justify-between gap-4 rounded-[8px] border border-[#27272A] bg-[#18181B] px-[4.8mm] py-[3.8mm] text-white transition-colors hover:border-[#0D9488]"
            >
              <div>
                <p className="font-mono text-[6.1pt] uppercase tracking-[0.11em] text-[#2DD4BF]">
                  Explore More
                </p>
                <p className="mt-[0.7mm] text-[10pt] font-bold tracking-[-0.02em] text-white">
                  Want to explore my work?
                </p>
                <p className="mt-[0.4mm] text-[7.3pt] text-[#A1A1AA]">
                  View live apps, demos, and source code on my portfolio.
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[5px] bg-[#0D9488] px-[3.2mm] py-[1.8mm] font-mono text-[6.8pt] font-medium text-white transition-colors group-hover:bg-[#14B8A6]">
                {portfolio.value.trim()}
                <ExternalLink className="h-[9px] w-[9px]" aria-hidden="true" />
              </span>
            </a>
          )}
        </div>

        {/* Clean footer anchor */}
        <footer className="mt-[4mm] flex items-center justify-between border-t border-[#E4E4E7] pt-[2.5mm] text-[6.9pt] text-[#71717A]">
          <span>{data.targetRole}</span>
          <a
            href="https://omariba.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[6.2pt] font-medium tracking-[0.14em] text-[#71717A] transition-colors hover:text-[#0D9488]"
          >
            BY FELIX
          </a>
          <span>{data.location}</span>
        </footer>
      </div>
    </article>
  );
}

/**
 * 2. Canva Studio Minimal (Airy All-White Editorial Layout)
 */
function StudioMinimalTemplate({
  data,
  density,
  onEditField,
}: Omit<ResumePaperProps, 'layout'>) {
  const emailValue = data.email.trim();
  const phoneValue = data.phone.trim();
  const visibleLinks = data.links.filter((l) => l.showInHeader && l.value.trim());
  const isBrief = density === 'brief';

  return (
    <article
      className="resume-paper mx-auto flex flex-col justify-between border-t-[3px] border-t-[#0D9488] px-[15mm] py-[13mm] sm:rounded-[4px]"
      aria-label={`${data.name} Studio Minimal Resume`}
    >
      <div className="flex flex-col gap-[6mm]">
        {/* Bold Masthead */}
        <header className="border-b border-[#E4E4E7] pb-[4.5mm]">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-[3.6mm]">
              {data.avatarUrl && (
                <img
                  src={data.avatarUrl}
                  alt={data.name}
                  className="h-[15mm] w-[15mm] shrink-0 rounded-full border border-[#0D9488]/40 object-cover object-top"
                />
              )}
              <div>
                <h1 className="text-[22pt] font-bold leading-[1.04] tracking-[-0.035em] text-[#09090B]">
                  {data.name}
                </h1>
                <p className="mt-[1.4mm] text-[9.4pt] font-medium text-[#0D9488]">{data.title}</p>
              </div>
            </div>
            <span className="shrink-0 whitespace-nowrap font-mono text-[6.8pt] text-[#52525B]">
              {data.targetRole}
            </span>
          </div>

          <div className="mt-[3mm] flex flex-wrap items-center gap-x-3 gap-y-1 text-[7.6pt] text-[#52525B]">
            <span>{data.location}</span>
            <Sep />
            {emailValue ? (
              <a href={`mailto:${emailValue}`} className="hover:text-[#0D9488]">
                {emailValue}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onEditField?.('contact')}
                className="text-[#71717A] hover:text-[#0D9488]"
              >
                [Email Address]
              </button>
            )}
            <Sep />
            {phoneValue ? (
              <a
                href={`tel:${phoneValue.replace(/[^+\d]/g, '')}`}
                className="font-mono text-[7.2pt] hover:text-[#0D9488]"
              >
                {phoneValue}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onEditField?.('contact')}
                className="text-[#71717A] hover:text-[#0D9488]"
              >
                [Phone Number]
              </button>
            )}
            {visibleLinks.map((link) => {
              const real = isRealLink(link);
              const href = real ? normalizeUrl(link.href || link.value) : '';
              return (
                <span key={link.id} className="inline-flex items-center gap-3">
                  <Sep />
                  {real && href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 hover:text-[#0D9488] hover:underline ${
                        link.id === 'portfolio'
                          ? 'font-mono text-[7.2pt] font-medium text-[#0F766E] underline decoration-[#0D9488]/40 underline-offset-2'
                          : ''
                      }`}
                    >
                      <span>{link.value.trim()}</span>
                      <ExternalLink className="h-[8.5px] w-[8.5px] text-[#0D9488]" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onEditField?.('links')}
                      className="text-[#71717A] hover:text-[#0D9488]"
                    >
                      {link.label}: {link.value.trim()}
                    </button>
                  )}
                </span>
              );
            })}
          </div>
        </header>

        {/* Summary */}
        <p
          className={`leading-[1.58] text-[#52525B] ${
            isBrief ? 'text-[9.6pt]' : 'text-[8.4pt]'
          }`}
        >
          {isBrief ? data.briefSummary : data.summary}
        </p>

        {/* Clean 2-col Skills + Education strip */}
        <section className="grid grid-cols-1 gap-[6mm] border-y border-[#E4E4E7] py-[3.8mm] sm:grid-cols-[1.85fr_1fr] print:grid-cols-[1.85fr_1fr]">
          <div>
            <h2 className="mb-[2mm] font-mono text-[6.6pt] font-medium uppercase tracking-[0.1em] text-[#0D9488]">
              Core Skills
            </h2>
            <div className="grid grid-cols-1 gap-x-[4mm] gap-y-[1.8mm] sm:grid-cols-2 print:grid-cols-2">
              {data.skills.map((g) => (
                <div key={g.id}>
                  <span className="text-[7.1pt] font-semibold text-[#09090B]">{g.category}: </span>
                  <span className="text-[6.85pt] leading-[1.38] text-[#52525B]">
                    {g.items.join(', ')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-[3mm]">
            <div>
              <h2 className="mb-[2.2mm] font-mono text-[6.8pt] font-medium uppercase tracking-[0.1em] text-[#0D9488]">
                Education
              </h2>
              <p className="text-[8.2pt] font-bold text-[#09090B]">{data.education.degree}</p>
              <p className="mt-[0.6mm] text-[7.5pt] text-[#52525B]">
                {data.education.institution}
                {data.education.expectedGraduation ? ` · ${data.education.expectedGraduation}` : ''}
              </p>
            </div>
            <div>
              <h2 className="mb-[1.2mm] font-mono text-[6.8pt] font-medium uppercase tracking-[0.1em] text-[#0D9488]">
                Languages
              </h2>
              <p className="text-[7.6pt] text-[#09090B]">{data.languages.join(' · ')}</p>
            </div>
            {data.references && (
              <div>
                <h2 className="mb-[1mm] font-mono text-[6.8pt] font-medium uppercase tracking-[0.1em] text-[#0D9488]">
                  References
                </h2>
                <p className="text-[7.4pt] text-[#52525B]">{data.references}</p>
              </div>
            )}
          </div>
        </section>

        {/* Key Projects — Modern Cards */}
        <section>
          <h2 className="mb-[2.8mm] font-mono text-[6.8pt] font-medium uppercase tracking-[0.1em] text-[#0D9488]">
            Selected Projects
          </h2>
          <div className="grid grid-cols-1 gap-[2.8mm] sm:grid-cols-2 print:grid-cols-2">
            {data.projects.map((project) => (
              <article
                key={project.id}
                className="flex break-inside-avoid flex-col justify-between gap-[1.8mm] rounded-[6px] border border-[#E4E4E7] bg-[#FAFAFA]/60 px-[3.6mm] py-[3mm]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[9.2pt] font-bold tracking-[-0.02em] text-[#09090B]">
                      {project.name}
                    </h3>
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[6.1pt] text-[#0D9488] underline decoration-[#0D9488]/35 underline-offset-2"
                      >
                        {project.urlLabel || 'View'}
                        <ExternalLink className="h-[7.5px] w-[7.5px]" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  <p className="mt-[0.4mm] text-[7pt] text-[#71717A]">{project.subtitle}</p>
                  {isBrief ? (
                    <p className="mt-[1.5mm] text-[7.8pt] leading-[1.45] text-[#3F3F46]">
                      {project.brief}
                    </p>
                  ) : (
                    <ul className="mt-[1.4mm] list-disc space-y-[0.7mm] pl-[3.3mm] text-[7.1pt] leading-[1.36] text-[#3F3F46] marker:text-[#0D9488]">
                      {project.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <p className="font-mono text-[6.1pt] text-[#0F766E]">
                  {project.stack.join(' · ')}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Brief Hobbies + Explore Portfolio Card */}
        <div className="flex flex-col gap-[3mm]">
          {data.hobbies.length > 0 && (
            <div className="flex items-center justify-between gap-3 border-t border-[#E4E4E7] pt-[3mm] text-[7.6pt]">
              <span className="font-mono text-[6.6pt] uppercase tracking-[0.1em] text-[#0D9488]">
                Hobbies
              </span>
              <span className="text-[#3F3F46]">{data.hobbies.join(' · ')}</span>
            </div>
          )}

          {data.links.find((l) => l.id === 'portfolio' && isRealLink(l)) && (() => {
            const pf = data.links.find((l) => l.id === 'portfolio')!;
            return (
              <a
                href={normalizeUrl(pf.href || pf.value)}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex break-inside-avoid items-center justify-between gap-4 rounded-[8px] border border-[#27272A] bg-[#18181B] px-[4.8mm] py-[3.5mm] text-white transition-colors hover:border-[#0D9488]"
              >
                <div>
                  <p className="text-[9.6pt] font-bold tracking-[-0.02em] text-white">
                    Want to explore my work?
                  </p>
                  <p className="mt-[0.3mm] text-[7.2pt] text-[#A1A1AA]">
                    See live demos, apps, and code on my portfolio.
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[5px] bg-[#0D9488] px-[3.2mm] py-[1.8mm] font-mono text-[6.8pt] font-medium text-white transition-colors group-hover:bg-[#14B8A6]">
                  {pf.value.trim()}
                  <ExternalLink className="h-[9px] w-[9px]" aria-hidden="true" />
                </span>
              </a>
            );
          })()}
        </div>
      </div>
      <div className="mt-[3mm] text-center">
        <a
          href="https://omariba.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[6.1pt] font-medium tracking-[0.14em] text-[#71717A] transition-colors hover:text-[#0D9488]"
        >
          BY FELIX
        </a>
      </div>
    </article>
  );
}

/**
 * 3. Vercel Bento / Classic ATS Layouts
 */
function BentoOrClassicTemplate({
  data,
  layout,
  density,
  onEditField,
}: ResumePaperProps) {
  const isClassic = layout === 'classic';
  const isBrief = density === 'brief';
  const emailValue = data.email.trim();
  const phoneValue = data.phone.trim();
  const visibleLinks = data.links.filter((l) => l.showInHeader && l.value.trim());

  return (
    <article
      className="resume-paper mx-auto flex flex-col justify-between gap-[4.2mm] px-[13mm] py-[11mm] sm:rounded-[4px]"
      aria-label={`${data.name} Resume`}
    >
      <header className="border-b border-[#E4E4E7] pb-[4.2mm]">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-[3.4mm]">
            {data.avatarUrl && (
              <img
                src={data.avatarUrl}
                alt={data.name}
                className="h-[14mm] w-[14mm] shrink-0 rounded-full border border-[#0D9488]/40 object-cover object-top"
              />
            )}
            <div>
              <h1 className="text-[19.8pt] font-bold leading-[1.06] tracking-[-0.03em] text-[#09090B]">
                {data.name}
              </h1>
              <p className="mt-[1.4mm] text-[8.9pt] font-medium tracking-[-0.01em] text-[#0D9488]">
                {data.title}
              </p>
            </div>
          </div>
          <span className="mt-0.5 inline-block shrink-0 whitespace-nowrap rounded-[4px] border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[6.7pt] text-[#52525B]">
            {data.targetRole}
          </span>
        </div>

        <div className="mt-[3mm] flex flex-wrap items-center gap-x-4 gap-y-1 text-[7.9pt] text-[#52525B]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-[11px] w-[11px] shrink-0 text-[#0D9488]" aria-hidden="true" />
            {data.location}
          </span>
          {emailValue ? (
            <a href={`mailto:${emailValue}`} className="inline-flex items-center gap-1.5 hover:text-[#0D9488]">
              <Mail className="h-[11px] w-[11px] shrink-0 text-[#0D9488]" aria-hidden="true" />
              {emailValue}
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onEditField?.('contact')}
              className="inline-flex items-center gap-1.5 text-[#71717A] hover:text-[#0D9488]"
            >
              <Mail className="h-[11px] w-[11px] shrink-0 text-[#0D9488]" aria-hidden="true" />
              <span>[Email Address]</span>
            </button>
          )}
          {phoneValue ? (
            <a
              href={`tel:${phoneValue.replace(/[^+\d]/g, '')}`}
              className="inline-flex items-center gap-1.5 font-mono text-[7.5pt] hover:text-[#0D9488]"
            >
              <Phone className="h-[11px] w-[11px] shrink-0 text-[#0D9488]" aria-hidden="true" />
              {phoneValue}
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onEditField?.('contact')}
              className="inline-flex items-center gap-1.5 text-[#71717A] hover:text-[#0D9488]"
            >
              <Phone className="h-[11px] w-[11px] shrink-0 text-[#0D9488]" aria-hidden="true" />
              <span>[Phone Number]</span>
            </button>
          )}
        </div>

        <div className="mt-[2.2mm] flex flex-wrap items-center gap-x-3.5 gap-y-1 font-mono text-[6.8pt]">
          {visibleLinks.map((link) => {
            const real = isRealLink(link);
            const href = real ? normalizeUrl(link.href || link.value) : '';
            const isPortfolio = link.id === 'portfolio';

            if (real && href) {
              return (
                <a
                  key={link.id}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 transition-colors hover:text-[#0D9488] hover:underline ${
                    isPortfolio
                      ? 'font-medium text-[#0F766E] underline decoration-[#0D9488]/40 underline-offset-2'
                      : 'text-[#52525B]'
                  }`}
                >
                  <span className="font-medium text-[#09090B]">{link.label}:</span>
                  <span>{link.value.trim()}</span>
                  <ExternalLink className="h-[8.5px] w-[8.5px] shrink-0 text-[#0D9488]" aria-hidden="true" />
                </a>
              );
            }

            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onEditField?.('links')}
                className="inline-flex items-center gap-1 text-[#71717A] hover:text-[#0D9488]"
              >
                <span className="font-medium text-[#09090B]">{link.label}:</span>
                <span>{link.value.trim()}</span>
              </button>
            );
          })}
        </div>
      </header>

      <section className="flex flex-col gap-[2mm]">
        <SectionHeading title="Profile" />
        <p className={`leading-[1.5] text-[#52525B] ${isBrief ? 'text-[8.9pt]' : 'text-[8.2pt]'}`}>
          {isBrief ? data.briefSummary : data.summary}
        </p>
      </section>

      <section className="flex flex-col gap-[2.2mm]">
        <SectionHeading title="Core Technical Skills" />
        {isClassic ? (
          <div className="flex flex-col gap-[1.8mm]">
            {data.skills.map((group) => (
              <div
                key={group.id}
                className="grid grid-cols-[140px_1fr] items-baseline gap-2 border-b border-[#F4F4F5] pb-[1.5mm] last:border-b-0 last:pb-0"
              >
                <h3 className="text-[7.4pt] font-semibold text-[#09090B]">{group.category}</h3>
                <p className="text-[7.3pt] leading-[1.38] text-[#3F3F46]">{group.items.join(' · ')}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-[2.6mm] sm:grid-cols-3 print:grid-cols-3">
            {data.skills.map((group) => (
              <div key={group.id} className="rounded-[5px] border border-[#E4E4E7] bg-[#FAFAFA] px-[3mm] py-[2.6mm]">
                <h3 className="mb-[1.6mm] text-[7.3pt] font-semibold text-[#09090B]">{group.category}</h3>
                <div className="flex flex-wrap gap-[3px]">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-[3px] border border-[#E4E4E7] bg-white px-[4.5px] py-[1.5px] font-mono text-[6.2pt] leading-[1.25] text-[#27272A]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-[2.2mm]">
        <SectionHeading title="Key Projects" />
        {isClassic ? (
          <div className={`flex flex-col ${isBrief ? 'gap-[3.8mm]' : 'gap-[3mm]'}`}>
            {data.projects.map((project) => (
              <article
                key={project.id}
                className="break-inside-avoid border-b border-[#F4F4F5] pb-[2.6mm] last:border-b-0 last:pb-0"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <h3 className="text-[8.8pt] font-bold tracking-[-0.015em] text-[#09090B]">
                      {project.name}
                    </h3>
                    <span className="text-[7.2pt] text-[#71717A]">{project.subtitle}</span>
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 font-mono text-[6.3pt] text-[#0D9488] underline decoration-[#0D9488]/35 underline-offset-2"
                      >
                        {project.urlLabel || 'View'}
                      </a>
                    )}
                  </div>
                  <span className="font-mono text-[6.4pt] text-[#0F766E]">{project.stack.join(' · ')}</span>
                </div>
                {isBrief ? (
                  <p className="mt-[1.1mm] text-[8pt] leading-[1.44] text-[#3F3F46]">{project.brief}</p>
                ) : (
                  <ul className="mt-[1.3mm] list-disc space-y-[1mm] pl-[3.6mm] text-[7.4pt] leading-[1.38] text-[#3F3F46] marker:text-[#0D9488]">
                    {project.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-[2.8mm] sm:grid-cols-2 print:grid-cols-2">
            {data.projects.map((project) => (
              <article
                key={project.id}
                className="flex break-inside-avoid flex-col gap-[2mm] rounded-[5px] border border-[#E4E4E7] bg-white px-[3.5mm] py-[3.2mm]"
              >
                <div className="flex flex-col gap-[1.3mm]">
                  <div>
                    <h3 className="text-[8.9pt] font-bold leading-[1.18] tracking-[-0.015em] text-[#09090B]">
                      {project.name}
                    </h3>
                    <p className="mt-[0.5mm] flex flex-wrap items-center gap-x-1.5 text-[7.1pt] text-[#71717A]">
                      <span>{project.subtitle}</span>
                      {project.url && (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 font-mono text-[6.1pt] text-[#0D9488] underline decoration-[#0D9488]/35 underline-offset-2"
                        >
                          {project.urlLabel || 'Link'}
                        </a>
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-[3px]">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-[3px] border border-[#99F6E4] bg-[#F0FDFA] px-[4.5px] py-[1px] font-mono text-[6.1pt] leading-[1.25] text-[#0F766E]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                {isBrief ? (
                  <p className="text-[8pt] leading-[1.46] text-[#3F3F46]">{project.brief}</p>
                ) : (
                  <ul className="list-disc space-y-[1mm] pl-[3.4mm] text-[7.35pt] leading-[1.38] text-[#3F3F46] marker:text-[#0D9488]">
                    {project.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Brief Hobbies + Explore Portfolio Card */}
      {data.hobbies.length > 0 && (
        <div className="flex items-center justify-between gap-3 rounded-[5px] border border-[#E4E4E7] bg-white px-[3.5mm] py-[2mm] text-[7.4pt]">
          <span className="font-mono text-[6.4pt] font-medium uppercase tracking-[0.09em] text-[#0D9488]">
            Hobbies
          </span>
          <span className="text-[#3F3F46]">{data.hobbies.join(' · ')}</span>
        </div>
      )}

      {data.links.find((l) => l.id === 'portfolio' && isRealLink(l)) && (() => {
        const pf = data.links.find((l) => l.id === 'portfolio')!;
        return (
          <a
            href={normalizeUrl(pf.href || pf.value)}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex break-inside-avoid items-center justify-between gap-4 rounded-[6px] border border-[#27272A] bg-[#18181B] px-[4mm] py-[2.8mm] text-white transition-colors hover:border-[#0D9488]"
          >
            <div>
              <p className="text-[8.6pt] font-bold tracking-[-0.015em] text-white">
                Want to explore my work?
              </p>
              <p className="text-[6.8pt] text-[#A1A1AA]">
                Explore live apps, demos & source code on my portfolio.
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-[4px] bg-[#0D9488] px-[2.8mm] py-[1.4mm] font-mono text-[6.4pt] font-medium text-white group-hover:bg-[#14B8A6]">
              {pf.value.trim()}
              <ExternalLink className="h-[8px] w-[8px]" aria-hidden="true" />
            </span>
          </a>
        );
      })()}

      <section className="mt-auto grid grid-cols-1 gap-[2.6mm] sm:grid-cols-[1.65fr_1fr] print:grid-cols-[1.65fr_1fr]">
        <div className="rounded-[5px] border border-[#E4E4E7] bg-[#FAFAFA] px-[3.5mm] py-[2.9mm]">
          <h2 className="mb-[1.6mm] font-mono text-[6.9pt] font-medium uppercase tracking-[0.09em] text-[#0D9488]">
            Education
          </h2>
          <p className="text-[8.5pt] font-bold leading-[1.25] text-[#09090B]">
            {data.education.degree}
          </p>
          <p className="mt-[0.6mm] text-[7.7pt] text-[#52525B]">{data.education.institution}</p>
          {data.education.expectedGraduation && (
            <p className="mt-[0.6mm] font-mono text-[6.8pt] tabular-nums text-[#0D9488]">
              {data.education.expectedGraduation}
            </p>
          )}
          {data.references && (
            <p className="mt-[1.4mm] text-[7pt] text-[#71717A]">
              References: {data.references}
            </p>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-[5px] border border-[#E4E4E7] bg-[#FAFAFA] px-[3.5mm] py-[2.9mm]">
          <div>
            <h2 className="mb-[1.6mm] font-mono text-[6.9pt] font-medium uppercase tracking-[0.09em] text-[#0D9488]">
              Languages
            </h2>
            <div className="flex flex-wrap gap-[4px]">
              {data.languages.map((lang) => (
                <span
                  key={lang}
                  className="rounded-[3px] border border-[#E4E4E7] bg-white px-[5px] py-[1.5px] font-mono text-[6.6pt] text-[#09090B]"
                >
                  {lang}
                </span>
              ))}
            </div>
          </div>
          <p className="mt-[2mm] text-[7pt] text-[#71717A]">Based in {data.location}</p>
        </div>
      </section>
      <div className="text-center">
        <a
          href="https://omariba.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[6.1pt] font-medium tracking-[0.14em] text-[#71717A] transition-colors hover:text-[#0D9488]"
        >
          BY FELIX
        </a>
      </div>
    </article>
  );
}

function SidebarHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-[2.2mm]">
      <h2 className="font-mono text-[6.5pt] font-medium uppercase tracking-[0.12em] text-[#2DD4BF]">
        {children}
      </h2>
      <div className="mt-[1.2mm] h-px w-full bg-[#3F3F46]" aria-hidden="true" />
    </div>
  );
}

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <h2 className="shrink-0 whitespace-nowrap font-mono text-[7.1pt] font-medium uppercase tracking-[0.09em] text-[#0D9488]">
        {title}
      </h2>
      <span className="h-px flex-1 bg-[#E4E4E7]" aria-hidden="true" />
    </div>
  );
}

function Sep() {
  return (
    <span className="text-[#D4D4D8]" aria-hidden="true">
      ·
    </span>
  );
}
