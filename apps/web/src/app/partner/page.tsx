import { BadgeCheck, IndianRupee, MessageCircle, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import { PartnerSignupForm } from '@/components/PartnerSignupForm';

export const metadata: Metadata = {
  title: 'Join as a partner',
  description:
    'Plumbers, electricians, contractors, architects and suppliers in Greater Noida: get verified leads near you, quote, get hired and get paid on time.',
};

const POINTS = [
  {
    Icon: MessageCircle,
    title: 'Leads near you',
    body: 'Verified job requests on WhatsApp and the app.',
  },
  {
    Icon: IndianRupee,
    title: 'Paid on time',
    body: 'Customers pay into Setu Safe before work starts.',
  },
  {
    Icon: BadgeCheck,
    title: 'Verified badge',
    body: 'Stand out with your documents checked by Setu.',
  },
  { Icon: ShieldCheck, title: 'No lead fees', body: 'Setu earns only when you get the job.' },
];

export default function PartnerPage() {
  return (
    <div className="min-h-screen bg-background pt-[72px]">
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:py-24">
        <div>
          <p className="text-sm font-semibold tracking-[0.3em] text-orange-600 uppercase">
            For partners
          </p>
          <h1 className="mt-3 text-[clamp(2.4rem,5vw,3.8rem)] leading-[1.04] text-navy-700">
            Grow your work with <em>Abhiyantri Setu.</em>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-text-muted">
            Fill in this short form. Our team will call you to verify your documents, and then you
            start getting leads in Greater Noida.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {POINTS.map(({ Icon, title, body }) => (
              <li key={title} className="rounded-2xl border border-border bg-surface p-4">
                <Icon size={20} className="text-orange-500" />
                <p className="mt-2 font-bold text-navy-700">{title}</p>
                <p className="mt-1 text-sm text-text-muted">{body}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[28px] border border-border bg-surface p-6 shadow-[0_30px_60px_-30px_rgba(16,36,52,0.35)] sm:p-8">
          <p className="mb-5 font-display text-2xl font-semibold text-navy-700">
            Partner sign-up form
          </p>
          <PartnerSignupForm />
        </div>
      </section>
    </div>
  );
}
