import type { Metadata } from 'next';
import { getSiteContent } from '@/lib/site-content';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions | MifiTech',
  description: 'Clear answers about MifiTech services, website projects, delivery, support and getting started.',
};

export default async function FAQsPage() {
  const content = await getSiteContent();
  return (
    <main className="studio-shell faq-hub">
      <div className="faq-hub-wrap">
        <header className="faq-hub-hero">
          <p className="section-label">MIFITECH / HELP & INFORMATION</p>
          <h1>Good questions.<br /><span>Clear answers.</span></h1>
          <p>Everything you may want to know before starting a website or digital project with MifiTech. If something is not covered here, just ask us.</p>
        </header>
        <section className="faq-hub-content" aria-label="Frequently asked questions">
          <div className="faq-hub-intro"><span>THE DETAILS</span><p>Useful information about planning, building and looking after your project.</p></div>
          <div className="faq-hub-list">
            {content.faqs.map((f, i) => (
              <details className="faq-hub-item" key={f.question + i}>
                <summary><span className="faq-hub-number">{String(i + 1).padStart(2, '0')}</span><span>{f.question}</span><i aria-hidden="true" /></summary>
                <div className="faq-hub-answer"><p>{f.answer}</p></div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}