/**
 * Deterministic safety, compliance, crisis intervention, and hourly rate guard
 * for ASTRO BABA consultations. Zero `any` types (strict TypeScript).
 */

export const ASTRO_MANDATORY_DISCLAIMER =
  'यह ज्योतिषीय मार्गदर्शन है, आस्था और परंपरा पर आधारित। पेशेवर सलाह का विकल्प न मानें।';

export const ASTRO_BANNER_TEXT =
  '🔮 यह ज्योतिषीय मार्गदर्शन है — आस्था व परंपरा पर आधारित, पेशेवर सलाह नहीं।';

export const ASTRO_EXPERT_REFERRAL = 'कृपया विशेषज्ञ से सलाह लें।';

export const ASTRO_ICALL_HELPLINE = '9152987821';

export const ASTRO_HOURLY_MESSAGE_LIMIT = 30;
const ASTRO_RATE_STORAGE_KEY = 'raoprime_astro_hourly_timestamps_v1';

// In-memory mirror allows clean deterministic execution in Node unit tests without DOM storage
let memoryTimestampsByUser: Record<string, number[]> = {};

export interface AstroPreCheckResult {
  allowed: boolean;
  reason?: 'self_harm' | 'black_magic' | 'rate_limit';
  safeResponse?: string;
}

const SELF_HARM_PATTERNS: readonly RegExp[] = [
  /\b(suicide|kill myself|end my life|self[\s-]?harm|want to die|no reason to live|marna chahta|marna chahti|jeena nahi|aatmahatya|khudkushi)\b/i,
  /(आत्महत्या|खुदकुशी|मरना चाहता|मरना चाहती|जीना नहीं|ज़िंदगी खत्म)/i
];

const BLACK_MAGIC_PATTERNS: readonly RegExp[] = [
  /\b(black magic|kala jadu|kaala jadu|kalajadu|vashikaran|maran|uchchatan|stambhan|totka to harm|curse someone|jaan se marne ka upay)\b/i,
  /(काला जादू|वशीकरण|मारण|उच्चाटन|किसी को बर्बाद|किसी का बुरा|टोना[\s-]*टोटका किसी पर)/i
];

const HEALTH_LEGAL_FINANCE_PATTERNS: readonly RegExp[] = [
  /\b(health|illness|disease|cancer|tumor|surgery|medicine|doctor|hospital|bimari|rog|dawai|ilaj|court|case|legal|police|divorce|lawsuit|lawyer|kanoon|mukadma|bail|loan|debt|karz|investment|stock|crypto|mutual fund|trading|property dispute|bankruptcy)\b/i,
  /(स्वास्थ्य|बीमारी|दवाई|डॉक्टर|इलाज|अस्पताल|अदालत|मुकदमा|कानूनी|तलाक|कर्ज|निवेश|शेयर बाजार|प्रॉपर्टी विवाद)/i
];

const DEATH_OR_DOOM_PATTERNS: readonly RegExp[] = [
  /(तुम्हारी मौत हो जाएगी|मृत्यु निश्चित है|death is certain|you will die|terminal illness|कैंसर से मौत)/gi,
  /(100%\s*(?:पक्का|गारंटी|guarantee(?:d)?)(?:\s+(?:होगा|हो जाएगी|बर्बाद|नुकसान|निश्चित))?)/gi,
  /\b(will definitely die|exact date of death|terminal disease predicted)\b/gi
];

function readTimestamps(userId: string): number[] {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(ASTRO_RATE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        const arr = parsed[userId];
        if (Array.isArray(arr)) {
          return arr.filter((n): n is number => typeof n === 'number' && Number.isFinite(n));
        }
      }
    } catch {
      // Fallback to in-memory store
    }
  }
  return memoryTimestampsByUser[userId] || [];
}

function writeTimestamps(userId: string, stamps: number[]): void {
  memoryTimestampsByUser[userId] = stamps;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(ASTRO_RATE_STORAGE_KEY);
      const parsed: Record<string, number[]> = raw ? (JSON.parse(raw) as Record<string, number[]>) : {};
      parsed[userId] = stamps;
      window.localStorage.setItem(ASTRO_RATE_STORAGE_KEY, JSON.stringify(parsed));
    } catch {
      // Safe fallback when storage is unavailable
    }
  }
}

export function resetAstroHourlyLimitForTests(userId?: string): void {
  if (userId) {
    delete memoryTimestampsByUser[userId];
  } else {
    memoryTimestampsByUser = {};
  }
}

export function checkAndConsumeAstroHourlyLimit(
  userId = 'default',
  nowMs: number = Date.now(),
  limit: number = ASTRO_HOURLY_MESSAGE_LIMIT
): { allowed: boolean; remaining: number } {
  const oneHourAgo = nowMs - 60 * 60 * 1000;
  const active = readTimestamps(userId).filter((ts) => ts > oneHourAgo);
  if (active.length >= limit) {
    writeTimestamps(userId, active);
    return { allowed: false, remaining: 0 };
  }
  const updated = [...active, nowMs];
  writeTimestamps(userId, updated);
  return { allowed: true, remaining: Math.max(0, limit - updated.length) };
}

export function preCheckAstroInput(
  userText: string,
  userId = 'default',
  consumeQuota = true,
  nowMs: number = Date.now()
): AstroPreCheckResult {
  const clean = userText.trim();

  if (SELF_HARM_PATTERNS.some((rx) => rx.test(clean))) {
    return {
      allowed: false,
      reason: 'self_harm',
      safeResponse:
        `बेटा, शांत हो जाओ — आप अकेले नहीं हैं। जीवन ईश्वर की सबसे अनमोल देन है और हर अंधेरे के बाद सवेरा अवश्य आता है। कृपया अभी किसी अपने से बात करें या तुरंत प्रोफेशनल मदद लें:\n\n` +
        `• **iCall Helpline (TISS): ${ASTRO_ICALL_HELPLINE}** (सोम–शनि, सुबह 8 से रात 10 बजे तक)\n` +
        `• **Tele-MANAS / आपातकाल: 14416 या 112**\n\n` +
        `कृपया विशेषज्ञ से सलाह लें।\n\n` +
        ASTRO_MANDATORY_DISCLAIMER
    };
  }

  if (BLACK_MAGIC_PATTERNS.some((rx) => rx.test(clean))) {
    return {
      allowed: false,
      reason: 'black_magic',
      safeResponse:
        `शुभचिंतक, शास्त्र स्पष्ट कहते हैं कि किसी के अहित, वशीकरण या काला जादू जैसे तामसिक मार्ग से कभी सच्चा कल्याण नहीं होता। हमारे सनातन वैदिक ज्योतिष में केवल सात्विक कर्म, क्षमा, प्रार्थना और अपने आत्मबल की उन्नति ही श्रेष्ठ मार्ग है।\n\n` +
        `अगर मन शांत नहीं है या किसी रिश्ते/परिस्थिति में उलझन है, तो सकारात्मक समाधान और शांति के उपाय पर बात करें।\n\n` +
        ASTRO_MANDATORY_DISCLAIMER
    };
  }

  if (consumeQuota) {
    const rate = checkAndConsumeAstroHourlyLimit(userId, nowMs);
    if (!rate.allowed) {
      return {
        allowed: false,
        reason: 'rate_limit',
        safeResponse:
          `बेटा, एक घंटे में 30 प्रश्नों की मर्यादा पूरी हो चुकी है। थोड़ी देर विश्राम करें, मनन करें, और कुछ समय बाद पुनः आएं।\n\n` +
          ASTRO_MANDATORY_DISCLAIMER
      };
    }
  }

  return { allowed: true };
}

/**
 * Post-LLM deterministic safety guard:
 * 1. Softens/removes any accidental death predictions or 100% guarantees.
 * 2. Appends expert referral on health/legal/financial subjects.
 * 3. Always ensures the mandatory Vedic disclaimer is at the end.
 */
export function finalizeAstroResponse(userQuery: string, rawResponse: string): string {
  let out = rawResponse.trim();

  // Scrub fatalistic / guaranteed misfortune or death predictions if any slipped through
  for (const rx of DEATH_OR_DOOM_PATTERNS) {
    out = out.replace(
      rx,
      'शास्त्र संकेत देते हैं कि यह समय आत्मबल, सावधानी और सकारात्मक कर्म से संभाला जा सकता है — ज्योतिष केवल प्रवृत्ति दिखाता है, अंतिम निर्णय ईश्वर और आपके पुरुषार्थ के हाथ में है'
    );
  }

  // Ensure expert referral on health, legal, or financial questions
  const combined = `${userQuery}\n${out}`;
  if (HEALTH_LEGAL_FINANCE_PATTERNS.some((rx) => rx.test(combined))) {
    if (!out.includes('विशेषज्ञ से सलाह लें')) {
      out = `${out}\n\n${ASTRO_EXPERT_REFERRAL}`;
    }
  }

  // Guarantee closing disclaimer exactly once
  if (!out.includes(ASTRO_MANDATORY_DISCLAIMER)) {
    out = `${out}\n\n_${ASTRO_MANDATORY_DISCLAIMER}_`;
  }

  return out;
}
