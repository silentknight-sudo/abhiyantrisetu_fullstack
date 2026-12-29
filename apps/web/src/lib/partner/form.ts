import { normalizeIndianMobile } from '@setu/domain';
import type { L } from './i18n';
import * as opt from './options';
import { PARTNER_TYPES, type Option, type PartnerTypeId } from './options';

/**
 * The registration form as data: which fields each segment sees, what is required, and how
 * answers map to Google Sheet columns. Used by the form in the browser and again by the API
 * route on the server, so both apply the same rules.
 */

export const EMPTY = {
  partnerType: '' as PartnerTypeId | '',
  fullName: '',
  mobile: '',
  role: '',
  businessName: '',
  address: '',
  works: [] as string[],
  experience: '',
  workers: '',
  staff: '',
  workBasis: [] as string[],
  rate: '',
  projectsDone: '',
  visitTimes: [] as string[],
  visitCharge: '',
  ownTools: '',
  ownVehicle: '',
  materials: [] as string[],
  brands: '',
  sellTypes: [] as string[],
  delivery: '',
  deliveryTime: '',
  minOrder: '',
  equipment: [] as string[],
  machines: '',
  rentBy: [] as string[],
  operator: '',
  transport: '',
  deposit: '',
  papers: '',
  profession: '',
  qualification: '',
  coa: '',
  projectTypes: [] as string[],
  feeBasis: [] as string[],
  email: '',
  portfolio: '',
  gst: '',
  areas: [] as string[],
  toldBy: '',
  consent: false,
  /** From ?ref= in the link; never shown as a field. */
  referral: '',
};

export type FormData = typeof EMPTY;
export type FieldName = keyof FormData;
export type Errors = Partial<Record<FieldName, L>>;

/** Kept out of browser storage: registration numbers, addresses and email. */
export const NOT_STORED: FieldName[] = ['gst', 'coa', 'address', 'email'];

export interface Field {
  name: FieldName;
  kind: 'text' | 'number' | 'email' | 'tel' | 'textarea' | 'radio' | 'chips' | 'check';
  label: L;
  hint?: L;
  options?: Option[];
  required?: boolean;
  /** Longest text accepted. Kept in line with Code.gs. */
  max?: number;
  autoComplete?: string;
  show?: (d: FormData) => boolean;
}

const MANY: L = ['Choose all that apply', 'जो-जो लागू हो, सब चुनें'];
const example = (en: string, hi: string): L => [`For example: ${en}`, `जैसे: ${hi}`];

const text = (name: FieldName, label: L, more: Partial<Field> = {}): Field => ({
  name,
  kind: 'text',
  label,
  required: true,
  max: 120,
  ...more,
});
const number = (name: FieldName, label: L, more: Partial<Field> = {}): Field =>
  text(name, label, { kind: 'number', max: 9, ...more });
const one = (name: FieldName, label: L, options: Option[], more: Partial<Field> = {}): Field => ({
  name,
  kind: 'radio',
  label,
  options,
  required: true,
  ...more,
});
const many = (name: FieldName, label: L, options: Option[]): Field => ({
  name,
  kind: 'chips',
  label,
  hint: MANY,
  options,
  required: true,
});

const fullName = text('fullName', ['Full name', 'पूरा नाम'], { max: 80, autoComplete: 'name' });
const mobile: Field = {
  name: 'mobile',
  kind: 'tel',
  label: ['WhatsApp mobile number', 'WhatsApp मोबाइल नंबर'],
  hint: example('98XXXXXXXX', '98XXXXXXXX'),
  required: true,
  autoComplete: 'tel-national',
};
const role = (options: Option[]) => one('role', ['You are', 'आप हैं'], options);
const businessName = (label: L, more: Partial<Field> = {}) =>
  text('businessName', label, { autoComplete: 'organization', ...more });
const address = (label: L) =>
  text('address', label, { kind: 'textarea', max: 500, autoComplete: 'street-address' });
const experience = one('experience', ['Experience', 'अनुभव'], opt.EXPERIENCE);
const gst = (show?: Field['show']) =>
  text('gst', ['GST number, if registered', 'GST नंबर, अगर है'], {
    required: false,
    max: 20,
    show,
  });
/** Asked last in every segment. */
const ENDING: Field[] = [
  many('areas', ['Areas served', 'कहाँ काम करते हैं'], opt.AREAS),
  text('toldBy', ['Who told you about us?', 'किसने बताया?'], {
    hint: ['Shop, contractor or friend', 'दुकान, ठेकेदार या दोस्त'],
    required: false,
  }),
  {
    name: 'consent',
    kind: 'check',
    label: [
      'I am 18 or older. I agree that Abhiyantri Setu may save these details, contact me by call or WhatsApp, and verify my ID, work and business. Registration does not guarantee work.',
      'मेरी उम्र 18 साल या उससे ज़्यादा है। मैं सहमत हूँ कि मेरी जानकारी सेव की जाए, मुझसे कॉल या WhatsApp पर संपर्क किया जाए और मेरी ID, काम व बिज़नेस की जाँच की जाए। रजिस्ट्रेशन से काम की गारंटी नहीं है।',
    ],
    required: true,
  },
];

const hasTeam = (d: FormData) => d.role === 'Contractor' || d.role === 'Company';
const isAgency = (d: FormData) => d.role === 'Agency';

const FIELDS: Record<PartnerTypeId, Field[]> = {
  build: [
    fullName,
    mobile,
    role(opt.BUILD_ROLES),
    businessName(['Business name', 'बिज़नेस का नाम'], { show: (d) => d.role === 'Company' }),
    many('works', ['Type of work', 'काम'], opt.BUILD_WORK),
    experience,
    number('workers', ['Workers in team', 'टीम में कितने लोग'], { show: hasTeam }),
    many('workBasis', ['How do you take work?', 'काम कैसे लेते हैं'], opt.WORK_BASIS),
    text('rate', ['Usual rate', 'रेट'], {
      hint: example('₹900 per day or ₹18 per sq ft', '₹900 रोज़ या ₹18 प्रति वर्ग फुट'),
    }),
    number('projectsDone', ['Projects completed', 'कितने प्रोजेक्ट पूरे किए'], { required: false }),
    gst(hasTeam),
    ...ENDING,
  ],
  home: [
    fullName,
    mobile,
    role(opt.HOME_ROLES),
    businessName(['Agency name', 'एजेंसी का नाम'], { show: isAgency }),
    many('works', ['Services', 'सर्विस'], opt.HOME_SERVICES),
    experience,
    number('staff', ['Number of staff', 'स्टाफ़ कितने'], { show: isAgency }),
    many('visitTimes', ['When can you visit?', 'कब आ सकते हैं'], opt.VISIT_TIMES),
    number('visitCharge', ['Visit charge in ₹ (0 if free)', 'विज़िट चार्ज ₹ में (मुफ़्त हो तो 0)']),
    one('ownTools', ['Own tools?', 'अपने औज़ार हैं?'], opt.YES_NO),
    one('ownVehicle', ['Own vehicle?', 'अपनी गाड़ी है?'], opt.YES_NO),
    gst(isAgency),
    ...ENDING,
  ],
  supplier: [
    fullName,
    mobile,
    businessName(['Shop name', 'दुकान का नाम']),
    address(['Shop address', 'दुकान का पता']),
    many('materials', ['Materials sold', 'क्या बेचते हैं'], opt.MATERIALS),
    text('brands', ['Main brands', 'मुख्य ब्रांड'], { required: false, max: 300 }),
    many('sellTypes', ['You sell', 'बिक्री'], opt.SELL_TYPES),
    one('delivery', ['Delivery', 'डिलीवरी'], opt.DELIVERY),
    one('deliveryTime', ['Delivery time', 'कितने समय में'], opt.DELIVERY_TIMES, {
      show: (d) => d.delivery !== '' && d.delivery !== opt.NO_DELIVERY,
    }),
    number('minOrder', ['Minimum order in ₹', 'कम से कम ऑर्डर ₹ में'], { required: false }),
    gst(),
    ...ENDING,
  ],
  equipment: [
    fullName,
    mobile,
    businessName(['Business name', 'बिज़नेस का नाम'], { required: false }),
    address(['Yard or office address', 'मशीन कहाँ रहती है']),
    many('equipment', ['Equipment', 'मशीनें'], opt.EQUIPMENT),
    text('machines', ['Machines or sets available', 'कुल कितनी मशीनें']),
    many('rentBy', ['Rent by', 'किराया'], opt.RENT_BY),
    text('rate', ['Main rental rates', 'किराये का रेट'], {
      hint: example('JCB ₹1,200 per hour', 'JCB ₹1,200 प्रति घंटा'),
      max: 200,
    }),
    one('operator', ['Operator', 'ऑपरेटर'], opt.OPERATOR),
    one('transport', ['Transport to site', 'साइट तक पहुँचाना'], opt.TRANSPORT),
    number('deposit', ['Security deposit in ₹ (0 if none)', 'सिक्योरिटी ₹ में (नहीं हो तो 0)']),
    one('papers', ['Insurance and papers valid?', 'बीमा और कागज़ सही हैं?'], opt.PAPERS),
    gst(),
    ...ENDING,
  ],
  professional: [
    fullName,
    mobile,
    one('profession', ['Profession', 'पेशा'], opt.PROFESSIONS),
    businessName(['Firm name', 'फर्म का नाम'], { required: false }),
    text('qualification', ['Qualification', 'योग्यता'], {
      hint: example('B.Arch, B.Tech Civil, Diploma', 'B.Arch, B.Tech सिविल, डिप्लोमा'),
    }),
    text('coa', ['Council of Architecture number', 'COA रजिस्ट्रेशन नंबर'], {
      max: 40,
      show: (d) => d.profession === opt.ARCHITECT,
    }),
    experience,
    many('works', ['Services', 'सर्विस'], opt.PRO_SERVICES),
    many('projectTypes', ['Project types', 'प्रोजेक्ट'], opt.PROJECT_TYPES),
    many('feeBasis', ['Fee basis', 'फ़ीस कैसे लेते हैं'], opt.FEE_BASIS),
    text('rate', ['Usual fee', 'फ़ीस'], {
      hint: example('₹15 per sq ft', '₹15 प्रति वर्ग फुट'),
      required: false,
    }),
    text('email', ['Email', 'ईमेल'], { kind: 'email', required: false, autoComplete: 'email' }),
    text('portfolio', ['Portfolio or Instagram link', 'काम का लिंक'], {
      required: false,
      max: 200,
    }),
    gst(),
    ...ENDING,
  ],
};

export const STEPS: { title: L; short: L }[] = [
  { title: ['Choose your segment', 'अपना काम चुनें'], short: ['Your segment', 'आपका काम'] },
  { title: ['Your details', 'आपकी जानकारी'], short: ['Your details', 'आपकी जानकारी'] },
];

/** Fields on a step, for the chosen segment, in the order they are shown. */
export function fieldsFor(step: number, d: FormData): Field[] {
  if (step !== 1 || !d.partnerType) return [];
  return FIELDS[d.partnerType].filter((f) => !f.show || f.show(d));
}

const MSG = {
  required: ['Please fill this in', 'कृपया इसे भरें'] as L,
  choose: ['Please choose an option', 'कृपया एक विकल्प चुनें'] as L,
  tick: ['Please tick this box to continue', 'आगे बढ़ने के लिए इस पर टिक करें'] as L,
  type: ['Please choose your segment', 'कृपया अपना काम चुनें'] as L,
  name: ['Please enter your full name', 'कृपया अपना पूरा नाम लिखें'] as L,
  mobile: [
    'Enter a 10-digit mobile number starting with 6, 7, 8 or 9',
    '6, 7, 8 या 9 से शुरू होने वाला 10 अंकों का मोबाइल नंबर लिखें',
  ] as L,
  number: ['Please enter a number', 'कृपया सिर्फ़ संख्या लिखें'] as L,
  email: ['Please check this email address', 'कृपया ईमेल फिर से जाँचें'] as L,
  long: ['This is too long. Please shorten it', 'यह बहुत लंबा है। कृपया छोटा करें'] as L,
};

export function validateStep(step: number, d: FormData): Errors {
  const errors: Errors = {};
  if (step === 0) {
    if (!PARTNER_TYPES.some((t) => t.id === d.partnerType)) errors.partnerType = MSG.type;
    return errors;
  }
  for (const f of fieldsFor(step, d)) {
    const v = d[f.name];
    const empty = Array.isArray(v) ? !v.length : typeof v === 'string' ? !v.trim() : !v;
    if (empty) {
      if (f.required)
        errors[f.name] = f.kind === 'check' ? MSG.tick : f.options ? MSG.choose : MSG.required;
      continue;
    }
    const s = String(v).trim();
    if (f.kind === 'tel' && !normalizeIndianMobile(s)) errors[f.name] = MSG.mobile;
    else if (f.kind === 'number' && !/^\d+$/.test(s)) errors[f.name] = MSG.number;
    else if (f.kind === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))
      errors[f.name] = MSG.email;
    else if (f.name === 'fullName' && s.length < 2) errors[f.name] = MSG.name;
    else if (f.max && s.length > f.max) errors[f.name] = MSG.long;
    else if (f.options) {
      const allowed = f.options.map((x) => x.value);
      if ((Array.isArray(v) ? v : [String(v)]).some((x) => !allowed.includes(x)))
        errors[f.name] = MSG.choose;
    }
  }
  return errors;
}

/** First step that still has a problem, or -1 when the whole form is valid. */
export function firstInvalidStep(d: FormData): number {
  return STEPS.findIndex((_, i) => Object.keys(validateStep(i, d)).length > 0);
}

/** Copies only known fields with the expected type, so nothing else gets past the API route. */
export function parseFormData(input: unknown): FormData {
  const src = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [k, def] of Object.entries(EMPTY)) {
    const v = src[k];
    if (Array.isArray(def))
      out[k] = Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 30) : [];
    else out[k] = typeof v === typeof def ? v : def;
  }
  if (!PARTNER_TYPES.some((t) => t.id === out.partnerType)) out.partnerType = '';
  return out as FormData;
}

/** Answers -> Google Sheet columns. Hidden fields are dropped, even if they were filled earlier. */
export function toSheetFields(d: FormData, source: string): Record<string, string | boolean> {
  const seen = new Set<FieldName>(fieldsFor(1, d).map((f) => f.name));
  const s = (name: FieldName) => {
    if (!seen.has(name)) return '';
    const v = d[name];
    return Array.isArray(v) ? v.join(', ') : String(v).trim();
  };
  const phone = (normalizeIndianMobile(d.mobile) ?? '').replace('+91', '');

  return {
    Partner_Type: PARTNER_TYPES.find((t) => t.id === d.partnerType)?.sheetValue ?? '',
    Full_Name: s('fullName'),
    Mobile_Number: phone,
    WhatsApp_Number: phone,
    You_Are: s('role'),
    Business_Name: s('businessName'),
    Complete_Address: s('address'),
    Work_Or_Services: s('works'),
    Experience: s('experience'),
    Team_Size: s('workers'),
    Staff_Strength: s('staff'),
    Work_Basis: s('workBasis'),
    Rate_Or_Fee: s('rate'),
    Completed_Projects: s('projectsDone'),
    Work_Availability: s('visitTimes'),
    Visit_Charge: s('visitCharge'),
    Own_Tools: s('ownTools'),
    Own_Vehicle: s('ownVehicle'),
    Product_Categories: s('materials'),
    Brands_Supplied: s('brands'),
    Supply_Type: s('sellTypes'),
    Delivery_Available: s('delivery'),
    Delivery_Time: s('deliveryTime'),
    Minimum_Order: s('minOrder'),
    Equipment_Categories: s('equipment'),
    Equipment_Quantity: s('machines'),
    Rental_Availability: s('rentBy'),
    Operator: s('operator'),
    Transport_To_Site: s('transport'),
    Security_Deposit: s('deposit'),
    Insurance_And_Papers: s('papers'),
    Profession: s('profession'),
    Qualification: s('qualification'),
    License_Details: s('coa'),
    Project_Types: s('projectTypes'),
    Fee_Basis: s('feeBasis'),
    Email: s('email'),
    Portfolio_Links: s('portfolio'),
    GST_Number: s('gst'),
    City: 'Greater Noida',
    Service_Areas: s('areas'),
    Told_By: s('toldBy'),
    // One tick box covers both, as its text says.
    Age_Confirmed: d.consent,
    Consent: d.consent,
    Acquisition_Source: source,
    Referral_ID: d.referral.trim().slice(0, 40),
  };
}
