'use client';

import { ImagePlus, Loader2, X } from 'lucide-react';
import { useState } from 'react';
import { shrinkPhoto, type Photo } from '@/lib/partner/client';
import { FORM } from '@/lib/partner/copy';
import type { L } from '@/lib/partner/i18n';
import { usePartner } from './PartnerContext';

interface Props {
  id: string;
  label: L;
  hint?: L;
  max: number;
  photos: Photo[];
  onChange: (photos: Photo[]) => void;
}

/** Chooses photos and shrinks them on the phone before upload. */
export function PhotoPicker({ id, label, hint, max, photos, onChange }: Props) {
  const { t } = usePartner();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function add(files: File[]) {
    setBusy(true);
    setFailed(false);
    const next = [...photos];
    // One at a time: decoding several camera photos together can crash a low-memory phone.
    for (const file of files.slice(0, max - photos.length)) {
      try {
        next.push(await shrinkPhoto(file));
      } catch {
        setFailed(true);
      }
    }
    onChange(next);
    setBusy(false);
  }

  return (
    <div>
      <p className="font-semibold text-setu-navy">
        {t(label)}
        <span className="ml-1.5 font-normal text-setu-muted">({t(FORM.optional)})</span>
      </p>
      {hint && <p className="mt-0.5 text-[15px] text-setu-muted">{t(hint)}</p>}
      <div className="mt-2 flex flex-wrap gap-3">
        {photos.map((p, i) => (
          <div key={p.url.slice(-40) + i} className="relative">
            {/* A local preview, so next/image has nothing to optimise. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt="" className="h-24 w-24 rounded-xl object-cover" />
            <button
              type="button"
              aria-label={t(FORM.removePhoto)}
              onClick={() => onChange(photos.filter((_, n) => n !== i))}
              className="absolute -top-2 -right-2 grid h-9 w-9 place-items-center rounded-full bg-setu-navy text-white ring-2 ring-white"
            >
              <X size={18} />
            </button>
          </div>
        ))}
        {photos.length < max && (
          <label className="grid h-24 min-w-24 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-setu-line-strong px-3 text-center text-sm font-semibold text-setu-navy hover:border-setu-navy has-focus-visible:outline-3 has-focus-visible:outline-setu-orange">
            <span className="grid justify-items-center gap-1.5">
              {busy ? (
                <Loader2 size={24} className="animate-spin" aria-hidden />
              ) : (
                <ImagePlus size={24} aria-hidden />
              )}
              {t(FORM.addPhoto)}
            </span>
            <input
              id={id}
              type="file"
              accept="image/*"
              multiple={max > 1}
              disabled={busy}
              className="sr-only"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = '';
                void add(files);
              }}
            />
          </label>
        )}
      </div>
      {failed && (
        <p role="alert" className="mt-2 text-[15px] font-medium text-setu-error">
          {t(FORM.photoError)}
        </p>
      )}
    </div>
  );
}
