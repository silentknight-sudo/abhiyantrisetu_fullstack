import type { L } from './i18n';

/** `value` is what is stored in the Google Sheet; `label` is what the person reads. */
export interface Option {
  value: string;
  label: L;
}

const o = (value: string, hi = value): Option => ({ value, label: [value, hi] });

/** The five segments. Fields and options follow "Partner Registration: all form fields". */
export type PartnerTypeId = 'build' | 'home' | 'supplier' | 'equipment' | 'professional';

export const PARTNER_TYPES: {
  id: PartnerTypeId;
  /** Must match PARTNER_TYPES in infra/partner-sheets/Code.gs. */
  sheetValue: string;
  label: L;
  hint: L;
}[] = [
  {
    id: 'build',
    sheetValue: 'Build & Renovate',
    label: ['Build & Renovate', 'निर्माण और रेनोवेशन'],
    hint: ['Contractors, masons, renovation teams', 'ठेकेदार, राजमिस्त्री, रेनोवेशन टीम'],
  },
  {
    id: 'home',
    sheetValue: 'Quick Home Services',
    label: ['Quick Home Services', 'घर की सर्विस'],
    hint: ['Plumber, electrician, AC, cleaning', 'प्लंबर, इलेक्ट्रीशियन, AC, सफ़ाई'],
  },
  {
    id: 'supplier',
    sheetValue: 'Material Supplier',
    label: ['Material Supplier', 'सामान की दुकान'],
    hint: ['Cement, steel, paint, tiles, sanitary', 'सीमेंट, सरिया, पेंट, टाइल, सैनिटरी'],
  },
  {
    id: 'equipment',
    sheetValue: 'Equipment Rental',
    label: ['Equipment Rental', 'मशीन किराये पर'],
    hint: ['JCB, mixer, crane, scaffolding', 'JCB, मिक्सर, क्रेन, स्कैफोल्डिंग'],
  },
  {
    id: 'professional',
    sheetValue: 'Professional',
    label: ['Professional', 'इंजीनियर / आर्किटेक्ट'],
    hint: ['Architect, engineer, interior designer', 'आर्किटेक्ट, इंजीनियर, इंटीरियर डिज़ाइनर'],
  },
];

const other = o('Other', 'अन्य');

export const YES_NO = [o('Yes', 'हाँ'), o('No', 'नहीं')];

export const EXPERIENCE = [
  o('Below 1 year', '1 साल से कम'),
  o('1 to 3 years', '1 से 3 साल'),
  o('3 to 5 years', '3 से 5 साल'),
  o('5 to 10 years', '5 से 10 साल'),
  o('10+ years', '10 साल से ज़्यादा'),
];

export const AREAS = [
  o('Alpha', 'अल्फा'),
  o('Beta', 'बीटा'),
  o('Gamma', 'गामा'),
  o('Delta', 'डेल्टा'),
  o('Greater Noida West', 'ग्रेटर नोएडा वेस्ट'),
  o('Other Greater Noida', 'ग्रेटर नोएडा के अन्य इलाके'),
];

// Build & Renovate
export const BUILD_ROLES = [
  o('Worker', 'कारीगर'),
  o('Contractor', 'ठेकेदार'),
  o('Company', 'कंपनी'),
];
export const BUILD_WORK = [
  o('Civil & Masonry', 'सिविल और चिनाई'),
  o('New House / Villa', 'नया मकान'),
  o('Full Renovation', 'पूरा रेनोवेशन'),
  o('Commercial Building', 'कमर्शियल बिल्डिंग'),
  o('Kitchen & Bathroom', 'किचन और बाथरूम'),
  o('Tiles & Flooring', 'टाइल और फ़र्श'),
  o('Painting', 'पेंटिंग'),
  o('Plumbing', 'प्लंबिंग'),
  o('Electrical', 'बिजली का काम'),
  o('Carpentry', 'बढ़ई का काम'),
  o('Interior Work', 'इंटीरियर'),
  o('Waterproofing', 'वॉटरप्रूफिंग'),
  o('Fabrication', 'वेल्डिंग / फैब्रिकेशन'),
  o('Landscaping', 'गार्डन'),
  other,
];
export const WORK_BASIS = [
  o('Labour only', 'सिर्फ़ मज़दूरी'),
  o('Labour + material', 'मज़दूरी + सामान'),
];

// Quick Home Services
export const HOME_ROLES = [o('Individual', 'अकेले'), o('Agency', 'एजेंसी')];
export const HOME_SERVICES = [
  o('Plumbing', 'प्लंबिंग'),
  o('Electrical', 'बिजली का काम'),
  o('AC Repair', 'AC रिपेयर'),
  o('Appliance Repair', 'फ्रिज / वॉशिंग मशीन आदि'),
  o('Carpentry', 'बढ़ई का काम'),
  o('Painting', 'पेंटिंग'),
  o('Cleaning', 'सफ़ाई'),
  o('Pest Control', 'पेस्ट कंट्रोल'),
  o('CCTV & Security', 'CCTV / सुरक्षा'),
  o('Home Maintenance', 'घर का रखरखाव'),
];
export const VISIT_TIMES = [
  o('Morning', 'सुबह'),
  o('Afternoon', 'दोपहर'),
  o('Evening', 'शाम'),
  o('Night emergency', 'रात में इमरजेंसी'),
];

// Material Supplier
export const MATERIALS = [
  o('Cement & Concrete', 'सीमेंट'),
  o('Steel & TMT Bars', 'सरिया'),
  o('Bricks & Blocks', 'ईंट'),
  o('Sand & Aggregate', 'रेत और रोड़ी'),
  o('Paints & Primers', 'पेंट'),
  o('Tiles & Flooring', 'टाइल'),
  o('Timber & Plywood', 'लकड़ी और प्लाई'),
  o('Sanitary & Plumbing', 'सैनिटरी और पाइप'),
  o('Electrical Goods', 'बिजली का सामान'),
  o('Hardware & Tools', 'हार्डवेयर'),
  o('Glass & Aluminium', 'शीशा और एल्युमिनियम'),
  other,
];
export const SELL_TYPES = [o('Retail', 'खुदरा'), o('Bulk / wholesale', 'थोक')];
export const NO_DELIVERY = 'No delivery';
export const DELIVERY = [
  o(NO_DELIVERY, 'नहीं'),
  o('Up to 5 km', '5 किमी तक'),
  o('Up to 15 km', '15 किमी तक'),
  o('All Greater Noida', 'पूरा ग्रेटर नोएडा'),
];
export const DELIVERY_TIMES = [
  o('Same day', 'उसी दिन'),
  o('Next day', 'अगले दिन'),
  o('2 to 3 days', '2-3 दिन'),
];

// Equipment Rental
export const EQUIPMENT = [
  o('JCB & Excavators', 'JCB'),
  o('Concrete Mixers', 'मिक्सर मशीन'),
  o('Compactors & Rollers', 'रोलर'),
  o('Cranes & Lifts', 'क्रेन'),
  o('Generators', 'जनरेटर'),
  o('Scaffolding', 'पाड़ / स्कैफोल्डिंग'),
  o('Shuttering', 'शटरिंग'),
  o('Power Tools', 'पावर टूल्स'),
  o('Tractor / Tipper', 'ट्रैक्टर / डंपर'),
  other,
];
export const RENT_BY = [
  o('Hour', 'घंटा'),
  o('Day', 'दिन'),
  o('Week', 'हफ़्ता'),
  o('Month', 'महीना'),
];
export const OPERATOR = [
  o('Included', 'साथ में'),
  o('Extra charge', 'अलग चार्ज'),
  o('Not available', 'नहीं'),
];
export const TRANSPORT = [
  o('Included', 'साथ में'),
  o('Extra charge', 'अलग चार्ज'),
  o('Customer collects', 'ग्राहक ले जाए'),
];
export const PAPERS = [
  o('Yes', 'हाँ'),
  o('Some machines', 'कुछ के'),
  o('No', 'नहीं'),
  o('Not needed', 'ज़रूरत नहीं'),
];

// Professional
export const ARCHITECT = 'Architect';
export const PROFESSIONS = [
  o(ARCHITECT, 'आर्किटेक्ट'),
  o('Civil Engineer', 'सिविल इंजीनियर'),
  o('Structural Engineer', 'स्ट्रक्चरल इंजीनियर'),
  o('MEP Engineer', 'MEP इंजीनियर'),
  o('Interior Designer', 'इंटीरियर डिज़ाइनर'),
  o('Project Manager', 'प्रोजेक्ट मैनेजर'),
  o('Consultant', 'सलाहकार'),
];
export const PRO_SERVICES = [
  o('Plans & drawings', 'नक्शा'),
  o('3D design', '3D डिज़ाइन'),
  o('Structural design', 'स्ट्रक्चर डिज़ाइन'),
  o('Estimate & BOQ', 'एस्टीमेट'),
  o('Site supervision', 'साइट की देखरेख'),
  o('Approvals', 'नक्शा पास कराना'),
  o('Interior design', 'इंटीरियर'),
  o('MEP design', 'बिजली-पानी डिज़ाइन'),
  o('Project management', 'प्रोजेक्ट मैनेजमेंट'),
];
export const PROJECT_TYPES = [
  o('Residential', 'मकान'),
  o('Commercial', 'कमर्शियल'),
  o('Industrial', 'फ़ैक्टरी'),
  o('Interior', 'इंटीरियर'),
];
export const FEE_BASIS = [
  o('Per sq ft', 'प्रति वर्ग फुट'),
  o('Fixed price', 'तय कीमत'),
  o('Hourly / per visit', 'प्रति घंटा / विज़िट'),
  o('% of project', 'प्रोजेक्ट का %'),
];
