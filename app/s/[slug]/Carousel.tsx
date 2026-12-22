'use client';

import { useEffect, useState } from 'react';
import styles from './published.module.css';

type Slide = { image?: string; title?: string; subtitle?: string; button?: string; buttonUrl?: string };

export default function Carousel({ slides, safeHref }: { slides: Slide[]; safeHref: (value: unknown) => string }) {
  const valid = slides.filter((slide) => slide.image || slide.title || slide.subtitle);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (valid.length < 2) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % valid.length), 6000);
    return () => window.clearInterval(timer);
  }, [valid.length]);
  if (!valid.length) return null;
  const slide = valid[index];
  return <section className={styles.carousel} aria-label="Featured images" aria-roledescription="carousel">
    {slide.image && <img src={slide.image} alt={slide.title || ''} />}
    {(slide.title || slide.subtitle || slide.button) && <div className={styles.carouselCaption}>
      {slide.title && <h1>{slide.title}</h1>}{slide.subtitle && <p>{slide.subtitle}</p>}
      {slide.button && <a href={safeHref(slide.buttonUrl || '#contact')}>{slide.button}</a>}
    </div>}
    {valid.length > 1 && <><button className={styles.carouselArrow} type="button" aria-label="Previous slide" onClick={() => setIndex((index - 1 + valid.length) % valid.length)}>‹</button><button className={styles.carouselArrow + ' ' + styles.carouselNext} type="button" aria-label="Next slide" onClick={() => setIndex((index + 1) % valid.length)}>›</button><div className={styles.carouselDots}>{valid.map((item, i) => <button key={i} type="button" aria-label={'Show slide ' + (i + 1)} aria-current={i === index} onClick={() => setIndex(i)} />)}</div></>}
  </section>;
}
