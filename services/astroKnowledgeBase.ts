/**
 * Curated Vedic Jyotish & Shastra Knowledge Base for ASTRO BABA.
 * Structured with an explicit retriever interface so a vector DB can replace
 * local scoring cleanly in the future without touching callers.
 */

export interface AstroSnippet {
  id: string;
  source: string;
  chapter: string;
  topic: string;
  keywords: string[];
  guidance: string;
}

export const ASTRO_KNOWLEDGE_SNIPPETS: readonly AstroSnippet[] = [
  {
    id: 'bphs_lagna_bhava',
    source: 'Brihat Parashara Hora Shastra',
    chapter: 'Adhyaya 11 — Bhava Vichara',
    topic: 'Lagna & Life Foundation',
    keywords: ['kundli', 'lagna', 'janam', 'ascendant', 'nature', 'personality', 'life', 'कुंडली', 'लग्न', 'स्वभाव'],
    guidance:
      'Lagna (1st house) and Lagnadhipati determine vitality, temperament, and life direction. Benefic aspect (Jupiter/Mercury/Venus) on the Lagna gives resilience and dharma-buddhi.'
  },
  {
    id: 'bphs_vivah_shaadi',
    source: 'Brihat Parashara Hora Shastra',
    chapter: 'Adhyaya 18 — Kalatra Bhava & Navamsa (D-9)',
    topic: 'Marriage & Partnership',
    keywords: ['shaadi', 'vivah', 'marriage', 'partner', 'wife', 'husband', 'love', 'rishta', 'match', 'शादी', 'विवाह', 'रिश्ता', 'जीवनसाथी'],
    guidance:
      'For marriage timing and harmony, examine the 7th house, 7th lord, Venus (for husband/relationship sweetness), Jupiter (for wife/wisdom), and Navamsa (D-9) chart strength rather than relying solely on superficial Gun Milan points.'
  },
  {
    id: 'bphs_manglik_exceptions',
    source: 'Brihat Parashara Hora Shastra',
    chapter: 'Mangal Dosha Parihara Sutras',
    topic: 'Kuja Dosha (Manglik) & Cancellation',
    keywords: ['manglik', 'mangal', 'kuja', 'dosha', 'shaadi', 'marriage', 'मांगलिक', 'मंगल', 'दोष'],
    guidance:
      'Mars in 1st, 4th, 7th, 8th, or 12th causes Kuja Dosha, but Parashara lists strong cancellations: Mars in own/exalted sign (Aries, Scorpio, Capricorn), benefic aspect of Jupiter, or both charts carrying balancing Mars strength. Never create fear over Manglik label without D-9 check.'
  },
  {
    id: 'bphs_karma_career',
    source: 'Brihat Parashara Hora Shastra',
    chapter: 'Adhyaya 21 — Karma Bhava & Dashamsha (D-10)',
    topic: 'Career, Job & Business Growth',
    keywords: ['career', 'job', 'naukri', 'business', 'work', 'promotion', 'interview', 'vyapar', 'करियर', 'नौकरी', 'व्यापार', 'काम'],
    guidance:
      'The 10th house (Karma Bhava), 10th lord, Sun (authority), Mercury (commerce/intellect), and Saturn (sustained service) together with Dashamsha (D-10) govern career rise. 6th house favors competitive exams/service, while 7th & 10th link favors independent trade.'
  },
  {
    id: 'bphs_dhana_yoga',
    source: 'Brihat Parashara Hora Shastra',
    chapter: 'Adhyaya 41 — Dhana Yoga Adhyaya',
    topic: 'Wealth, Savings & Financial Stability',
    keywords: ['money', 'paisa', 'dhan', 'wealth', 'finance', 'income', 'karz', 'debt', 'profit', 'पैसा', 'धन', 'कर्ज', 'आर्थिक'],
    guidance:
      'Dhana Yogas form when lords of 2nd (accumulated wealth), 11th (gains), 5th, and 9th houses connect auspiciously. Steady wealth needs disciplined 2nd-house habits; astrology highlights auspicious effort windows rather than windfall promises.'
  },
  {
    id: 'bphs_santan_bhava',
    source: 'Brihat Parashara Hora Shastra',
    chapter: 'Adhyaya 16 — Putra Bhava & Saptamsha (D-7)',
    topic: 'Children, Creativity & Education',
    keywords: ['santan', 'child', 'baby', 'putra', 'kids', 'study', 'padhai', 'exam', 'संतान', 'बच्चे', 'पढ़ाई'],
    guidance:
      'The 5th house, Jupiter (Putrakaraka), and Saptamsha (D-7) reflect creativity, higher mantra-buddhi, and progeny blessings. Strong 5th-9th linkage supports wisdom and academic achievement.'
  },
  {
    id: 'bphs_rajayoga',
    source: 'Brihat Parashara Hora Shastra',
    chapter: 'Adhyaya 39 — Rajayoga Adhyaya',
    topic: 'Kendra-Trikona Rajayoga & Dharma-Karma',
    keywords: ['rajayoga', 'success', 'luck', 'bhagya', 'kismat', 'fame', 'राजयोग', 'भाग्य', 'सफलता'],
    guidance:
      'Conjunction or mutual aspect between Kendra lords (1,4,7,10) and Trikona lords (1,5,9) forms Rajayoga. Dharma-Karmadhipati Yoga (9th & 10th lords) manifests through righteous effort during their Mahadasha/Antardasha.'
  },
  {
    id: 'bphs_vipareeta',
    source: 'Brihat Parashara Hora Shastra',
    chapter: 'Adhyaya 40 — Vipareeta Rajayoga',
    topic: 'Turning Adversity into Resilience',
    keywords: ['struggle', 'problem', 'stress', 'vipareeta', 'mushkil', 'dukh', 'कष्ट', 'परेशानी', 'संघर्ष'],
    guidance:
      'Harsha, Sarala, and Vimala Vipareeta Rajayogas occur when lords of 6th, 8th, or 12th sit in dusthanas without weak afflictions — showing that disciplined perseverance converts obstacles into unexpected breakthroughs.'
  },
  {
    id: 'bphs_dasha',
    source: 'Brihat Parashara Hora Shastra',
    chapter: 'Adhyaya 46 — Vimshottari Mahadasha Phal',
    topic: 'Mahadasha & Antardasha Timing',
    keywords: ['dasha', 'mahadasha', 'antardasha', 'timing', 'kab', 'samay', 'दशा', 'महादशा', 'अंतर्दशा', 'समय', 'कब'],
    guidance:
      'Vimshottari 120-year cycle sequences planetary periods by Moon Nakshatra. A planet only delivers its promised chart results during its Mahadasha, Antardasha, and Pratyantardasha when supported by current Gochar.'
  },
  {
    id: 'phaladeepika_gochar',
    source: 'Phaladeepika',
    chapter: 'Adhyaya 26 — Gochara Phal',
    topic: 'Planetary Transits from Moon Sign',
    keywords: ['gochar', 'transit', 'rashi', 'aaj', 'mahina', 'saal', 'गोचर', 'राशि', 'महीना', 'साल'],
    guidance:
      'Mantreswara states Gochar is always evaluated from Janma Rashi (natal Moon). Sun in 3/6/10/11, Moon in 1/3/6/7/10/11, and Jupiter in 2/5/7/9/11 bring supportive transit windows, moderated by Vedha points.'
  },
  {
    id: 'phaladeepika_shani_sadesati',
    source: 'Phaladeepika',
    chapter: 'Adhyaya 26 — Shani Gochar & Sade Sati',
    topic: 'Shani Sade Sati & Dhaiya Wisdom',
    keywords: ['shani', 'saturn', 'sade sati', 'dhaiya', 'delay', 'शनि', 'साढ़ेसाती', 'ढैया'],
    guidance:
      'Shani transiting 12th, 1st, and 2nd from natal Moon forms 7.5-year Sade Sati. Shani is Nyaya-karaka (planet of karma and truth): humility, service to elders/laborers, and steady honesty turn Sade Sati into lifelong maturity.'
  },
  {
    id: 'phaladeepika_panchamahapurusha',
    source: 'Phaladeepika',
    chapter: 'Adhyaya 6 — Mahapurusha Yogas',
    topic: 'Pancha-Mahapurusha Yogas',
    keywords: ['yoga', 'kundli', 'guru', 'budh', 'shukra', 'shani', 'योग', 'गुरु', 'बुध', 'शुक्र'],
    guidance:
      'Mars (Ruchaka), Mercury (Bhadra), Jupiter (Hamsa), Venus (Malavya), and Saturn (Shasha) placed in own or exalted sign inside a Kendra from Lagna bestow leadership, wisdom, grace, and endurance.'
  },
  {
    id: 'phaladeepika_ashtakavarga',
    source: 'Phaladeepika',
    chapter: 'Adhyaya 9 — Ashtakavarga Strength',
    topic: 'Sarvashtakavarga & Bindu Scoring',
    keywords: ['ashtakavarga', 'bindu', 'strong', 'weak', 'house', 'अष्टकवर्ग', 'बल'],
    guidance:
      'Houses holding 28+ Bindus in Sarvashtakavarga support resilient outcomes even during challenging transits; a planet transiting a sign with 4+ Bhinnashtakavarga Bindus delivers smoother tangible results.'
  },
  {
    id: 'phaladeepika_neechabhanga',
    source: 'Phaladeepika',
    chapter: 'Adhyaya 7 — Neecha-Bhanga Rajayoga',
    topic: 'Debilitation Cancellation',
    keywords: ['neecha', 'weak planet', 'kamzor', 'grah', 'नीच', 'कमजोर', 'ग्रह'],
    guidance:
      'A debilitated planet should never be dismissed quickly: if its dispositor or exaltation lord occupies a Kendra from Lagna or Moon, Neecha-Bhanga elevates a person after early tests.'
  },
  {
    id: 'phaladeepika_vidya',
    source: 'Phaladeepika',
    chapter: 'Budha-Aditya & Saraswati Yoga',
    topic: 'Education, Focus & Competitive Exams',
    keywords: ['exam', 'study', 'padhai', 'college', 'upsc', 'degree', 'vidya', 'परीक्षा', 'पढ़ाई', 'विद्या'],
    guidance:
      'Mercury (intellect), Jupiter (discernment), and 4th/5th houses govern education. Clean routine, Ganesh/Saraswati vandana, and focused study align Budha and Guru harmoniously.'
  },
  {
    id: 'muhurta_panchang',
    source: 'Muhurta Chintamani',
    chapter: 'Panchang Anga Vichara',
    topic: 'Five Limbs of Vedic Panchang',
    keywords: ['panchang', 'tithi', 'nakshatra', 'vaar', 'yoga', 'karana', 'today', 'पंचांग', 'तिथि', 'नक्षत्र'],
    guidance:
      'Panchang combines five time-qualities: Tithi (Lunar day), Vaar (Weekday), Nakshatra (Lunar mansion), Yoga, and Karana. Checking Nakshatra Tara-Bala and Chandra-Bala personalizes daily timing.'
  },
  {
    id: 'muhurta_auspicious',
    source: 'Muhurta Chintamani',
    chapter: 'Shubha Muhurta & Rahu Kaal',
    topic: 'Muhurta Selection & Abhijit Window',
    keywords: ['muhurat', 'muhurta', 'shubh', 'griha', 'shop', 'vehicle', 'rahu kaal', 'मुहूर्त', 'शुभ', 'राहुकाल'],
    guidance:
      'Abhijit Muhurta (around solar midday) is widely respected for auspicious beginnings when emergency timing is needed, while avoiding Rahu Kaal, Yamaganda, and Bhadra/Rikta tithis for major rites.'
  },
  {
    id: 'lalkitab_karmic_rules',
    source: 'Lal Kitab',
    chapter: 'Teva & Pakka Ghar Siddhanta',
    topic: 'Lal Kitab Karmic Perspective',
    keywords: ['lal kitab', 'upay', 'remedy', 'totka', 'ghar', 'teva', 'लाल किताब', 'उपाय'],
    guidance:
      'Lal Kitab treats the natal chart as a record of human conduct (Karma). Effective Upay are always simple, ethical, sattvic acts — selfless feeding, respecting elders, truthfulness, and cleanliness — never expensive fear rituals.'
  },
  {
    id: 'lalkitab_rahu_ketu',
    source: 'Lal Kitab',
    chapter: 'Rahu-Ketu Shanti & Mental Peace',
    topic: 'Rahu, Ketu & Overthinking Remedies',
    keywords: ['rahu', 'ketu', 'confusion', 'anxiety', 'mind', 'fear', 'राहु', 'केतु', 'मन', 'भ्रम'],
    guidance:
      'Unbalanced Rahu clouds judgment and creates restless illusions; Ketu calls for detachment and humility. Grounding daily meditation, decluttering home corners, feeding birds/strays kindly, and honest speech calm shadowy impulses.'
  },
  {
    id: 'lalkitab_sattvic_upay',
    source: 'Lal Kitab',
    chapter: 'Nishkam Daan & Graha Seva',
    topic: 'Harmless Daily Upay by Planet',
    keywords: ['upay', 'mantra', 'daan', 'pooja', 'puja', 'temple', 'remedy', 'उपाय', 'मंत्र', 'दान', 'पूजा'],
    guidance:
      'Gentle planetary alignment: Sun (early rise, respect father, Arghya), Moon (gratitude to mother, calm water intake), Mars (discipline, elder brother respect), Mercury (clean speech), Jupiter (guru/books respect), Venus (cleanliness, spouse respect), Saturn (service to workers).'
  },
  {
    id: 'saravali_non_fatalism',
    source: 'Saravali (Kalyana Varma)',
    chapter: 'Adhyaya 2 — Jyotish Maryada',
    topic: 'Ethical Limits & Humility in Prediction',
    keywords: ['maut', 'death', 'ayur', 'guarantee', 'future', 'pakka', 'bhavishya', 'भविष्य', 'पक्का'],
    guidance:
      'Classical masters warn against rigid fatalism or predicting death/doom. A chart is like a weather forecast (प्रारब्ध संकेत) — knowing when rain may fall lets a wise seeker carry an umbrella through पुरुषार्थ (right action).'
  },
  {
    id: 'vedic_karma_purushartha',
    source: 'Bhagavad Gita & Brihat Samhita',
    chapter: 'Karma-Phal Samhita',
    topic: 'Balance of Destiny (Daiva) & Effort (Purushartha)',
    keywords: ['karma', 'purushartha', 'kismat', 'mehnat', 'shanti', 'man', 'कर्म', 'मेहनत', 'शांति'],
    guidance:
      'True Jyotish empowers Purushartha rather than making a person passive. Prayer, ethical work, gratitude, and clarity dissolve inner fear far better than superstition.'
  }
];

/**
 * Modular retrieval function — returns top matching curated Shastra snippets.
 * Easily replaceable with a vector database adapter in future phases.
 */
export function retrieveAstroContext(query: string, limit = 4): AstroSnippet[] {
  const normalized = query.toLowerCase().trim();
  if (!normalized) {
    return ASTRO_KNOWLEDGE_SNIPPETS.slice(0, limit);
  }

  const tokens = normalized.split(/[\s,?.!।|:/\-()]+/).filter(Boolean);

  const scored = ASTRO_KNOWLEDGE_SNIPPETS.map((snippet, index) => {
    let score = 0;
    for (const kw of snippet.keywords) {
      const k = kw.toLowerCase();
      if (normalized.includes(k)) {
        score += k.length > 4 ? 4 : 3;
      } else if (tokens.some((t) => t.length >= 3 && (t.includes(k) || k.includes(t)))) {
        score += 2;
      }
    }
    // Slight deterministic tie-breaker favoring foundational Shastra order
    return { snippet, score, index };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index);

  if (scored.length === 0) {
    return [
      ASTRO_KNOWLEDGE_SNIPPETS[0],
      ASTRO_KNOWLEDGE_SNIPPETS[9],
      ASTRO_KNOWLEDGE_SNIPPETS[17],
      ASTRO_KNOWLEDGE_SNIPPETS[21]
    ].slice(0, limit);
  }

  return scored.slice(0, limit).map((s) => s.snippet);
}

export function formatAstroContextBlock(query: string, limit = 4): string {
  const hits = retrieveAstroContext(query, limit);
  const lines = hits.map(
    (s, i) => `${i + 1}. [${s.source} — ${s.chapter}]: ${s.guidance}`
  );
  return `\n--- RETRIEVED SHASTRA REFERENCES (USE NATURALLY AS "शास्त्र कहते हैं...") ---\n${lines.join('\n')}`;
}
