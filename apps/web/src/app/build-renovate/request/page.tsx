import type { Metadata } from 'next';
import Link from 'next/link';
import { QuoteBox } from '@/components/build-renovate/QuoteBox';

export const metadata: Metadata = {
  title: 'Get free renovation quotes',
  description:
    'Tell us the job. Verified contractors in Greater Noida send itemised quotes within 24 hours.',
  robots: { index: false },
};

export default async function RequestPage({
  searchParams,
}: {
  searchParams: Promise<{ job?: string }>;
}) {
  const job = ((await searchParams).job ?? 'Renovation').slice(0, 80) || 'Renovation';
  return (
    <div className="min-h-screen bg-background pt-[72px]">
      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <Link href="/build-renovate" className="text-sm text-text-muted hover:text-orange-600">
          ← Build &amp; Renovate
        </Link>
        <h1 className="mt-4 text-[clamp(2rem,4vw,2.8rem)] leading-tight text-navy-700">{job}</h1>
        <p className="mt-2 mb-6 text-text-muted">
          Custom job: verified contractors visit, measure and send itemised quotes.
        </p>
        <QuoteBox job={job} source="build-renovate-request" />
      </div>
    </div>
  );
}
