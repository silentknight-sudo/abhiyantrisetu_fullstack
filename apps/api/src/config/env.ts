import { z } from 'zod';

const secret = z.string().min(32, 'must be at least 32 characters');

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().default(4000),
    DATABASE_URL: z.string().url(),
    REDIS_URL: z.string().url().default('redis://localhost:6379'),
    JWT_ACCESS_SECRET: secret,
    OTP_HASH_SECRET: secret,
    ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(900),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),
    // disabled: login is switched off (pre-launch, before DLT approval); OTP requests get a 503.
    /**
     * Optional store-review login, "+91XXXXXXXXXX:123456": that one number gets this fixed
     * code and no SMS, so Google Play / App Store reviewers can sign in. Leave unset otherwise.
     */
    REVIEW_LOGIN: z
      .string()
      .regex(/^\+91[6-9]\d{9}:\d{6}$/, 'REVIEW_LOGIN must look like +919999900001:482913')
      .optional(),
    SMS_PROVIDER: z.enum(['console', 'msg91', 'disabled']).default('console'),
    MSG91_AUTH_KEY: z.string().optional(),
    MSG91_OTP_TEMPLATE_ID: z.string().optional(),
    /**
     * Firebase project id. When set, the apps can sign in with Firebase Phone Auth (Google sends
     * the SMS) and POST the Firebase ID token to /v1/auth/firebase.
     */
    FIREBASE_PROJECT_ID: z
      .string()
      .regex(/^[a-z0-9-]{4,40}$/)
      .optional(),
    // WhatsApp Business (Meta Cloud API, directly or through a BSP that exposes it).
    WHATSAPP_PROVIDER: z.enum(['console', 'meta', 'disabled']).default('console'),
    WHATSAPP_TOKEN: z.string().optional(),
    WHATSAPP_PHONE_NUMBER_ID: z.string().optional(),
    WHATSAPP_APP_SECRET: z.string().optional(),
    WHATSAPP_VERIFY_TOKEN: z.string().optional(),
    // Push notifications through Expo (FCM + APNs).
    PUSH_PROVIDER: z.enum(['console', 'expo', 'disabled']).default('console'),
    EXPO_ACCESS_TOKEN: z.string().optional(),
    // Payments. fake: local order ids, same signature checks (dev/test only).
    PAYMENTS_PROVIDER: z.enum(['fake', 'razorpay', 'disabled']).default('fake'),
    /** Photo storage. Default: local disk in development and test, disabled in production. */
    STORAGE_PROVIDER: z.enum(['local', 's3', 'disabled']).optional(),
    STORAGE_LOCAL_DIR: z.string().default('.uploads'),
    S3_BUCKET: z.string().optional(),
    S3_REGION: z.string().default('ap-south-1'),
    S3_ACCESS_KEY_ID: z.string().optional(),
    S3_SECRET_ACCESS_KEY: z.string().optional(),
    /** Where this API is reachable, for local-storage upload links (dev only). */
    PUBLIC_API_URL: z.string().url().optional(),
    /** Setu AI. Without a key the assistant answers from the built-in rate card. */
    ANTHROPIC_API_KEY: z.string().optional(),
    RAZORPAY_KEY_ID: z.string().optional(),
    RAZORPAY_KEY_SECRET: z.string().optional(),
    RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
    /** Platform fee taken when a job's held money is released, in basis points (100 = 1%). */
    PLATFORM_FEE_BPS: z.coerce.number().int().min(0).max(10_000).default(0),
    // inline: send during the request (dev/test). queue: hand to the BullMQ worker (production).
    NOTIFICATIONS_DELIVERY: z.enum(['inline', 'queue']).default('inline'),
    /** Where rate-limit counters live; `redis` is required to run more than one API task. */
    THROTTLE_STORE: z.enum(['memory', 'redis']).optional(),
    /**
     * Proxies in front of the API (Render, Cloudflare, a load balancer). Only that many
     * X-Forwarded-For entries are believed, so clients cannot fake their IP to dodge the
     * per-IP limits. 0 when the API is reached directly.
     */
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(1),
    CORS_ORIGINS: z
      .string()
      .default('')
      .transform((s) =>
        s
          .split(',')
          .map((o) => o.trim())
          .filter(Boolean),
      ),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production' && env.SMS_PROVIDER === 'console') {
      ctx.addIssue({
        code: 'custom',
        path: ['SMS_PROVIDER'],
        message: 'console SMS is not allowed in production',
      });
    }
    if (env.NODE_ENV === 'production' && env.STORAGE_PROVIDER === 'local') {
      ctx.addIssue({
        code: 'custom',
        path: ['STORAGE_PROVIDER'],
        message: 'local photo storage is not allowed in production; use s3',
      });
    }
    if (
      env.STORAGE_PROVIDER === 's3' &&
      (!env.S3_BUCKET || !env.S3_ACCESS_KEY_ID || !env.S3_SECRET_ACCESS_KEY)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['S3_BUCKET'],
        message:
          'S3_BUCKET, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY are required when STORAGE_PROVIDER=s3',
      });
    }
    if (env.NODE_ENV === 'production' && env.PAYMENTS_PROVIDER === 'fake') {
      ctx.addIssue({
        code: 'custom',
        path: ['PAYMENTS_PROVIDER'],
        message: 'fake payments are not allowed in production',
      });
    }
    if (
      env.PAYMENTS_PROVIDER === 'razorpay' &&
      (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET || !env.RAZORPAY_WEBHOOK_SECRET)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['RAZORPAY_KEY_ID'],
        message:
          'RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET are required when PAYMENTS_PROVIDER=razorpay',
      });
    }
    for (const key of ['WHATSAPP_PROVIDER', 'PUSH_PROVIDER'] as const) {
      if (env.NODE_ENV === 'production' && env[key] === 'console') {
        ctx.addIssue({
          code: 'custom',
          path: [key],
          message: 'console delivery is not allowed in production',
        });
      }
    }
    if (
      env.WHATSAPP_PROVIDER === 'meta' &&
      (!env.WHATSAPP_TOKEN ||
        !env.WHATSAPP_PHONE_NUMBER_ID ||
        !env.WHATSAPP_APP_SECRET ||
        !env.WHATSAPP_VERIFY_TOKEN)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['WHATSAPP_TOKEN'],
        message:
          'WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_APP_SECRET and WHATSAPP_VERIFY_TOKEN are required when WHATSAPP_PROVIDER=meta',
      });
    }
    if (env.SMS_PROVIDER === 'msg91' && (!env.MSG91_AUTH_KEY || !env.MSG91_OTP_TEMPLATE_ID)) {
      ctx.addIssue({
        code: 'custom',
        path: ['MSG91_AUTH_KEY'],
        message: 'MSG91_AUTH_KEY and MSG91_OTP_TEMPLATE_ID are required when SMS_PROVIDER=msg91',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

export const ENV = Symbol('ENV');

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Invalid environment:\n${issues}`);
  }
  return parsed.data;
}
