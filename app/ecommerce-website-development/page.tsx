import type { Metadata } from 'next';
import ServiceLandingPage, { type ServicePageContent } from '../components/ServiceLandingPage';
import { SITE_URL } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'E-commerce Website Development | MifiTech',
  description: 'MifiTech builds ecommerce websites and online stores with product catalogues, checkout, payment integrations and order workflows for businesses worldwide.',
  alternates: { canonical: '/ecommerce-website-development' },
  openGraph: { title: 'E-commerce Website Development | MifiTech', description: 'Online stores designed around your products, customers, payments and fulfilment process.', type: 'website' },
};

const page: ServicePageContent = {
  eyebrow: 'E-COMMERCE / ONLINE STORES / DIGITAL COMMERCE',
  title: 'E-commerce websites that make it easier to browse and buy.',
  intro: 'Create a clear online shopping experience for customers wherever your business serves them. MifiTech designs and develops ecommerce websites around your catalogue, payment options, delivery model and the team responsible for fulfilling orders.',
  previewLabel: 'MIFITECH / ONLINE STORE',
  previewTitle: 'A better journey from browse to order.',
  previewText: 'Product discovery, clear checkout and practical tools for running the store.',
  outcomes: [
    { title: 'Product catalogues', body: 'Present products with clear descriptions, images, categories, pricing and selectable variations.' },
    { title: 'Search and discovery', body: 'Help customers find relevant products through understandable navigation, search and useful filters.' },
    { title: 'Cart and checkout', body: 'Create a straightforward order journey with clear totals, customer details and useful validation.' },
    { title: 'Payment integration', body: 'Assess payment providers based on supported markets, currencies, account approval and settlement requirements.' },
    { title: 'Order and fulfilment tools', body: 'Give staff a practical way to review orders, update statuses and coordinate delivery or collection.' },
    { title: 'Store management', body: 'Plan product, stock and order administration around the people responsible for keeping the catalogue accurate.' },
  ],
  process: [
    { title: 'Understand your selling model', body: 'Review products, customers, markets, payment preferences, delivery and the way orders are handled today.' },
    { title: 'Plan the customer journey', body: 'Agree catalogue structure, checkout, required integrations, policies and store administration.' },
    { title: 'Build and test', body: 'Develop the store and test product options, cart behaviour, payment states, notifications and mobile usability.' },
    { title: 'Launch with a clear handover', body: 'Confirm provider readiness, domain setup, content, store access and the steps for managing orders after launch.' },
  ],
  faqs: [
    { question: 'Can MifiTech build an online store for customers in different countries?', answer: 'Yes, an ecommerce project can be planned for the markets the business intends to serve. Currency, tax, shipping, payment-provider availability and local requirements must be confirmed for each target market.' },
    { question: 'Can I manage products and orders myself?', answer: 'Store administration can be included so authorised staff can manage agreed product and order tasks. The exact controls are defined during project scoping.' },
    { question: 'Which payment providers can be integrated?', answer: 'Provider selection depends on the countries served, supported currencies, business eligibility and available integrations. Account approval and settlement terms are determined by the provider.' },
    { question: 'Can delivery rates vary by location?', answer: 'Delivery rules can be planned around the fulfilment model, such as zones, flat rates, collection or manually confirmed delivery. Requirements should be agreed before development.' },
    { question: 'Can the store grow over time?', answer: 'Yes. A first release can focus on the essential catalogue and order journey, with additional markets, integrations and features prioritised as the business grows.' },
  ],
  related: [
    { label: 'E-commerce buying features', href: '/blog/ecommerce-website-features-that-help-customers-buy', description: 'Review the features that help customers complete an order.' },
    { label: 'Prepare for an online store', href: '/blog/how-to-prepare-for-an-ecommerce-website-in-nigeria', description: 'Organise products, payments and fulfilment before launch.' },
    { label: 'Business management software', href: '/business-management-software-nigeria', description: 'Connect online orders with stock and daily operations.' },
    { label: 'Discuss your online store', href: '/#contact', description: 'Share your products, markets and fulfilment requirements.' },
  ],
};

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'E-commerce website development',
  serviceType: 'E-commerce website development',
  provider: { '@type': 'Organization', name: 'MifiTech', url: SITE_URL },
  areaServed: 'Worldwide',
  url: SITE_URL + '/ecommerce-website-development',
};

export default function EcommerceWebsiteDevelopmentPage() {
  return <><ServiceLandingPage page={page} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} /></>;
}
