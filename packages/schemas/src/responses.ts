import {
  JOB_EVENT_TYPES,
  JOB_STATES,
  LOCALES,
  REQUIREMENT_STATUSES,
  REQUIREMENT_TYPES,
  ROLES,
} from '@setu/domain';
import { z } from 'zod';
import { authTokensSchema } from './auth';
import { geoPointSchema } from './common';
import { WAITLIST_ROLES } from './waitlist';

/**
 * API response shapes. Each is a codec: the input side is the JSON on the wire (what the
 * OpenAPI spec and the generated client describe), the output side is what the server
 * code returns (Dates, Postgres decimals as strings). The API encodes through these, so
 * fields not listed here are never sent.
 */

/** ISO-8601 on the wire, Date in code. */
export const timestamp = z.codec(z.iso.datetime(), z.date(), {
  decode: (s) => new Date(s),
  encode: (d) => d.toISOString(),
});
/** Postgres numeric: a number on the wire, a string from the driver. */
const decimal = z.codec(z.number().meta({ format: 'double' }), z.string(), {
  decode: (n) => String(n),
  encode: (s) => Number(s),
});
const uuid = z.uuid();
/**
 * Free text. The length bound also keeps `text.nullable()` documented as a nullable
 * string: zod writes a bare nullable string as `type: [string, null]`, which the Swagger
 * layer misreads as an array.
 */
const text = z.string().max(10_000);
const paise = z.number().int();
const json = z.unknown();

// ---------- auth & profile ----------

export const otpSentResponse = z.object({
  expiresInSeconds: z.number().int(),
  resendAfterSeconds: z.number().int(),
});

export const tokenPairResponse = authTokensSchema.omit({ user: true });
export const authSessionResponse = authTokensSchema;

export const meResponse = z.object({
  id: uuid,
  phone: z.string(),
  name: text.nullable(),
  email: text.nullable(),
  locale: z.enum(LOCALES),
  roles: z.array(z.enum(ROLES)),
  consentVersion: text.nullable(),
  whatsappOptInAt: timestamp.nullable(),
  marketingOptInAt: timestamp.nullable(),
  createdAt: timestamp,
});

export const healthResponse = z.object({ status: z.literal('ok'), db: z.literal('up') });

export const categoryResponse = z.object({
  id: uuid,
  parentId: uuid.nullable(),
  slug: z.string(),
  requirementType: z.enum(REQUIREMENT_TYPES),
  nameEn: z.string(),
  nameHi: z.string(),
  icon: text.nullable(),
});

/** A fixed-price service on the instant-booking menu. */
export const catalogServiceResponse = z.object({
  id: uuid,
  categoryId: uuid,
  slug: z.string(),
  nameEn: z.string(),
  nameHi: z.string(),
  groupEn: text.nullable(),
  groupHi: text.nullable(),
  description: text.nullable(),
  unit: z.string(),
  durationMinutes: z.number().int().nullable(),
  pricePaise: z.number().int(),
});

// ---------- requirements & jobs ----------

export const requirementResponse = z.object({
  id: uuid,
  customerId: uuid,
  orgId: uuid.nullable(),
  type: z.enum(REQUIREMENT_TYPES),
  categoryId: uuid.nullable(),
  title: z.string(),
  /** Shape depends on `type`; see `requirementDetailsSchemas`. */
  details: z.record(z.string(), json),
  addressId: uuid,
  budgetMinPaise: paise.nullable(),
  budgetMaxPaise: paise.nullable(),
  status: z.enum(REQUIREMENT_STATUSES),
  cancelReason: text.nullable(),
  matchedAt: timestamp.nullable(),
  firstQuoteAt: timestamp.nullable(),
  hiredAt: timestamp.nullable(),
  createdAt: timestamp,
  updatedAt: timestamp,
  /** The photos in `details.photos`, as links that expire after 30 minutes. */
  photoUrls: z.array(z.string()),
});

export const jobResponse = z.object({
  id: uuid,
  requirementId: uuid,
  quoteId: uuid.nullable(),
  customerId: uuid,
  partnerId: uuid,
  state: z.enum(JOB_STATES),
  agreedTotalPaise: paise,
  slotStart: timestamp.nullable(),
  onTheWayAt: timestamp.nullable(),
  startedAt: timestamp.nullable(),
  completedAt: timestamp.nullable(),
  closedAt: timestamp.nullable(),
  cancelledAt: timestamp.nullable(),
  disputedAt: timestamp.nullable(),
  createdAt: timestamp,
  updatedAt: timestamp,
});

/** Who to call once hired. `address` (the site) is for the partner and staff only. */
export const jobContactResponse = z.object({
  name: text.nullable(),
  phone: z.string(),
  address: z
    .object({
      line1: z.string(),
      line2: text.nullable(),
      tower: text.nullable(),
      flat: text.nullable(),
      sector: text.nullable(),
      city: z.string(),
      pincode: z.string(),
      location: geoPointSchema,
    })
    .nullable(),
});

/** A job as one participant sees it, with the actions open to them now. */
export const jobViewResponse = jobResponse.extend({
  /** The requirement's title. */
  title: z.string(),
  /** Only on GET /jobs/{id}; null in lists and on cancelled jobs. */
  contact: jobContactResponse.nullable(),
  viewerRole: z.enum(['customer', 'partner', 'ops', 'system']),
  availableActions: z.array(z.enum(JOB_EVENT_TYPES)),
});

/** The hire. `startCode` is shown to the customer once; the partner needs it to start. */
export const hireResponse = z.object({ job: jobResponse, startCode: z.string() });
export const startCodeResponse = z.object({ startCode: z.string() });

const actorType = z.enum(['customer', 'partner', 'ops', 'system']);

export const jobEventResponse = z.object({
  id: z.number().int(),
  jobId: uuid,
  event: z.string(),
  fromState: z.enum(JOB_STATES).nullable(),
  toState: z.enum(JOB_STATES),
  actorType,
  actorId: uuid.nullable(),
  payload: json,
  createdAt: timestamp,
});

// ---------- partners, leads & quotes ----------

const verificationStatus = z.enum(['pending', 'in_review', 'verified', 'rejected', 'suspended']);
const partnerTier = z.enum(['basic', 'verified', 'pro']);

export const partnerResponse = z.object({
  id: uuid,
  userId: uuid,
  displayName: z.string(),
  businessName: text.nullable(),
  trades: z.array(z.string()),
  gstin: text.nullable(),
  baseLocation: geoPointSchema.nullable(),
  serviceRadiusKm: z.number().int(),
  ratingAvg: decimal.nullable(),
  ratingCount: z.number().int(),
  avgResponseMinutes: z.number().int().nullable(),
  acceptanceRate: decimal.nullable(),
  tier: partnerTier,
  verificationStatus,
  leadCredits: z.number().int(),
  isOnline: z.boolean(),
  onboardedById: uuid.nullable(),
  createdAt: timestamp,
  updatedAt: timestamp,
});

const leadStatus = z.enum(['sent', 'seen', 'quoted', 'declined', 'expired']);

export const leadResponse = z.object({
  id: uuid,
  requirementId: uuid,
  partnerId: uuid,
  status: leadStatus,
  creditsSpent: z.number().int(),
  matchScore: decimal.nullable(),
  sentAt: timestamp,
  seenAt: timestamp.nullable(),
  respondedAt: timestamp.nullable(),
});

/** A lead in the partner's inbox: the job, the area (never the exact address) and distance. */
export const leadInboxItemResponse = z.object({
  id: uuid,
  status: leadStatus,
  sentAt: timestamp,
  seenAt: timestamp.nullable(),
  requirement: requirementResponse.pick({
    id: true,
    type: true,
    title: true,
    details: true,
    status: true,
    budgetMinPaise: true,
    budgetMaxPaise: true,
    createdAt: true,
    photoUrls: true,
  }),
  area: z.object({ sector: text.nullable(), city: z.string(), pincode: z.string() }),
  /** This partner's quote on the lead, if any: 'accepted' means they won the job. */
  quoteStatus: z.enum(['draft', 'sent', 'withdrawn', 'expired', 'rejected', 'accepted']).nullable(),
  distanceKm: z.number(),
  quoteId: uuid.nullable(),
});

const quoteStatus = z.enum(['draft', 'sent', 'accepted', 'rejected', 'withdrawn', 'expired']);

export const quoteRowResponse = z.object({
  id: uuid,
  leadId: uuid,
  requirementId: uuid,
  partnerId: uuid,
  status: quoteStatus,
  version: z.number().int(),
  subtotalPaise: paise,
  gstRate: z.number().int().nullable(),
  interState: z.boolean(),
  gstPaise: paise,
  totalPaise: paise,
  milestones: json,
  notes: text.nullable(),
  validUntil: timestamp.nullable(),
  sentAt: timestamp.nullable(),
  createdAt: timestamp,
  updatedAt: timestamp,
});

export const quoteLineResponse = z.object({
  id: uuid,
  quoteId: uuid,
  description: z.string(),
  quantity: z.number(),
  unit: text.nullable(),
  unitPricePaise: paise,
  amountPaise: paise,
  sortOrder: z.number().int(),
});

export const quoteResponse = quoteRowResponse.extend({ items: z.array(quoteLineResponse) });

export const quoteMessageResponse = z.object({
  quoteId: uuid,
  version: z.number().int(),
  message: text.nullable(),
  authorId: uuid.nullable(),
  createdAt: timestamp,
});

/** Public partner card on a quote: no phone or exact location before hire. */
export const partnerCardResponse = z.object({
  id: uuid,
  displayName: z.string(),
  businessName: text.nullable(),
  trades: z.array(z.string()),
  tier: partnerTier,
  verificationStatus,
  ratingAvg: decimal.nullable(),
  ratingCount: z.number().int(),
  avgResponseMinutes: z.number().int().nullable(),
  gstRegistered: z.boolean(),
});

export const quoteDetailResponse = quoteResponse.extend({
  thread: z.array(quoteMessageResponse),
  partner: partnerCardResponse.nullable(),
});

export const quoteRevisionResponse = quoteMessageResponse.extend({ id: uuid, snapshot: json });

// ---------- payments ----------

const paymentStatus = z.enum(['created', 'captured', 'failed', 'refunded']);

export const paymentOrderResponse = z.object({
  paymentId: uuid,
  razorpayOrderId: z.string(),
  amountPaise: paise,
  currency: z.literal('INR'),
  /** Public Razorpay key for the checkout. */
  keyId: z.string(),
});

export const paymentVerifiedResponse = z.object({
  paymentId: uuid,
  status: paymentStatus,
  amountPaise: paise,
});

export const jobPaymentsResponse = z.object({
  agreedTotalPaise: paise,
  /** Everything the customer has paid, including any since refunded. */
  paidPaise: paise,
  /** Refunds started to the customer's original payment method. */
  refundedPaise: paise,
  outstandingPaise: paise,
  payments: z.array(
    z.object({
      id: uuid,
      amountPaise: paise,
      status: paymentStatus,
      method: text.nullable(),
      capturedAt: timestamp.nullable(),
      createdAt: timestamp,
    }),
  ),
});

export const ledgerBalancesResponse = z.object({
  accounts: z.array(
    z.object({
      account: z.string(),
      debitPaise: paise,
      creditPaise: paise,
      /** Credits minus debits. */
      balancePaise: paise,
    }),
  ),
  /** Always 0 when the books balance. */
  trialBalancePaise: paise,
});

// ---------- notifications & waitlist ----------

export const notificationResponse = z.object({
  id: uuid,
  channel: z.enum(['whatsapp', 'push', 'sms']),
  template: z.string(),
  params: json,
  status: z.enum(['queued', 'sent', 'failed', 'skipped']),
  /** Rendered in the user's language, ready to show. */
  title: z.string(),
  body: z.string(),
  createdAt: timestamp,
});

export const waitlistJoinedResponse = z.object({ ok: z.literal(true), id: uuid });

export const waitlistSignupResponse = z.object({
  id: uuid,
  name: z.string(),
  phone: z.string(),
  role: z.enum(WAITLIST_ROLES),
  sector: text.nullable(),
  interests: z.array(z.enum(REQUIREMENT_TYPES)),
  trade: text.nullable(),
  businessName: text.nullable(),
  trades: z.array(z.string()),
  serviceRadiusKm: z.number().int().nullable(),
  gstin: text.nullable(),
  source: text.nullable(),
  consentedAt: timestamp,
  contactedAt: timestamp.nullable(),
  createdAt: timestamp,
});

export const waitlistPageResponse = z.object({
  total: z.number().int(),
  rows: z.array(waitlistSignupResponse),
});

export const waitlistSummaryResponse = z.object({
  byRole: z.array(z.object({ role: z.enum(WAITLIST_ROLES), n: z.number().int() })),
  bySector: z.array(z.object({ sector: text.nullable(), n: z.number().int() })),
});

/** Wire (JSON) type of a response schema. */
export type Wire<S extends z.ZodType> = z.input<S>;

// ---------- admin ----------

/** A partner in the admin list: the profile plus who to call. */
export const adminPartnerResponse = partnerResponse.extend({
  phone: z.string(),
  ownerName: text.nullable(),
});

export const adminOverviewResponse = z.object({
  partners: z.object({
    pending: z.number().int(),
    inReview: z.number().int(),
    verified: z.number().int(),
  }),
  openRequirements: z.number().int(),
  activeJobs: z.number().int(),
  disputedJobs: z.number().int(),
  waitlist: z.number().int(),
  /** Customer money held against jobs that have not closed. */
  heldPaise: paise,
  /** Released to partners and not yet paid out. */
  owedToPartnersPaise: paise,
  /** Refunds that did not go through and need a retry. */
  failedRefunds: z.number().int(),
});

export const adminJobResponse = jobResponse.extend({
  title: z.string(),
  customerPhone: z.string(),
  customerName: text.nullable(),
  partnerName: z.string(),
  partnerPhone: z.string(),
});

export const payoutDueResponse = z.object({
  partnerId: uuid,
  displayName: z.string(),
  phone: z.string(),
  owedPaise: paise,
});

export const payoutRecordedResponse = z.object({
  partnerId: uuid,
  paidPaise: paise,
  owedPaise: paise,
});

export const adminRefundResponse = z.object({
  id: uuid,
  jobId: uuid,
  paymentId: uuid,
  amountPaise: paise,
  status: z.enum(['requested', 'sending', 'initiated', 'processed', 'failed']),
  reason: z.string(),
  razorpayRefundId: text.nullable(),
  failureReason: text.nullable(),
  attempts: z.number().int(),
  title: z.string(),
  customerPhone: z.string(),
  customerName: text.nullable(),
  createdAt: timestamp,
  updatedAt: timestamp,
});

/** Where to PUT one photo: send exactly these headers; then pass `fileKey` back to the API. */
export const uploadSlotResponse = z.object({
  fileKey: z.string(),
  upload: z.object({
    method: z.literal('PUT'),
    url: z.string(),
    headers: z.record(z.string(), z.string()),
  }),
  expiresInSeconds: z.number().int(),
});

/** A verified-hire review. Customers appear by first name only. */
export const reviewResponse = z.object({
  id: uuid,
  jobId: uuid,
  rating: z.number().int().min(1).max(5),
  comment: text.nullable(),
  partnerReply: text.nullable(),
  repliedAt: timestamp.nullable(),
  createdAt: timestamp,
  customerFirstName: text.nullable(),
});

/** GET /jobs/{id}/review: wrapped so "no review yet" is `{ review: null }`. */
export const jobReviewResponse = z.object({ review: reviewResponse.nullable() });

export const assistantReplyResponse = z.object({
  reply: z.string(),
  /** `claude` when the model answered; `offline` for the rule-based reply. */
  source: z.enum(['claude', 'offline']),
});

/** The signed-in partner's money: released earnings, payouts and what is still owed. */
export const partnerEarningsResponse = z.object({
  owedPaise: z.number().int(),
  earnedPaise: z.number().int(),
  paidOutPaise: z.number().int(),
  thisWeekPaise: z.number().int(),
  entries: z.array(
    z.object({
      id: z.string(),
      kind: z.enum(['earning', 'payout']),
      amountPaise: z.number().int(),
      jobId: uuid.nullable(),
      jobTitle: z.string().nullable(),
      reference: z.string().nullable(),
      createdAt: timestamp,
    }),
  ),
});

export const adminServiceResponse = catalogServiceResponse.extend({
  isActive: z.boolean(),
  sortOrder: z.number().int(),
  categorySlug: z.string(),
});

export const adminUserResponse = z.object({
  id: uuid,
  phone: z.string(),
  name: text.nullable(),
  roles: z.array(z.string()),
  status: z.enum(['active', 'suspended', 'deleted']),
  phoneLocked: z.boolean(),
  lastLoginAt: timestamp.nullable(),
  createdAt: timestamp,
  partnerName: text.nullable(),
  jobCount: z.number().int(),
});

export const adminAuditResponse = z.object({
  id: z.number().int(),
  action: z.string(),
  entityType: z.string(),
  entityId: z.string(),
  actorPhone: text.nullable(),
  before: z.unknown().nullable(),
  after: z.unknown().nullable(),
  ip: text.nullable(),
  createdAt: timestamp,
});

export const jobExtraResponse = z.object({
  id: uuid,
  description: z.string(),
  amountPaise: z.number().int(),
  status: z.enum(['pending', 'approved', 'declined']),
  createdAt: timestamp,
});

export const jobMilestoneResponse = z.object({
  id: uuid,
  seq: z.number().int(),
  title: z.string(),
  percent: z.number().int(),
  amountPaise: z.number().int(),
  status: z.enum(['pending', 'ready', 'changes_requested', 'approved']),
  photoUrls: z.array(z.string()),
  note: text.nullable(),
  /** Paid into Setu Safe (this and every earlier milestone covered). */
  funded: z.boolean(),
  readyAt: timestamp.nullable(),
  approvedAt: timestamp.nullable(),
});

export const jobWorkResponse = z.object({
  extras: z.array(jobExtraResponse),
  milestones: z.array(jobMilestoneResponse),
  paidPaise: z.number().int(),
  photos: z.object({ before: z.array(z.string()), after: z.array(z.string()) }),
  /** The agreed total including approved extras. */
  totalPaise: z.number().int(),
});

/** A professional a customer can choose for a booking. */
export const catalogProResponse = z.object({
  id: uuid,
  displayName: z.string(),
  trades: z.array(z.string()),
  ratingAvg: decimal.nullable(),
  ratingCount: z.number().int(),
  jobsDone: z.number().int(),
  distanceKm: z.number(),
  gstRegistered: z.boolean(),
});

export const categoryReviewsResponse = z.object({
  average: z.number().meta({ format: 'double' }).nullable(),
  total: z.number().int(),
  /** Count of 5, 4, 3, 2 and 1 star reviews, in that order. */
  stars: z.array(z.number().int()).length(5),
  reviews: z.array(
    z.object({
      id: uuid,
      rating: z.number().int(),
      comment: text.nullable(),
      partnerReply: text.nullable(),
      customerFirstName: text.nullable(),
      sector: text.nullable(),
      serviceTitle: z.string(),
      partnerName: z.string(),
      createdAt: timestamp,
    }),
  ),
});

export const referralResponse = z.object({
  code: z.string(),
  rewardPaise: z.number().int(),
  earnedPaise: z.number().int(),
  /** Whether this user can still enter a friend's code (no code yet, no bookings yet). */
  canApply: z.boolean(),
  referred: z.array(
    z.object({
      firstName: text.nullable(),
      status: z.enum(['signed_up', 'first_job_done']),
      joinedAt: timestamp,
    }),
  ),
});

export const carePlanResponse = z.object({
  key: z.string(),
  name: z.string(),
  pricePaise: z.number().int(),
  visitsPerYear: z.number().int(),
  includes: z.array(z.string()),
});

export const amcSubscriptionResponse = z.object({
  id: uuid,
  planKey: z.string(),
  planName: z.string(),
  status: z.enum(['active', 'cancelled']),
  pricePaise: z.number().int(),
  startsOn: z.string(),
  visits: z.array(z.string()),
  nextVisit: text.nullable(),
  createdAt: timestamp,
});

export const partnerDocumentResponse = z.object({
  id: uuid,
  kind: z.enum([
    'aadhaar',
    'pan',
    'bank_account',
    'police_verification',
    'gst_certificate',
    'selfie',
    'other',
  ]),
  status: z.enum(['pending', 'approved', 'rejected', 'expired']),
  expiresOn: text.nullable(),
  /** Days until it expires (negative once expired); null when it does not expire. */
  expiresInDays: z.number().int().nullable(),
  note: text.nullable(),
  /** Short-lived link to view the file: staff and the partner only. */
  url: text.nullable(),
  updatedAt: timestamp,
});

export const partnerDocumentsResponse = z.object({
  documents: z.array(partnerDocumentResponse),
  /** Kinds this partner must provide for their trades. */
  required: z.array(z.string()),
  missing: z.array(z.string()),
  /** Verification steps for the status tracker. */
  steps: z.array(z.object({ key: z.string(), done: z.boolean() })),
});

export const expiringDocumentResponse = partnerDocumentResponse.extend({
  partnerId: uuid,
  partnerName: z.string(),
  phone: z.string(),
});

// ---------- operations ----------

export const matchingQueueItemResponse = z.object({
  id: uuid,
  title: z.string(),
  type: z.string(),
  status: z.string(),
  sector: text.nullable(),
  customerPhone: z.string(),
  createdAt: timestamp,
  ageHours: z.number().int(),
  leadsSent: z.number().int(),
  quotes: z.number().int(),
  /** Older than 24 hours with fewer than 2 quotes. */
  atRisk: z.boolean(),
});
export const rescueResponse = z.object({ leadsSent: z.number().int() });

export const reportResponse = z.object({
  id: uuid,
  reason: z.string(),
  details: text.nullable(),
  status: z.string(),
  resolutionNote: text.nullable(),
  partnerId: uuid,
  partnerName: z.string(),
  jobId: uuid.nullable(),
  reporterPhone: z.string(),
  /** Open reports against the same partner, this one included. */
  openAgainstPartner: z.number().int(),
  createdAt: timestamp,
});

export const funnelResponse = z.object({
  days: z.number().int(),
  steps: z.array(z.object({ key: z.string(), n: z.number().int() })),
  medianHoursToFirstQuote: z.number().meta({ format: 'double' }).nullable(),
  supply: z.array(
    z.object({
      trade: z.string(),
      verifiedPartners: z.number().int(),
      onlinePartners: z.number().int(),
      openRequests: z.number().int(),
    }),
  ),
  noMatch: z.number().int(),
});

export const sectorResponse = z.object({
  id: uuid,
  name: z.string(),
  status: z.enum(['live', 'waitlist']),
  customers: z.number().int(),
  openRequests: z.number().int(),
});
export const coverageResponse = z.object({
  sector: z.string(),
  status: z.enum(['live', 'waitlist', 'unknown']),
});
