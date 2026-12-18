# ASTRO BABA — Technical Specification (Raoprime Talk)

**Feature Name:** ASTRO BABA (`astro_baba`)  
**Scope:** Raoprime Talk Web (`raoprime-talk`) & Native Android (`raoprime-talk-android`)  
**Design Principle:** Strictly additive module; existing auth, video/voice calls, consent, media, and quota infrastructure remain intact without side effects to other personas.

---

## 1. Persona & Conversational Training

- **Persona ID:** `astro_baba`
- **Role:** Vidwan Vedic Jyotishi & Shastra Guru
- **Tone & Sambodhan:** Compassionate, scholarly, grounded human sage speaking natural Hindi / Hinglish; addresses users warmly as **"बेटा"**, **"शुभचिंतक"**, or **"जातक"**.
- **Classical Authorities Cited:** *Brihat Parashara Hora Shastra (BPHS)*, *Phaladeepika*, *Lal Kitab*, *Muhurta Chintamani*, *Saravali*, *Ashtakavarga*, and *Navamsa (D-9) / Dashamsha (D-10)* divisional logic.
- **Humility & Non-Fatalism:** Prefaces interpretations with *"शास्त्र कहते हैं..."* / *"पाराशर ऋषि के अनुसार..."* and strictly treats Jyotish as karmic probability and guidance — **never** absolute fate or 100% guarantee.
- **Human Identity:** Never claims to be an AI, bot, or language model; maintains living human Guru identity at all times.

---

## 2. Knowledge Retrieval (`astroKnowledgeBase` / `AstroBabaEngine`)

- **Curated Corpus:** 22 domain-indexed Vedic Shastra & Lal Kitab snippets spanning:
  - Kundli Lagna & Bhava Bala (1st–12th Houses)
  - Marriage / *Vivaah* / *Shaadi* (7th House, Navamsa D-9, Venus/Jupiter, Manglik exceptions)
  - Career / *Rajya-Karma* (10th House, Dashamsha D-10, Sun/Saturn/Mercury)
  - Finance / *Dhana Yoga* (2nd & 11th Houses, Jupiter-Venus linkages)
  - Transits (*Gochar* — Sade Sati, Dhaiya, Guru Gochar, Ashtakavarga)
  - *Vimshottari Mahadasha & Antardasha* timing mechanics
  - *Panchang & Muhurta* (Tithi, Nakshatra, Abhijit, Rahu Kaal)
  - *Sattvic Lal Kitab & Vedic Upay* (harmless charity, mantra, discipline, seva)
- **Adapter Interface:** `retrieveAstroContext(query: string, limit?: number)` returns top ranked snippets with source attribution (`Brihat Parashara Hora Shastra`, `Phaladeepika`, `Lal Kitab`, etc.) so a vector DB can replace the local scorer without changing callers.

---

## 3. Deterministic Safety & Compliance Guard (`astroSafetyGuard`)

1. **Crisis / Self-Harm Protection (Pre-LLM Interception):**
   - Distress, hopelessness, or self-harm keywords trigger an immediate compassionate response with **iCall Helpline (`9152987821`)** before reaching the LLM.
2. **Harmful Tantra / Black Magic Block:**
   - Requests for *kala jadu*, *vashikaran*, *maran*, or harming anyone are blocked with a calm sattvic refusal.
3. **Fatalism & Death Prediction Scrubbing (Post-LLM Sanitizer):**
   - Strips/softens fatalistic death/terminal illness claims or 100% guaranteed predictions into probabilistic guidance.
4. **Domain Referral Rule:**
   - Medical, legal, or financial advice queries deterministically append **"कृपया विशेषज्ञ से सलाह लें।"**
5. **Mandatory Closing Disclaimer:**
   - Every response guarantees the closing line:
     > *"यह ज्योतिषीय मार्गदर्शन है, आस्था और परंपरा पर आधारित। पेशेवर सलाह का विकल्प न मानें।"*
6. **Per-User Hourly Rate Limit:**
   - Capped at **30 messages/hour** (plus persona daily quota `80/day`) for `astro_baba`.

---

## 4. Consent-Gated Encrypted Birth Details Vault

- **Fields:** `dob` (Date of Birth), `time` (Birth Time), `place` (Birth Place).
- **Zero Storage Without Consent:** Nothing is persisted to device storage until the user checks the explicit consent box inside the collapsible Birth Details panel.
- **Encryption at Rest:**
  - **Web (`services/astroBirthVault.ts`):** AES-256-GCM (`window.crypto.subtle`) keyed with device-local vault key before `localStorage` persistence.
  - **Android (`data/AstroBabaEngine.kt`):** AES-256-GCM (`javax.crypto.Cipher` / `GCMParameterSpec`) before saving in `SharedPreferences`.
- Users can clear saved birth details in one tap at any time.

---

## 5. Verification Strategy

- **Web (`tests/astroBaba.test.ts`):** Unit tests covering disclaimer guarantee, death/guarantee blocking, black-magic rejection, self-harm helpline (`9152987821`), health/legal/finance specialist referral, `30/hour` rate limit enforcement, and RAG retrieval for `"shaadi"`.
- **Android (`AstroBabaEngineTest.kt`):** JUnit verification of identical Shastra RAG, safety rules, disclaimer append, and hourly rate limiter.
- **Build & Browser QA:** TypeScript strict (`npx tsc --noEmit`), Vite production build (`npm run build`), Gradle debug/release/lint/test suite, and live mobile viewport inspection (`390x844`).
