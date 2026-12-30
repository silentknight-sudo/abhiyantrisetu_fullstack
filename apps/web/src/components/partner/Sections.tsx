'use client';

import {
  ArrowRight,
  BadgeCheck,
  BrickWall,
  Check,
  ChevronDown,
  ClipboardCheck,
  DraftingCompass,
  Grid3x3,
  Hammer,
  HardHat,
  House,
  IdCard,
  MessageCircle,
  Package,
  PaintRoller,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import Image from 'next/image';
import { track } from '@/lib/analytics';
import { PARTNER, whatsappLink } from '@/lib/partner/config';
import { BENEFITS, CATEGORIES, FAQ, HERO, HOW } from '@/lib/partner/copy';
import { btn, usePartner } from './PartnerContext';

const wrap = 'mx-auto max-w-7xl px-4 sm:px-6';
const h2 = 'text-balance text-[clamp(1.75rem,4vw,2.75rem)] leading-tight text-setu-navy';

export function Hero() {
  const { t, lang, scrollToForm } = usePartner();
  return (
    <section className="overflow-hidden bg-white">
      <div
        className={`${wrap} grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.02fr_1fr] lg:gap-14 lg:py-20`}
      >
        <div>
          <p className="font-semibold text-setu-orange-deep uppercase">{t(HERO.label)}</p>
          <h1
            className={`mt-3 text-[clamp(2.05rem,4.3vw,3.4rem)] text-setu-navy ${lang === 'hi' ? 'leading-[1.35]' : 'leading-[1.14]'}`}
          >
            {/* Each short sentence keeps its own line. */}
            {t(HERO.title)
              .split(/(?<=[.।])\s/)
              .map((line) => (
                <span key={line} className="block text-balance">
                  {line}
                </span>
              ))}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-setu-muted">{t(HERO.body)}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a
              href={`#${PARTNER.formId}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToForm();
              }}
              className={`${btn.primary} text-lg uppercase`}
            >
              {t(HERO.cta)} <ArrowRight size={20} aria-hidden />
            </a>
            <a href="#benefits" className={btn.secondary}>
              {t(HERO.secondary)}
            </a>
          </div>
          <ul className="mt-8 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {HERO.trust.map((item) => (
              <li key={item[0]} className="flex items-center gap-2.5 font-medium">
                <Check
                  size={20}
                  strokeWidth={3}
                  className="shrink-0 text-setu-success"
                  aria-hidden
                />
                {t(item)}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative">
          {/* Orange and navy beams behind the photo echo the A-shaped bridge in the logo. */}
          <span
            aria-hidden
            className="absolute -top-4 -right-10 h-1/2 w-1/2 -skew-x-12 rounded-3xl bg-setu-orange"
          />
          <span
            aria-hidden
            className="absolute bottom-10 -left-6 h-2/5 w-1/2 skew-x-12 rounded-3xl bg-setu-navy"
          />
          <Image
            src="/partners/partner-team.jpg"
            alt="A mason, electrician, plumber, painter, carpenter and contractor standing at a house under construction"
            width={1280}
            height={720}
            priority
            sizes="(min-width: 1024px) 600px, 100vw"
            className="relative aspect-[16/10] w-full rounded-2xl object-cover shadow-[0_24px_50px_-24px_rgba(11,31,77,0.55)]"
          />
          <p className="relative mt-8 text-center font-poppins font-semibold text-balance text-setu-navy">
            {t(HERO.tagline)}
          </p>
        </div>
      </div>
    </section>
  );
}

const BENEFIT_ICONS: Record<string, LucideIcon> = {
  enquiry: MessageCircle,
  grow: TrendingUp,
  profile: IdCard,
  verified: BadgeCheck,
  projects: HardHat,
  easy: ClipboardCheck,
};

export function Benefits() {
  const { t } = usePartner();
  return (
    <section id="benefits" className="motion-reduce:scroll-mt-[72px] bg-setu-bg py-16 sm:py-20">
      <div className={wrap}>
        <h2 className={h2}>{t(BENEFITS.title)}</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {BENEFITS.items.map((b) => {
            const Icon = BENEFIT_ICONS[b.icon]!;
            return (
              <li
                key={b.icon}
                className="group flex gap-4 rounded-2xl bg-white p-5 shadow-[0_1px_3px_rgba(11,31,77,0.1)] transition-shadow hover:shadow-[0_12px_28px_-12px_rgba(11,31,77,0.3)] sm:p-6"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-setu-navy text-setu-gold transition-transform duration-300 group-hover:-rotate-6 motion-reduce:transform-none">
                  <Icon size={24} aria-hidden />
                </span>
                <div>
                  <h3 className="text-lg leading-snug font-semibold text-setu-navy">
                    {t(b.title)}
                  </h3>
                  <p className="mt-1.5 leading-relaxed text-setu-muted">{t(b.body)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  mason: BrickWall,
  painter: PaintRoller,
  plumber: Wrench,
  electrician: Zap,
  carpenter: Hammer,
  tile: Grid3x3,
  labour: Users,
  civil: HardHat,
  cleaning: Sparkles,
  maintenance: House,
  materials: Package,
  equipment: Truck,
  architect: DraftingCompass,
  other: BadgeCheck,
};

export function Categories() {
  const { t, choose, chosen } = usePartner();
  return (
    <section id="categories" className="motion-reduce:scroll-mt-[72px] bg-white py-16 sm:py-20">
      <div className={wrap}>
        <h2 className={h2}>{t(CATEGORIES.title)}</h2>
        <p className="mt-3 text-lg text-setu-muted">{t(CATEGORIES.body)}</p>
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5 lg:gap-4">
          {CATEGORIES.items.map((c) => {
            const Icon = CATEGORY_ICONS[c.id]!;
            const on = chosen?.id === c.id;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => {
                    track('partner_category_selected', { category: c.id });
                    choose(c);
                  }}
                  className={`group flex h-full w-full flex-col rounded-2xl border-2 p-4 text-left transition-colors hover:border-setu-orange focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-setu-navy ${on ? 'border-setu-orange bg-setu-orange/5' : 'border-setu-line bg-white'}`}
                >
                  <Icon
                    size={30}
                    strokeWidth={1.75}
                    className="text-setu-orange-deep"
                    aria-hidden
                  />
                  <span className="mt-3 font-poppins leading-snug font-semibold text-setu-navy">
                    {t(c.title)}
                  </span>
                  <span className="mt-1 mb-4 text-sm leading-snug text-setu-muted">
                    {t(c.body)}
                  </span>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-setu-orange-deep">
                    {t(CATEGORIES.select)}
                    <ArrowRight
                      size={16}
                      aria-hidden
                      className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
                    />
                  </span>
                </button>
              </li>
            );
          })}
          <li className="col-span-2 md:col-span-1">
            <a
              href={whatsappLink(
                'Hi Abhiyantri Setu, I want to join as a partner. Which category should I choose?',
              )}
              target="_blank"
              rel="noreferrer"
              className="flex h-full flex-col justify-between gap-4 rounded-2xl bg-setu-navy p-4 text-white transition-colors hover:bg-setu-navy/90"
            >
              <span className="font-poppins text-lg leading-snug font-semibold">
                {t(CATEGORIES.help.title)}
              </span>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-setu-gold">
                <MessageCircle size={18} aria-hidden /> {t(CATEGORIES.help.body)}
              </span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const { t } = usePartner();
  return (
    <section
      id="how-it-works"
      className="motion-reduce:scroll-mt-[72px] bg-setu-navy py-16 text-white sm:py-20"
    >
      <div className={wrap}>
        <h2 className={`${h2} !text-white`}>{t(HOW.title)}</h2>
        {/* The four steps stand on one deck: a bridge from left to right, a rail on phones. */}
        <ol className="relative mt-12 grid gap-8 lg:grid-cols-4 lg:gap-6">
          <svg
            aria-hidden
            viewBox="0 0 1200 60"
            preserveAspectRatio="none"
            className="absolute inset-x-0 -top-7 hidden h-14 w-full lg:block"
          >
            <path
              d="M22 58 Q172 -34 322 58 Q474 -34 626 58 Q778 -34 930 58"
              fill="none"
              stroke="var(--color-setu-orange)"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {HOW.steps.map((s, i) => (
            <li key={s.title[0]} className="relative flex gap-5 lg:block">
              {i < HOW.steps.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-12 -bottom-8 left-[22px] w-0.5 bg-setu-orange lg:hidden"
                />
              )}
              <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-setu-orange font-poppins text-xl font-bold text-setu-navy">
                {i + 1}
              </span>
              <div className="lg:mt-5">
                <h3 className="text-xl leading-snug font-semibold">{t(s.title)}</h3>
                <p className="mt-2 max-w-xs leading-relaxed text-white/80">{t(s.body)}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-12 max-w-3xl border-l-4 border-setu-gold pl-4 leading-relaxed text-white/90">
          {t(HOW.note)}
        </p>
      </div>
    </section>
  );
}

export function Faq() {
  const { t } = usePartner();
  return (
    <section id="faq" className="motion-reduce:scroll-mt-[72px] bg-white py-16 sm:py-20">
      <div className={`${wrap} grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-14`}>
        <h2 className={h2}>{t(FAQ.title)}</h2>
        <div className="divide-y divide-setu-line border-y border-setu-line">
          {FAQ.items.map(([q, a]) => (
            <details key={q[0]} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold text-setu-navy [&::-webkit-details-marker]:hidden">
                {t(q)}
                <ChevronDown
                  size={22}
                  aria-hidden
                  className="shrink-0 text-setu-orange-deep transition-transform group-open:rotate-180"
                />
              </summary>
              <p className="max-w-2xl pb-5 leading-relaxed text-setu-muted">{t(a)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
