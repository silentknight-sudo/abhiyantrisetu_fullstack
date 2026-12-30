import type { L } from './i18n';
import type { PartnerTypeId } from './options';

/** Page text in [English, Hindi]. Edit wording here, not in the components. */

export const NAV: { href: string; label: L }[] = [
  { href: '/', label: ['Home', 'होम'] },
  { href: '#benefits', label: ['Partner Benefits', 'फायदे'] },
  { href: '#how-it-works', label: ['How It Works', 'कैसे काम करता है'] },
  { href: '#categories', label: ['Partner Categories', 'श्रेणियाँ'] },
  { href: '#faq', label: ['FAQ', 'सवाल-जवाब'] },
];

export const HERO = {
  label: ['Abhiyantri Setu Partner Network', 'अभियंत्री सेतु पार्टनर नेटवर्क'] as L,
  title: [
    'Grow Your Business. Get More Opportunities. Build Your Future.',
    'अपना काम बढ़ाएं। ज़्यादा मौके पाएं। अपना भविष्य बनाएं।',
  ] as L,
  body: [
    "Join Abhiyantri Setu's growing network of skilled professionals, contractors and service providers. Connect with customers looking for reliable construction and home services across Greater Noida.",
    'कुशल कारीगरों, ठेकेदारों और सर्विस देने वालों के बढ़ते नेटवर्क से जुड़ें। ग्रेटर नोएडा में भरोसेमंद निर्माण और घरेलू सेवाएं खोज रहे ग्राहकों तक पहुँचें।',
  ] as L,
  tagline: [
    'Verified Professionals. Genuine Work. Growing Together.',
    'वेरिफाइड प्रोफेशनल। सच्चा काम। साथ-साथ तरक्की।',
  ] as L,
  cta: ['Join as a Partner', 'पार्टनर बनें'] as L,
  secondary: ['Explore Benefits', 'फायदे देखें'] as L,
  trust: [
    ['Free Registration', 'मुफ्त रजिस्ट्रेशन'],
    ['Local Customer Opportunities', 'आपके इलाके के ग्राहक'],
    ['Professional Digital Profile', 'आपकी डिजिटल प्रोफाइल'],
    ['Verified Partner Recognition', 'वेरिफाइड पार्टनर की पहचान'],
  ] as L[],
};

export const BENEFITS = {
  title: ['Your Skills Deserve More Opportunities', 'आपके हुनर को और मौके मिलने चाहिए'] as L,
  items: [
    {
      icon: 'enquiry',
      title: ['Get Customer Enquiries', 'ग्राहकों की पूछताछ पाएं'],
      body: [
        'Connect with customers searching for your services.',
        'उन ग्राहकों से जुड़ें जो आपकी सेवा खोज रहे हैं।',
      ],
    },
    {
      icon: 'grow',
      title: ['Grow Your Business', 'अपना काम बढ़ाएं'],
      body: ['Expand your local customer network.', 'अपने इलाके में नए ग्राहक बनाएं।'],
    },
    {
      icon: 'profile',
      title: ['Digital Professional Profile', 'डिजिटल प्रोफाइल'],
      body: ['Showcase your experience and work portfolio.', 'अपना अनुभव और किया हुआ काम दिखाएं।'],
    },
    {
      icon: 'verified',
      title: ['Verified Recognition', 'वेरिफाइड पहचान'],
      body: [
        'Build customer trust through our verification process.',
        'हमारे वेरिफिकेशन से ग्राहकों का भरोसा जीतें।',
      ],
    },
    {
      icon: 'projects',
      title: ['More Project Opportunities', 'ज़्यादा प्रोजेक्ट के मौके'],
      body: [
        'Explore residential construction, renovation and maintenance projects.',
        'घर बनाने, रिनोवेशन और मरम्मत के प्रोजेक्ट देखें।',
      ],
    },
    {
      icon: 'easy',
      title: ['Easy Partner Registration', 'आसान रजिस्ट्रेशन'],
      body: [
        'Simple assisted registration process.',
        'आसान प्रक्रिया, और हमारी टीम मदद भी करती है।',
      ],
    },
  ] as { icon: string; title: L; body: L }[],
};

export interface Category {
  id: string;
  title: L;
  body: L;
  /** What the form selects when this card is tapped. */
  type: PartnerTypeId;
  work?: string;
  role?: string;
}

export const CATEGORIES = {
  title: ['Choose Your Professional Category', 'अपनी श्रेणी चुनें'] as L,
  body: [
    'Tap your work and the form fills in your category.',
    'अपने काम पर टैप करें, फॉर्म में श्रेणी अपने आप चुन ली जाएगी।',
  ] as L,
  select: ['Select', 'चुनें'] as L,
  items: [
    {
      id: 'mason',
      title: ['Mason & Civil Workers', 'राजमिस्त्री और सिविल कारीगर'],
      body: ['Brickwork, plaster, concrete', 'चिनाई, प्लास्टर, कंक्रीट'],
      type: 'build',
      work: 'Civil & Masonry',
    },
    {
      id: 'painter',
      title: ['Painters', 'पेंटर'],
      body: ['Walls, putty, texture, polish', 'दीवार, पुट्टी, टेक्सचर, पॉलिश'],
      type: 'home',
      work: 'Painting',
    },
    {
      id: 'plumber',
      title: ['Plumbers', 'प्लंबर'],
      body: ['Fittings, leaks, bathrooms', 'फिटिंग, लीकेज, बाथरूम'],
      type: 'home',
      work: 'Plumbing',
    },
    {
      id: 'electrician',
      title: ['Electricians', 'इलेक्ट्रीशियन'],
      body: ['Wiring, repairs, fixtures', 'वायरिंग, रिपेयर, फिटिंग'],
      type: 'home',
      work: 'Electrical',
    },
    {
      id: 'carpenter',
      title: ['Carpenters', 'बढ़ई'],
      body: ['Furniture, doors, modular work', 'फर्नीचर, दरवाज़े, मॉड्यूलर काम'],
      type: 'home',
      work: 'Carpentry',
    },
    {
      id: 'tile',
      title: ['Tile Fitters', 'टाइल मिस्त्री'],
      body: ['Tiles, marble, granite', 'टाइल्स, मार्बल, ग्रेनाइट'],
      type: 'build',
      work: 'Tiles & Flooring',
    },
    {
      id: 'labour',
      title: ['Labour Contractors', 'लेबर ठेकेदार'],
      body: ['Skilled and general labour teams', 'कुशल और सामान्य मज़दूरों की टीम'],
      type: 'build',
      role: 'Contractor',
    },
    {
      id: 'civil',
      title: ['Civil Contractors', 'सिविल ठेकेदार'],
      body: ['Houses, floors, renovation', 'मकान, फ्लोर, रिनोवेशन'],
      type: 'build',
      work: 'Civil & Masonry',
      role: 'Contractor',
    },
    {
      id: 'cleaning',
      title: ['Deep Cleaning Professionals', 'डीप क्लीनिंग वाले'],
      body: ['Homes, kitchens, bathrooms', 'घर, रसोई, बाथरूम'],
      type: 'home',
      work: 'Cleaning',
    },
    {
      id: 'maintenance',
      title: ['Home Maintenance', 'घर की मरम्मत'],
      body: ['Small repairs and upkeep', 'छोटे रिपेयर और देखभाल'],
      type: 'home',
      work: 'Home Maintenance',
    },
    {
      id: 'materials',
      title: ['Material Suppliers', 'सामग्री सप्लायर'],
      body: ['Cement, steel, tiles, hardware', 'सीमेंट, सरिया, टाइल्स, हार्डवेयर'],
      type: 'supplier',
    },
    {
      id: 'equipment',
      title: ['Equipment Rental', 'मशीन किराए पर'],
      body: ['JCB, mixers, scaffolding', 'जेसीबी, मिक्सर, पाड़'],
      type: 'equipment',
    },
    {
      id: 'architect',
      title: ['Architects & Engineers', 'आर्किटेक्ट और इंजीनियर'],
      body: ['Design, structure, supervision', 'डिज़ाइन, स्ट्रक्चर, सुपरविज़न'],
      type: 'professional',
    },
    {
      id: 'other',
      title: ['Other Professionals', 'अन्य प्रोफेशनल'],
      body: ['Any other building or home skill', 'निर्माण या घर से जुड़ा कोई और काम'],
      type: 'build',
      work: 'Other',
    },
  ] as Category[],
  help: {
    title: ['Not sure which one?', 'समझ नहीं आ रहा?'] as L,
    body: ['Ask us on WhatsApp', 'WhatsApp पर पूछें'] as L,
  },
};

export const HOW = {
  title: ['From registration to opportunities', 'रजिस्ट्रेशन से काम के मौके तक'] as L,
  steps: [
    {
      title: ['Register Online', 'ऑनलाइन रजिस्टर करें'],
      body: ['Fill in the short form on this page.', 'इस पेज पर छोटा सा फॉर्म भरें।'],
    },
    {
      title: ['Our Team Contacts You', 'हमारी टीम आपको कॉल करेगी'],
      body: [
        'We call or message you to confirm your details.',
        'जानकारी पक्की करने के लिए हम कॉल या मैसेज करेंगे।',
      ],
    },
    {
      title: ['Complete Verification', 'वेरिफिकेशन पूरा करें'],
      body: [
        'We help you with the identity and work checks.',
        'पहचान और काम की जाँच में हम आपकी मदद करेंगे।',
      ],
    },
    {
      title: [
        'Start Receiving Suitable Customer Opportunities',
        'सही ग्राहकों के मौके पाना शुरू करें',
      ],
      body: [
        'We share enquiries that match your work and area.',
        'आपके काम और इलाके से मेल खाती पूछताछ हम आपको भेजेंगे।',
      ],
    },
  ] as { title: L; body: L }[],
  note: [
    'Registration does not guarantee work allocation. Enquiries depend on customer demand, your category, your area and verification.',
    'रजिस्ट्रेशन से काम मिलने की गारंटी नहीं है। पूछताछ ग्राहकों की मांग, आपकी श्रेणी, इलाके और वेरिफिकेशन पर निर्भर करती है।',
  ] as L,
};

export const FORM = {
  title: ["Register Now – It's Free", 'अभी रजिस्टर करें – मुफ्त है'] as L,
  body: [
    'Choose your segment and fill in one short form. Our team will help with the rest.',
    'अपना काम चुनें और एक छोटा फॉर्म भरें। बाकी में हमारी टीम मदद करेगी।',
  ] as L,
  keep: ['Keep these ready', 'ये तैयार रखें'] as L,
  keepItems: [
    ['Your WhatsApp number', 'आपका WhatsApp नंबर'],
    ['Your usual rates or charges', 'आपके रेट या चार्ज'],
    ['GST number, if you are registered', 'GST नंबर, अगर रजिस्टर्ड हैं'],
  ] as L[],
  safe: [
    'This form never asks for bank details, an OTP or Aadhaar number.',
    'यह फॉर्म कभी बैंक की जानकारी, OTP या आधार नंबर नहीं माँगता।',
  ] as L,
  help: ['Need help? WhatsApp us', 'मदद चाहिए? WhatsApp करें'] as L,
  optional: ['optional', 'ज़रूरी नहीं'] as L,
  next: ['Next', 'आगे'] as L,
  back: ['Previous', 'पीछे'] as L,
  submit: ['Register', 'रजिस्टर करें'] as L,
  submitting: ['Sending… please wait', 'भेजा जा रहा है… कृपया रुकें'] as L,
  change: ['Change', 'बदलें'] as L,
  allAreas: ['Select all areas', 'सभी इलाके चुनें'] as L,
  clearAreas: ['Clear all', 'सभी हटाएं'] as L,
  fix: ['Please fix the fields marked in red.', 'कृपया लाल निशान वाली जानकारी ठीक करें।'] as L,
  whatsapp: ['Message us on WhatsApp', 'WhatsApp पर मैसेज करें'] as L,
  readTerms: ['Read the Terms', 'शर्तें पढ़ें'] as L,
  readPrivacy: ['Read the Privacy Policy', 'प्राइवेसी पॉलिसी पढ़ें'] as L,
};

export const FAQ = {
  title: ['Questions partners ask', 'पार्टनर अक्सर पूछते हैं'] as L,
  items: [
    [
      ['Is registration free?', 'क्या रजिस्ट्रेशन मुफ्त है?'],
      [
        'Yes. Registering on this page costs nothing.',
        'हाँ। इस पेज पर रजिस्टर करने का कोई पैसा नहीं लगता।',
      ],
    ],
    [
      ['Will I definitely get work?', 'क्या काम ज़रूर मिलेगा?'],
      [
        'No, we cannot promise jobs or a fixed income. Once you are verified, we share customer enquiries that match your work and area.',
        'नहीं, हम काम या तय कमाई का वादा नहीं करते। वेरिफिकेशन के बाद हम आपके काम और इलाके से मेल खाती पूछताछ आपको भेजते हैं।',
      ],
    ],
    [
      ['How are leads shared?', 'ग्राहकों की पूछताछ कैसे मिलती है?'],
      [
        'We match each enquiry with partners by type of work and area. You see what the customer needs and decide whether to take it up.',
        'हर पूछताछ काम के प्रकार और इलाके के हिसाब से पार्टनर को भेजी जाती है। आप ग्राहक की ज़रूरत देखकर तय करते हैं कि काम लेना है या नहीं।',
      ],
    ],
    [
      ['Do I need documents to register?', 'क्या रजिस्टर करने के लिए कागज़ चाहिए?'],
      [
        'Not for this form. Our team will tell you what is needed when they contact you for verification.',
        'इस फॉर्म के लिए नहीं। वेरिफिकेशन के समय हमारी टीम बताएगी कि क्या चाहिए।',
      ],
    ],
    [
      [
        'I do more than one type of work. What should I choose?',
        'मैं एक से ज़्यादा काम करता हूँ। क्या चुनूँ?',
      ],
      [
        'Pick the segment for the work you do most. Inside it you can tick every type of work that applies.',
        'जो काम सबसे ज़्यादा करते हैं वह सेगमेंट चुनें। उसके अंदर आप जितने काम करते हैं, सब पर टिक कर सकते हैं।',
      ],
    ],
    [
      [
        'Can I register from outside Greater Noida?',
        'क्या ग्रेटर नोएडा के बाहर से रजिस्टर कर सकते हैं?',
      ],
      [
        'Yes, if you can travel to work in Greater Noida. We are starting there first.',
        'हाँ, अगर आप ग्रेटर नोएडा आकर काम कर सकते हैं। हम पहले वहीं से शुरू कर रहे हैं।',
      ],
    ],
  ] as [L, L][],
};

export const SUCCESS = {
  title: [
    'Congratulations! Your registration has been submitted successfully.',
    'बधाई हो! आपका रजिस्ट्रेशन सफलतापूर्वक जमा हो गया है।',
  ] as L,
  id: ['Registration ID', 'रजिस्ट्रेशन ID'] as L,
  name: ['Name', 'नाम'] as L,
  type: ['Partner category', 'पार्टनर श्रेणी'] as L,
  date: ['Registration date', 'रजिस्ट्रेशन की तारीख'] as L,
  save: ['Take a screenshot of this ID.', 'इस ID का स्क्रीनशॉट ले लें।'] as L,
  message: [
    'Our partner onboarding team will contact you shortly for assisted verification. Once your verification is completed, your profile may be activated for suitable customer opportunities.',
    'हमारी टीम वेरिफिकेशन के लिए जल्द आपसे संपर्क करेगी। वेरिफिकेशन पूरा होने के बाद आपकी प्रोफाइल सही ग्राहकों के मौकों के लिए चालू की जा सकती है।',
  ] as L,
  next: ['Next steps', 'आगे क्या होगा'] as L,
  steps: [
    ['Keep your phone reachable for our call.', 'फोन चालू रखें, हमारी टीम कॉल करेगी।'],
    [
      'Keep an identity proof and photos of your work ready.',
      'पहचान पत्र और अपने काम की फोटो तैयार रखें।',
    ],
    ['Finish verification with our team.', 'हमारी टीम के साथ वेरिफिकेशन पूरा करें।'],
  ] as L[],
  home: ['Back to Home', 'होम पर जाएं'] as L,
  whatsapp: ['Contact Us on WhatsApp', 'WhatsApp पर संपर्क करें'] as L,
  missing: [
    'No recent registration found on this phone.',
    'इस फोन पर हाल का कोई रजिस्ट्रेशन नहीं मिला।',
  ] as L,
  register: ['Go to the registration form', 'रजिस्ट्रेशन फॉर्म पर जाएं'] as L,
};
