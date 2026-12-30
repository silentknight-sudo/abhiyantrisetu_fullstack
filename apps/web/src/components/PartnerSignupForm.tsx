'use client';

import { TRADES, type Trade } from '@setu/domain';
import { waitlistSignupSchema } from '@setu/schemas';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { track } from '@/lib/analytics';
import { api, ApiError } from '@/lib/api';
import { SECTORS, SITE } from '@/lib/content';

const TRADE_NAMES: Record<Trade, string> = {
  plumber: 'Plumber',
  electrician: 'Electrician',
  carpenter: 'Carpenter',
  painter: 'Painter',
  waterproofing: 'Waterproofing',
  'ac-technician': 'AC technician',
  mason: 'Mason',
  tiler: 'Tiler',
  contractor: 'Contractor',
  'interior-designer': 'Interior designer',
  architect: 'Architect',
  'structural-engineer': 'Structural engineer',
  'civil-engineer': 'Civil engineer',
  'vastu-consultant': 'Vastu consultant',
  'material-supplier': 'Material supplier',
  'equipment-rental': 'Equipment rental',
};
const RADII = [5, 10, 15, 25];

const input =
  'w-full rounded-xl border border-border bg-background px-4 py-3 text-left text-text outline-none transition placeholder:text-text-muted/70 focus:border-orange-400 focus:ring-4 focus:ring-orange-400/15';

function Chip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border px-3.5 py-2 text-sm font-medium transition ${
        on
          ? 'border-orange-400 bg-orange-50 text-orange-600'
          : 'border-border text-text-muted hover:border-navy-300'
      }`}
    >
      {children}
    </button>
  );
}

/** Partner (professional) sign-up from the website. Same details as the partner app's set-up. */
export function PartnerSignupForm({ source = 'partner-page' }: { source?: string }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [trades, setTrades] = useState<Trade[]>([]);
  const [sector, setSector] = useState('');
  const [radius, setRadius] = useState(10);
  const [gstin, setGstin] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!trades.length) return setError('Choose at least one trade');
    if (!sector) return setError('Choose where you work from');
    const parsed = waitlistSignupSchema.safeParse({
      name,
      phone,
      role: 'provider',
      sector,
      businessName: businessName.trim() || undefined,
      trades,
      serviceRadiusKm: radius,
      gstin: gstin.trim().toUpperCase() || undefined,
      source,
      consent,
    });
    if (!parsed.success) return setError(parsed.error.issues[0]!.message);
    setBusy(true);
    try {
      await api.joinWaitlist(parsed.data);
      track('partner_signup_submitted', { trades: trades.join(','), sector, source });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="py-6 text-center"
      >
        <CheckCircle2 size={56} className="mx-auto text-success" />
        <p className="mt-4 font-display text-3xl font-semibold text-navy-700">
          Application received.
        </p>
        <p className="mx-auto mt-2 max-w-md text-text-muted">
          Our team will call you within 2 working days to verify your details. Keep your Aadhaar,
          PAN and a work photo ready. Then you can start getting leads in the Setu Partner app.
        </p>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={submit}
      onChange={() => error && setError(null)}
      className="space-y-5 text-left"
      noValidate
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          className={input}
          placeholder="Your name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="Your name"
        />
        <input
          className={input}
          placeholder="Mobile number"
          inputMode="tel"
          autoComplete="tel-national"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/[^\d +]/g, ''))}
          aria-label="Mobile number"
        />
      </div>
      <input
        className={input}
        placeholder="Business name (optional), e.g. Ramesh Plumbing Works"
        value={businessName}
        onChange={(e) => setBusinessName(e.target.value)}
        aria-label="Business name"
      />
      <div>
        <p className="mb-2 text-sm font-semibold text-navy-700">Your trades (up to 6)</p>
        <div className="flex flex-wrap gap-2">
          {TRADES.map((t) => {
            const on = trades.includes(t);
            return (
              <Chip
                key={t}
                on={on}
                onClick={() =>
                  setTrades((cur) =>
                    on ? cur.filter((x) => x !== t) : cur.length < 6 ? [...cur, t] : cur,
                  )
                }
              >
                {TRADE_NAMES[t]}
              </Chip>
            );
          })}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <select
          className={input}
          value={sector}
          onChange={(e) => setSector(e.target.value)}
          aria-label="Where you work from"
        >
          <option value="">Where do you work from?</option>
          {SECTORS.map((s) => (
            <option key={s.slug} value={s.name}>
              {s.name}
            </option>
          ))}
          <option value="Other">Other area</option>
        </select>
        <input
          className={input}
          placeholder="GSTIN (optional)"
          maxLength={15}
          value={gstin}
          onChange={(e) => setGstin(e.target.value.toUpperCase())}
          aria-label="GSTIN"
        />
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold text-navy-700">How far will you travel?</p>
        <div className="flex flex-wrap gap-2">
          {RADII.map((r) => (
            <Chip key={r} on={radius === r} onClick={() => setRadius(r)}>
              {r} km
            </Chip>
          ))}
        </div>
      </div>
      <label className="flex items-start gap-3 text-sm text-text-muted">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1 h-4 w-4 accent-orange-500"
        />
        <span>
          I agree to be contacted by Abhiyantri Setu about joining as a partner on WhatsApp, SMS or
          calls. You can ask us to delete your details any time at {SITE.email}.
        </span>
      </label>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-3.5 font-bold text-white transition hover:bg-orange-600 disabled:opacity-60"
      >
        {busy && <Loader2 size={16} className="animate-spin" />}
        Apply to join
      </button>
    </form>
  );
}
