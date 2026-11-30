export const LANGUAGES = [
  { id: 'hi', label: 'हिंदी / Hindi', short: 'Hindi', speechLang: 'hi-IN' },
  { id: 'en', label: 'English', short: 'English', speechLang: 'en-IN' },
  { id: 'bho', label: 'भोजपुरी / Bhojpuri', short: 'Bhojpuri', speechLang: 'hi-IN' },
];

export const FOOTER_DISCLAIMER =
  'HealthVoice AI doctor ki jagah nahi leta aur diagnosis nahi karta.';

export const COPY = {
  hi: {
    micLabel: 'Boliye, main sun raha hu',
    listeningLabel: 'Sun raha hu... ab boliye',
    speakingLabel: 'Jawab suniye...',
    thinkingLabel: 'Jaanch ho rahi hai...',
    subtitle: 'Apni takleef awaaz me batayein',
    greetingReplyDisplay: 'Namaste! Boliye, kya problem hai?',
    greetingReplySpoken: 'नमस्ते! बोलिए, क्या प्रॉब्लम है? घर में किसको और क्या तकलीफ़ हो रही है?',
    tapToStop: 'Rukne ke liye dabayein',
    demoBtn: 'Demo',
    demoPlaying: 'Demo chal raha hai...',
    stopDemo: 'Demo Rokein',
    ashaMode: 'ASHA Mode',
    ashaOnHint: 'Tez household jaanch chalu hai',
    householdsChecked: 'Ghar jaanche gaye',
    nextHousehold: 'Agla Ghar (Next Patient)',
    lowInternetTitle: 'Low Internet Mode: Missed Call Seva',
    lowInternetShort: 'Internet kam hai? Missed call se bhi madad payein',
    lowInternetCardTitle: 'Bina Internet — Missed Call IVR (Mock Info)',
    lowInternetCardBody:
      'Gaon me network kam ho toh 1800-110-108 (Demo) par missed call dein. Hamari automatic awaaz aapko turant call back karegi aur Hindi/Bhojpuri me yahi sawaal poochhegi.',
    lowInternetBadge: '2G / Feature Phone Ready (Demo)',
    voiceNotSupported:
      'Is browser me mic voice support nahi mila. Neeche diye gaye bade button dabakar jawab dein.',
    micDeniedHint:
      'Mic ki anumati nahi mili. Browser me mic allow karein ya neeche button chunein.',
    didNotHear: 'Awaaz saaf nahi aayi. Kripya phir se bolein ya neeche chunein.',
    youSaid: 'Aapne kaha',
    assistantSaid: 'HealthVoice AI',
    stepOf: 'Sawaal',
    startOver: 'Naya Sawaal Poochein',
    repeatVoice: 'Phir se sunein',
    directions: 'Directions',
    nearestFacilityTitle: 'Sabse Nazdeeki PHC / CHC (Uttar Pradesh)',
    otherFacilities: 'Aas-paas ke anya kendra',
    call108: 'Abhi 108 Par Call Karein',
    call108Sub: 'Muft Ambulance Seva (24x7)',
    dangerDetectedLabel: 'Khatre ke lakshan mile:',
    safeCareTitle: 'Surakshit Dekhbhal ke Upay:',
    ashaQuickTitle: 'ASHA Tez Jaanch (Tap ya Voice)',
    ashaQuickSubmit: 'Turant Faisla Dekhein',
    questions: {
      age: {
        display: 'Mareez ki umar kitni hai?',
        spoken: 'मरीज़ की उम्र कितनी है?',
        hint: 'Jaise: "3 saal", "6 mahine", ya "45 saal"',
        quickOptions: [
          { label: '1 saal se chhota', value: '6 mahine' },
          { label: 'Bachcha (1-12 saal)', value: '3 saal' },
          { label: 'Jawan / Bada', value: '30 saal' },
          { label: 'Buzurg (65+)', value: '68 saal' },
        ],
      },
      days: {
        display: 'Ye takleef kitne din se hai?',
        spoken: 'यह तकलीफ़ कितने दिन से है?',
        hint: 'Jaise: "kal raat se", "1 din", ya "4 din"',
        quickOptions: [
          { label: 'Aaj / Kal se (1 din)', value: '1 din' },
          { label: '2 din se', value: '2 din' },
          { label: '3 ya zyada din', value: '4 din' },
        ],
      },
      danger: {
        display:
          'Kya saans lene me dikkat, daura (fits), behoshi, seene me dard, ya bahut tez bukhar hai?',
        spoken:
          'क्या सांस लेने में दिक्कत, दौरा, बेहोशी, सीने में दर्द, या बहुत तेज़ बुखार है?',
        hint: 'Sirf "Haan" ya "Nahi" bolein',
        quickOptions: [
          { label: 'Haan, dikkat hai', value: 'haan saans me dikkat aur bahut tez bukhar hai' },
          { label: 'Nahi', value: 'nahi' },
        ],
      },
      bleedingOrVomiting: {
        display: 'Kya lagatar ulti ya kahin se zyada khoon beh raha hai?',
        spoken: 'क्या लगातार उल्टी हो रही है या कहीं से ज़्यादा खून बह रहा है?',
        hint: '"Nahi", "Sirf ulti", ya "Khoon beh raha hai" bolein',
        quickOptions: [
          { label: 'Nahi', value: 'nahi' },
          { label: 'Sirf ulti hai', value: 'ulti ho rahi hai' },
          { label: 'Zyada khoon beh raha hai', value: 'zyada khoon beh raha hai' },
        ],
      },
    },
    results: {
      RED: {
        headline: 'Abhi hospital jaiye',
        messageDisplay:
          'Abhi hospital jaiye. Khatre ke lakshan hain — der na karein, turant 108 par call karein.',
        messageSpoken:
          'अभी अस्पताल जाइए। खतरे के लक्षण हैं, देर न करें और तुरंत १०८ पर कॉल करें।',
      },
      YELLOW: {
        headline: 'Kal subah PHC jaiye',
        messageDisplay:
          'Kal subah PHC jaiye aur swasthya karmi ya doctor ko dikhayein. Tabiyat bigde toh turant hospital jaiye.',
        messageSpoken:
          'कल सुबह पीएचसी जाइए और डॉक्टर को दिखाइए। अगर तबीयत ज़्यादा बिगड़े तो तुरंत अस्पताल जाइए।',
      },
      GREEN: {
        headline: 'Ghar par ye dhyan rakhiye',
        messageDisplay:
          'Ghar par ye dhyan rakhiye. Abhi koi gambhir khatre ka lakshan nahi dikh raha, par nigrani rakhein.',
        messageSpoken:
          'घर पर यह ध्यान रखिए। अभी कोई गंभीर खतरे का लक्षण नहीं है, साफ पानी पिलाएं और आराम करने दें।',
        tips: [
          'Saaf ubla hua ya peene ka pani aur halka taral thoda-thoda pilate rahein.',
          'Mareez ko hawa-daar jagah par aaram karne dein aur halka kapda pehnayein.',
          'Har kuch ghante me dhyan dein — agar bukhar tez ho ya koi naya lakshan aaye toh turant PHC/hospital jaiye.',
        ],
      },
    },
  },
  en: {
    micLabel: 'Boliye, main sun raha hu (Speak now)',
    listeningLabel: 'Listening... please speak',
    speakingLabel: 'Listen to the guidance...',
    thinkingLabel: 'Checking your answers...',
    subtitle: 'Tap the mic and tell me the health problem',
    greetingReplyDisplay: 'Hello! Tell me, what is the problem?',
    greetingReplySpoken: 'Hello! Tell me, what is the problem? Who is unwell and what symptoms do they have?',
    tapToStop: 'Tap to stop',
    demoBtn: 'Demo',
    demoPlaying: 'Demo playing...',
    stopDemo: 'Stop Demo',
    ashaMode: 'ASHA Mode',
    ashaOnHint: 'Fast household check active',
    householdsChecked: 'Households checked',
    nextHousehold: 'Next Household',
    lowInternetTitle: 'Low Internet Mode: Missed Call Service',
    lowInternetShort: 'Weak network? Get the same help via missed call',
    lowInternetCardTitle: 'Zero-Internet Missed Call IVR (Mock Info)',
    lowInternetCardBody:
      'In low-signal areas, give a missed call to 1800-110-108 (Demo). Our automated voice system calls back immediately and asks these same questions in Hindi or Bhojpuri.',
    lowInternetBadge: 'Works on 2G & Basic Phones (Demo)',
    voiceNotSupported:
      'Browser voice input is unavailable here. Use the large tap buttons below to answer.',
    micDeniedHint:
      'Microphone permission was blocked. Allow mic access or tap an option below.',
    didNotHear: 'Could not hear clearly. Please speak again or tap an option below.',
    youSaid: 'You said',
    assistantSaid: 'HealthVoice AI',
    stepOf: 'Question',
    startOver: 'Check Another Concern',
    repeatVoice: 'Listen Again',
    directions: 'Directions',
    nearestFacilityTitle: 'Nearest PHC / CHC (Uttar Pradesh)',
    otherFacilities: 'Other nearby facilities',
    call108: 'Call 108 Now',
    call108Sub: 'Free Emergency Ambulance (24x7)',
    dangerDetectedLabel: 'Warning signs reported:',
    safeCareTitle: 'Safe Basic Care Tips:',
    ashaQuickTitle: 'ASHA Rapid Check (Voice or Tap)',
    ashaQuickSubmit: 'Get Immediate Decision',
    questions: {
      age: {
        display: 'How old is the patient?',
        spoken: 'How old is the patient?',
        hint: 'Example: "3 years", "6 months", or "45 years"',
        quickOptions: [
          { label: 'Under 1 year', value: '6 months' },
          { label: 'Child (1-12 yrs)', value: '3 years' },
          { label: 'Adult', value: '30 years' },
          { label: 'Elderly (65+)', value: '68 years' },
        ],
      },
      days: {
        display: 'How many days has this problem lasted?',
        spoken: 'How many days has this problem lasted?',
        hint: 'Example: "since last night", "1 day", or "4 days"',
        quickOptions: [
          { label: 'Today / 1 day', value: '1 day' },
          { label: '2 days', value: '2 days' },
          { label: '3 or more days', value: '4 days' },
        ],
      },
      danger: {
        display:
          'Is there any breathing trouble, fits, unconsciousness, chest pain, or very high fever?',
        spoken:
          'Is there any breathing trouble, fits, unconsciousness, chest pain, or very high fever?',
        hint: 'Say "Yes" or "No"',
        quickOptions: [
          { label: 'Yes, present', value: 'yes breathing trouble and high fever' },
          { label: 'No', value: 'no' },
        ],
      },
      bleedingOrVomiting: {
        display: 'Is there repeated vomiting or heavy bleeding?',
        spoken: 'Is there repeated vomiting or heavy bleeding?',
        hint: 'Say "No", "Only vomiting", or "Heavy bleeding"',
        quickOptions: [
          { label: 'No', value: 'no' },
          { label: 'Only vomiting', value: 'vomiting' },
          { label: 'Heavy bleeding', value: 'heavy bleeding' },
        ],
      },
    },
    results: {
      RED: {
        headline: 'Abhi hospital jaiye',
        messageDisplay:
          'Abhi hospital jaiye — Go to the hospital right now. Warning signs need urgent medical care.',
        messageSpoken:
          'Go to the hospital right now. Warning signs are present. Call 108 immediately.',
      },
      YELLOW: {
        headline: 'Kal subah PHC jaiye',
        messageDisplay:
          'Kal subah PHC jaiye — Visit the PHC tomorrow morning for a proper check-up. Go sooner if symptoms worsen.',
        messageSpoken:
          'Visit the PHC tomorrow morning for a proper check-up. Go to a hospital immediately if symptoms get worse.',
      },
      GREEN: {
        headline: 'Ghar par ye dhyan rakhiye',
        messageDisplay:
          'Ghar par ye dhyan rakhiye — Care safely at home for now, and watch closely for any changes.',
        messageSpoken:
          'Care safely at home for now. Give clean water in small sips, let the person rest, and visit a PHC if anything worsens.',
        tips: [
          'Give clean drinking water or light fluids in small, frequent sips.',
          'Let the patient rest comfortably in light, breathable clothing.',
          'Check closely every few hours — visit a PHC or hospital right away if symptoms worsen.',
        ],
      },
    },
  },
  bho: {
    micLabel: 'Boliye, main sun raha hu (Boli)',
    listeningLabel: 'Hum sunat bani... ab boli',
    speakingLabel: 'Salah suni...',
    thinkingLabel: 'Jaanch hot ba...',
    subtitle: 'Apan takleef bol ke batayi',
    greetingReplyDisplay: 'Pranam! Boli, ka problem ba?',
    greetingReplySpoken: 'प्रणाम! बोलीं, का प्रॉब्लम बा? घर में केकरा के अउर का तकलीफ होत बा?',
    tapToStop: 'Roke khatir dabayi',
    demoBtn: 'Demo',
    demoPlaying: 'Demo chalat ba...',
    stopDemo: 'Demo Roki',
    ashaMode: 'ASHA Mode',
    ashaOnHint: 'Tez ghar-ghar jaanch chalu ba',
    householdsChecked: 'Ghar jaanch bhail',
    nextHousehold: 'Agla Ghar (Next Patient)',
    lowInternetTitle: 'Low Internet Mode: Missed Call Seva',
    lowInternetShort: 'Network kam ba? Missed call se bhi sahayta mili',
    lowInternetCardTitle: 'Bina Internet — Missed Call IVR (Mock Info)',
    lowInternetCardBody:
      'Gaon me net na chale ta 1800-110-108 (Demo) par missed call dihi. Hamar awaaz turant phone kar ke Bhojpuri me eehe sawaal poochhi.',
    lowInternetBadge: '2G / Sadharan Phone Khatir (Demo)',
    voiceNotSupported:
      'Ee browser me mic nahi chalat ba. Niche badka button dabake jawab dihi.',
    micDeniedHint:
      'Mic ke anumati nahi milal. Mic allow kari ya niche button dabayi.',
    didNotHear: 'Awaaz saaf nahi aail. Phir se boli ya niche dabayi.',
    youSaid: 'Rauwa kahni',
    assistantSaid: 'HealthVoice AI',
    stepOf: 'Sawaal',
    startOver: 'Naya Sawaal Poochi',
    repeatVoice: 'Phir se suni',
    directions: 'Directions',
    nearestFacilityTitle: 'Sabse Nazdeek PHC / CHC (Uttar Pradesh)',
    otherFacilities: 'Aas-paas ke doosar kendra',
    call108: 'Abhi 108 Par Phone Kari',
    call108Sub: 'Muft Ambulance Seva (24x7)',
    dangerDetectedLabel: 'Khatra ke lakshan milal:',
    safeCareTitle: 'Ghare Dhyan Rakhe ke Baat:',
    ashaQuickTitle: 'ASHA Tez Jaanch (Voice ya Tap)',
    ashaQuickSubmit: 'Turant Faisla Dekhi',
    questions: {
      age: {
        display: 'Mareez ke umar ketna ba?',
        spoken: 'मरीज़ के उमर केतना बा?',
        hint: 'Jaise: "3 saal", "6 mahina", ya "45 saal"',
        quickOptions: [
          { label: '1 saal se chhot', value: '6 mahine' },
          { label: 'Laika (1-12 saal)', value: '3 saal' },
          { label: 'Jawan / Bad', value: '30 saal' },
          { label: 'Bujurg (65+)', value: '68 saal' },
        ],
      },
      days: {
        display: 'Ee takleef ketna din se ba?',
        spoken: 'ई तकलीफ़ केतना दिन से बा?',
        hint: 'Jaise: "kal raat se", "1 din", ya "4 din"',
        quickOptions: [
          { label: 'Aaj / Kal se (1 din)', value: '1 din' },
          { label: '2 din se', value: '2 din' },
          { label: '3 ya zyada din', value: '4 din' },
        ],
      },
      danger: {
        display:
          'Ka saans lewe me dikkat, daura (fits), behoshi, chhati me dard, ya bahut tez bukhar ba?',
        spoken:
          'का सांस लेवे में दिक्कत, दौरा, बेहोशी, छाती में दर्द, या बहुत तेज़ बुखार बा?',
        hint: '"Haan" ya "Nahi" boli',
        quickOptions: [
          { label: 'Haan, dikkat ba', value: 'haan saans me dikkat aur bahut tez bukhar hai' },
          { label: 'Nahi', value: 'nahi' },
        ],
      },
      bleedingOrVomiting: {
        display: 'Ka lagatar ulti hot ba ya kahin se zyada khoon bahat ba?',
        spoken: 'का लगातार उल्टी होत बा या कहीं से ज़्यादा खून बहत बा?',
        hint: '"Nahi", "Sirf ulti", ya "Khoon bahat ba" boli',
        quickOptions: [
          { label: 'Nahi', value: 'nahi' },
          { label: 'Sirf ulti ba', value: 'ulti ho rahi hai' },
          { label: 'Zyada khoon bahat ba', value: 'zyada khoon beh raha hai' },
        ],
      },
    },
    results: {
      RED: {
        headline: 'Abhi hospital jaiye',
        messageDisplay:
          'Abhi hospital jaiye. Khatra ke lakshan ba — der mat kari, turant 108 par phone kari.',
        messageSpoken:
          'अभी अस्पताल जाइए। खतरा के लक्षण बा, देर मत करीं और तुरंत १०८ पर फोन करीं।',
      },
      YELLOW: {
        headline: 'Kal subah PHC jaiye',
        messageDisplay:
          'Kal subah PHC jaiye aur doctor se jaanch karwai. Tabiyat bigde ta turant hospital jai.',
        messageSpoken:
          'कल सुबह पीएचसी जाइए और डॉक्टर से जांच करवाईं। तबीयत बिगड़े त तुरंत अस्पताल जाईं।',
      },
      GREEN: {
        headline: 'Ghar par ye dhyan rakhiye',
        messageDisplay:
          'Ghar par ye dhyan rakhiye. Abhi khatra ke koi lakshan naikhe, par nigrani rakhi.',
        messageSpoken:
          'घर पर यह ध्यान रखिए। अभी खतरा के कोई लक्षण नइखे, साफ पानी पियाईं अउर आराम करे दीं।',
        tips: [
          'Saaf pani ya halka taral thoda-thoda piyaawat rahi.',
          'Mareez ke hawa-daar jagah par aaram kare dihi aur halka kapda pahinayi.',
          'Har kuch ghanta par dekhat rahi — takleef badhe ta turant PHC ya hospital jai.',
        ],
      },
    },
  },
};
