import type { Metadata } from 'next';
import ServiceLandingPage, { type ServicePageContent } from '../components/ServiceLandingPage';
import { SITE_URL } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'Inventory Management Software Development | MifiTech',
  description: 'MifiTech builds inventory management software for retailers and growing businesses, with stock records, movements, staff permissions, sales workflows and reporting.',
  alternates: { canonical: '/inventory-management-software' },
  openGraph: {
    title: 'Inventory Management Software Development | MifiTech',
    description: 'Practical inventory and stock-management systems for owners and teams.',
    type: 'website',
  },
};

const page: ServicePageContent = {
  eyebrow: 'INVENTORY / STOCK CONTROL / BUSINESS SOFTWARE',
  title: 'Inventory software that gives your team a clearer view of stock.',
  intro: 'When stock records are spread across notebooks, spreadsheets and messages, it is difficult to know what is available, what has moved and who made a change. MifiTech builds inventory management software around the products, people and stock workflows your business needs to manage.',
  previewLabel: 'MIFITECH / INVENTORY MANAGEMENT',
  previewTitle: 'Know what is in stock. Understand what moved.',
  previewText: 'A clearer operational view for owners, managers and staff.',
  outcomes: [
    { title: 'Product and stock records', body: 'Organise product details, categories, quantities and other stock information in a consistent workspace.' },
    { title: 'Stock movement history', body: 'Record agreed stock additions, removals, adjustments and transfers so authorised users can review what changed.' },
    { title: 'Staff roles and permissions', body: 'Separate owner, manager and staff access so each person can carry out only the actions assigned to their role.' },
    { title: 'Sales and stock workflows', body: 'Connect sales and order activity to inventory records where that workflow is part of the agreed system.' },
    { title: 'Low-stock visibility', body: 'Use agreed thresholds and summaries to help teams identify products that may need replenishment.' },
    { title: 'Operational reporting', body: 'Review stock levels and movement summaries that support everyday decisions, based on the records captured.' },
  ],
  process: [
    { title: 'Map how stock moves', body: 'Understand how products arrive, are stored, sold, transferred, adjusted or written off, and who is responsible for each action.' },
    { title: 'Define controls and roles', body: 'Agree which users can view, add, remove or adjust stock, and what history or approval steps are required.' },
    { title: 'Build around real tasks', body: 'Develop the product records, stock workflows and reporting views, then test them against realistic daily scenarios.' },
    { title: 'Launch with your team', body: 'Prepare the system, help users understand their workflows and plan improvements based on how the business operates.' },
  ],
  faqs: [
    { question: 'What does inventory management software do?', answer: 'It helps a business organise product records, quantities and stock movements. Depending on the project, it can also connect inventory to sales, orders, staff permissions and operational reports.' },
    { question: 'Can staff have different stock permissions?', answer: 'Yes. The system can define separate roles for owners, managers and staff, including who can add stock, record removals or adjustments, and view reports.' },
    { question: 'Can it track stock changes?', answer: 'Stock movement records can be included so authorised users can review agreed changes such as additions, sales, removals, transfers and adjustments.' },
    { question: 'Can inventory software work on a phone?', answer: 'A responsive browser-based system can be designed for supported stock tasks on phones, tablets and computers.' },
    { question: 'Can inventory be connected to sales and expenses?', answer: 'Yes, where those workflows are part of the project scope. Integrations and connected modules are planned around the business process rather than assumed.' },
    { question: 'Does MifiTech build inventory software for businesses outside Nigeria?', answer: 'Yes. MifiTech can work with organisations internationally. Local tax, currency, data protection, hosting and operational requirements are reviewed during project discovery.' },
  ],
  related: [
    { label: 'Garrison Market case study', href: '/projects/garrison-market', description: 'See MifiTech’s live inventory and business operations application.' },
    { label: 'Business management software', href: '/business-management-software', description: 'Explore connected workflows for sales, customers, staff and operations.' },
    { label: 'Custom web application development', href: '/web-application-development', description: 'Learn about dashboards, portals and purpose-built browser applications.' },
    { label: 'Discuss your inventory system', href: '/#contact', description: 'Describe your products, stock processes and team roles.' },
  ],
};

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Inventory management software development',
  serviceType: 'Inventory management software development',
  provider: { '@type': 'Organization', name: 'MifiTech', url: SITE_URL },
  areaServed: 'Worldwide',
  url: SITE_URL + '/inventory-management-software',
};

export default function InventoryManagementSoftwarePage() {
  return <><ServiceLandingPage page={page} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} /></>;
}
