import type { Metadata } from 'next';
import ServiceLandingPage, { type ServicePageContent } from '../components/ServiceLandingPage';
import { SITE_URL } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'Business Website Design & Development | MifiTech',
  description: 'MifiTech designs and develops responsive business websites that explain your services, build trust and turn visitors into enquiries. Working with businesses worldwide.',
  alternates: { canonical: '/website-design' },
  openGraph: { title: 'Business Website Design & Development | MifiTech', description: 'Strategic, responsive websites built to help businesses communicate clearly and grow online.', type: 'website' },
};

const page: ServicePageContent = {
  eyebrow: 'BUSINESS WEBSITES / DESIGN & DEVELOPMENT',
  title: 'A business website designed to move your work forward.',
  intro: 'Your website is often the first serious interaction someone has with your business. MifiTech plans, designs and develops responsive websites that make your offer clear, establish confidence and help customers take the next step — whether they are discovering you locally or from another part of the world.',
  previewLabel: 'MIFITECH / BUSINESS WEBSITE',
  previewTitle: 'Make your value clear at a glance.',
  previewText: 'A considered digital presence, with useful content and a clear path to action.',
  outcomes: [
    { title: 'A clear business story', body: 'Explain what you do, who you help and what makes your service relevant to the people you want to reach.' },
    { title: 'Responsive, considered design', body: 'Create a consistent experience across phones, tablets and desktop screens, with accessible layouts and intuitive navigation.' },
    { title: 'Purposeful page structure', body: 'Organise home, about, service, portfolio, FAQ and contact content around real customer questions.' },
    { title: 'Useful conversion paths', body: 'Help visitors call, message, book, request a quote or complete another meaningful action.' },
    { title: 'Search-ready foundations', body: 'Build around descriptive metadata, crawlable content, internal links, performance and structured information where appropriate.' },
    { title: 'A platform that can evolve', body: 'Leave room for new services, locations, articles, integrations and functionality as your business develops.' },
  ],
  process: [
    { title: 'Discover', body: 'Understand your business, audience, competitors, goals and the actions the website should support.' },
    { title: 'Plan', body: 'Agree the sitemap, content responsibilities, design direction, functionality, delivery milestones and project scope.' },
    { title: 'Design and develop', body: 'Build the agreed experience and test key pages, forms, navigation and responsive behaviour.' },
    { title: 'Launch and support', body: 'Prepare the domain and hosting, complete launch checks and hand over access with an agreed route for future support.' },
  ],
  faqs: [
    { question: 'Does MifiTech work with businesses outside Nigeria?', answer: 'Yes. MifiTech works with businesses in Nigeria and can discuss projects for organisations in other countries. Project scope, communication, time zones and any local requirements are agreed before work begins.' },
    { question: 'What types of business websites can you create?', answer: 'Projects can include company websites, professional service websites, landing pages, portfolio sites, ecommerce experiences and websites for specific industries.' },
    { question: 'Will my website be mobile-friendly?', answer: 'Responsive behaviour is part of the design and testing process, including navigation, readability, forms and important customer actions on smaller screens.' },
    { question: 'Can you improve an existing website?', answer: 'Yes. We can review an existing site and discuss redesign, content structure, performance, technical improvements or a rebuild where that is the better option.' },
    { question: 'How is a website project priced?', answer: 'Pricing depends on the number of page templates, content needs, design complexity, integrations and functionality. MifiTech confirms requirements and scope before preparing a proposal.' },
  ],
  related: [
    { label: 'E-commerce website development', href: '/ecommerce-website-development', description: 'Plan a product catalogue, checkout and online order experience.' },
    { label: 'Custom web application development', href: '/web-application-development', description: 'Explore portals, dashboards and workflow-driven applications.' },
    { label: 'Website design in Nigeria', href: '/website-design-nigeria', description: 'Read about website projects for Nigerian businesses.' },
    { label: 'Website vs web application', href: '/blog/website-vs-web-application-what-businesses-need', description: 'Understand which kind of digital product fits your needs.' },
  ],
};

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Business website design and development',
  serviceType: 'Website design and development',
  provider: { '@type': 'Organization', name: 'MifiTech', url: SITE_URL },
  areaServed: 'Worldwide',
  url: SITE_URL + '/website-design',
};

export default function WebsiteDesignPage() {
  return <><ServiceLandingPage page={page} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} /></>;
}
