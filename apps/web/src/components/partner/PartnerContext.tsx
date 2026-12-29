'use client';

import { useLenis } from 'lenis/react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PARTNER } from '@/lib/partner/config';
import type { Category } from '@/lib/partner/copy';
import { pick, type L, type Lang } from '@/lib/partner/i18n';

interface Ctx {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (text: L) => string;
  /** The category card tapped last; the form reads it and selects the matching answers. */
  chosen: Category | null;
  choose: (c: Category) => void;
  clearChosen: () => void;
  scrollToForm: () => void;
}

const PartnerContext = createContext<Ctx | null>(null);
const LANG_KEY = 'setu-partner-lang';

export function PartnerProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  const [chosen, setChosen] = useState<Category | null>(null);
  const lenis = useLenis();

  useEffect(() => {
    // ?lang=hi lets a Hindi ad open the Hindi page directly.
    const asked = new URLSearchParams(window.location.search).get('lang');
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(LANG_KEY);
    } catch {
      /* storage blocked */
    }
    if ((asked ?? saved) === 'hi') setLangState('hi');
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* storage blocked */
    }
  }, []);

  const scrollToForm = useCallback(() => {
    const el = document.getElementById(PARTNER.formId);
    if (!el) return;
    // A tap can land while the page is still moving; waiting a moment stops that movement
    // from cancelling this scroll. Without Lenis, the section's own scroll margin is used.
    setTimeout(() => {
      if (lenis) lenis.scrollTo(el, { offset: -72 });
      else el.scrollIntoView();
    }, 80);
  }, [lenis]);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      setLang,
      t: (text) => pick(text, lang),
      chosen,
      choose: (c) => {
        setChosen(c);
        scrollToForm();
      },
      clearChosen: () => setChosen(null),
      scrollToForm,
    }),
    [lang, setLang, chosen, scrollToForm],
  );

  return (
    <PartnerContext value={value}>
      <div
        lang={lang === 'hi' ? 'hi' : 'en-IN'}
        className={`bg-white font-sans text-setu-text [&_h1]:font-poppins [&_h2]:font-poppins [&_h3]:font-poppins ${lang === 'hi' ? '[&_h1]:tracking-normal [&_h2]:tracking-normal' : ''}`}
      >
        {children}
      </div>
    </PartnerContext>
  );
}

export function usePartner() {
  const ctx = useContext(PartnerContext);
  if (!ctx) throw new Error('usePartner must be used inside PartnerProvider');
  return ctx;
}

/** Shared button looks: navy text on orange keeps the label readable in sunlight. */
export const btn = {
  primary:
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-setu-orange px-6 py-3 text-center font-semibold text-setu-navy transition-colors hover:bg-setu-gold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-setu-navy disabled:opacity-70',
  secondary:
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-setu-navy/20 bg-white px-6 py-3 text-center font-semibold text-setu-navy transition-colors hover:border-setu-navy focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-setu-orange',
};
