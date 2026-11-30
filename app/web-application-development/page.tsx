import type { Metadata } from 'next';
import ServiceLandingPage, { type ServicePageContent } from '../components/ServiceLandingPage';
import { SITE_URL } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'Custom Web Application Development | MifiTech',
  description: 'MifiTech designs and develops custom web applications, customer portals, booking platforms, dashboards and business tools for teams worldwide.',
  alternates: { canonical: '/web-application-development' },
  openGraph: { title: 'Custom Web Application Development | MifiTech', description: 'Purpose-built browser-based applications for customer experiences and business workflows.', type: 'website' },
};

const page: ServicePageContent = {
  eyebrow: 'CUSTOM WEB APPLICATIONS / DIGITAL PRODUCTS',
  title: 'Custom web applications built around the work that matters.',
  intro: 'Give customers and teams a better way to complete important tasks. MifiTech plans and develops browser-based applications around your workflows, users, information and business goals, serving organisations in Nigeria and internationally.',
  previewLabel: 'MIFITECH / WEB APPLICATION',
  previewTitle: 'Your process, clearly connected.',
  previewText: 'Practical portals, dashboards and workflows designed for the people who use them.',
  outcomes: [
    { title: 'Customer and member portals', body: 'Give users secure access to relevant account information, documents, requests and service updates.' },
    { title: 'Booking and scheduling systems', body: 'Support service selection, availability, appointment requests, confirmations and staff scheduling.' },
    { title: 'Dashboards and reporting', body: 'Bring useful operational information and next actions into clear views for owners and teams.' },
    { title: 'Internal business tools', body: 'Replace repetitive manual steps with structured workflows for inventory, approvals, jobs and records.' },
    { title: 'Role-based access', body: 'Plan account types and permissions so each user can access only the records and actions appropriate to their role.' },
    { title: 'Integrations and data flows', body: 'Connect suitable external services and existing systems where documented APIs and access allow it.' },
  ],
  process: [
    { title: 'Map the workflow', body: 'Identify users, tasks, current workarounds, information requirements and the outcome the application must deliver.' },
    { title: 'Scope the first release', body: 'Agree essential screens, roles, permissions, data, integrations and measurable acceptance criteria.' },
    { title: 'Build and test', body: 'Develop the agreed application and validate key workflows, mobile layouts, access boundaries and error handling.' },
    { title: 'Launch and maintain', body: 'Prepare production access, hand over the agreed documentation and plan support, backups and future improvements.' },
  ],
  faqs: [
    { question: 'What kinds of web applications can MifiTech build?', answer: 'Examples include customer portals, booking systems, dashboards, inventory tools, staff workspaces and workflow applications. The final scope depends on the users and tasks involved.' },
    { question: 'Can the application be used internationally?', answer: 'The application can be made accessible online to users in the locations agreed for the project. Hosting, privacy, data residency, currency, language and regulatory requirements should be reviewed during planning.' },
    { question: 'Can it connect to other software?', answer: 'Integrations can be included where the external provider offers a suitable API and the required account access is available. Each integration is assessed for reliability, permissions and ongoing support.' },
    { question: 'Do users need to install an app?', answer: 'A web application is accessed through a browser and can be designed to work across phones, tablets and computers. A separate native mobile app is a different project decision.' },
    { question: 'How is a custom application priced?', answer: 'Cost depends on workflow complexity, user roles, security, integrations, data migration and reporting. MifiTech defines the requirements before preparing a proposal.' },
  ],
  related: [
    { label: 'Business management software', href: '/business-management-software-nigeria', description: 'Explore connected tools for sales, stock, staff and daily operations.' },
    { label: 'Custom application examples', href: '/blog/custom-web-application-examples-for-growing-businesses', description: 'See practical examples of portals, dashboards and booking systems.' },
    { label: 'Website vs web application', href: '/blog/website-vs-web-application-what-businesses-need', description: 'Choose the right digital product for your requirements.' },
    { label: 'Discuss your application', href: '/#contact', description: 'Tell MifiTech about the workflow you want to improve.' },
  ],
};

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Custom web application development',
  serviceType: 'Custom web application development',
  provider: { '@type': 'Organization', name: 'MifiTech', url: SITE_URL },
  areaServed: 'Worldwide',
  url: SITE_URL + '/web-application-development',
};

export default function WebApplicationDevelopmentPage() {
  return <><ServiceLandingPage page={page} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} /></>;
}
