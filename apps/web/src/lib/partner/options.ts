import type { L } from './i18n';

/** `value` is what is stored in the Google Sheet; `label` is what the person reads. */
export interface Option {
  value: string;
  label: L;
}

const o = (value: string, hi: string, en = value): Option => ({ value, label: [en, hi] });

export type PartnerTypeId =
  'individual' | 'contractor' | 'agency' | 'supplier' | 'equipment' | 'consultant';

export const PARTNER_TYPES: {
  id: PartnerTypeId;
  /** Must match PARTNER_TYPES in infra/partner-sheets/Code.gs. */
  sheetValue: string;
  label: L;
  hint: L;
}[] = [
  {
    id: 'individual',
    sheetValue: 'Individual Skilled Professional',
    label: ['Individual Skilled Professional', 'कुशल कारीगर'],
    hint: ['Mason, painter, plumber, electrician…', 'राजमिस्त्री, पेंटर, प्लंबर, इलेक्ट्रीशियन…'],
  },
  {
    id: 'contractor',
    sheetValue: 'Contractor',
    label: ['Contractor', 'ठेकेदार'],
    hint: ['You take projects and manage a team', 'आप काम का ठेका लेते हैं और टीम चलाते हैं'],
  },
  {
    id: 'agency',
    sheetValue: 'Service Agency',
    label: ['Service Agency', 'सर्विस एजेंसी'],
    hint: ['Cleaning, maintenance or repair company', 'सफाई, मेंटेनेंस या रिपेयर कंपनी'],
  },
  {
    id: 'supplier',
    sheetValue: 'Material Supplier',
    label: ['Material Supplier', 'सामग्री सप्लायर'],
    hint: ['Cement, sand, steel, tiles, hardware…', 'सीमेंट, रेत, सरिया, टाइल्स, हार्डवेयर…'],
  },
  {
    id: 'equipment',
    sheetValue: 'Equipment Rental Provider',
    label: ['Equipment Rental Provider', 'मशीन किराए पर देने वाले'],
    hint: ['JCB, mixer, scaffolding, shuttering…', 'जेसीबी, मिक्सर, पाड़, शटरिंग…'],
  },
  {
    id: 'consultant',
    sheetValue: 'Professional / Consultant',
    label: ['Professional / Consultant', 'प्रोफेशनल / सलाहकार'],
    hint: ['Architect, engineer, interior designer…', 'आर्किटेक्ट, इंजीनियर, इंटीरियर डिज़ाइनर…'],
  },
];

export const OTHER = 'Other';
const other = o(OTHER, 'अन्य');

export const YES_NO = [o('Yes', 'हाँ'), o('No', 'नहीं')];

export const GENDERS = [
  o('Male', 'पुरुष'),
  o('Female', 'महिला'),
  other,
  o('Prefer not to say', 'नहीं बताना चाहते'),
];

export const LANGUAGES = [o('Hindi', 'हिंदी'), o('English', 'अंग्रेज़ी'), other];

export const TRADES = [
  o('Mason', 'राजमिस्त्री'),
  o('Painter', 'पेंटर'),
  o('Plumber', 'प्लंबर'),
  o('Electrician', 'इलेक्ट्रीशियन'),
  o('Carpenter', 'बढ़ई'),
  o('Tile Fitter', 'टाइल मिस्त्री'),
  o('Labour', 'मज़दूर'),
  o('Deep Cleaning', 'डीप क्लीनिंग'),
  o('Home Maintenance', 'घर की मरम्मत'),
  other,
];

export const CONTRACT_CATEGORIES = [
  o('Civil Construction', 'सिविल निर्माण'),
  o('Labour Supply', 'लेबर सप्लाई'),
  o('Painting', 'पेंटिंग'),
  o('Plumbing', 'प्लंबिंग'),
  o('Electrical', 'बिजली का काम'),
  o('Carpentry & Furniture', 'बढ़ई और फर्नीचर'),
  o('Tiles & Flooring', 'टाइल्स और फ्लोरिंग'),
  o('Renovation', 'रिनोवेशन'),
  other,
];

export const AGENCY_SERVICES = [
  o('Deep Cleaning', 'डीप क्लीनिंग'),
  o('Home Maintenance', 'घर की मरम्मत'),
  o('Painting', 'पेंटिंग'),
  o('Plumbing', 'प्लंबिंग'),
  o('Electrical', 'बिजली का काम'),
  o('Carpentry & Furniture', 'बढ़ई और फर्नीचर'),
  o('Appliance Repair', 'एसी / उपकरण रिपेयर', 'AC / Appliance Repair'),
  o('Manpower Supply', 'मैनपावर सप्लाई'),
  other,
];

export const PRODUCTS = [
  o('Cement', 'सीमेंट'),
  o('Sand & Aggregate', 'रेत और रोड़ी'),
  o('Bricks & Blocks', 'ईंट और ब्लॉक'),
  o('Steel / TMT', 'सरिया / स्टील'),
  o('Tiles & Marble', 'टाइल्स और मार्बल'),
  o('Paint', 'पेंट'),
  o('Plumbing & Sanitary', 'प्लंबिंग और सेनेटरी'),
  o('Electrical Items', 'बिजली का सामान'),
  o('Wood & Plywood', 'लकड़ी और प्लाईवुड'),
  o('Hardware', 'हार्डवेयर'),
  other,
];

export const EQUIPMENT = [
  o('JCB / Excavator', 'जेसीबी / एक्सकेवेटर'),
  o('Concrete Mixer', 'कंक्रीट मिक्सर'),
  o('Scaffolding', 'पाड़ / स्कैफोल्डिंग'),
  o('Shuttering', 'शटरिंग'),
  o('Crane / Hydra', 'क्रेन / हाइड्रा'),
  o('Tractor / Tipper', 'ट्रैक्टर / डंपर'),
  o('Compactor / Vibrator', 'कॉम्पैक्टर / वाइब्रेटर'),
  o('Power Tools', 'पावर टूल्स'),
  o('Generator', 'जनरेटर'),
  other,
];

export const PROFESSIONS = [
  o('Architect', 'आर्किटेक्ट'),
  o('Civil Engineer', 'सिविल इंजीनियर'),
  o('Structural Engineer', 'स्ट्रक्चरल इंजीनियर'),
  o('Interior Designer', 'इंटीरियर डिज़ाइनर'),
  o('MEP Consultant', 'एमईपी सलाहकार'),
  o('Site Supervisor', 'साइट सुपरवाइज़र'),
  o('Vastu Consultant', 'वास्तु सलाहकार'),
  other,
];

export const EXPERIENCE = [
  o('Below 1 year', '1 साल से कम'),
  o('1-3 years', '1–3 साल', '1–3 years'),
  o('3-5 years', '3–5 साल', '3–5 years'),
  o('5-10 years', '5–10 साल', '5–10 years'),
  o('10+ years', '10 साल से ज़्यादा'),
];

export const TEAM_SIZES = [
  o('Only Me', 'सिर्फ मैं'),
  o('2-5 Workers', '2–5 लोग', '2–5 Workers'),
  o('6-10 Workers', '6–10 लोग', '6–10 Workers'),
  o('10+ Workers', '10 से ज़्यादा लोग'),
];

export const CONTRACTOR_TEAM_SIZES = [
  o('1-5 Workers', '1–5 लोग', '1–5 Workers'),
  o('6-10 Workers', '6–10 लोग', '6–10 Workers'),
  o('11-25 Workers', '11–25 लोग', '11–25 Workers'),
  o('26-50 Workers', '26–50 लोग', '26–50 Workers'),
  o('50+ Workers', '50 से ज़्यादा लोग'),
];

export const STAFF = [
  o('1-5 Staff', '1–5 लोग', '1–5 Staff'),
  o('6-15 Staff', '6–15 लोग', '6–15 Staff'),
  o('16-50 Staff', '16–50 लोग', '16–50 Staff'),
  o('50+ Staff', '50 से ज़्यादा लोग'),
];

export const AVAILABILITY = [
  o('Full Time', 'पूरा समय'),
  o('Part Time', 'पार्ट टाइम'),
  o('On Call', 'बुलाने पर'),
  o('Project Based', 'प्रोजेक्ट के हिसाब से'),
];

export const COMPLETED = [
  o('None yet', 'अभी कोई नहीं'),
  o('1-10', '1–10', '1–10'),
  o('11-50', '11–50', '11–50'),
  o('50+', '50 से ज़्यादा'),
];

export const CAPACITY = [
  o('1 project at a time', 'एक बार में 1 प्रोजेक्ट'),
  o('2-3 projects at a time', 'एक बार में 2–3 प्रोजेक्ट', '2–3 projects at a time'),
  o('4+ projects at a time', 'एक बार में 4 या ज़्यादा'),
];

export const GST = [...YES_NO, o('Not Applicable', 'लागू नहीं')];

export const SUPPLY_TYPES = [
  o('Wholesale', 'थोक'),
  o('Retail', 'खुदरा'),
  o('Wholesale & Retail', 'थोक और खुदरा', 'Both'),
];

export const RENTAL_TERMS = [
  o('Hourly', 'घंटे के हिसाब से'),
  o('Daily', 'रोज़ के हिसाब से'),
  o('Weekly', 'हफ्ते के हिसाब से'),
  o('Monthly', 'महीने के हिसाब से'),
];

export const RADII = [2, 5, 10, 15, 20].map((n) => o(`${n} km`, `${n} किमी`));

export const OTHER_AREA = 'Other Greater Noida Areas';

export const AREAS = [
  o('Alpha 1', 'अल्फा 1'),
  o('Alpha 2', 'अल्फा 2'),
  o('Beta 1', 'बीटा 1'),
  o('Beta 2', 'बीटा 2'),
  o('Gamma 1', 'गामा 1'),
  o('Gamma 2', 'गामा 2'),
  o('Delta 1', 'डेल्टा 1'),
  o('Delta 2', 'डेल्टा 2'),
  o('Knowledge Park', 'नॉलेज पार्क'),
  o('Pari Chowk', 'परी चौक'),
  o('Surajpur', 'सूरजपुर'),
  o('Kasna', 'कासना'),
  o('Ecotech', 'इकोटेक'),
  o(OTHER_AREA, 'ग्रेटर नोएडा के अन्य इलाके'),
];
