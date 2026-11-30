import type { Metadata } from 'next';
import ServiceLandingPage, { type ServicePageContent } from '../components/ServiceLandingPage';
import { SITE_URL } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'Business Management Software Development | MifiTech',
  description: 'MifiTech builds business management software for organisations worldwide, connecting inventory, sales, customers, staff, expenses and operational reporting.',
  alternates: { canonical: '/business-management-software' },
  openGraph: {
    title: 'Business Management Software Development | MifiTech',
    description: 'Connected software for inventory, sales, staff, customers and everyday business operations.',
    type: 'website',
  },
};

const page: ServicePageContent = {
  eyebrow: 'BUSINESS SOFTWARE / OPERATIONS / DIGITAL SYSTEMS',
  title: 'Business management software shaped around how your team works.',
  intro: 'When sales, stock, expenses, customer records and staff tasks live in separate places, it becomes harder to understand the whole business. MifiTech plans and develops business management software that brings the workflows your organisation relies on into one practical, connected system.',
  previewLabel: 'MIFITECH / BUSINESS OPERATIONS',
  previewTitle: 'See the work. Manage the day.',
  previewText: 'Connected records and practical tools for the people responsible for daily operations.',
  outcomes: [
    { title: 'Inventory and stock control', body: 'Organise products, quantities, stock movements and adjustments so authorised users can understand what is available and what needs attention.' },
    { title: 'Sales and transaction records', body: 'Capture sales, orders and transaction details in a consistent workflow that owners and relevant staff can review.' },
    { title: 'Staff accounts and permissions', body: 'Create role-based workspaces with access to the modules and actions appropriate to each person’s responsibilities.' },
    { title: 'Customers, debts and expenses', body: 'Keep customer records and agreed financial or operational entries organised instead of scattered across notebooks and disconnected files.' },
    { title: 'Consignment and wastage workflows', body: 'Where relevant to the business, record consignment stock, wastage and other stock movements with a clear history.' },
    { title: 'Dashboards and reporting', body: 'Bring useful operational summaries into clear views for owners and managers, based on the information captured by the system.' },
  ],
  process: [
    { title: 'Understand the operation', body: 'Review how the business handles stock, sales, customers, staff, expenses and reporting today, including the tasks that cause delays or repeated work.' },
    { title: 'Define roles and workflows', body: 'Agree who uses the system, what each role can do, which records are needed and what the first release must cover.' },
    { title: 'Build and validate', body: 'Develop the agreed modules and test important tasks, permissions, mobile layouts and realistic day-to-day scenarios.' },
    { title: 'Launch and improve', body: 'Prepare the system for use, hand over the agreed workflows and plan future improvements around real operating needs.' },
  ],
  faqs: [
    { question: 'What can business management software include?', answer: 'Depending on the organisation, it can include inventory, sales, orders, customers, staff accounts, expenses, debts, consignment, wastage and reporting. The modules are selected during project discovery.' },
    { question: 'Can the software be tailored to my industry?', answer: 'Yes. Retail, wholesale, distribution and service businesses have different processes. MifiTech scopes the system around your products, users, approvals and everyday tasks.' },
    { question: 'Can staff have different permissions from owners?', answer: 'Yes. Role-based access can separate owner, manager and staff capabilities, including which records users can view, create or update.' },
    { question: 'Can the system work on phones and computers?', answer: 'A responsive browser-based system can support the agreed workflows across phones, tablets and desktop computers, subject to the project requirements.' },
    { question: 'Can it be used by a business in another country?', answer: 'Yes. Projects can be planned for organisations in different markets. Currency, tax, language, privacy, hosting and local regulatory needs should be reviewed during discovery.' },
    { question: 'How much does custom business software cost?', answer: 'Pricing depends on modules, workflows, user roles, integrations, data migration and reporting. MifiTech defines the scope with you before preparing a proposal.' },
  ],
  related: [
    { label: 'Inventory management software', href: '/inventory-management-software', description: 'Explore stock control, movement history and staff permissions.' },
    { label: 'Garrison Market case study', href: '/projects/garrison-market', description: 'Explore an inventory and business operations product built for owners and staff.' },
    { label: 'Custom web applications', href: '/web-application-development', description: 'See how portals, dashboards and browser-based systems are developed.' },
    { label: 'E-commerce website development', href: '/ecommerce-website-development', description: 'Connect an online sales channel with catalogue and order workflows.' },
    { label: 'Business software in Nigeria', href: '/business-management-software-nigeria', description: 'Read about business management software for Nigerian organisations.' },
  ],
};

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Business management software development',
  serviceType: 'Business management software development',
  provider: { '@type': 'Organization', name: 'MifiTech', url: SITE_URL },
  areaServed: 'Worldwide',
  url: SITE_URL + '/business-management-software',
};

export default function BusinessManagementSoftwarePage() {
  return <><ServiceLandingPage page={page} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} /></>;
}
