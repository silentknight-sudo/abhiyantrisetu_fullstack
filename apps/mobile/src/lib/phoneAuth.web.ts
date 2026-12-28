/**
 * Firebase Phone Auth on the web build (Firebase JS SDK with an invisible reCAPTCHA).
 * Needs EXPO_PUBLIC_PHONE_AUTH=firebase and the EXPO_PUBLIC_FIREBASE_* web config.
 */
import type { RecaptchaVerifier } from 'firebase/auth';

export const FIREBASE_PHONE_AUTH = process.env.EXPO_PUBLIC_PHONE_AUTH === 'firebase';

export type ConfirmCode = (code: string) => Promise<string>;

async function app() {
  const { getApps, initializeApp } = await import('firebase/app');
  return (
    getApps()[0] ??
    initializeApp({
      apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
      appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
    })
  );
}

let verifier: RecaptchaVerifier | null = null;

export async function sendFirebaseCode(phoneE164: string): Promise<ConfirmCode> {
  const { getAuth, RecaptchaVerifier, signInWithPhoneNumber, signOut } =
    await import('firebase/auth');
  const auth = getAuth(await app());
  if (!verifier) {
    let el = document.getElementById('firebase-recaptcha');
    if (!el) {
      el = document.createElement('div');
      el.id = 'firebase-recaptcha';
      document.body.appendChild(el);
    }
    verifier = new RecaptchaVerifier(auth, el, { size: 'invisible' });
  }
  try {
    const confirmation = await signInWithPhoneNumber(auth, phoneE164, verifier);
    return async (code) => {
      const { user } = await confirmation.confirm(code);
      const idToken = await user.getIdToken();
      await signOut(auth).catch(() => undefined);
      return idToken;
    };
  } catch (err) {
    verifier.clear();
    verifier = null;
    throw err;
  }
}
