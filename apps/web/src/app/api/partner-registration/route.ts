import { firstInvalidStep, parseFormData, toSheetFields } from '@/lib/partner/form';

/**
 * Receives the partner form and passes it to the Google Apps Script web app.
 *
 * The browser never talks to Apps Script itself. That avoids its cross-origin (CORS) limits
 * and keeps the script address and shared secret on the server.
 */
export const runtime = 'nodejs';
export const maxDuration = 60;

// Vercel rejects request bodies above 4.5 MB.
const MAX_BYTES = 4_300_000;

const STATUS: Record<string, number> = {
  VALIDATION: 422,
  DUPLICATE_MOBILE: 409,
  BUSY: 503,
  TOO_LARGE: 413,
};

const fail = (code: string, status: number) => Response.json({ ok: false, code }, { status });

export async function POST(req: Request) {
  const url = process.env.PARTNER_SHEETS_WEBAPP_URL;
  const secret = process.env.PARTNER_SHEETS_SECRET;
  if (!url || !secret) {
    console.error('Partner registration: set PARTNER_SHEETS_WEBAPP_URL and PARTNER_SHEETS_SECRET.');
    return fail('NOT_CONFIGURED', 503);
  }

  // Only this website's own pages may submit.
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (origin && URL.canParse(origin) && new URL(origin).host !== host)
    return fail('FORBIDDEN', 403);

  const raw = await req.text();
  if (Buffer.byteLength(raw) > MAX_BYTES) return fail('TOO_LARGE', 413);

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) ?? {};
  } catch {
    return fail('BAD_REQUEST', 400);
  }
  // Hidden field that people never see; only bots fill it.
  if (body.website) return fail('BAD_REQUEST', 400);

  const form = parseFormData(body.form);
  if (firstInvalidStep(form) !== -1) return fail('VALIDATION', 422);

  const photos = (Array.isArray(body.photos) ? body.photos : [])
    .slice(0, 5)
    .filter((p) => typeof p?.data === 'string')
    .map((p) => ({ kind: p.kind === 'profile' ? 'profile' : 'work', data: p.data }));

  try {
    // Apps Script answers with a redirect to the JSON reply; fetch follows it.
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        secret,
        submissionKey: String(body.key ?? ''),
        fields: toSheetFields(form, String(body.source || 'Direct').slice(0, 150)),
        photos,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(55_000),
    });
    const text = await res.text();
    let reply: Record<string, unknown>;
    try {
      reply = JSON.parse(text);
    } catch {
      // Apps Script sends an HTML page when the deployment address or its access is wrong.
      console.error(`Partner registration: Apps Script sent HTTP ${res.status} without JSON.`);
      return fail('UPSTREAM', 502);
    }
    if (reply.ok !== true || !reply.registrationId) {
      const code = String(reply.code ?? 'UPSTREAM');
      if (code !== 'DUPLICATE_MOBILE')
        console.error(`Partner registration: Apps Script said ${code}.`);
      return fail(code, STATUS[code] ?? 502);
    }
    return Response.json(reply);
  } catch (err) {
    // The row may or may not have been written; the submission key makes a retry safe.
    console.error('Partner registration: no reply from Apps Script.', (err as Error)?.name);
    return fail('NETWORK', 504);
  }
}
