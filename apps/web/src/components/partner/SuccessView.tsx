'use client';

import { CircleCheck, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { loadSuccess, type Success } from '@/lib/partner/client';
import { PARTNER, whatsappLink } from '@/lib/partner/config';
import { SUCCESS } from '@/lib/partner/copy';
import { PARTNER_TYPES } from '@/lib/partner/options';
import { btn, usePartner } from './PartnerContext';

export function SuccessView() {
  const { t, lang } = usePartner();
  const [done, setDone] = useState<Success | null | undefined>(undefined);
  useEffect(() => {
    setDone(loadSuccess());
    window.scrollTo(0, 0);
  }, []);

  if (done === undefined) return <div className="min-h-[70vh] bg-setu-bg" />;
  if (!done) {
    return (
      <section className="grid min-h-[70vh] place-items-center bg-setu-bg px-4 py-16 text-center">
        <div>
          <h1 className="text-2xl text-setu-navy">{t(SUCCESS.missing)}</h1>
          <Link href={`${PARTNER.path}#${PARTNER.formId}`} className={`${btn.primary} mt-6`}>
            {t(SUCCESS.register)}
          </Link>
        </div>
      </section>
    );
  }

  const type = PARTNER_TYPES.find((p) => p.sheetValue === done.partnerType);
  const date = new Date(done.registeredAt).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });
  const rows = [
    [SUCCESS.name, done.name],
    [SUCCESS.type, type ? t(type.label) : done.partnerType],
    [SUCCESS.date, date],
  ] as const;

  return (
    <section className="bg-setu-bg px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-[0_20px_50px_-28px_rgba(11,31,77,0.45)] ring-1 ring-setu-line sm:p-10">
        <CircleCheck size={56} strokeWidth={1.75} className="text-setu-success" aria-hidden />
        <h1 className="mt-4 text-balance text-[clamp(1.6rem,4vw,2.25rem)] leading-tight text-setu-navy">
          {t(SUCCESS.title)}
        </h1>

        <div className="mt-6 rounded-xl bg-setu-navy p-5 text-white">
          <p className="text-white/80">{t(SUCCESS.id)}</p>
          <p className="mt-1 font-poppins text-[clamp(1.25rem,5.5vw,1.9rem)] font-semibold text-setu-gold">
            {done.registrationId}
          </p>
          <p className="mt-1 text-[15px] text-white/80">{t(SUCCESS.save)}</p>
        </div>
        <dl className="mt-4 divide-y divide-setu-line">
          {rows.map(([label, value]) => (
            <div key={label[0]} className="flex flex-wrap justify-between gap-x-6 py-3">
              <dt className="text-setu-muted">{t(label)}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        {done.photosSaved < done.photosSent && (
          <p className="mt-4 border-l-4 border-setu-gold pl-4">{t(SUCCESS.photos)}</p>
        )}
        <p className="mt-5 leading-relaxed">{t(SUCCESS.message)}</p>
        <h2 className="mt-7 text-xl text-setu-navy">{t(SUCCESS.next)}</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed marker:font-semibold marker:text-setu-orange-deep">
          {SUCCESS.steps.map((s) => (
            <li key={s[0]}>{t(s)}</li>
          ))}
        </ol>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href={whatsappLink(
              `Hi Abhiyantri Setu, I have registered as a partner. My registration ID is ${done.registrationId}.`,
            )}
            target="_blank"
            rel="noreferrer"
            className={btn.primary}
          >
            <MessageCircle size={20} aria-hidden /> {t(SUCCESS.whatsapp)}
          </a>
          <Link href="/" className={btn.secondary}>
            {t(SUCCESS.home)}
          </Link>
        </div>
      </div>
    </section>
  );
}
