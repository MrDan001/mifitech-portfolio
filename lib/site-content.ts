import { db } from '@/lib/backend';
import { defaultSiteContent, type SiteContent } from './site-content-defaults';
import { localizeImages } from './stock-images';

export { defaultSiteContent };
export type { NavigationItem, ServiceItem, DemoItem, ProjectItem, StageItem, SiteContent } from './site-content-defaults';

export async function getSiteContent(): Promise<SiteContent> {
  try {
    const rows = await db<Array<{ value: Partial<SiteContent> }>>('site_settings?key=eq.content&select=value&limit=1');
    const saved = rows[0]?.value;
    if (!saved || typeof saved !== 'object') return localizeImages(defaultSiteContent);

    const savedSections: Partial<SiteContent['sections']> = saved.sections || {};
    const content: SiteContent = {
      ...defaultSiteContent,
      ...saved,
      hero: { ...defaultSiteContent.hero, ...(saved.hero || {}) },
      sections: {
        services: { ...defaultSiteContent.sections.services, ...(savedSections.services || {}) },
        demos: { ...defaultSiteContent.sections.demos, ...(savedSections.demos || {}) },
        work: { ...defaultSiteContent.sections.work, ...(savedSections.work || {}) },
        about: { ...defaultSiteContent.sections.about, ...(savedSections.about || {}) },
        process: { ...defaultSiteContent.sections.process, ...(savedSections.process || {}) },
        guide: { ...defaultSiteContent.sections.guide, ...(savedSections.guide || {}) },
        contact: { ...defaultSiteContent.sections.contact, ...(savedSections.contact || {}) },
      },
      footer: { ...defaultSiteContent.footer, ...(saved.footer || {}) },
      navigation: (() => {
        const links = Array.isArray(saved.navigation) ? saved.navigation : defaultSiteContent.navigation;
        return links.some((item) => item.href === '/blog') ? links : [...links, { label: 'Blog', href: '/blog' }];
      })(),
      services: Array.isArray(saved.services) ? saved.services : defaultSiteContent.services,
      demos: Array.isArray(saved.demos) ? saved.demos.map((demo) => ({ ...defaultSiteContent.demos.find((item) => item.slug === demo.slug), ...demo })) : defaultSiteContent.demos,
      projects: Array.isArray(saved.projects) ? saved.projects.map((project) => {
        const fallback = defaultSiteContent.projects.find((item) => item.slug === project.slug);
        // Refresh the original built-in Prestige Life RP case study once, but preserve any
        // case-study copy that an admin has subsequently edited in the CMS.
        const stalePrestigeStudy = project.slug === 'prestige-life-rp' &&
          project.caseStudy?.challenge === 'Create a public home for a roleplay community while giving its team a secure, accountable way to manage staff access and community operations.';
        const savedStudy = stalePrestigeStudy ? fallback?.caseStudy : project.caseStudy;
        const caseStudy = savedStudy || fallback?.caseStudy;
        return { ...fallback, ...project, ...(caseStudy ? { caseStudy: { ...(fallback?.caseStudy || {}), ...(savedStudy || {}), gallery: Array.isArray(savedStudy?.gallery) ? savedStudy.gallery : (fallback?.caseStudy?.gallery || []) } } : {}) };
      }) : defaultSiteContent.projects,
      guideArticle: { ...defaultSiteContent.guideArticle, ...(saved.guideArticle || {}) },
      studioProfile: { ...defaultSiteContent.studioProfile, ...(saved.studioProfile || {}), highlights: Array.isArray(saved.studioProfile?.highlights) ? saved.studioProfile.highlights : defaultSiteContent.studioProfile.highlights },
      guideSections: Array.isArray(saved.guideSections) ? saved.guideSections : defaultSiteContent.guideSections,
      trustPoints: Array.isArray(saved.trustPoints) ? saved.trustPoints : defaultSiteContent.trustPoints,
      faqs: Array.isArray(saved.faqs) ? saved.faqs : defaultSiteContent.faqs,
      testimonials: Array.isArray(saved.testimonials) ? saved.testimonials : defaultSiteContent.testimonials,
      stages: Array.isArray(saved.stages) ? saved.stages : defaultSiteContent.stages,
    };
    return localizeImages(content);
  } catch {
    return localizeImages(defaultSiteContent);
  }
}
