/** A piece of text in [English, Hindi]. */
export type L = readonly [en: string, hi: string];
export type Lang = 'en' | 'hi';

export const pick = (text: L, lang: Lang) => (lang === 'hi' ? text[1] : text[0]);
