import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Bricolage_Grotesque, Hanken_Grotesk } from 'next/font/google';
import ContactForm from './components/ContactForm';
import HeroPhone from './components/HeroPhone';
import WhatsAppButton from './components/WhatsAppButton';
import { WHATSAPP_DISPLAY, whatsappLink } from '@/lib/contact';
import { getSiteContent } from '@/lib/site-content';
import { projectPath } from '@/lib/project-slug';
import { currentBuilderUser } from '@/lib/builder-auth';
import './home.css';

const display = Bricolage_Grotesque({ subsets: ['latin'], weight: ['500', '800'], variable: '--mh-display', display: 'swap' });
const body = Hanken_Grotesk({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--mh-body', display: 'swap' });

export const metadata: Metadata = { alternates: { canonical: '/' } };
const WA_MESSAGE = 'Hello MifiTech, I would like to discuss a digital project for my business.';

export default async function Home() {
  const requestHeaders = await headers();
  const isMifiTechAndroidApp = /MifiTechAndroidApp\//i.test(requestHeaders.get('user-agent') || '');
  if (isMifiTechAndroidApp && await currentBuilderUser()) redirect('/builder/dashboard');

  const content = await getSiteContent();
  const demos = content.demos.filter((item) => item.visible !== false);
  const projects = content.projects.filter((item) => item.visible !== false);
  const contact = content.sections.contact;
  const featured = projects.find((item) => item.websiteUrl) ?? projects[0];

  return (
    <div className={'mh ' + display.variable + ' ' + body.variable}>
      <section className="mh-builder-bar" aria-label="Create a website with MifiTech">
        <div className="mh-builder-bar-inner">
          <div><strong>Ready to build your website?</strong><span>Create it yourself with MifiTech — no waiting for a quote.</span></div>
          <Link className="mh-builder-bar-button" href="/website-builder">Create my website</Link>
        </div>
      </section>
      <div className="mh-dark">
        <section className="mh-hero">
          <div className="mh-wrap">
            <div className="mh-copy">
              <p className="mh-eyebrow">WEBSITES · APPS · DIGITAL SOLUTIONS</p>
              <h1>Digital experiences built for business.</h1>
              <p className="mh-lead">MifiTech designs and develops business websites, online stores and custom digital products for organisations in Nigeria and around the world.</p>
              <div className="mh-cta">
                <Link className="mh-btn mh-btn-create" href="/website-builder">Create my website</Link>
                <a className="mh-btn mh-btn-primary" href={whatsappLink(WA_MESSAGE)} target="_blank" rel="noreferrer">Start a conversation</a>
                <Link className="mh-btn mh-btn-line" href="/projects">View our work</Link>
              </div>
              <p className="mh-cta-note">Clear scope. Thoughtful execution. Practical support.</p>
            </div>
            <HeroPhone />
          </div>
        </section>
      </div>

      <main>
        <section className="mh-sec mh-services" id="services">
          <div className="mh-wrap">
            <div className="mh-head">
              <h2>What we do.</h2>
              <p>Practical digital solutions shaped around your business, customers and day-to-day work.</p>
            </div>
            <ul className="mh-service-list">
              {content.services.slice(0, 4).map((service, index) => (
                <li key={service.name + index}><h3>{service.name}</h3><p>{service.body}</p></li>
              ))}
            </ul>
            <p className="mh-service-detail-links"><Link href="/services">Explore all services <span aria-hidden="true">↗</span></Link></p>
          </div>
        </section>

        <section className="mh-sec mh-work" id="work">
          <div className="mh-wrap">
            <div className="mh-head">
              <h2>Selected work.</h2>
              <p>A look at digital products and websites designed, developed and delivered by MifiTech.</p>
            </div>
            {featured ? (
              <div className="mh-projects">
                <article className="mh-proj mh-proj-main">
                  <div>
                    <span className="mh-tag">{featured.type}</span>
                    <h3>{featured.name}</h3>
                    <p>{featured.text}</p>
                    <ul className="mh-stack">{featured.stack.slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul>
                    <div className="mh-proj-links">
                      <Link href={projectPath(featured.slug)}>View project</Link>
                      {featured.websiteUrl && <a href={featured.websiteUrl} target="_blank" rel="noreferrer">Visit live site</a>}
                    </div>
                  </div>
                </article>
              </div>
            ) : <p>Our selected projects will be added here.</p>}
            <p className="mh-service-detail-links"><Link href="/projects">Explore all projects <span aria-hidden="true">↗</span></Link></p>
          </div>
        </section>

        <section className="mh-sec" id="demos">
          <div className="mh-wrap">
            <div className="mh-head">
              <h2>Explore the demo studio.</h2>
              <p>Preview a few website concepts and see how a digital experience could work for your industry.</p>
            </div>
            <div className="mh-demos">
              {demos.slice(0, 3).map((demo) => (
                <Link key={demo.slug} className="mh-demo" href={demo.href || '/demos/' + demo.slug} style={{ backgroundImage: 'url(' + demo.image + ')' }}>
                  <h3>{demo.title}</h3><span>{demo.tags.slice(0, 3).join(', ')}</span>
                </Link>
              ))}
            </div>
            <p className="mh-service-detail-links"><Link href="/demos">Browse all website demos <span aria-hidden="true">↗</span></Link></p>
          </div>
        </section>

        <section className="mh-sec mh-approach">
          <div className="mh-wrap mh-two">
            <div><p className="mh-tag">THE MIFITECH APPROACH</p><h2>Good work starts with understanding the goal.</h2></div>
            <div>
              <p>We learn what you need, agree the scope, build and test the solution, then help you prepare for launch. No unnecessary complexity — just a clear process and work built with care.</p>
              <p className="mh-service-detail-links"><Link href="/our-approach">See how we work <span aria-hidden="true">↗</span></Link></p>
              <p className="mh-service-detail-links"><Link href="/about">Get to know MifiTech <span aria-hidden="true">↗</span></Link></p>
            </div>
          </div>
        </section>

        <section className="mh-band" aria-label="Talk to MifiTech">
          <div className="mh-wrap">
            <div><h2>Have a project in mind?</h2><p>Tell us what you want to build. We’ll help you work out the right next step.</p></div>
            <div className="mh-band-actions">
              <a className="mh-btn mh-btn-primary" href={whatsappLink(WA_MESSAGE)} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
              <a className="mh-btn mh-btn-line" href="#contact">Send an enquiry</a>
            </div>
          </div>
        </section>

        <div className="mh-dark">
        <section className="mh-sec mh-contact" id="contact">
          <div className="mh-wrap mh-two">
            <div>
              <h2>Let’s talk about your project.</h2>
              <p className="mh-sub">{contact.intro}</p>
              <a className="mh-mail" href={'mailto:' + contact.email}>{contact.email}</a>
              <a className="mh-mail mh-wa" href={contact.whatsappUrl?.startsWith('https://wa.me/') ? contact.whatsappUrl : whatsappLink(WA_MESSAGE)} target="_blank" rel="noreferrer">WhatsApp: {WHATSAPP_DISPLAY}</a>
              <p className="mh-note-line">{contact.note}</p>
            </div>
            <div className="studio-form-card mh-form"><ContactForm email={contact.email} /></div>
          </div>
        </section>
        </div>
      </main>
      <WhatsAppButton message={WA_MESSAGE} />
    </div>
  );
}
