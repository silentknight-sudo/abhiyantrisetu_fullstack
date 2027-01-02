import Link from 'next/link';
import { WaitlistForm } from '@/components/WaitlistForm';
import { LAUNCHED } from '@/lib/launch';

/**
 * The free-quote box on Build & Renovate pages. After launch it opens the real requirement
 * form (login by OTP, quotes from verified contractors); before launch it takes an
 * early-access sign-up for this job.
 */
export function QuoteBox({ job, source }: { job: string; source: string }) {
  return (
    <aside className="rounded-[26px] border border-border bg-surface p-6 shadow-[0_30px_60px_-30px_rgba(16,36,52,0.35)] sm:p-7">
      <p className="font-display text-2xl font-semibold text-navy-700">Get free quotes</p>
      <p className="mt-1 text-sm text-text-muted">
        For: <b className="text-navy-700">{job}</b>
      </p>
      {LAUNCHED ? (
        <div className="mt-5 space-y-4">
          <p className="text-text-muted">
            Describe the job, add photos and size. Verified contractors near you send itemised
            quotes within 24 hours.
          </p>
          <Link
            href={`/post?type=renovation&title=${encodeURIComponent(job)}`}
            className="flex w-full items-center justify-center rounded-full bg-orange-500 px-6 py-4 font-bold text-navy-800 transition hover:bg-orange-400"
          >
            Get free quotes
          </Link>
        </div>
      ) : (
        <div className="mt-5">
          <p className="mb-4 text-sm text-text-muted">
            Quotes open at launch. Leave your number and we will message you on WhatsApp first, with
            quotes for this job.
          </p>
          <WaitlistForm source={source} defaultInterest="renovation" />
        </div>
      )}
      <p className="mt-4 text-center text-xs text-text-muted">
        Free · no obligation · 2+ quotes in 24 hours
      </p>
    </aside>
  );
}
