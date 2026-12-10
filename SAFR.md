# Safr — Master Context

> Single source of truth for building Safr during the Build Good Ramadan Buildathon (Dec 2026).
> Any AI agent or collaborator working in this repo should read this file first.

---

## 1. The competition (hard constraints)

- **Build week:** Mon Dec 7 → **submissions close Sun Dec 13, 11:59 PM** (aim to submit Sunday evening, not at the deadline).
- **Judging:** the week after, then a showcase.
- **What to submit:**
  1. A **live link** judges can open (hosted on Replit).
  2. A **link to the code**; commit history must show it was built this week. Commit often.
  3. **How judges sign in, without our help** → Safr uses **guest mode** (no login wall).
  4. A **demo video, 4 minutes or less**, on YouTube (unlisted is fine).
  5. **Short notes** on who it's for and why.
- **Track:** _TBD_. The Quran track **requires the Quran Foundation APIs**. Safr uses them for daily reflections either way.
- **Team:** _TBD (solo?)_

---

## 2. The product in one paragraph

**Safr** (Arabic: *journey*) is an interactive, narrated journey through Islamic history, culture and cuisine for Ramadan. Each day you drop into a place and time, such as 10th-century Baghdad. A narrator walks you through what a day in Ramadan might have been like there, you make a small choice about where to look, you reflect on a verse or hadith tied to the moment, and you finish with a dish from that world for your iftar, with ingredients you can order nearby. Every chapter adds a stamp and a recipe to your **Safarnama**, a passport-cookbook that fills up as you travel. Finish a journey and the full iftar menu unlocks, along with a card to share and a way to sponsor an iftar for people fasting in that region today.

**Tagline ideas:** "Travel through history, one iftar at a time." / "Every iftar is a journey."

### Who it's for
- **Muslim families** who want something shared, warm and curious to do together in Ramadan.
- **Curious Muslims and non-Muslims** who want an immersive way to explore Islamic history and food.
- **Kids** (later): Story Time journeys with read-aloud tone and recipes little hands can help with.

### When it's used
- **Afternoon while fasting**: an immersive way to spend time, learn, and plan tonight's iftar.
- **Evening**: cook the dish and snap a photo of it.

### Why it won't fizzle
- **Daily in Ramadan, weekly the rest of the year.** Ramadan is the season it was built for, but it's a family ritual app.
- **The Safarnama is the thing you collect**: empty recipe slots and grey stamps next to gold ones pull you back without guilt.
- **No streak punishment.** Fasting days are long; missed nights stay open.

---

## 3. Core concepts and vocabulary

| Term | Meaning |
|---|---|
| **Journey** | One place in one era (e.g. "Baghdad, 950"). 3–7 chapters. Finishing unlocks the full iftar menu. |
| **Chapter** | One day's story + one choice + one reflection + one dish. |
| **Route** | A seasonal trail that strings stops across the map (e.g. 30-night Ramadan Route, Dhul Hijjah caravan route). _Post-MVP._ |
| **Story Time** | Kid-focused journeys: shorter, read-aloud, simple recipes. _Post-MVP._ |
| **Safarnama** | The user's passport-cookbook. Holds stamps, souvenirs, unlocked recipes, cooked-dish photos. (*Safarnama* = Persian/Urdu for "travel account".) |
| **Ink stamp** | Earned by completing a chapter. |
| **Gold stamp** | Earned by uploading a photo of the dish you cooked. |
| **Souvenir** | A small collectible earned from the choice you made in a chapter. |
| **The Traveler** | The user. They are the central traveler who visits all these places. |

---

## 4. Chapter anatomy (the main screen)

Each chapter is a vertical flow:

1. **Header**: journey name, chapter number, place + year, illustration.
2. **Narrated story** (~5 min read). Text, with a "Listen" button (browser text-to-speech for MVP).
3. **One choice**: e.g. "Follow the cook to the market" / "Stay for the evening gathering."
   - **Rule: choices change the *viewpoint*, never *what happened*.** A choice swaps one scene and awards a different souvenir. History stays fixed.
4. **Reflection**: a Quran verse (or hadith) tied to the chapter's theme.
   - Verse references are **hand-picked by us** in the content file. Text and translation are **fetched from the Quran Foundation API** so they're scholar-reviewed.
5. **"What we know / What we imagined"**: a panel separating sourced facts from storytelling, with the source named. This is the credibility layer.
6. **Today's dish**: recipe card (ingredients, steps, time, serves, kid-friendly steps flagged).
7. **Get the ingredients**: ingredient list with "order nearby" links.
8. **Stamp it**: complete the chapter → ink stamp lands in the Safarnama. Optional: upload a photo of your dish → stamp turns gold.

---

## 5. Core loop

| When | What happens | Reward |
|---|---|---|
| Afternoon (fasting) | Read/listen to the chapter, make the choice, reflect | Ink stamp + souvenir |
| Evening | Cook the dish, upload a photo | Stamp turns gold |
| Journey complete | Full iftar menu unlocks: "Host a Night in Baghdad" | Share card + illustrated Safarnama page |
| Same moment | "People in this region are fasting today too": sponsor an iftar (LaunchGood) | Giving mark on the Safarnama page |
| Eid | Safarnama complete | Shareable family cookbook |

### Unlock rules
- **Journeys:** one chapter unlocks **each night** (keeps the Ramadan rhythm).
- **Everything else** (completed journeys, recipe book, etc.): bingeable.
- **Demo mode (required for judges):** a visible **"Demo: skip to next night"** control, also enabled by `?demo=1`. Judges must be able to walk the whole journey in one sitting.

### Gamification: keep it gentle
- Stamps (ink → gold), souvenirs, Safarnama pages filling in, map pins lighting up.
- **No** streak loss, guilt notifications or leaderboards.

### Family
- Progress belongs to the account holder (guest session in MVP).
- "Read together" framing in copy; family shares the journey at the table.
- Share card to send to family or post on social.

---

## 6. MVP scope (what ships by Sunday)

### Build for real
1. **Home**: journey tiles. **Baghdad** is playable. Locked teasers: **Córdoba**, a **Story Time** journey, **The Ramadan Route**, so judges see the bigger vision.
2. **Chapter screen**: everything in §4.
3. **Safarnama**: stamps, souvenirs, unlocked recipes, photos.
4. **Journey complete screen**: full menu, share card (downloadable image), LaunchGood "sponsor an iftar" link.
5. **Order-nearby links** per ingredient.
6. **Guest mode** + **demo mode**.

### Cut for MVP (show as teasers / pitch in demo)
- Kids' Story Time content, Routes, full voice-actor audio, weekly off-season mode, real accounts, real in-app ordering.

### Content size
- **1 full journey, 3 chapters** (not 5). Writing and fact-checking is the real bottleneck.

---

## 7. Tech plan (suggested; adjust to what Replit scaffolds)

- **Frontend:** React + TypeScript + Vite, Tailwind CSS. Mobile-first (it's a phone-in-the-afternoon app), but must look good on a judge's laptop.
- **Backend:** small Express server, mainly to **proxy API calls so keys stay server-side**.
- **Secrets:** all API keys in **Replit Secrets**, never in client code or the repo.
- **Content:** static JSON/TS files in `/content` (see §8). No CMS.
- **State (guest mode):** progress in `localStorage`. Photos stored client-side (IndexedDB or downscaled data URLs). Wrap storage access in try/catch.
- **Share card:** render a styled DOM card and export to PNG (e.g. `html-to-image`).
- **Text-to-speech:** Web Speech API (`speechSynthesis`) for the "Listen" button.
- **Hosting:** Replit deployment → the live link.

### Suggested structure
```
/client
  /src
    /pages      Home, Journey, Chapter, Safarnama, JourneyComplete
    /components StampBadge, ChoiceCard, ReflectionCard, KnowImaginedPanel,
                RecipeCard, IngredientList, ShareCard, LockedTile, DemoControl
    /lib        progress.ts (localStorage), unlock.ts (nightly + demo), api.ts
/server
  index.ts      /api/verse/:key, /api/campaigns?q=
/content
  journeys.ts   all journey + chapter + dish data
```

---

## 8. Content schema

```ts
type Journey = {
  id: string;                 // "baghdad-950"
  title: string;              // "Baghdad, 950"
  subtitle: string;           // "City of Peace under the Abbasids"
  era: string;                // "10th century CE"
  region: string;             // "Iraq"
  status: "playable" | "locked";
  kind: "journey" | "storytime" | "route";
  cover: string;              // image path
  chapters: Chapter[];
  fullMenu: string[];         // dish ids that make up the unlocked iftar menu
  giving: { label: string; query: string; fallbackUrl: string }; // LaunchGood
  sources: Source[];
};

type Chapter = {
  id: string;
  number: number;
  title: string;
  story: string[];            // paragraphs (markdown ok)
  choice: {
    prompt: string;
    options: {
      id: string;
      label: string;
      scene: string[];        // the swapped scene paragraphs
      souvenir: { id: string; name: string; description: string; icon: string };
    }[];
  };
  reflection: {
    type: "verse" | "hadith";
    ref: string;              // verse key like "2:183" (fetched from Quran Foundation API)
    framing: string;          // our 1–2 lines on why it fits this chapter
  };
  knowVsImagined: { know: string[]; imagined: string[]; sourceIds: string[] };
  dishId: string;
};

type Dish = {
  id: string;
  name: string;
  nameArabic?: string;
  description: string;
  historicalNote: string;     // what the source says
  thenAndNow?: string;        // e.g. harees is still a Ramadan staple today
  serves: number;
  timeMinutes: number;
  ingredients: { item: string; amount: string; searchTerm: string; substitute?: string }[];
  steps: { text: string; kidFriendly?: boolean }[];
  sourceIds: string[];
};

type Source = { id: string; title: string; author?: string; note?: string };
```

---

## 9. First journey: Baghdad, ~950 CE (DRAFT, EVERYTHING MARKED [VERIFY])

**Primary source:** Ibn Sayyar al-Warraq, *Kitab al-Tabikh* (10th c., the oldest surviving Arabic cookbook). English translation: Nawal Nasrallah, *Annals of the Caliphs' Kitchens* (Brill, 2007), with modern adaptations. [VERIFY edition details]

| # | Chapter (working title) | Dish | Reflection (verse key) | Notes |
|---|---|---|---|---|
| 1 | The Market Before Maghrib | Dates + a rose-water drink (*julab*) [VERIFY] | 2:183 (fasting prescribed) | Arrival; spice and produce markets; breaking the fast simply |
| 2 | The Kitchen | *Sikbaj*, a sweet-sour vinegar stew [VERIFY recipe] | 7:31 (eat and drink, but not to excess) | Choice: follow the cook vs. the host |
| 3 | The Night Gathering | *Harees* + *lauzinaj* (almond sweets) [VERIFY] | 2:185 (the month of Ramadan) | Then-and-now: harees is still a Ramadan staple in Iraq and the Gulf |

- **Full menu unlock:** julab, dates, sikbaj, harees, lauzinaj.
- **Giving:** LaunchGood search for Iraq iftar / Ramadan food campaigns. Fallback: a static LaunchGood link.
- **Rule:** nothing ships as "What we know" unless it's checked against the source. If unsure, it goes under "What we imagined."

**Teaser journeys (locked tiles only):** Córdoba (Al-Andalus) · Story Time: *The Little Baker of Cairo* (placeholder) · The Ramadan Route (30 nights across the Muslim world).

---

## 10. APIs and partner tools

| Tool | Use in Safr | MVP? |
|---|---|---|
| **Quran Foundation APIs** | Fetch verse text + translation for each chapter's reflection (required for the Quran track) | ✅ |
| **Qaf API** | Research: search classical books for historical passages while writing content. Possible future "Read the source" feature | Research only |
| **Tarteel QUL** | Alternative/offline Quran data (translations, word-by-word). Possible future: recitation audio for the verse | Optional |
| **LaunchGood API** | On journey completion, search and show a relevant live campaign ("sponsor an iftar in Iraq today") | ✅ (with static fallback) |
| **PayGood API** | Future: in-app donations or a premium Safarnama print. Sandbox only | Stretch |
| **GiveFeedback** (perk) | Saturday: 2–3 testers run through the journey; use the replay in the demo/notes | ✅ |
| **Replit Core** (perk, redeemed) | Build + host | ✅ |

Check each API's docs (from the Build Good portal) for auth details. Keep every key in Replit Secrets and call from the server.

### Ingredient "order nearby"
- MVP: each ingredient has a `searchTerm`; render links that open a search on a grocery delivery service and a Google Maps "near me" search (e.g. "halal butcher near me", "Middle Eastern grocery near me").
- Show `substitute` when an ingredient is hard to find.
- Roadmap: real cart integration (e.g. Instacart's developer platform) so one tap builds the whole iftar basket.

---

## 11. Accuracy and tone rules

- **Accuracy is the product.** If history is wrong, the learning purpose fails.
- Every chapter has a **What we know / What we imagined** panel. Facts must cite a source in `sources`.
- Choices change **perspective**, never historical outcomes.
- Quran text and translations come **only from the Quran Foundation API**, never typed by hand or generated.
- Avoid sectarian framing; keep to widely shared practice and history.
- Tone: warm, curious, sensory, family-friendly. Second-person moments are fine inside a narrator's voice.
- No guilt mechanics.

---

## 12. Design direction (to refine)

- Headspace-like calm and structure, but warmer: travel journal, maps, paper, ink, saffron, lapis, date-brown.
- Stamps should feel tactile (ink texture, gold foil when cooked).
- Locked tiles should be beautiful, not grey boxes. They sell the vision.

---

## 13. Build schedule

- **Thu Dec 10:** write the 3 Baghdad chapters, choices, dishes and sources into `/content`. Get all API keys.
- **Fri Dec 11:** Home, Journey, Chapter screens; Quran Foundation reflection; stamps.
- **Sat Dec 12:** Safarnama, photo → gold stamp, Journey Complete, share card, LaunchGood, ingredient links, demo mode. GiveFeedback test.
- **Sun Dec 13:** polish, deploy, record demo, write notes, **submit by evening**.

---

## 14. Demo script (≤ 4 min)

1. **0:00–0:30 The problem:** long fasting afternoons, iftar ideas, families wanting something shared.
2. **0:30–2:30 Walkthrough:** open Baghdad → story → choice → reflection → dish → order ingredients → upload photo → stamp turns gold.
3. **2:30–3:15 Payoff:** journey complete → full menu unlocks → share card → sponsor an iftar in Iraq.
4. **3:15–4:00 Beyond Ramadan:** weekly Friday table, seasonal routes, Story Time for kids, the Safarnama as a year-round family cookbook.

---

## 15. Open questions

- [ ] Which track are we entering?
- [ ] Solo or team?
- [ ] Confirm Baghdad as the first journey (or swap for a source on the shortlist).
- [ ] Illustration approach (commissioned, AI-assisted, public-domain manuscript art with attribution?).
- [ ] Final app name styling: Safr / SAFR / سفر.
