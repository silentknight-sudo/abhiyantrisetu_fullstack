'use client';

import { Check } from 'lucide-react';
import type { Field, FieldName, FormData } from '@/lib/partner/form';
import { FORM } from '@/lib/partner/copy';
import type { L } from '@/lib/partner/i18n';
import { usePartner } from './PartnerContext';

// 16px text or larger, so phones do not zoom in when a field is tapped.
const box =
  'w-full rounded-xl border-2 bg-white px-4 text-[17px] text-setu-text outline-none transition-colors focus:border-setu-navy';
const pill =
  'inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border-2 px-4 py-2 leading-snug font-medium select-none has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-setu-orange';

interface Props {
  field: Field;
  value: FormData[FieldName];
  error?: L;
  onChange: (value: string | boolean | string[]) => void;
}

/** Draws one field from its definition in lib/partner/form.ts. */
export function FormField({ field: f, value, error, onChange }: Props) {
  const { t } = usePartner();
  const id = `pf-${f.name}`;
  const notes = [f.hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  const aria = {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': notes || undefined,
  };
  const border = error ? 'border-setu-error' : 'border-setu-line-strong';

  const label = (
    <>
      {t(f.label)}
      {!f.required && f.kind !== 'check' && (
        <span className="ml-1.5 font-normal text-setu-muted">({t(FORM.optional)})</span>
      )}
    </>
  );
  const hint = f.hint && (
    <p id={`${id}-hint`} className="mt-0.5 text-[15px] text-setu-muted">
      {t(f.hint)}
    </p>
  );
  const errorText = error && (
    <p id={`${id}-error`} className="mt-1.5 text-[15px] font-medium text-setu-error">
      {t(error)}
    </p>
  );

  if (f.kind === 'check') {
    return (
      <div data-field={f.name}>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5 leading-relaxed">
          <input
            id={id}
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            className="mt-0.5 h-6 w-6 shrink-0 accent-setu-navy"
            {...aria}
          />
          <span>{t(f.label)}</span>
        </label>
        {errorText}
      </div>
    );
  }

  if (f.kind === 'radio' || f.kind === 'chips') {
    const many = f.kind === 'chips';
    const selected = many ? (value as string[]) : [String(value)];
    return (
      <fieldset data-field={f.name} {...aria}>
        <legend className="font-semibold text-setu-navy">{label}</legend>
        {hint}
        <div className="mt-2 flex flex-wrap gap-2">
          {f.options!.map((o) => {
            const on = selected.includes(o.value);
            return (
              <label
                key={o.value}
                className={`${pill} ${on ? 'border-setu-navy bg-setu-navy text-white' : `${border} bg-white hover:border-setu-navy`}`}
              >
                <input
                  type={many ? 'checkbox' : 'radio'}
                  name={id}
                  value={o.value}
                  checked={on}
                  onChange={() =>
                    onChange(
                      !many
                        ? o.value
                        : on
                          ? selected.filter((v) => v !== o.value)
                          : [...selected, o.value],
                    )
                  }
                  className="sr-only"
                />
                {on && <Check size={18} strokeWidth={3} className="text-setu-gold" aria-hidden />}
                {t(o.label)}
              </label>
            );
          })}
        </div>
        {errorText}
      </fieldset>
    );
  }

  const common = {
    id,
    value: String(value),
    maxLength: f.kind === 'tel' ? 16 : f.kind === 'pin' ? 6 : f.max,
    autoComplete: f.autoComplete ?? 'off',
    ...aria,
  };
  return (
    <div data-field={f.name}>
      <label htmlFor={id} className="font-semibold text-setu-navy">
        {label}
      </label>
      {hint}
      <div className="mt-2">
        {f.kind === 'select' ? (
          <select
            id={id}
            value={String(value)}
            onChange={(e) => onChange(e.target.value)}
            className={`${box} h-14 ${border}`}
            {...aria}
          >
            <option value="">{t(FORM.selectPlaceholder)}</option>
            {f.options!.map((o) => (
              <option key={o.value} value={o.value}>
                {t(o.label)}
              </option>
            ))}
          </select>
        ) : f.kind === 'textarea' ? (
          <textarea
            {...common}
            rows={3}
            onChange={(e) => onChange(e.target.value)}
            className={`${box} py-3 ${border}`}
          />
        ) : f.kind === 'tel' ? (
          <div className="flex">
            <span className="grid h-14 place-items-center rounded-l-xl border-2 border-r-0 border-setu-line-strong bg-setu-bg px-3.5 font-medium">
              +91
            </span>
            <input
              {...common}
              type="tel"
              inputMode="tel"
              onChange={(e) => onChange(e.target.value.replace(/[^\d +-]/g, ''))}
              className={`${box} h-14 rounded-l-none tracking-wide ${border}`}
            />
          </div>
        ) : (
          <input
            {...common}
            type="text"
            inputMode={f.kind === 'pin' ? 'numeric' : undefined}
            onChange={(e) =>
              onChange(f.kind === 'pin' ? e.target.value.replace(/\D/g, '') : e.target.value)
            }
            className={`${box} h-14 ${f.kind === 'pin' ? 'max-w-44 tracking-widest' : ''} ${border}`}
          />
        )}
      </div>
      {errorText}
    </div>
  );
}
