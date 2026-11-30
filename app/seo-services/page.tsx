import type { Metadata } from 'next';
import ServiceLandingPage, { type ServicePageContent } from '../components/ServiceLandingPage';
import { SITE_URL } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'SEO Services & Search Visibility | MifiTech',
  description: 'MifiTech helps businesses strengthen technical SEO, useful website content, site structure and search visibility for customers in relevant markets worldwide.',
  alternates: { canonical: '/seo-services' },
  openGraph: { title: 'SEO Services & Search Visibility | MifiTech', description: 'Build a stronger search foundation with technical improvements, useful content and clear site architecture.', type: 'website' },
};

const page: ServicePageContent = {
  eyebrow: 'SEO / ORGANIC SEARCH / WEBSITE VISIBILITY',
  title: 'Make it easier for the right people to find your business.',
  intro: 'Search visibility is built through a clear website, useful information and sound technical foundations. MifiTech helps businesses improve how search engines discover, understand and present their pages, with work prioritised around their services, audiences and target markets.',
  previewLabel: 'MIFITECH / SEARCH VISIBILITY',
  previewTitle: 'Useful pages. Clear signals. Strong foundations.',
  previewText: 'An organised website that helps people and search systems understand what you offer.',
  outcomes: [
    { title: 'Technical SEO foundations', body: 'Review crawlability, indexation, canonical URLs, redirects, mobile experience and page performance.' },
    { title: 'Clear site architecture', body: 'Organise services, solutions, locations and supporting articles so visitors and crawlers can navigate related information.' },
    { title: 'Search-focused content', body: 'Create and improve pages that answer genuine customer questions instead of repeating keywords without useful substance.' },
    { title: 'On-page optimisation', body: 'Improve page titles, descriptions, headings, internal links, image context and structured data where relevant.' },
    { title: 'International and local intent', body: 'Align pages with the countries, regions, languages and customer needs a business actually serves.' },
    { title: 'Measurement and iteration', body: 'Use available search performance data to identify opportunities, monitor changes and decide what to improve next.' },
  ],
  process: [
    { title: 'Understand the opportunity', body: 'Review the business, services, target customers, current website and available search performance data.' },
    { title: 'Audit and prioritise', body: 'Identify technical and content issues, then separate critical fixes from longer-term growth opportunities.' },
    { title: 'Implement improvements', body: 'Improve page structure, metadata, internal linking, content and technical signals in a coordinated way.' },
    { title: 'Measure and refine', body: 'Monitor indexation and search performance, then refine priorities based on evidence rather than ranking guarantees.' },
  ],
  faqs: [
    { question: 'Can SEO guarantee a first-page ranking?', answer: 'No. Search engines control their ranking systems and results change over time. SEO work improves the quality and discoverability of a website, but no responsible provider can guarantee a specific position.' },
    { question: 'Does SEO work for businesses targeting several countries?', answer: 'Yes. International SEO needs a deliberate approach to market targeting, language, page relevance, site structure and any required regional versions.' },
    { question: 'How long does SEO take to show results?', answer: 'Timing varies with the website, competition, crawl and indexation status, content quality and the changes made. Progress should be evaluated over time using search and business data.' },
    { question: 'Can you work on a website built by another developer?', answer: 'Yes. We can assess the existing platform and access available, then recommend improvements that are practical for its technology and current setup.' },
    { question: 'Do you also create the website content?', answer: 'Content planning and page improvements can be included in the agreed scope. The process should be based on accurate business information and the questions customers need answered.' },
  ],
  related: [
    { label: 'Business website design', href: '/website-design', description: 'Build a clear, responsive website with search-ready foundations.' },
    { label: 'E-commerce website development', href: '/ecommerce-website-development', description: 'Create a discoverable online store and customer buying journey.' },
    { label: 'Custom web applications', href: '/web-application-development', description: 'Explore portals, dashboards and custom business workflows.' },
    { label: 'Website design cost in Nigeria', href: '/website-design-cost-nigeria', description: 'Understand the factors that shape a website project.' },
  ],
};

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Search engine optimisation services',
  serviceType: 'Search engine optimisation',
  provider: { '@type': 'Organization', name: 'MifiTech', url: SITE_URL },
  areaServed: 'Worldwide',
  url: SITE_URL + '/seo-services',
};

export default function SeoServicesPage() {
  return <><ServiceLandingPage page={page} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} /></>;
}
