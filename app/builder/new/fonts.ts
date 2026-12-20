// Path: app/builder/new/fonts.ts
import { Manrope, Nunito, Playfair_Display } from 'next/font/google';

/** Fonts used by the wizard UI and by the live preview's font choices. */
export const wzBody = Manrope({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--wz-body', display: 'swap' });
export const wzSerif = Playfair_Display({ subsets: ['latin'], weight: ['700', '800'], variable: '--wz-serif', display: 'swap' });
export const wzRounded = Nunito({ subsets: ['latin'], weight: ['700', '800'], variable: '--wz-rounded', display: 'swap' });
