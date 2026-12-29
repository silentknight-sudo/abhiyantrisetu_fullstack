import { normalizeIndianMobile } from '@setu/domain';
import type { L } from './i18n';
import * as opt from './options';
import { OTHER, OTHER_AREA, PARTNER_TYPES, type Option, type PartnerTypeId } from './options';

/**
 * The registration form as data: which fields each partner type sees, what is required, and
 * how answers map to Google Sheet columns. Used by the form in the browser and again by the
 * API route on the server, so both apply the same rules.
 */

export const EMPTY = {
  partnerType: '' as PartnerTypeId | '',
  fullName: '',
  mobile: '',
  sameWhatsapp: true,
  whatsapp: '',
  age18: false,
  gender: '',
  language: '',
  businessName: '',
  primaryCategory: '',
  otherCategory: '',
  secondary: [] as string[],
  experience: '',
  teamSize: '',
  availability: '',
  completed: '',
  capacity: '',
  gst: '',
  services: [] as string[],
  otherService: '',
  staff: '',
  businessReg: '',
  products: [] as string[],
  brands: '',
  supplyType: '',
  delivery: '',
  deliveryRadius: '',
  equipment: [] as string[],
  availableEquipment: '',
  quantity: '',
  rental: [] as string[],
  profession: '',
  otherProfession: '',
  qualification: '',
  specialisation: '',
  license: '',
  areas: [] as string[],
  otherArea: '',
  address: '',
  pin: '',
  radius: '',
  travel: '',
  work: '',
  refName: '',
  refMobile: '',
  referral: '',
  confirmCorrect: false,
  agreeContact: false,
  acceptTerms: false,
};

export type FormData = typeof EMPTY;
export type FieldName = keyof FormData;
export type Errors = Partial<Record<FieldName, L>>;

/** Kept out of browser storage: ID-type numbers, the home address and another person's number. */
export const NOT_STORED: FieldName[] = [
  'license',
  'businessReg',
  'address',
  'refName',
  'refMobile',
];

export interface Field {
  name: FieldName;
  kind: 'text' | 'tel' | 'pin' | 'textarea' | 'select' | 'radio' | 'chips' | 'check';
  label: L;
  hint?: L;
  options?: Option[];
  required?: boolean;
  /** Longest text accepted. Kept in line with Code.gs. */
  max?: number;
  autoComplete?: string;
  show?: (d: FormData) => boolean;
}

const experience: Field = {
  name: 'experience',
  kind: 'select',
  label: ['Years of experience', 'कितने साल का अनुभव'],
  options: opt.EXPERIENCE,
  required: true,
};
const gst: Field = {
  name: 'gst',
  kind: 'radio',
  label: ['GST registration', 'जीएसटी रजिस्ट्रेशन'],
  options: opt.GST,
};
const businessName = (label: L): Field => ({
  name: 'businessName',
  kind: 'text',
  label,
  required: true,
  max: 120,
  autoComplete: 'organization',
});
const otherOf = (name: FieldName, label: L, show: (d: FormData) => boolean): Field => ({
  name,
  kind: 'text',
  label,
  required: true,
  max: 60,
  show,
});

const WORK_FIELDS: Record<PartnerTypeId, Field[]> = {
  individual: [
    {
      name: 'primaryCategory',
      kind: 'select',
      label: ['Your main work', 'आपका मुख्य काम'],
      options: opt.TRADES,
      required: true,
    },
    otherOf(
      'otherCategory',
      ['Tell us your work', 'अपना काम बताएं'],
      (d) => d.primaryCategory === OTHER,
    ),
    {
      name: 'secondary',
      kind: 'chips',
      label: ['Other work you can do', 'आप और कौन सा काम कर सकते हैं'],
      hint: ['Choose as many as you like', 'जितने चाहें उतने चुनें'],
      options: opt.TRADES.filter((t) => t.value !== OTHER),
    },
    experience,
    {
      name: 'teamSize',
      kind: 'radio',
      label: ['Team size', 'टीम में कितने लोग'],
      options: opt.TEAM_SIZES,
      required: true,
    },
    {
      name: 'availability',
      kind: 'radio',
      label: ['When can you work?', 'आप कब काम कर सकते हैं?'],
      options: opt.AVAILABILITY,
      required: true,
    },
  ],
  contractor: [
    businessName(['Business / contractor name', 'फर्म या ठेकेदार का नाम']),
    {
      name: 'primaryCategory',
      kind: 'select',
      label: ['Main type of work', 'मुख्य काम'],
      options: opt.CONTRACT_CATEGORIES,
      required: true,
    },
    otherOf(
      'otherCategory',
      ['Tell us your work', 'अपना काम बताएं'],
      (d) => d.primaryCategory === OTHER,
    ),
    {
      name: 'secondary',
      kind: 'chips',
      label: ['Other work you take', 'और कौन सा काम लेते हैं'],
      hint: ['Choose as many as you like', 'जितने चाहें उतने चुनें'],
      options: opt.CONTRACT_CATEGORIES.filter((t) => t.value !== OTHER),
    },
    {
      name: 'teamSize',
      kind: 'select',
      label: ['Number of workers', 'कितने मज़दूर / कारीगर'],
      options: opt.CONTRACTOR_TEAM_SIZES,
      required: true,
    },
    experience,
    {
      name: 'completed',
      kind: 'radio',
      label: ['Completed projects', 'कितने प्रोजेक्ट पूरे किए'],
      options: opt.COMPLETED,
    },
    {
      name: 'capacity',
      kind: 'select',
      label: ['How many projects can you handle?', 'एक साथ कितने प्रोजेक्ट कर सकते हैं?'],
      options: opt.CAPACITY,
    },
    { ...gst, required: true },
  ],
  agency: [
    businessName(['Agency name', 'एजेंसी का नाम']),
    {
      name: 'services',
      kind: 'chips',
      label: ['Services you offer', 'आप कौन सी सेवाएं देते हैं'],
      hint: ['Choose your main service first', 'सबसे पहले अपनी मुख्य सेवा चुनें'],
      options: opt.AGENCY_SERVICES,
      required: true,
    },
    otherOf('otherService', ['Tell us the service', 'सेवा का नाम बताएं'], (d) =>
      d.services.includes(OTHER),
    ),
    {
      name: 'staff',
      kind: 'radio',
      label: ['Staff strength', 'कितने कर्मचारी हैं'],
      options: opt.STAFF,
      required: true,
    },
    experience,
    {
      name: 'businessReg',
      kind: 'text',
      label: ['Business registration number', 'बिज़नेस रजिस्ट्रेशन नंबर'],
      hint: [
        'GST, Udyam or company number, if you have one',
        'जीएसटी, उद्यम या कंपनी नंबर, अगर है',
      ],
      max: 60,
    },
  ],
  supplier: [
    businessName(['Business / shop name', 'दुकान या फर्म का नाम']),
    {
      name: 'products',
      kind: 'chips',
      label: ['What do you sell?', 'आप क्या बेचते हैं?'],
      hint: ['Choose as many as you like', 'जितने चाहें उतने चुनें'],
      options: opt.PRODUCTS,
      required: true,
    },
    {
      name: 'brands',
      kind: 'text',
      label: ['Brands you supply', 'कौन से ब्रांड बेचते हैं'],
      max: 300,
    },
    {
      name: 'supplyType',
      kind: 'radio',
      label: ['Wholesale or retail?', 'थोक या खुदरा?'],
      options: opt.SUPPLY_TYPES,
      required: true,
    },
    {
      name: 'delivery',
      kind: 'radio',
      label: ['Do you deliver?', 'क्या आप डिलीवरी करते हैं?'],
      options: opt.YES_NO,
      required: true,
    },
    {
      name: 'deliveryRadius',
      kind: 'radio',
      label: ['How far do you deliver?', 'कितनी दूर तक डिलीवरी करते हैं?'],
      options: opt.RADII,
      required: true,
      show: (d) => d.delivery === 'Yes',
    },
    gst,
  ],
  equipment: [
    businessName(['Business name', 'फर्म का नाम']),
    {
      name: 'equipment',
      kind: 'chips',
      label: ['Equipment you rent out', 'कौन सी मशीनें किराए पर देते हैं'],
      hint: ['Choose as many as you like', 'जितने चाहें उतने चुनें'],
      options: opt.EQUIPMENT,
      required: true,
    },
    {
      name: 'availableEquipment',
      kind: 'textarea',
      label: ['Equipment details', 'मशीनों की जानकारी'],
      hint: [
        'For example: JCB 3DX, 2 mixers with operator',
        'जैसे: JCB 3DX, ऑपरेटर के साथ 2 मिक्सर',
      ],
      max: 500,
    },
    {
      name: 'quantity',
      kind: 'text',
      label: ['Total quantity', 'कुल संख्या'],
      max: 60,
    },
    {
      name: 'rental',
      kind: 'chips',
      label: ['Rented by', 'किराया किस हिसाब से'],
      options: opt.RENTAL_TERMS,
      required: true,
    },
    {
      name: 'delivery',
      kind: 'radio',
      label: ['Do you deliver to the site?', 'क्या आप साइट पर पहुँचाते हैं?'],
      options: opt.YES_NO,
      required: true,
    },
  ],
  consultant: [
    {
      name: 'profession',
      kind: 'select',
      label: ['Your profession', 'आपका पेशा'],
      options: opt.PROFESSIONS,
      required: true,
    },
    otherOf(
      'otherProfession',
      ['Tell us your profession', 'अपना पेशा बताएं'],
      (d) => d.profession === OTHER,
    ),
    {
      name: 'qualification',
      kind: 'text',
      label: ['Qualification', 'योग्यता'],
      hint: ['For example: B.Arch, B.Tech Civil, Diploma', 'जैसे: B.Arch, B.Tech सिविल, डिप्लोमा'],
      required: true,
      max: 120,
    },
    experience,
    {
      name: 'specialisation',
      kind: 'text',
      label: ['Specialisation', 'विशेषज्ञता'],
      max: 120,
    },
    {
      name: 'license',
      kind: 'text',
      label: ['Registration / license details', 'रजिस्ट्रेशन / लाइसेंस की जानकारी'],
      hint: ['If it applies to you, such as a COA number', 'अगर लागू हो, जैसे COA नंबर'],
      max: 120,
    },
  ],
};

export const STEPS: { title: L; short: L }[] = [
  {
    title: ['Who is registering?', 'कौन रजिस्टर कर रहा है?'],
    short: ['Partner type', 'पार्टनर का प्रकार'],
  },
  { title: ['Tell us about you', 'अपने बारे में बताएं'], short: ['About you', 'आपके बारे में'] },
  { title: ['Your work', 'आपका काम'], short: ['Your work', 'आपका काम'] },
  { title: ['Where do you work?', 'आप कहाँ काम करते हैं?'], short: ['Location', 'इलाका'] },
  { title: ['Show your experience', 'अपना अनुभव दिखाएं'], short: ['Experience', 'अनुभव'] },
  { title: ['Last step', 'आखिरी स्टेप'], short: ['Submit', 'भेजें'] },
];

/** Fields on a step, for the chosen partner type, in the order they are shown. */
export function fieldsFor(step: number, d: FormData): Field[] {
  return allFields(step, d).filter((f) => !f.show || f.show(d));
}

function allFields(step: number, d: FormData): Field[] {
  switch (step) {
    case 1:
      return [
        {
          name: 'fullName',
          kind: 'text',
          label:
            d.partnerType === 'agency'
              ? ['Owner / contact person name', 'मालिक या संपर्क व्यक्ति का नाम']
              : ['Full name', 'पूरा नाम'],
          required: true,
          max: 80,
          autoComplete: 'name',
        },
        {
          name: 'mobile',
          kind: 'tel',
          label: ['Mobile number', 'मोबाइल नंबर'],
          hint: ['Our team will call you on this number', 'हमारी टीम इसी नंबर पर कॉल करेगी'],
          required: true,
          autoComplete: 'tel-national',
        },
        {
          name: 'sameWhatsapp',
          kind: 'check',
          label: ['My WhatsApp is on the same number', 'मेरा WhatsApp इसी नंबर पर है'],
        },
        {
          name: 'whatsapp',
          kind: 'tel',
          label: ['WhatsApp number', 'WhatsApp नंबर'],
          show: (x) => !x.sameWhatsapp,
        },
        {
          name: 'language',
          kind: 'radio',
          label: ['Preferred language', 'किस भाषा में बात करें?'],
          options: opt.LANGUAGES,
          required: true,
        },
        { name: 'gender', kind: 'radio', label: ['Gender', 'लिंग'], options: opt.GENDERS },
        {
          name: 'age18',
          kind: 'check',
          label: ['I am 18 years old or above', 'मेरी उम्र 18 साल या उससे ज़्यादा है'],
          required: true,
        },
      ];
    case 2:
      return d.partnerType ? WORK_FIELDS[d.partnerType] : [];
    case 3:
      return [
        {
          name: 'areas',
          kind: 'chips',
          label: ['Areas where you want work', 'किन इलाकों में काम चाहिए'],
          hint: ['Choose as many as you like', 'जितने चाहें उतने चुनें'],
          options: opt.AREAS,
          required: true,
        },
        {
          name: 'otherArea',
          kind: 'text',
          label: ['Which other areas?', 'और कौन से इलाके?'],
          max: 120,
          show: (x) => x.areas.includes(OTHER_AREA),
        },
        {
          name: 'pin',
          kind: 'pin',
          label: ['PIN code', 'पिन कोड'],
          required: true,
          autoComplete: 'postal-code',
        },
        {
          name: 'radius',
          kind: 'radio',
          label: ['How far can you travel for work?', 'काम के लिए कितनी दूर जा सकते हैं?'],
          options: opt.RADII,
          required: true,
          // A supplier who delivers has already given a delivery distance.
          show: (x) => !(x.partnerType === 'supplier' && x.delivery === 'Yes'),
        },
        {
          name: 'travel',
          kind: 'radio',
          label: ['Can you work outside these areas?', 'क्या इन इलाकों के बाहर भी काम करेंगे?'],
          options: opt.YES_NO,
          required: true,
        },
        {
          name: 'address',
          kind: 'textarea',
          label: ['Complete address', 'पूरा पता'],
          max: 500,
          autoComplete: 'street-address',
        },
      ];
    case 4:
      return [
        {
          ...experience,
          required: false,
          show: (x) => x.partnerType === 'supplier' || x.partnerType === 'equipment',
        },
        {
          name: 'work',
          kind: 'textarea',
          label: ['Work you have done before', 'पहले किया हुआ काम'],
          hint: [
            'For example: painted a 3-floor house in Beta 1',
            'जैसे: बीटा 1 में 3 मंज़िला घर की पेंटिंग की',
          ],
          max: 1500,
        },
        {
          name: 'refName',
          kind: 'text',
          label: ['Reference: past customer or contractor', 'पुराने ग्राहक या ठेकेदार का नाम'],
          hint: ['Please tell them we may call', 'उन्हें बता दें कि हम कॉल कर सकते हैं'],
          max: 80,
        },
        { name: 'refMobile', kind: 'tel', label: ['Their mobile number', 'उनका मोबाइल नंबर'] },
      ];
    case 5:
      return [
        {
          name: 'referral',
          kind: 'text',
          label: ['Referral code', 'रेफरल कोड'],
          hint: ['If someone from Setu sent you here', 'अगर सेतु के किसी साथी ने आपको भेजा है'],
          max: 40,
        },
        {
          name: 'confirmCorrect',
          kind: 'check',
          label: [
            'I confirm that the information provided is correct.',
            'मैं पुष्टि करता/करती हूँ कि दी गई जानकारी सही है।',
          ],
          required: true,
        },
        {
          name: 'agreeContact',
          kind: 'check',
          label: [
            'I agree to be contacted by Abhiyantri Setu for registration and verification.',
            'मैं सहमत हूँ कि अभियंत्री सेतु रजिस्ट्रेशन और वेरिफिकेशन के लिए मुझसे संपर्क करे।',
          ],
          required: true,
        },
        {
          name: 'acceptTerms',
          kind: 'check',
          label: [
            'I have read and accepted the Partner Registration Terms and Privacy Policy.',
            'मैंने पार्टनर रजिस्ट्रेशन की शर्तें और प्राइवेसी पॉलिसी पढ़ और मान ली हैं।',
          ],
          required: true,
        },
      ];
    default:
      return [];
  }
}

const MSG = {
  required: ['Please fill this in', 'कृपया इसे भरें'] as L,
  choose: ['Please choose an option', 'कृपया एक विकल्प चुनें'] as L,
  tick: ['Please tick this box to continue', 'आगे बढ़ने के लिए इस पर टिक करें'] as L,
  type: ['Please choose who is registering', 'कृपया चुनें कि कौन रजिस्टर कर रहा है'] as L,
  name: ['Please enter your full name', 'कृपया अपना पूरा नाम लिखें'] as L,
  mobile: [
    'Enter a 10-digit mobile number starting with 6, 7, 8 or 9',
    '6, 7, 8 या 9 से शुरू होने वाला 10 अंकों का मोबाइल नंबर लिखें',
  ] as L,
  pin: ['Enter a 6-digit PIN code, such as 201310', '6 अंकों का पिन कोड लिखें, जैसे 201310'] as L,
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
    if (f.kind === 'tel' && !normalizeIndianMobile(String(v))) errors[f.name] = MSG.mobile;
    else if (f.kind === 'pin' && !/^[1-9]\d{5}$/.test(String(v))) errors[f.name] = MSG.pin;
    else if (f.name === 'fullName' && String(v).trim().length < 2) errors[f.name] = MSG.name;
    else if (f.max && String(v).length > f.max) errors[f.name] = MSG.long;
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
  return out as FormData;
}

const mobile10 = (v: string) => (normalizeIndianMobile(v) ?? '').replace('+91', '');
/** Lists are stored comma-separated, so free text inside one cannot contain commas. */
const noCommas = (v: string) => v.replace(/\s*,\s*/g, ' / ').trim();
const withOther = (list: string[], text: string) =>
  list.map((v) => (v === OTHER && text.trim() ? `Other: ${noCommas(text)}` : v));

/** Answers -> Google Sheet columns. Hidden fields are dropped, even if they were filled earlier. */
export function toSheetFields(d: FormData, source: string): Record<string, string | boolean> {
  const seen = new Set<FieldName>(['partnerType']);
  STEPS.forEach((_, i) => fieldsFor(i, d).forEach((f) => seen.add(f.name)));
  const s = (name: FieldName) => (seen.has(name) ? String(d[name]).trim() : '');
  const list = (name: FieldName) => (seen.has(name) ? (d[name] as string[]) : []);

  const services = withOther(list('services'), d.otherService);
  const primary: Record<PartnerTypeId, string> = {
    individual: withOther([d.primaryCategory], d.otherCategory)[0]!,
    contractor: withOther([d.primaryCategory], d.otherCategory)[0]!,
    agency: services[0] ?? '',
    supplier: 'Material Supply',
    equipment: 'Equipment Rental',
    consultant: withOther([d.profession], d.otherProfession)[0]!,
  };
  const type = d.partnerType as PartnerTypeId;
  const secondary =
    type === 'agency'
      ? services.slice(1)
      : list('secondary').filter((v) => v !== d.primaryCategory);
  const areas = list('areas').map((a) =>
    a === OTHER_AREA && d.otherArea.trim() ? `Other: ${noCommas(d.otherArea)}` : a,
  );

  return {
    Partner_Type: PARTNER_TYPES.find((t) => t.id === type)?.sheetValue ?? '',
    Full_Name: s('fullName'),
    Business_Name: s('businessName'),
    Mobile_Number: mobile10(d.mobile),
    WhatsApp_Number: d.sameWhatsapp ? mobile10(d.mobile) : mobile10(d.whatsapp),
    Age_Confirmed: d.age18,
    Gender: s('gender'),
    Preferred_Language: s('language'),
    Primary_Category: primary[type] ?? '',
    Secondary_Categories: secondary.join(', '),
    Experience: s('experience'),
    Team_Size: s('teamSize'),
    Work_Availability: s('availability'),
    GST_Status: s('gst'),
    Staff_Strength: s('staff'),
    Product_Categories: list('products').join(', '),
    Equipment_Categories: list('equipment').join(', '),
    Profession: type === 'consultant' ? primary.consultant : '',
    Qualification: s('qualification'),
    City: 'Greater Noida',
    Service_Areas: areas.join(', '),
    Complete_Address: s('address'),
    PIN_Code: s('pin'),
    Service_Radius: s('radius') || s('deliveryRadius'),
    Travel_Outside_Area: s('travel'),
    Previous_Work_Description: s('work'),
    Reference_Name: s('refName'),
    Reference_Mobile: mobile10(s('refMobile')),
    Consent: d.confirmCorrect && d.agreeContact && d.acceptTerms,
    Acquisition_Source: source,
    Referral_ID: s('referral'),
    Completed_Projects: s('completed'),
    Project_Capacity: s('capacity'),
    Business_Registration: s('businessReg'),
    Brands_Supplied: s('brands'),
    Supply_Type: s('supplyType'),
    Delivery_Available: s('delivery'),
    Delivery_Radius: s('deliveryRadius'),
    Available_Equipment: s('availableEquipment'),
    Equipment_Quantity: s('quantity'),
    Rental_Availability: list('rental').join(', '),
    Specialisation: s('specialisation'),
    License_Details: s('license'),
  };
}
