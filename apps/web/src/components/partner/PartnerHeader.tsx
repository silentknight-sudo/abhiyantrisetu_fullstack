'use client';

import { Menu, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Logo } from '@/components/Logo';
import { PARTNER } from '@/lib/partner/config';
import { NAV } from '@/lib/partner/copy';
import { usePartner } from './PartnerContext';

export function PartnerHeader() {
  const { t, lang, setLang, scrollToForm } = usePartner();
  const [open, setOpen] = useState(false);
  // On the terms, privacy and success pages, section links lead back to the landing page.
  const base = usePathname() === PARTNER.path ? '' : PARTNER.path;
  const to = (href: string) => (href.startsWith('#') ? `${base}${href}` : href);
  const registerHref = to(`#${PARTNER.formId}`);

  return (
    <header className="sticky top-0 z-50 border-b border-setu-line bg-white">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <div className="hidden sm:block">
          <Logo />
        </div>
        <div className="sm:hidden">
          <Logo compact />
        </div>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Partner page">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={to(n.href)}
              className="rounded-lg px-3 py-2 text-[15px] font-medium text-setu-text hover:text-setu-orange-deep"
            >
              {t(n.label)}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}
            className="min-h-11 rounded-lg px-2.5 text-sm font-semibold whitespace-nowrap text-setu-navy hover:bg-setu-bg"
            lang={lang === 'hi' ? 'en' : 'hi'}
          >
            {lang === 'hi' ? 'English' : 'हिंदी'}
          </button>
          <a
            href={registerHref}
            onClick={(e) => {
              if (base) return;
              e.preventDefault();
              scrollToForm();
            }}
            className="inline-flex min-h-11 items-center rounded-xl bg-setu-orange px-3.5 text-sm font-semibold whitespace-nowrap text-setu-navy transition-colors hover:bg-setu-gold sm:px-5"
          >
            <span className="sm:hidden">{t(['Register', 'रजिस्टर'])}</span>
            <span className="hidden sm:inline">{t(['Register as Partner', 'पार्टनर बनें'])}</span>
          </a>
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="grid h-11 w-10 place-items-center rounded-lg text-setu-navy lg:hidden"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          className="border-t border-setu-line bg-white px-4 py-3 lg:hidden"
          aria-label="Partner page"
        >
          {NAV.map((n) => (
            <a
              key={n.href}
              href={to(n.href)}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-3 font-medium hover:bg-setu-bg"
            >
              {t(n.label)}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
