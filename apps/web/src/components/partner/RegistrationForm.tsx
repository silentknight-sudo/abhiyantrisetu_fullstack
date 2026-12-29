'use client';

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  DraftingCompass,
  HardHat,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  Truck,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { track } from '@/lib/analytics';
import {
  captureSource,
  finishRegistration,
  loadDraft,
  newKey,
  saveDraft,
  submitRegistration,
  type Photo,
} from '@/lib/partner/client';
import { PARTNER, whatsappLink } from '@/lib/partner/config';
import { FORM } from '@/lib/partner/copy';
import {
  EMPTY,
  fieldsFor,
  firstInvalidStep,
  STEPS,
  validateStep,
  type Errors,
  type FieldName,
  type FormData,
} from '@/lib/partner/form';
import type { L } from '@/lib/partner/i18n';
import { AREAS, PARTNER_TYPES, type PartnerTypeId } from '@/lib/partner/options';
import { FormField } from './FormField';
import { btn, usePartner } from './PartnerContext';
import { PhotoPicker } from './PhotoPicker';

const TYPE_ICONS: Record<PartnerTypeId, LucideIcon> = {
  individual: Wrench,
  contractor: HardHat,
  agency: Building2,
  supplier: Package,
  equipment: Truck,
  consultant: DraftingCompass,
};
const LAST = STEPS.length - 1;

/** Changing partner type clears the answers that only made sense for the old type. */
function withType(d: FormData, type: PartnerTypeId): FormData {
  if (d.partnerType === type) return d;
  return {
    ...d,
    partnerType: type,
    primaryCategory: '',
    secondary: [],
    teamSize: '',
    services: [],
  };
}

/** Progress as a bridge: each finished step completes one more arch. */
function Progress({ step }: { step: number }) {
  const { t } = usePartner();
  const x = (i: number) => 18 + i * 112.8;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-[15px]">
        <p className="font-semibold text-setu-navy">
          {t([`Step ${step + 1} of ${STEPS.length}`, `स्टेप ${step + 1} / ${STEPS.length}`])}
        </p>
        <p className="text-setu-muted">{t(STEPS[step]!.short)}</p>
      </div>
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={step + 1}
        aria-label={t(['Registration progress', 'रजिस्ट्रेशन की प्रगति'])}
      >
        <svg viewBox="0 0 600 62" className="mt-1 w-full" aria-hidden>
          {STEPS.slice(1).map((_, i) => (
            <path
              key={i}
              d={`M${x(i)} 46 Q${(x(i) + x(i + 1)) / 2} -18 ${x(i + 1)} 46`}
              fill="none"
              strokeWidth="5"
              className={`transition-[stroke] duration-500 ${i < step ? 'stroke-setu-orange' : 'stroke-setu-line'}`}
            />
          ))}
          <path d="M18 46 H582" strokeWidth="5" className="stroke-setu-line" />
          <path d={`M18 46 H${x(step)}`} strokeWidth="5" className="stroke-setu-navy" />
          {STEPS.map((_, i) => (
            <circle
              key={i}
              cx={x(i)}
              cy="46"
              r={i === step ? 13 : 9}
              strokeWidth="5"
              className={
                i < step
                  ? 'fill-setu-navy stroke-setu-navy'
                  : i === step
                    ? 'fill-setu-orange stroke-setu-navy'
                    : 'fill-white stroke-setu-line'
              }
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

export function RegistrationForm() {
  const { t, lang, chosen, clearChosen, scrollToForm } = usePartner();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [profile, setProfile] = useState<Photo[]>([]);
  const [work, setWork] = useState<Photo[]>([]);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<{ message: L; offerWhatsApp: boolean } | null>(null);
  const [ready, setReady] = useState(false);
  const key = useRef('');
  const source = useRef('Direct');
  const sending = useRef(false);
  const card = useRef<HTMLFormElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  // Restore an unfinished form from this tab, and remember where the visitor came from.
  useEffect(() => {
    const from = captureSource();
    source.current = from.source;
    const draft = loadDraft();
    key.current = draft?.key ?? newKey();
    if (draft) setStep(draft.step);
    setData((d) => {
      const base = draft?.data ?? d;
      return { ...base, referral: base.referral || from.referral };
    });
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) saveDraft({ step, key: key.current, data });
  }, [ready, step, data]);

  // A category card was tapped: select its partner type and work, and skip step 1.
  useEffect(() => {
    if (!chosen || !ready || sending.current) return;
    setData((d) => ({
      ...withType(d, chosen.type),
      ...(chosen.primary && { primaryCategory: chosen.primary }),
      ...(chosen.service && { services: [chosen.service] }),
    }));
    setErrors({});
    setFailure(null);
    setStep(1);
  }, [chosen, ready]);

  function set(name: FieldName, value: string | boolean | string[]) {
    setData((d) => ({ ...d, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  }

  function showErrors(found: Errors) {
    setErrors(found);
    requestAnimationFrame(() => {
      const first = card.current?.querySelector<HTMLElement>('[data-invalid="true"]');
      first?.querySelector<HTMLElement>('input, select, textarea')?.focus({ preventScroll: true });
      first?.scrollIntoView({ block: 'center' });
    });
  }

  function go(to: number) {
    setErrors({});
    setFailure(null);
    setStep(to);
    scrollToForm();
    requestAnimationFrame(() =>
      card.current?.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true }),
    );
  }

  function next() {
    const found = validateStep(step, data);
    if (Object.keys(found).length) return showErrors(found);
    track('partner_step_completed', { step: step + 1, type: data.partnerType });
    go(step + 1);
  }

  async function submit() {
    if (sending.current) return;
    const found = validateStep(LAST, data);
    if (Object.keys(found).length) return showErrors(found);
    const bad = firstInvalidStep(data);
    if (bad !== -1) {
      // For example a field that is not kept in the saved draft, after the page was reloaded.
      go(bad);
      return showErrors(validateStep(bad, data));
    }
    sending.current = true;
    setBusy(true);
    setFailure(null);
    const result = await submitRegistration({
      form: data,
      key: key.current,
      source: source.current,
      website: honeypot.current?.value ?? '',
      photos: [
        ...profile.map((p) => ({ kind: 'profile' as const, data: p.data })),
        ...work.map((p) => ({ kind: 'work' as const, data: p.data })),
      ],
    });
    if (result.ok) {
      track('partner_registered', { type: data.partnerType, source: source.current });
      clearChosen();
      setReady(false); // stop saving the draft that was just cleared
      finishRegistration(result.success);
      router.push(PARTNER.successPath);
      return; // stays disabled until the success page opens
    }
    track('partner_registration_failed', { code: result.code });
    setFailure(result);
    setBusy(false);
    sending.current = false;
  }

  const type = PARTNER_TYPES.find((p) => p.id === data.partnerType);
  const fields = step === 0 ? [] : fieldsFor(step, data);
  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <section
      id={PARTNER.formId}
      className="motion-reduce:scroll-mt-[72px] bg-setu-bg py-12 sm:py-20"
    >
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.9fr] lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-balance text-[clamp(1.75rem,4vw,2.75rem)] leading-tight text-setu-navy">
            {t(FORM.title)}
          </h2>
          <p className="mt-3 text-lg leading-relaxed text-setu-muted">{t(FORM.body)}</p>
          <div className="mt-8 hidden lg:block">
            <h3 className="font-semibold text-setu-navy">{t(FORM.keep)}</h3>
            <ul className="mt-3 space-y-2.5">
              {FORM.keepItems.map((k) => (
                <li key={k[0]} className="flex items-center gap-2.5">
                  <Check
                    size={18}
                    strokeWidth={3}
                    className="shrink-0 text-setu-success"
                    aria-hidden
                  />
                  {t(k)}
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-6 flex items-start gap-2.5 text-setu-text">
            <ShieldCheck size={20} className="mt-0.5 shrink-0 text-setu-success" aria-hidden />
            {t(FORM.safe)}
          </p>
          <a
            href={whatsappLink('Hi Abhiyantri Setu, I need help with partner registration.')}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-setu-navy underline decoration-setu-orange decoration-2 underline-offset-4"
          >
            <MessageCircle size={20} aria-hidden /> {t(FORM.help)}
          </a>
        </div>

        <form
          ref={card}
          noValidate
          aria-busy={busy}
          onSubmit={(e) => {
            e.preventDefault();
            if (step === LAST) void submit();
            else next();
          }}
          className="rounded-2xl bg-white p-5 shadow-[0_20px_50px_-28px_rgba(11,31,77,0.45)] ring-1 ring-setu-line sm:p-8"
        >
          <Progress step={step} />

          {step > 0 && type && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-setu-bg py-1.5 pr-1.5 pl-4">
              <p className="font-medium text-setu-navy">{t(type.label)}</p>
              <button
                type="button"
                onClick={() => go(0)}
                disabled={busy}
                className="min-h-11 rounded-lg px-3 font-semibold text-setu-orange-deep hover:bg-white"
              >
                {t(FORM.change)}
              </button>
            </div>
          )}

          <h3 tabIndex={-1} className="mt-6 text-2xl font-semibold text-setu-navy outline-none">
            {t(STEPS[step]!.title)}
          </h3>

          <fieldset disabled={busy} className="mt-5 min-w-0 space-y-6">
            {step === 0 && (
              <div data-invalid={Boolean(errors.partnerType)}>
                <div
                  role="radiogroup"
                  aria-label={t(STEPS[0]!.title)}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  {PARTNER_TYPES.map((p) => {
                    const Icon = TYPE_ICONS[p.id];
                    const on = data.partnerType === p.id;
                    return (
                      <label
                        key={p.id}
                        className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-setu-orange ${on ? 'border-setu-navy bg-setu-navy text-white' : 'border-setu-line-strong hover:border-setu-navy'}`}
                      >
                        <input
                          type="radio"
                          name="partnerType"
                          value={p.id}
                          checked={on}
                          onChange={() => {
                            setData((d) => withType(d, p.id));
                            setErrors({});
                          }}
                          className="sr-only"
                        />
                        <Icon
                          size={30}
                          strokeWidth={1.75}
                          aria-hidden
                          className={`shrink-0 ${on ? 'text-setu-gold' : 'text-setu-orange-deep'}`}
                        />
                        <span>
                          <span className="block font-poppins leading-snug font-semibold">
                            {t(p.label)}
                          </span>
                          <span
                            className={`mt-0.5 block text-[15px] leading-snug ${on ? 'text-white/80' : 'text-setu-muted'}`}
                          >
                            {t(p.hint)}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                {errors.partnerType && (
                  <p className="mt-3 font-medium text-setu-error">{t(errors.partnerType)}</p>
                )}
              </div>
            )}

            {step === 3 && (
              <p className="flex items-center gap-2 text-setu-text">
                <MapPin size={20} className="text-setu-orange-deep" aria-hidden />
                <span className="text-setu-muted">{t(FORM.city)}:</span>
                <strong className="font-semibold">{t(['Greater Noida', 'ग्रेटर नोएडा'])}</strong>
              </p>
            )}

            {fields.map((f) => (
              <div key={f.name} data-invalid={Boolean(errors[f.name])}>
                <FormField
                  field={f}
                  value={data[f.name]}
                  error={errors[f.name]}
                  onChange={(v) => set(f.name, v)}
                />
                {f.name === 'areas' && (
                  <button
                    type="button"
                    className="mt-1 min-h-11 font-semibold text-setu-orange-deep"
                    onClick={() =>
                      set(
                        'areas',
                        data.areas.length === AREAS.length ? [] : AREAS.map((a) => a.value),
                      )
                    }
                  >
                    {t(data.areas.length === AREAS.length ? FORM.clearAreas : FORM.allAreas)}
                  </button>
                )}
                {f.name === 'acceptTerms' && (
                  <p className="flex flex-wrap gap-x-5 pl-9">
                    {(
                      [
                        [PARTNER.termsPath, FORM.readTerms],
                        [PARTNER.privacyPath, FORM.readPrivacy],
                      ] as const
                    ).map(([href, label]) => (
                      <a
                        key={href}
                        href={href}
                        target="_blank"
                        className="inline-flex min-h-11 items-center font-semibold text-setu-orange-deep underline underline-offset-4"
                      >
                        {t(label)}
                      </a>
                    ))}
                  </p>
                )}
                {f.name === 'work' && (
                  <div className="mt-6">
                    <PhotoPicker
                      id="pf-work-photos"
                      label={FORM.workPhotos}
                      hint={FORM.photoHint}
                      max={PARTNER.maxWorkPhotos}
                      photos={work}
                      onChange={setWork}
                    />
                  </div>
                )}
              </div>
            ))}

            {step === 1 && (
              <PhotoPicker
                id="pf-profile-photo"
                label={FORM.profilePhoto}
                max={1}
                photos={profile}
                onChange={setProfile}
              />
            )}
          </fieldset>

          {/* Hidden from people and screen readers; bots tend to fill it in. */}
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <div role="alert">
            {hasErrors && <p className="mt-6 font-medium text-setu-error">{t(FORM.fix)}</p>}
            {failure && (
              <div className="mt-6 rounded-xl border-2 border-setu-error/40 bg-setu-error/5 p-4 leading-relaxed">
                <p>{t(failure.message)}</p>
                {failure.offerWhatsApp && (
                  <a
                    href={whatsappLink(
                      'Hi Abhiyantri Setu, I am registering as a partner and need help.',
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold text-setu-navy underline underline-offset-4"
                  >
                    <MessageCircle size={20} aria-hidden /> {t(FORM.whatsapp)}
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => go(step - 1)}
                disabled={busy}
                className={btn.secondary}
              >
                <ArrowLeft size={20} aria-hidden /> {t(FORM.back)}
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}
            <button
              type="submit"
              disabled={busy || !ready}
              className={`${btn.primary} min-h-14 text-lg ${step === LAST && lang === 'en' ? 'uppercase' : ''} sm:min-w-44`}
            >
              {busy ? (
                <>
                  <Loader2 size={20} className="animate-spin" aria-hidden /> {t(FORM.submitting)}
                </>
              ) : step === LAST ? (
                t(FORM.submit)
              ) : (
                <>
                  {t(FORM.next)} <ArrowRight size={20} aria-hidden />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
