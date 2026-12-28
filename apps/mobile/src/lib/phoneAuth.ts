/**
 * Firebase Phone Auth on Android/iOS (@react-native-firebase). Google sends and checks the SMS
 * code; the app hands Firebase's ID token to the API, which issues the Setu session.
 * Switched on by EXPO_PUBLIC_PHONE_AUTH=firebase in a build that has google-services.json.
 */

export const FIREBASE_PHONE_AUTH = process.env.EXPO_PUBLIC_PHONE_AUTH === 'firebase';

export type ConfirmCode = (code: string) => Promise<string>;

/** Sends the SMS to an E.164 number (+91…) and returns a function that checks the code. */
export async function sendFirebaseCode(phoneE164: string): Promise<ConfirmCode> {
  // Loaded only when switched on: builds without the Firebase native module never touch it.
  const { getApp } = await import('@react-native-firebase/app');
  const { getAuth, signInWithPhoneNumber, signOut } = await import('@react-native-firebase/auth');
  const auth = getAuth(getApp());
  const confirmation = await signInWithPhoneNumber(auth, phoneE164);
  return async (code) => {
    const credential = await confirmation.confirm(code);
    const user = credential?.user ?? auth.currentUser;
    if (!user) throw new Error('Verification failed. Please try again.');
    const idToken = await user.getIdToken();
    // The Setu session takes over from here.
    await signOut(auth).catch(() => undefined);
    return idToken;
  };
}
