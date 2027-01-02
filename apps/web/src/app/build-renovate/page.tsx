import { ArrowRight, BadgeCheck, IndianRupee, MessageSquareQuote } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { priceLabel, requestHref, SECTIONS, TILES } from '@/lib/build-renovate/pillar';

export const metadata: Metadata = {
  title: 'Build & Renovate in Greater Noida',
  description:
    'Bathroom renovation, house construction, painting, waterproofing, tiling and modular interiors. Compare itemised quotes from verified contractors and pay by milestone.',
};

const STEPS = [
  ['Post your requirement', 'Describe the job in English, Hindi or Hinglish. Add photos and size.'],
  ['Compare 2+ quotes in 24 hours', 'Verified contractors near you send itemised quotes.'],
  ['Pay safely by milestone', 'Setu holds your money until you confirm each stage.'],
] as const;

export default function BuildRenovatePage() {
  return (
    <div className="min-h-screen bg-background pt-[72px]">
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-20">
        <div>
          <p className="text-sm font-semibold tracking-[0.3em] text-orange-600 uppercase">
            Build &amp; Renovate · Greater Noida
          </p>
          <h1 className="mt-3 text-[clamp(2.5rem,5.5vw,4.2rem)] leading-[1.03] text-navy-700">
            Renovate or build, <em>with verified contractors.</em>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-text-muted">
            Compare itemised quotes within 24 hours. Pay stage by stage through Setu Safe, released
            only when you approve the work.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={requestHref('Renovation')}
              className="rounded-full bg-navy-700 px-7 py-3.5 font-semibold text-white transition hover:bg-navy-800"
            >
              Get free quotes
            </Link>
            <Link
              href="/#calculator"
              className="rounded-full border-2 border-navy-700/70 px-7 py-3.5 font-semibold text-navy-700 transition hover:bg-navy-700 hover:text-white"
            >
              Cost calculator
            </Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-muted">
            <li className="flex items-center gap-1.5">
              <MessageSquareQuote size={16} className="text-orange-500" /> 2+ quotes in 24 hours
            </li>
            <li className="flex items-center gap-1.5">
              <IndianRupee size={16} className="text-orange-500" /> Milestone payments
            </li>
            <li className="flex items-center gap-1.5">
              <BadgeCheck size={16} className="text-orange-500" /> KYC-verified contractors
            </li>
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            'house-construction',
            'full-bathroom-renovation',
            'modular-kitchen',
            'full-home-repaint',
          ].map((k, i) => (
            <Image
              key={k}
              src={`/build-renovate/${k}.png`}
              alt=""
              width={200}
              height={200}
              priority={i < 2}
              className={`aspect-square w-full rounded-[22px] object-cover ${i % 2 ? 'translate-y-6' : ''}`}
            />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="font-display text-3xl font-semibold text-navy-700">
          What do you want to get done?
        </h2>
        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3 md:grid-cols-5 xl:grid-cols-9">
          {TILES.map((t) => (
            <Link
              key={t.label}
              href={t.href}
              className="group flex flex-col items-center gap-3 rounded-[20px] border border-border bg-surface p-3 text-center transition hover:-translate-y-0.5 hover:border-orange-400"
            >
              <Image
                src={t.image}
                alt=""
                width={200}
                height={200}
                className="aspect-square w-full rounded-2xl object-cover"
              />
              <span className="text-sm font-semibold leading-snug text-navy-700">{t.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {SECTIONS.map((s, i) => (
        <div key={s.id}>
          <section id={s.id} className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-14 sm:px-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-[1.7rem] font-semibold text-navy-700">
                  {s.title}
                </h2>
                <p className="text-text-muted">{s.sub}</p>
              </div>
              <Link
                href={requestHref(s.title)}
                className="inline-flex items-center gap-1 font-semibold text-orange-600 hover:underline"
              >
                Get custom quotes <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {s.cards.map((c) => (
                <Link
                  key={c.label}
                  href={c.href}
                  className="group flex gap-4 overflow-hidden rounded-[22px] border border-border bg-surface p-3 transition hover:-translate-y-0.5 hover:border-orange-400"
                >
                  <Image
                    src={c.image}
                    alt=""
                    width={200}
                    height={200}
                    className="h-28 w-28 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="flex min-w-0 flex-col justify-center gap-1 py-1">
                    {c.tag && (
                      <span className="self-start rounded-full bg-navy-700 px-2.5 py-0.5 text-xs font-bold text-white">
                        {c.tag}
                      </span>
                    )}
                    <span className="font-display text-lg font-semibold leading-snug text-navy-700">
                      {c.label}
                    </span>
                    <span className="text-sm text-text-muted">
                      {c.service ? `${c.service.days} days` : 'Custom scope'}
                    </span>
                    <span className="font-semibold text-navy-700">
                      {c.service ? priceLabel(c.service, c.option) : 'Free quotes'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
          {i === 0 && (
            <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-navy-900 p-8 text-white sm:p-10">
                <div className="max-w-xl">
                  <p className="text-sm font-semibold tracking-[0.2em] text-orange-300 uppercase">
                    Building a house?
                  </p>
                  <p className="mt-2 font-display text-3xl font-semibold">
                    Stage payments with photo proof
                  </p>
                  <p className="mt-2 text-white/75">
                    See the cost first, then hire and pay by milestone.
                  </p>
                </div>
                <Link
                  href="/#calculator"
                  className="rounded-full bg-orange-400 px-7 py-3.5 font-bold text-navy-800 transition hover:bg-orange-300"
                >
                  Open the cost calculator
                </Link>
              </div>
            </section>
          )}
        </div>
      ))}

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <h2 className="font-display text-3xl font-semibold text-navy-700">How it works</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="rounded-[22px] border border-border bg-surface p-6">
              <p className="text-sm font-bold text-orange-600">STEP {i + 1}</p>
              <p className="mt-2 font-display text-xl font-semibold text-navy-700">{title}</p>
              <p className="mt-1 text-text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] bg-orange-400 p-8 sm:p-11">
          <div>
            <p className="font-display text-3xl font-semibold text-navy-800">
              Something else in mind?
            </p>
            <p className="mt-1 text-navy-800">
              Tell us the job. Quotes are free and there is no obligation.
            </p>
          </div>
          <Link
            href={requestHref('Renovation')}
            className="rounded-full bg-navy-700 px-8 py-4 font-bold text-white transition hover:bg-navy-800"
          >
            Post a requirement
          </Link>
        </div>
      </section>
    </div>
  );
}
