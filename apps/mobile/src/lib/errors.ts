import { ApiError } from '@setu/api-client';

type Body = { message?: unknown; errors?: { message?: string }[] };

/** A message fit to show the user, for any thrown value or API error body. */
const FIREBASE_MESSAGES: Record<string, string> = {
  'auth/invalid-verification-code': 'That code is not right. Check the SMS and try again.',
  'auth/code-expired': 'This code has expired. Ask for a new one.',
  'auth/session-expired': 'This code has expired. Ask for a new one.',
  'auth/invalid-phone-number': 'Enter a 10-digit Indian mobile number',
  'auth/too-many-requests': 'Too many tries. Please wait a few minutes and try again.',
  'auth/quota-exceeded': 'We cannot send codes right now. Please try again later.',
  'auth/network-request-failed': 'Could not reach Abhiyantri Setu. Check your connection.',
};

export function errorMessage(err: unknown): string {
  const fbCode = (err as { code?: unknown } | null)?.code;
  if (typeof fbCode === 'string' && fbCode.startsWith('auth/')) {
    return FIREBASE_MESSAGES[fbCode] ?? 'Could not send or check the code. Please try again.';
  }
  const body = (err instanceof ApiError ? err.body : err) as Body | null | undefined;
  const firstIssue = body?.errors?.[0]?.message;
  if (firstIssue) return firstIssue;
  if (body && typeof body.message === 'string') return body.message;
  if (body && Array.isArray(body.message)) return body.message.join(', ');
  if (err instanceof TypeError) return 'Could not reach Abhiyantri Setu. Check your connection.';
  return 'Something went wrong. Please try again.';
}
