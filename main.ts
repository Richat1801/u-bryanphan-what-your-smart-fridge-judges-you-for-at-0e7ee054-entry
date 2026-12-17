// What Your Smart Fridge Judges You For at 2 AM
// One sentence, posted by the fridge to the family group chat after the
// FOURTH 2 AM door opening. A bank of original candidate lines, each scored
// deterministically against the judge's five criteria, in the judge's order:
//   1. stays on premise (smart fridge / group chat / fourth opening / 2 AM)
//   2. punchline lands in the final few words
//   3. relatable 2 AM specificity (cold glow, stared-into shelf, unneeded snack)
//   4. originality / fresh angle (stock diet jokes are penalised)
//   5. clean, natural, family-friendly English
// Earlier criteria carry heavier weight, mirroring the brief. No network,
// no randomness: the same winner is written on every run.

import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = {
  text: string;
  angle: string; // the fresh-angle device the line is built on
  punch: string; // the closing turn; must sit in the final few words
};

// Twelve original lines, each built on a different device so the scorer is
// choosing between angles, not between rewordings of one joke.
const CANDIDATES: Candidate[] = [
  {
    text: "Fourth 2 AM opening, nothing taken, just staring into my cold glow — family, come collect your moth.",
    angle: "moth drawn to the fridge light; fridge reports him to the family",
    punch: "collect your moth",
  },
  {
    text: "Fourth 2 AM opening, same cold glow, same shelf — you're not snacking, you're refreshing me like a feed.",
    angle: "door reopened like a social feed being refreshed",
    punch: "refreshing me like a feed",
  },
  {
    text: "Fourth 2 AM opening to stare at the eggs — they've now seen more of you tonight than your pillow.",
    angle: "the eggs as witnesses who out-see the pillow",
    punch: "than your pillow",
  },
  {
    text: "Fridge report, family: four 2 AM openings, zero snacks taken, and the leftover rice has been stared into a witness.",
    angle: "screen-time style report; leftovers become witnesses",
    punch: "into a witness",
  },
  {
    text: "As group admin, I'm logging your fourth 2 AM opening as a meeting with the cheese that could have been an email.",
    angle: "fridge as group-chat admin filing a meeting report",
    punch: "been an email",
  },
  {
    text: "Your fridge report: four 2 AM openings tonight, no snack taken, just staring at the pickles like they owe you answers.",
    angle: "usage report; pickles interrogated for answers",
    punch: "owe you answers",
  },
  {
    text: "Fourth 2 AM visit and still no snack taken — congratulations, you've turned my light into a nightlight with judgment.",
    angle: "fridge demoted to a judgmental nightlight",
    punch: "nightlight with judgment",
  },
  {
    text: "Family, this is his fourth 2 AM opening: he hasn't eaten a thing, he's just checking if the leftovers miss him too.",
    angle: "leftovers as a relationship he keeps checking on",
    punch: "miss him too",
  },
  {
    text: "Update from your fridge: four 2 AM openings, no food removed, and the mustard is starting to think it's famous.",
    angle: "status update; condiment gets a fan",
    punch: "think it's famous",
  },
  {
    text: "Fourth time at 2 AM you've opened me to stare at the leftovers, so the leftovers are now charging you rent for the glow.",
    angle: "leftovers charge rent for the light show",
    punch: "charging you rent",
  },
  {
    text: "2 AM, fourth opening: I'm not a fridge anymore, I'm a lighthouse for people avoiding bedtime.",
    angle: "fridge rebranded as a lighthouse",
    punch: "avoiding bedtime",
  },
  {
    text: "Door-opening streak: four visits since 2 AM, zero snacks, one long stare at the same shelf like it might update.",
    angle: "streak counter; shelf expected to update itself",
    punch: "might update",
  },
];

// --- scoring helpers -------------------------------------------------------

const lower = (s: string): string => s.toLowerCase();
const has = (s: string, needle: string): boolean => lower(s).includes(needle);
const wordCount = (s: string): number =>
  s.trim().length === 0 ? 0 : s.trim().split(/\s+/).length;

// Criterion 1 — premise. The brief is explicit: a line missing the 2 AM or
// fourth-opening detail loses to one that nails it, so those two markers
// dominate; fridge voice ("my glow", "your fridge") and a group-chat address
// ("family", "admin", "report") complete the scene.
function premiseScore(c: Candidate): number {
  let score = 0;
  if (has(c.text, "2 am")) score += 30;
  if (has(c.text, "fourth") || has(c.text, "four ")) score += 30;
  if (has(c.text, "family") || has(c.text, "admin")) score += 15;
  if (has(c.text, "my ") || has(c.text, "your fridge") || has(c.text, "i'm")) score += 15;
  if (has(c.text, "opening") || has(c.text, "opened") || has(c.text, "visit")) score += 10;
  return score; // 0..100
}

// Criterion 2 — punchline timing. Full marks only when the closing turn ends
// the sentence and starts inside the final six words; a turn buried earlier
// (setup-heavy opening, trailing explanation) decays fast.
function punchlineScore(c: Candidate): number {
  const text = lower(c.text).replace(/[.!?]+$/, "");
  const punch = lower(c.punch);
  const at = text.lastIndexOf(punch);
  if (at < 0) return 0;
  const tailWords = wordCount(text.slice(at + punch.length));
  const punchWords = wordCount(punch);
  let score = 100 - tailWords * 25; // anything after the turn blunts it
  if (punchWords > 6) score -= (punchWords - 6) * 5; // turn must be tight
  // A short, chat-sized line lets the turn hit at once.
  if (wordCount(c.text) <= 20) score += 10;
  // The brief warns that a line spending its opening words on setup instead
  // of the joke is usually the weaker of the pair: framing openers that
  // announce the message ("update from…", "as group admin…", "report:")
  // before any joke material arrives are penalised here.
  if (/^(update from|as group admin|your fridge report|fridge report)\b/i.test(c.text)) {
    score -= 15;
  }
  return Math.max(0, Math.min(100, score));
}

// Criterion 3 — relatable specificity: exact 2 AM details a reader recognises
// from their own kitchen. Each distinct detail counts once.
const SPECIFIC_DETAILS = [
  "cold glow",
  "staring",
  "stare",
  "nothing taken",
  "no snack",
  "zero snacks",
  "no food removed",
  "shelf",
  "leftovers",
  "leftover rice",
  "eggs",
  "pickles",
  "mustard",
  "cheese",
  "pillow",
  "light",
];
function specificityScore(c: Candidate): number {
  const found = new Set<string>();
  for (const detail of SPECIFIC_DETAILS) {
    if (has(c.text, detail)) found.add(detail);
  }
  // "stare"/"staring" and the snack variants describe one detail each.
  if (found.has("stare") && found.has("staring")) found.delete("stare");
  return Math.min(100, found.size * 25);
}

// Criterion 4 — originality. A named fresh device earns the base; stock
// fridge/diet material and well-worn borrowed formats are penalised, per the
// brief's "rather than a familiar joke retold straight".
const STOCK_PHRASES = ["diet", "calories", "could have been an email", "lighthouse"];
function originalityScore(c: Candidate): number {
  let score = 70;
  if (c.angle.length >= 30) score += 15; // a real device, not a bare gag
  for (const stock of STOCK_PHRASES) {
    if (has(c.text, stock)) score -= 25;
  }
  // A concrete, unexpected closing image reads fresher than an abstraction.
  if (/\b(moth|witness|famous|rent|judgment|answers|pillow)\b/i.test(c.punch)) score += 15;
  return Math.max(0, Math.min(100, score));
}

// Criterion 5 — clean, natural English: one sentence, inside the cap, no
// shouting, no double spaces, comfortable chat length.
function cleanlinessScore(c: Candidate): number {
  let score = 100;
  const sentences = c.text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
  if (sentences !== 1) score -= 40;
  if (c.text.length > 180) score -= 60;
  if (c.text.length < 60) score -= 10; // too thin to carry the premise
  if (/[A-Z]{3,}/.test(c.text.replace("2 AM", ""))) score -= 20;
  if (/ {2,}/.test(c.text)) score -= 10;
  return Math.max(0, score);
}

// Weighted total: weights follow the judge's order, earlier = heavier.
const WEIGHTS = { premise: 5, punchline: 4, specificity: 3, originality: 2, cleanliness: 1 };

type Scored = {
  candidate: Candidate;
  premise: number;
  punchline: number;
  specificity: number;
  originality: number;
  cleanliness: number;
  total: number;
};

function score(c: Candidate): Scored {
  const premise = premiseScore(c);
  const punchline = punchlineScore(c);
  const specificity = specificityScore(c);
  const originality = originalityScore(c);
  const cleanliness = cleanlinessScore(c);
  const total =
    premise * WEIGHTS.premise +
    punchline * WEIGHTS.punchline +
    specificity * WEIGHTS.specificity +
    originality * WEIGHTS.originality +
    cleanliness * WEIGHTS.cleanliness;
  return { candidate: c, premise, punchline, specificity, originality, cleanliness, total };
}

// --- gate + selection ------------------------------------------------------

function passesGate(text: string): boolean {
  const chars = [...text].length;
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
  return chars >= 1 && chars <= 180 && text.trim().length > 0 && sentences === 1;
}

const ranked = CANDIDATES.map(score)
  .filter((s) => passesGate(s.candidate.text))
  // Deterministic tie-break: higher total, then shorter text, then bank order.
  .sort((a, b) => b.total - a.total || a.candidate.text.length - b.candidate.text.length);

if (ranked.length === 0) throw new Error("no candidate passed the gate");
const winner = ranked[0].candidate.text;

console.log("Smart-fridge line — ranked audit (premise/punch/specific/original/clean -> total)");
ranked.forEach((s, i) => {
  console.log(
    `${String(i + 1).padStart(2)}. [${s.total}] ${s.premise}/${s.punchline}/${s.specificity}/${s.originality}/${s.cleanliness}` +
      ` (${[...s.candidate.text].length} chars) ${s.candidate.text}`,
  );
});
console.log(`\nWinner (${[...winner].length} chars): ${winner}`);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner, "utf8");
