// Rule-based triage engine for HealthVoice AI (no diagnosis, no disease names, no medicine doses)

export const DANGER_PATTERNS = [
  {
    key: 'breathing_difficulty',
    label: {
      hi: 'Saans lene me dikkat',
      en: 'Breathing difficulty',
      bho: 'Saans lewe me dikkat',
    },
    keywords: [
      'saans', 'sans', 'dam', 'breathing', 'breath', 'breathe', 'haaf', 'haanf',
      'ghut', 'सांस', 'दम', 'साँस', 'हांफ', 'फूल'
    ],
  },
  {
    key: 'fits',
    label: {
      hi: 'Daura ya jhatke (fits)',
      en: 'Fits or seizures',
      bho: 'Daura ya jhatka',
    },
    keywords: [
      'daura', 'jhatka', 'jhatke', 'fits', 'fit', 'seizure', 'mirgi', 'kapkapi',
      'ऐंठन', 'दौरा', 'झटके', 'झटका', 'मिर्गी', 'कंपन'
    ],
  },
  {
    key: 'very_high_fever',
    label: {
      hi: 'Bahut tez bukhar',
      en: 'Very high fever',
      bho: 'Bahut tez bukhar',
    },
    keywords: [
      'bahut tez', 'tez bukhar', 'high fever', '103', '104', '105', 'jal raha',
      'tap raha', 'बहुत तेज', 'तेज बुखार', 'तेज़ बुखार', 'बड़ी तेज'
    ],
  },
  {
    key: 'heavy_bleeding',
    label: {
      hi: 'Zyada khoon behna',
      en: 'Heavy bleeding',
      bho: 'Zyada khoon bahal',
    },
    keywords: [
      'khoon', 'khun', 'bleeding', 'bleed', 'blood', 'rakt', 'लहू', 'खून', 'रक्त'
    ],
  },
  {
    key: 'unconsciousness',
    label: {
      hi: 'Behoshi ya hosh na rehna',
      en: 'Unconsciousness',
      bho: 'Behoshi ya hosh na rahal',
    },
    keywords: [
      'behosh', 'hosh', 'unconscious', 'faint', 'chakkar gir', 'uth nahi',
      'उठ नहीं', 'बेहोश', 'होश', 'सुध'
    ],
  },
  {
    key: 'chest_pain',
    label: {
      hi: 'Seene me dard',
      en: 'Chest pain',
      bho: 'Chhati me dard',
    },
    keywords: [
      'seene', 'seena', 'chhati', 'chest', 'dil me dard', 'सीने', 'छाती', 'दिल'
    ],
  },
];

const AFFIRMATIVE_WORDS = [
  'haan', 'han', 'ha', 'ji', 'yes', 'yeah', 'yep', 'hai', 'ho raha', 'ho rahi',
  'lag raha', 'bahut', 'zyada', 'jyada', 'thoda', 'हां', 'हाँ', 'जी', 'हँ', 'हो', 'हवे'
];

const NEGATIVE_WORDS = [
  'nahi', 'nahin', 'na', 'no', 'none', 'nothing', 'nope', 'bilkul nahi', 'mat',
  'नहीं', 'ना', 'नईखे', 'नाहीं', 'कुछ नहीं'
];

const HINDI_NUMBER_WORDS = {
  ek: 1, one: 1, 'एक': 1,
  do: 2, two: 2, 'दो': 2,
  teen: 3, three: 3, 'तीन': 3,
  char: 4, chaar: 4, four: 4, 'चार': 4,
  paanch: 5, panch: 5, five: 5, 'पांच': 5, 'पाँच': 5,
  chhe: 6, che: 6, six: 6, 'छह': 6,
  saat: 7, sat: 7, seven: 7, 'सात': 7,
  aath: 8, ath: 8, eight: 8, 'आठ': 8,
  nau: 9, nine: 9, 'नौ': 9,
  das: 10, ten: 10, 'दस': 10,
  pandrah: 15, fifteen: 15, 'पंद्रह': 15,
  bees: 20, twenty: 20, 'बीस': 20,
  pachees: 25, 'पच्चीस': 25,
  tees: 30, thirty: 30, 'तीस': 30,
  chalis: 40, forty: 40, 'चालीस': 40,
  pachas: 50, fifty: 50, 'पचास': 50,
  saath: 60, sixty: 60, 'साठ': 60,
  sattar: 70, seventy: 70, 'सत्तर': 70,
};

export function normalizeText(text = '') {
  return text.toLowerCase().trim();
}

const GREETING_PHRASES = [
  'hello', 'helo', 'hlo', 'hii', 'hi', 'hey', 'namaste', 'namastey',
  'namaskar', 'pranam', 'salaam', 'salam', 'ram ram', 'radhe radhe',
  'haan ji', 'hanji', 'han ji', 'suno', 'sun rahe', 'kaise ho', 'kya haal',
  'हेलो', 'हैलो', 'हाय', 'नमस्ते', 'नमस्कार', 'प्रणाम', 'सलाम', 'राम राम',
  'हां जी', 'हाँ जी', 'सुनो', 'सुन रहे', 'कैसे हो', 'का हाल'
];

const HEALTH_CONCERN_KEYWORDS = [
  'bukhar', 'bukhaar', 'fever', 'tap', 'dard', 'pain', 'ache', 'ulti',
  'vomit', 'khansi', 'cough', 'jukham', 'sardi', 'cold', 'dast', 'loose',
  'pet', 'sir', 'sar', 'gala', 'chot', 'ghav', 'sujan', 'kamzori',
  'chakkar', 'takleef', 'bimar', 'tabiyat', 'sehat', 'bachch', 'laika',
  'baby', 'child', 'maa', 'papa', 'pati', 'patni', 'बुखार', 'दर्द',
  'उल्टी', 'खांसी', 'जुकाम', 'दस्त', 'पेट', 'सिर', 'चोट', 'कमजोरी',
  'चक्कर', 'तकलीफ', 'तकलीफ़', 'बीमार', 'तबीयत', 'बच्च', 'लड़का', 'लड़की'
];

export function isGreetingOnly(text = '') {
  const norm = normalizeText(text);
  if (!norm) return false;
  if (detectDangerSigns(norm).length > 0) return false;

  const hasSymptom = HEALTH_CONCERN_KEYWORDS.some((kw) => norm.includes(kw));
  if (hasSymptom) return false;

  const cleanTokens = norm.replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const padded = ` ${cleanTokens} `;
  const matchesGreeting = GREETING_PHRASES.some((g) => padded.includes(` ${g} `));
  if (matchesGreeting) return true;

  // Very short 1-2 word non-symptom check-ins like "haan" / "ji" on home screen
  const words = cleanTokens.split(/\s+/).filter(Boolean);
  if (words.length <= 2 && /^(haan|han|ji|ok|okay|hmm|hm|हां|हाँ|जी)$/i.test(cleanTokens)) {
    return true;
  }

  return false;
}

export function detectDangerSigns(text = '') {
  const norm = normalizeText(text);
  if (!norm) return [];
  const found = [];
  for (const pattern of DANGER_PATTERNS) {
    const matched = pattern.keywords.some((kw) => norm.includes(kw));
    if (matched) {
      found.push(pattern.key);
    }
  }
  return found;
}

export function isExplicitNo(text = '') {
  const norm = normalizeText(text);
  if (!norm) return false;
  const tokens = norm.split(/[\s,।.!?]+/).filter(Boolean);
  const hasNo = NEGATIVE_WORDS.some((w) => norm.includes(w));
  const hasYes = AFFIRMATIVE_WORDS.some((w) => tokens.includes(w));
  return hasNo && !hasYes;
}

export function isAffirmative(text = '') {
  const norm = normalizeText(text);
  if (!norm) return false;
  if (isExplicitNo(norm)) return false;
  return AFFIRMATIVE_WORDS.some((w) => norm.includes(w));
}

export function parseAgeInYears(text = '') {
  const norm = normalizeText(text);
  if (!norm) return null;

  // Check for months / infant keywords
  const isMonths = /(mahin|month|maah|महीन|माह)/i.test(norm);
  const isInfantWord = /(navjat|newborn|chhota bachcha|god ka|दूध पीता|नवजात)/i.test(norm);
  const numMatch = norm.match(/(\d+(?:\.\d+)?)/);
  let num = numMatch ? parseFloat(numMatch[1]) : null;

  if (num === null) {
    for (const [word, val] of Object.entries(HINDI_NUMBER_WORDS)) {
      if (norm.includes(word)) {
        num = val;
        break;
      }
    }
  }

  if (num === null) {
    if (isInfantWord) return 0.5;
    if (/(bachch|child|beta|beti|bacch|बच्च|लड़का|लड़की|बबुआ)/i.test(norm)) return 4;
    if (/(boodh|buzurg|dada|dadi|nana|nani|elder|बुजुर्ग|दादा|दादी)/i.test(norm)) return 68;
    return null;
  }

  if (isMonths) {
    return Number((num / 12).toFixed(2));
  }
  return num;
}

export function parseDaysCount(text = '') {
  const norm = normalizeText(text);
  if (!norm) return null;

  if (/(aaj|today|abhi|subah se|raat se|kal raat|आज|अभी|रात से|सुबह से)/i.test(norm)) {
    return 1;
  }
  if (/(kal se|kal|yesterday|कल से)/i.test(norm)) {
    return 1;
  }
  if (/(parso|परसों)/i.test(norm)) {
    return 2;
  }
  if (/(hafta|week|हफ्ता|सप्ताह)/i.test(norm)) {
    return 7;
  }

  const numMatch = norm.match(/(\d+)/);
  if (numMatch) {
    return parseInt(numMatch[1], 10);
  }
  for (const [word, val] of Object.entries(HINDI_NUMBER_WORDS)) {
    if (norm.includes(word)) {
      return val;
    }
  }
  return null;
}

export function detectVomiting(text = '') {
  const norm = normalizeText(text);
  if (isExplicitNo(norm)) return false;
  return /(ulti|vomit|vomiting|qai|kai|उल्टी|वमन|कै)/i.test(norm) || isAffirmative(norm);
}

/**
 * Evaluates collected triage answers and returns:
 * {
 *   level: 'RED' | 'YELLOW' | 'GREEN',
 *   dangerSigns: string[],
 *   reasonKey: string
 * }
 */
export function evaluateTriage({
  initialConcern = '',
  ageYears = null,
  days = null,
  dangerSigns = [],
  hasBreathingOrFitsOrChestOrUnconscious = false,
  hasHighFeverOrVomitingOrBleeding = false,
  vomiting = false,
  uncertain = false,
}) {
  const allDangerSigns = Array.from(
    new Set([...detectDangerSigns(initialConcern), ...dangerSigns])
  );

  // Rule 1: Any red-flag danger sign -> RED immediately
  if (
    allDangerSigns.length > 0 ||
    hasBreathingOrFitsOrChestOrUnconscious
  ) {
    return {
      level: 'RED',
      dangerSigns: allDangerSigns,
      reasonKey: 'danger_sign',
    };
  }

  // Rule 2: Very young infant (< 1 year) with fever/illness or elderly (>= 65) with fever/vomiting -> YELLOW (push toward professional care)
  if (ageYears !== null && ageYears < 1) {
    return {
      level: 'YELLOW',
      dangerSigns: [],
      reasonKey: 'infant_care',
    };
  }

  // Rule 3: Symptoms lasting 3 or more days, persistent vomiting, elderly >= 65, or uncertain -> YELLOW
  if (
    (days !== null && days >= 3) ||
    vomiting ||
    hasHighFeverOrVomitingOrBleeding ||
    (ageYears !== null && ageYears >= 65) ||
    uncertain
  ) {
    return {
      level: 'YELLOW',
      dangerSigns: [],
      reasonKey: 'needs_phc',
    };
  }

  // Rule 4: Mild, short duration (< 3 days), no danger signs -> GREEN
  if (days !== null && days < 3 && ageYears !== null) {
    return {
      level: 'GREEN',
      dangerSigns: [],
      reasonKey: 'mild_home_care',
    };
  }

  // Safety rule: when in doubt, push toward professional care (YELLOW)
  return {
    level: 'YELLOW',
    dangerSigns: [],
    reasonKey: 'when_in_doubt',
  };
}
