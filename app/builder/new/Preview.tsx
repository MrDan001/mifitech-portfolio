'use client';
// Path: app/builder/new/Preview.tsx
import { useState } from 'react';
import type { CSSProperties } from 'react';
import styles from './wizard.module.css';
import { FONTS, PALETTES, ctaFor, filledServices, formatPrice, industryCopy } from './wizard-config';
import type { WizardData } from './wizard-config';

const NEUTRAL = { bg: '#f4f1ec', ink: '#2b2b2b', pr: '#55524d', ac: '#cfc8bc' };

const Bar = ({ w }: { w: number }) => <i className={styles.skBar} style={{ width: w + '%' }} />;

const NOTES = [
  'Your preview builds as you go. Colours here are placeholders until you choose your brand palette in step 5.',
  'Sections we’ll add to your first draft: Hero, About, Services and Contact.',
  'Your phone, email and address appear in the footer of your site.',
  'Your offerings show on the homepage as cards.',
  'Try different palettes and fonts. The preview changes instantly.',
  'Your tagline and story are now on your site.',
  'This is your first draft in your chosen brand. Next you’ll land in the editor to fine-tune it and publish.',
];

/**
 * Live preview of the user's website. Neutral until a palette is chosen, then it
 * wears the user's own palette and font. `stepIndex` controls how much is filled in.
 */
export default function Preview({ stepIndex, data }: { stepIndex: number; data: WizardData }) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');

  const palette = PALETTES.find((p) => p.id === data.paletteId);
  const font = FONTS.find((f) => f.id === data.fontId) || FONTS[0];
  const c = palette ? { bg: palette.background, ink: palette.ink, pr: palette.primary, ac: palette.accent } : NEUTRAL;
  const vars = { '--bg': c.bg, '--ink': c.ink, '--pr': c.pr, '--ac': c.ac, '--hf': font.stack } as CSSProperties;

  const name = data.name.trim();
  const items = filledServices(data.services).slice(0, 3);
  const showCategory = stepIndex >= 1 && !!data.industry;
  const copy = industryCopy(data.industry);
  const menuLabel = showCategory ? copy.navLabel : 'Services';
  const hasContact = !!(data.phone.trim() || data.email.trim() || data.address.trim());
  const tagline = data.tagline.trim();
  const about = data.about.trim();
  const cta = ctaFor(data.industry);

  // Keep the preview useful from the first interaction instead of showing a
  // skeleton until the design step. The category gives the early draft shape;
  // the user's copy replaces it once the story step is reached.
  let hero: 'skeleton' | 'sample' | 'real' = name ? 'sample' : 'skeleton';
  if (stepIndex >= 5) hero = tagline ? 'real' : 'sample';

  const slug = data.slug || 'yourname';

  return (
    <aside className={styles.pv} id="wizard-preview" aria-label="Live preview of your website">
      <div className={styles.pvHead}>
        <span className={styles.eyebrow}>LIVE PREVIEW</span>
        <div className={styles.toggle} role="group" aria-label="Preview device">
          <button type="button" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}>
            Desktop
          </button>
          <button type="button" aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}>
            Mobile
          </button>
        </div>
      </div>

      <div className={styles.browser + (device === 'mobile' ? ' ' + styles.browserMobile : '')}>
        <div className={styles.browserBar}>
          <i />
          <i />
          <i />
          <small>{slug}.mifitech.top</small>
        </div>

        <div className={styles.site + (device === 'mobile' ? ' ' + styles.siteMobile : '')} style={vars}>
          <div className={styles.siteNav}>
            <b>{name || 'Your business'}</b>
            <span>
              Home&nbsp;&nbsp;{menuLabel}&nbsp;&nbsp;About
              <u>{data.phone.trim() ? 'Call us' : 'Contact'}</u>
            </span>
          </div>

          <div className={styles.siteHero}>
            {hero === 'skeleton' && (
              <div style={{ color: '#fff' }}>
                <Bar w={78} />
                <Bar w={52} />
                <i className={styles.skBtn} />
              </div>
            )}
            {hero === 'sample' && (
              <div>
                <h2>{copy.previewHeadline}</h2>
                <p>{copy.previewIntro}</p>
                <span className={styles.siteCta}>{cta}</span>
              </div>
            )}
            {hero === 'real' && (
              <div>
                <h2>{tagline}</h2>
                <p>{about ? about.slice(0, 120) + (about.length > 120 ? '…' : '') : 'Tell customers what makes your business special.'}</p>
                <span className={styles.siteCta}>{cta}</span>
              </div>
            )}
            <div className={styles.siteShape} />
          </div>

          <div className={styles.siteCards}>
            {items.length > 0
              ? items.map((s, i) => (
                  <div className={styles.siteCard} key={i}>
                    {s.image ? <img className={styles.siteImg} src={s.image} alt={s.name.trim()} /> : <i className={styles.siteImg} />}
                    <b>{s.name.trim()}</b>
                    <small>{formatPrice(s.price) || s.description.trim() || ' '}</small>
                  </div>
                ))
              : [0, 1, 2].map((i) => (
                  <div className={styles.siteCard} key={i}>
                    <i className={styles.siteImg} />
                    <Bar w={80} />
                    <Bar w={50} />
                  </div>
                ))}
          </div>

          <div className={styles.siteFoot}>
            {hasContact ? (
              <>
                <div>
                  {name || 'Your business'}
                  {data.phone.trim() && (
                    <>
                      <br />
                      {data.phone.trim()}
                    </>
                  )}
                  {data.email.trim() && (
                    <>
                      <br />
                      {data.email.trim()}
                    </>
                  )}
                </div>
                <div>{data.address.trim() || data.city.trim()}</div>
              </>
            ) : (
              <>
                <div style={{ width: '45%' }}>
                  <Bar w={90} />
                  <Bar w={60} />
                </div>
                <div style={{ width: '25%' }}>
                  <Bar w={80} />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className={styles.previewDetails} aria-label="Website details">
        <span><i aria-hidden="true" />{showCategory ? data.industry : 'Business website'}</span>
        {data.city.trim() && <span>{data.city.trim()}</span>}
      </div>

      <p className={styles.pvNote} aria-live="polite">
        {stepIndex >= 4 && palette ? (
          <>
            Showing <b>{palette.name}</b> with <b>{font.name}</b>.{' '}
          </>
        ) : null}
        {stepIndex === 1 ? 'Your first draft will be shaped for ' + data.industry + '.' : NOTES[Math.min(stepIndex, NOTES.length - 1)]}
      </p>
    </aside>
  );
}
