import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type CryptoKey } from 'jose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ENV, type Env } from '../src/config/env';
import { FirebaseTokenService } from '../src/modules/identity/firebase-token.service';
import { bearer, createTestApp, freshIp, type TestContext } from './setup';

const PROJECT = 'setu-test-project';
let ctx: TestContext;
let key: CryptoKey;
let otherKey: CryptoKey;

beforeAll(async () => {
  ctx = await createTestApp();
  const pair = await generateKeyPair('RS256');
  key = pair.privateKey;
  otherKey = (await generateKeyPair('RS256')).privateKey;
  const jwk = { ...(await exportJWK(pair.publicKey)), kid: 'k1', alg: 'RS256' };
  (ctx.app.get<Env>(ENV) as { FIREBASE_PROJECT_ID?: string }).FIREBASE_PROJECT_ID = PROJECT;
  ctx.app.get(FirebaseTokenService).useKeys(createLocalJWKSet({ keys: [jwk] }));
});
afterAll(async () => {
  await ctx?.app.close();
});

function token(
  claims: Record<string, unknown>,
  opts: { signer?: CryptoKey; aud?: string; iss?: string } = {},
) {
  return new SignJWT({ firebase: { sign_in_provider: 'phone' }, ...claims })
    .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
    .setIssuer(opts.iss ?? `https://securetoken.google.com/${PROJECT}`)
    .setAudience(opts.aud ?? PROJECT)
    .setSubject('firebase-uid-1')
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(opts.signer ?? key);
}
const post = (idToken: string) =>
  ctx.http().post('/v1/auth/firebase').set('x-forwarded-for', freshIp()).send({ idToken });

describe('Firebase phone login', () => {
  it('signs in with a verified phone token', async () => {
    const res = await post(await token({ phone_number: '+919822200001' })).expect(200);
    expect(res.body.user.phone).toBe('+919822200001');
    expect(res.body.user.isNew).toBe(true);
    const me = await ctx.http().get('/v1/me').set(bearer(res.body.accessToken)).expect(200);
    expect(me.body.phone).toBe('+919822200001');
    const again = await post(await token({ phone_number: '+919822200001' })).expect(200);
    expect(again.body.user.id).toBe(res.body.user.id);
  });

  it('rejects a token signed by another key', async () => {
    await post(await token({ phone_number: '+919822200002' }, { signer: otherKey })).expect(401);
  });

  it('rejects a token for another Firebase project', async () => {
    await post(await token({ phone_number: '+919822200003' }, { aud: 'other-project' })).expect(
      401,
    );
    await post(
      await token({ phone_number: '+919822200003' }, { iss: 'https://securetoken.google.com/x' }),
    ).expect(401);
  });

  it('rejects non-phone and non-Indian sign-ins', async () => {
    await post(
      await token({ phone_number: '+919822200004', firebase: { sign_in_provider: 'password' } }),
    ).expect(401);
    await post(await token({ phone_number: '+14155550100' })).expect(401);
    await post(await token({})).expect(401);
  });
});
