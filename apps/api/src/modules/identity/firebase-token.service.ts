import {
  Inject,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { normalizeIndianMobile } from '@setu/domain';
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';
import { ENV, type Env } from '../../config/env';

const GOOGLE_KEYS =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

/**
 * Verifies Firebase Auth ID tokens from a phone-number sign-in and returns the verified
 * Indian mobile number. Google sends and checks the SMS code; we only trust the signed token.
 */
@Injectable()
export class FirebaseTokenService {
  private keys: JWTVerifyGetKey | null = null;

  constructor(@Inject(ENV) private readonly env: Env) {}

  get enabled(): boolean {
    return Boolean(this.env.FIREBASE_PROJECT_ID);
  }

  /** For tests: verify against a local key set instead of Google's. */
  useKeys(keys: JWTVerifyGetKey) {
    this.keys = keys;
  }

  async verifiedPhone(idToken: string): Promise<string> {
    const projectId = this.env.FIREBASE_PROJECT_ID;
    if (!projectId) throw new ServiceUnavailableException('Firebase sign-in is not set up');
    this.keys ??= createRemoteJWKSet(new URL(GOOGLE_KEYS));
    let payload;
    try {
      ({ payload } = await jwtVerify(idToken, this.keys, {
        issuer: `https://securetoken.google.com/${projectId}`,
        audience: projectId,
        algorithms: ['RS256'],
      }));
    } catch {
      throw new UnauthorizedException('Sign-in could not be verified. Please try again.');
    }
    const provider = (payload.firebase as { sign_in_provider?: string } | undefined)
      ?.sign_in_provider;
    const phone =
      typeof payload.phone_number === 'string' ? normalizeIndianMobile(payload.phone_number) : null;
    if (provider !== 'phone' || !phone || !payload.sub) {
      throw new UnauthorizedException('Sign in with an Indian mobile number');
    }
    return phone;
  }
}
