import { Check, ShieldCheck, X } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { QuoteBox } from '@/components/build-renovate/QuoteBox';
import { optionPrice, priceLabel, SECTIONS, SERVICE_SLUGS } from '@/lib/build-renovate/pillar';
import { SERVICES } from '@/lib/build-renovate/services';

type Params = { slug: string };

export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return SERVICE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const s = SERVICES[(await params).slug];
  if (!s) return {};
  return {
    title: `${s.title} in Greater Noida`,
    description: `${s.title}: ${s.days} days, ${priceLabel(s).toLowerCase()}. Itemised quotes from verified contractors, paid by milestone through Setu Safe.`,
  };
}

/** The photo the app shows for this package, else its section's. */
function imageFor(slug: string): string {
  for (const sec of SECTIONS) {
    const card = sec.cards.find((c) => c.service?.slug === slug);
    if (card) return card.image;
  }
  return '/build-renovate/renovation.png';
}

export default async function ServicePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const s = SERVICES[slug];
  if (!s) notFound();

  return (
    <div className="min-h-screen bg-background pt-[72px]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-text-muted">
          <Link href="/build-renovate" className="hover:text-orange-600">
            Build &amp; Renovate
          </Link>
          <span aria-hidden>›</span>
          <span>{s.group}</span>
          <span aria-hidden>›</span>
          <span className="font-semibold text-navy-700">{s.title}</span>
        </nav>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-6 rounded-[26px] border border-border bg-surface p-5">
              <Image
                src={imageFor(slug)}
                alt=""
                width={200}
                height={200}
                priority
                className="h-36 w-36 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <h1 className="text-[clamp(2rem,4vw,2.8rem)] leading-tight text-navy-700">
                  {s.title}
                </h1>
                <p className="mt-2 text-text-muted">
                  {s.days} days · {s.scope.join(', ')} · Verified contractors only
                </p>
                <p className="mt-2 text-lg font-semibold text-navy-700">{priceLabel(s)}</p>
              </div>
            </div>

            <div className="rounded-[22px] border border-border bg-surface p-6">
              <p className="font-display text-xl font-semibold text-navy-700">Options</p>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {s.options.map((o) => (
                  <li key={o.name} className="rounded-2xl border border-border p-4">
                    <p className="font-semibold text-navy-700">{o.name}</p>
                    <p className="text-sm text-text-muted">{o.note}</p>
                    <p className="mt-2 text-lg font-bold text-navy-700">{optionPrice(s, o.rate)}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-text-muted">
                Indicative labour rates before the free measurement visit. The contractor&apos;s
                written quote after the visit is what you pay.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[22px] border border-border bg-surface p-6">
                <p className="font-display text-xl font-semibold text-navy-700">
                  What&apos;s included
                </p>
                <ul className="mt-3 space-y-2">
                  {s.included.map((x) => (
                    <li key={x} className="flex gap-2 text-text">
                      <Check size={18} className="mt-0.5 shrink-0 text-success" />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[22px] border border-border bg-surface p-6">
                <p className="font-display text-xl font-semibold text-navy-700">Not included</p>
                <ul className="mt-3 space-y-2">
                  {s.excluded.map((x) => (
                    <li key={x} className="flex gap-2 text-text">
                      <X size={18} className="mt-0.5 shrink-0 text-text-muted" />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-[22px] bg-navy-900 p-6 text-white">
              <ShieldCheck size={32} className="shrink-0 text-orange-300" />
              <div>
                <p className="font-semibold">Paid through Setu Safe</p>
                <p className="text-white/75">
                  You pay by milestone. Money is released only after you approve each stage with
                  photos.
                </p>
              </div>
            </div>
          </div>

          <QuoteBox job={s.title} source={`build-renovate-${slug}`} />
        </div>
      </div>
    </div>
  );
}
