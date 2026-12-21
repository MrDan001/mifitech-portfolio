// Path: app/builder/SiteView.tsx
import type { CSSProperties } from 'react';
import Link from 'next/link';
import styles from '../s/[slug]/published.module.css';
import { FONTS } from './new/wizard-config';
import { wzBody, wzRounded, wzSerif } from './new/fonts';

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Colours and font chosen in the website wizard. Sites made before the wizard have none and keep the original look. */
export function themeVars(settings: any): CSSProperties | undefined {
  const t = settings?.theme;
  if (!t || typeof t !== 'object') return undefined;
  const hex = (v: unknown, fallback: string) => (typeof v === 'string' && HEX.test(v) ? v : fallback);
  const font = FONTS.find((f) => f.id === t.fontId) || FONTS[0];
  return {
    '--bg': hex(t.background, '#faf9f4'),
    '--ink': hex(t.ink, '#20251e'),
    '--pr': hex(t.primary, '#20251e'),
    '--ac': hex(t.accent, '#819568'),
    '--hf': font.stack,
  } as CSSProperties;
}

/**
 * One website, drawn the same way on the public page and inside the editor preview.
 * `embedded` keeps it inside a panel: no full-height page, no links that leave the editor.
 */
export default function SiteView({ name, blocks, settings, embedded = false }: { name: string; blocks: any[]; settings?: any; embedded?: boolean }) {
  const vars = themeVars(settings);
  const themed = !!vars;
  const classes = [styles.site, themed ? styles.themed : '', embedded ? styles.embedded : '', themed ? [wzBody.variable, wzSerif.variable, wzRounded.variable].join(' ') : '']
    .filter(Boolean)
    .join(' ');
  const Root = embedded ? 'div' : 'main';

  return (
    <Root className={classes} style={vars}>
      <header className={styles.header}>
        <strong>{name}</strong>
        {embedded ? <span className={styles.headerLink}>Contact</span> : <a href="#contact">Contact</a>}
      </header>
      {blocks.map((block: any, index: number) => {
        const isHero = themed && block.type === 'hero';
        const items: string[] = Array.isArray(block.items) ? block.items.filter((i: unknown) => typeof i === 'string' && i.trim()) : [];
        const section = (
          <section className={styles.section} key={isHero ? undefined : index} id={!embedded && block.type === 'contact' ? 'contact' : undefined}>
            <span className={styles.kicker}>{block.type === 'hero' ? 'WELCOME' : String(block.type || 'section').toUpperCase()}</span>
            <h1>{block.title}</h1>
            {block.subtitle && <p className={styles.lead}>{block.subtitle}</p>}
            {block.body && <p>{block.body}</p>}
            {items.length > 0 && (
              <ul>
                {items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            )}
            {block.button &&
              (embedded ? (
                <span className={styles.cta}>{block.button}</span>
              ) : (
                <a className={styles.cta} href="#contact">
                  {block.button}
                </a>
              ))}
          </section>
        );
        return isHero ? (
          <div className={styles.heroBand} key={index}>
            {section}
          </div>
        ) : (
          section
        );
      })}
      <footer className={styles.footer}>
        {embedded ? (
          'Website created with MifiTech Website Builder'
        ) : (
          <>
            Website created with <Link href="/website-builder">MifiTech Website Builder</Link>
          </>
        )}
      </footer>
    </Root>
  );
}
