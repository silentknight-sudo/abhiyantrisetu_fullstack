'use client';

import { PARTNER } from './config';
import { EMPTY, NOT_STORED, parseFormData, type FormData } from './form';
import type { L } from './i18n';

/** Browser-side helpers: saved draft, photo shrinking and submitting. */

const DRAFT_KEY = 'setu-partner-draft';
const SOURCE_KEY = 'setu-partner-source';
const SUCCESS_KEY = 'setu-partner-success';

function read(key: string): unknown {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private browsing or full storage: the form still works, it just isn't remembered.
  }
}
function remove(key: string) {
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* nothing to clear */
  }
}

export interface Draft {
  step: number;
  key: string;
  data: FormData;
}

export function newKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function loadDraft(): Draft | null {
  const raw = read(DRAFT_KEY) as Partial<Draft> | null;
  if (!raw || typeof raw.key !== 'string' || typeof raw.step !== 'number') return null;
  return { step: Math.min(Math.max(raw.step, 0), 5), key: raw.key, data: parseFormData(raw.data) };
}

export function saveDraft(draft: Draft) {
  const data = { ...draft.data };
  for (const name of NOT_STORED) Object.assign(data, { [name]: EMPTY[name] });
  write(DRAFT_KEY, { ...draft, data });
}

/** Where this visitor came from (?utm_source=…, ?source=…) and who referred them (?ref=…). */
export function captureSource(): { source: string; referral: string } {
  const saved = read(SOURCE_KEY) as { source: string; referral: string } | null;
  const q = new URLSearchParams(window.location.search);
  const fromUrl = [
    q.get('utm_source') ?? q.get('source'),
    q.get('utm_medium'),
    q.get('utm_campaign'),
  ]
    .filter(Boolean)
    .join(' / ')
    .slice(0, 150);
  let site = '';
  try {
    const host = document.referrer ? new URL(document.referrer).hostname : '';
    if (host && host !== window.location.hostname) site = host.replace(/^www\./, '');
  } catch {
    /* unreadable referrer */
  }
  const value = {
    source: fromUrl || saved?.source || site || 'Direct',
    referral: (q.get('ref') ?? saved?.referral ?? '').slice(0, 40),
  };
  write(SOURCE_KEY, value);
  return value;
}

export interface Photo {
  /** Base64 JPEG without the data: prefix. */
  data: string;
  url: string;
}

const MAX_SIDE = 1280;
const MAX_CHARS = 550_000;

/** Shrinks a phone photo to a small JPEG, so uploads work on slow mobile data. */
export async function shrinkPhoto(file: File): Promise<Photo> {
  const src = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    let scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    let quality = 0.75;
    for (let i = 0; i < 6; i++) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) break;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL('image/jpeg', quality);
      const data = url.slice(url.indexOf(',') + 1);
      if (data.length <= MAX_CHARS) return { data, url };
      quality -= 0.1;
      scale *= 0.85;
    }
    throw new Error('Photo could not be made small enough');
  } finally {
    URL.revokeObjectURL(src);
  }
}

export interface Success {
  registrationId: string;
  name: string;
  partnerType: string;
  category: string;
  registeredAt: string;
  photosSent: number;
  photosSaved: number;
}

// Also kept in memory, so the success page works when browser storage is blocked.
let lastSuccess: Success | null = null;

export function finishRegistration(success: Success) {
  lastSuccess = success;
  remove(DRAFT_KEY);
  write(SUCCESS_KEY, success);
}

export const loadSuccess = () => lastSuccess ?? (read(SUCCESS_KEY) as Success | null);

export type SubmitResult =
  { ok: true; success: Success } | { ok: false; code: string; message: L; offerWhatsApp: boolean };

const ERRORS: Record<string, L> = {
  DUPLICATE_MOBILE: [
    'This mobile number is already registered with us, so you do not need to register again. Message us on WhatsApp to ask about it or change your details.',
    'यह मोबाइल नंबर पहले से रजिस्टर है, दोबारा रजिस्टर करने की ज़रूरत नहीं है। जानकारी के लिए या कुछ बदलने के लिए हमें WhatsApp करें।',
  ],
  VALIDATION: [
    'Some details are missing or incorrect. Please check each step and try again.',
    'कुछ जानकारी अधूरी या गलत है। कृपया हर स्टेप जाँचें और फिर कोशिश करें।',
  ],
  BUSY: [
    'Many people are registering right now. Please wait a minute and press submit again. Your details are still here.',
    'अभी बहुत लोग रजिस्टर कर रहे हैं। एक मिनट रुककर फिर से भेजें। आपकी जानकारी यहीं है।',
  ],
  TOO_LARGE: [
    'The photos are too large. Please remove one or two and submit again.',
    'फोटो बहुत बड़ी हैं। एक-दो फोटो हटाकर फिर से भेजें।',
  ],
  NETWORK: [
    'We could not confirm your registration. Check your internet and press submit again. You will not be registered twice.',
    'आपके रजिस्ट्रेशन की पुष्टि नहीं हो पाई। इंटरनेट जाँचें और फिर से भेजें। आप दो बार रजिस्टर नहीं होंगे।',
  ],
  FAILED: [
    'Your registration was not saved because of a problem on our side. Please try again, or register with us on WhatsApp.',
    'हमारी तरफ से समस्या के कारण रजिस्ट्रेशन सेव नहीं हुआ। फिर से कोशिश करें, या WhatsApp पर रजिस्टर करें।',
  ],
};

export async function submitRegistration(body: {
  form: FormData;
  key: string;
  source: string;
  website: string;
  photos: { kind: 'profile' | 'work'; data: string }[];
}): Promise<SubmitResult> {
  const fail = (code: string, known = ERRORS[code]): SubmitResult => ({
    ok: false,
    code,
    message: known ?? ERRORS.FAILED!,
    offerWhatsApp: !known || code === 'DUPLICATE_MOBILE' || code === 'NETWORK',
  });
  try {
    const res = await fetch(PARTNER.apiPath, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(90_000),
    });
    if (res.status === 413) return fail('TOO_LARGE');
    const reply = await res.json();
    // Success only when Google Sheets answered with a registration ID.
    if (!res.ok || !reply.ok || !reply.registrationId) return fail(reply.code ?? 'FAILED');
    return {
      ok: true,
      success: {
        registrationId: reply.registrationId,
        name: reply.name,
        partnerType: reply.partnerType,
        category: reply.category,
        registeredAt: reply.registeredAt,
        photosSent: reply.repeat ? 0 : body.photos.length,
        photosSaved: reply.photosSaved ?? 0,
      },
    };
  } catch {
    return fail('NETWORK');
  }
}
