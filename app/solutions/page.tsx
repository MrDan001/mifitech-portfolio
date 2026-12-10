import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Website Solutions by Industry | MifiTech',
  description: 'Practical website and digital solutions for restaurants, salons, online stores, clinics, property businesses and schools.',
};

const industries = [
  { number: '01', name: 'Restaurants & hospitality', slug: 'restaurant', detail: 'Menus, food photography, table enquiries and the details guests need before they visit.', focus: 'Menus · Reservations · Location' },
  { number: '02', name: 'Salons & beauty', slug: 'salon', detail: 'A polished home for your treatments, prices, portfolio and appointment requests.', focus: 'Services · Portfolio · Appointments' },
  { number: '03', name: 'Online stores', slug: 'ecommerce', detail: 'Product pages and a clear buying journey, from the first browse to the completed order.', focus: 'Catalogue · Cart · Checkout' },
  { number: '04', name: 'Clinics & healthcare', slug: 'clinic', detail: 'Useful patient information, clinician profiles, service details and appointment enquiries.', focus: 'Services · Care team · Enquiries' },
  { number: '05', name: 'Real estate', slug: 'real-estate', detail: 'Property listings that help buyers and renters compare details and arrange a viewing.', focus: 'Listings · Search · Viewings' },
  { number: '06', name: 'Schools & education', slug: 'school', detail: 'Admissions, academic information, school news and a reliable contact point for families.', focus: 'Admissions · Programmes · News' },
];

export default function SolutionsPage() {
  return (
    <main className="studio-shell industry-index">
      <div className="industry-index-wrap">
        <nav className="industry-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Industry solutions</span></nav>
        <header className="industry-index-hero">
          <p className="section-label">MIFITECH / WHO WE BUILD FOR</p>
          <h1>Websites shaped around the way your business works.</h1>
          <p>Different businesses need different things from a website. Choose your industry to see what matters most, what your customers should be able to do, and how we can build it.</p>
          <span className="industry-index-note">SIX INDUSTRIES <i /> ONE-TO-ONE PROJECT SCOPING</span>
        </header>
        <section className="industry-directory" aria-label="Solutions by industry">
          {industries.map((item) => (
            <article className="industry-directory-card" key={item.slug}>
              <span className="industry-card-number">{item.number}</span>
              <div className="industry-card-copy">
                <h2>{item.name}</h2>
                <p>{item.detail}</p>
                <small>{item.focus}</small>
              </div>
              <Link href={'/solutions/' + item.slug} aria-label={'View website solutions for ' + item.name}>View solution <span aria-hidden="true">↗</span></Link>
            </article>
          ))}
        </section>
        <section className="industry-index-contact">
          <div><p className="section-label">HAVE A DIFFERENT KIND OF BUSINESS?</p><h2>Let's start with what you need.</h2><p>Tell us how your business runs and what you want your website to make easier. We’ll shape the scope around that.</p></div>
          <Link className="button button-dark" href="/#contact">Talk about your project</Link>
        </section>
      </div>
    </main>
  );
}