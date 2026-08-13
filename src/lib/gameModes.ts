export type GameMode = "daily" | "deepfake" | "speed" | "fixer";

export const MODES: { id: GameMode; label: string; tagline: string }[] = [
  { id: "daily", label: "Daily Drill", tagline: "3 questions · 60 seconds" },
  { id: "deepfake", label: "Spot the Deepfake", tagline: "Genuine or synthetic?" },
  { id: "speed", label: "Speed Verification", tagline: "60s rapid-fire" },
  { id: "fixer", label: "Headline Fixer", tagline: "De-hype the headline" },
];

/** Coach hints keyed by the first words of a question; falls back to a generic prompt. */
const HINTS: Record<string, string> = {
  "What is the strongest first move":
    "Provenance beats appearance — ask who published it first, and when.",
  "Which detail is the clearest red flag":
    "Metadata lies badly. Check timestamps, domains and anything a designer wouldn't fake by accident.",
  "The post cites 'a study'":
    "A statistic is only checkable if you can reach who ran it, on whom, and where it was published.",
  "Which rewrite most accurately reflects":
    "Accurate headlines carry the size and certainty of the evidence, not the emotion.",
  "What is a 'curiosity gap' headline":
    "Ask: could this headline sit on top of a thousand unrelated stories?",
  "The headline says 'may cause'":
    "Hedged verbs usually hide a narrow condition. Who exactly is at risk?",
  "Which account is most likely amplifying":
    "Account age, posting velocity and accountable identity are the amplification tells.",
  "An article says 'sources familiar":
    "Anonymity is fine when the outlet explains it and others confirm independently.",
  "A photo is offered as proof":
    "Establish first appearance with reverse image search, then match landmarks and weather.",
};

export function coachHint(question: string) {
  const key = Object.keys(HINTS).find((k) => question.startsWith(k));
  return key
    ? HINTS[key]!
    : "Check whether the item specifies a date, a named publisher and a reachable original source.";
}

/* ---------------- Mode B: Spot the Deepfake ---------------- */

export type DeepfakeItem = {
  caption: string;
  detail: string;
  synthetic: boolean;
  tell: string;
};

export const deepfakeItems: DeepfakeItem[] = [
  {
    caption: "Head of state announcing a currency recall",
    detail:
      "Podium footage, 9 seconds, uploaded by a 3-day-old account. Lip movement lags the audio by ~120ms, the flag behind the speaker never ripples, and the pin on the lapel changes shape between frames.",
    synthetic: true,
    tell: "Audio-visual drift plus objects that mutate between frames are classic generative artefacts. Static cloth in a windy outdoor shot is a rendering shortcut.",
  },
  {
    caption: "Wire-service photo of flooded metro entrance",
    detail:
      "Published by an international agency with photographer credit, city, and timestamp. Two other agencies published different angles of the same stairwell within the hour.",
    synthetic: false,
    tell: "Independent agencies covering the same scene from different angles is the strongest authenticity signal available to a non-expert.",
  },
  {
    caption: "Celebrity endorsing an investment app",
    detail:
      "Vertical video, hard-cut every 2 seconds, teeth render as a single white block when the mouth opens wide, and the audio has no room tone.",
    synthetic: true,
    tell: "Teeth, ears and hair edges are where face-swap models fail. Missing room tone means the voice was generated, not recorded in that space.",
  },
  {
    caption: "Council meeting recording on the city's own site",
    detail:
      "72-minute unbroken stream hosted on the municipal domain, with a published agenda and minutes matching the timestamps.",
    synthetic: false,
    tell: "Long unbroken duration plus a first-party host is very expensive to fake. Cross-check the minutes and you're done.",
  },
  {
    caption: "'Leaked' war footage trending overnight",
    detail:
      "Shadows fall in two different directions, a vehicle's number plate reads as smeared glyphs, and reverse image search finds a video-game clip from 2019.",
    synthetic: true,
    tell: "Inconsistent lighting and unreadable text are generative tells — but the reverse image search hit settles it outright.",
  },
];

/* ---------------- Mode C: Speed Verification ---------------- */

export type SpeedItem = { headline: string; credible: boolean; why: string };

export const speedItems: SpeedItem[] = [
  { headline: "Central bank raises rate by 0.25 points, citing core inflation", credible: true, why: "Specific, attributed, checkable figure." },
  { headline: "SHOCKING: The one food your doctor is banned from mentioning", credible: false, why: "Conspiracy framing plus a withheld fact — engagement bait." },
  { headline: "Study of 4,000 nurses links night shifts to sleep debt", credible: true, why: "Named population, sample size, hedged verb 'links'." },
  { headline: "They don't want you to see what this mayor did at 3am", credible: false, why: "Anonymous 'they', curiosity gap, no claim to verify." },
  { headline: "City reports 12% drop in bus delays after route change", credible: true, why: "Source, metric and comparison period are all present." },
  { headline: "Scientists STUNNED as ancient cure DESTROYS big pharma", credible: false, why: "All-caps emotional verbs and an unnamed enemy." },
  { headline: "Court filing shows firm knew of defect in 2021, documents say", credible: true, why: "Attributed to a document that can be requested." },
  { headline: "You won't BELIEVE which country is collapsing next week", credible: false, why: "Unfalsifiable prediction written for the click." },
  { headline: "Regulator fines airline $2.1m over refund delays", credible: true, why: "Named actor, named penalty, verifiable record." },
  { headline: "Doctors hate her: mum discovers 10-second morning trick", credible: false, why: "Textbook advertorial formula, zero sourcing." },
  { headline: "Wildfire contained at 80%, fire service says in evening briefing", credible: true, why: "Official source and a timestamped briefing." },
  { headline: "The truth about the election they DELETED everywhere", credible: false, why: "Suppression claim with no artefact to check." },
];

/* ---------------- Mode D: Headline Fixer ---------------- */

export type FixerRound = {
  clickbait: string;
  facts: string;
  slots: { label: string; options: string[]; correct: number }[];
  neutral: string;
};

export const fixerRounds: FixerRound[] = [
  {
    clickbait: "Doctors STUNNED by common fruit that DESTROYS blood pressure",
    facts: "A 30-person pilot study found an average 2mmHg dip over six weeks.",
    slots: [
      { label: "Evidence", options: ["Small pilot study", "Groundbreaking research", "Doctors confirm"], correct: 0 },
      { label: "Verb", options: ["destroys", "links", "proves"], correct: 1 },
      { label: "Effect size", options: ["modest blood-pressure dip", "blood-pressure collapse", "miracle cure"], correct: 0 },
    ],
    neutral: "Small pilot study links fruit to modest blood-pressure dip",
  },
  {
    clickbait: "Your phone charger MAY CAUSE house fires — check yours NOW",
    facts: "One fire service warned about counterfeit chargers from unauthorised sellers.",
    slots: [
      { label: "Who", options: ["Fire service", "Experts everywhere", "Insiders"], correct: 0 },
      { label: "Verb", options: ["warns over", "exposes", "reveals shocking truth about"], correct: 0 },
      { label: "Scope", options: ["all phone chargers", "counterfeit phone chargers", "your charger"], correct: 1 },
    ],
    neutral: "Fire service warns over counterfeit phone chargers",
  },
  {
    clickbait: "City hall CAUGHT hiding the report nobody was allowed to read",
    facts: "A consultancy report was published two weeks late after a records request.",
    slots: [
      { label: "Who", options: ["City hall", "Corrupt officials", "The establishment"], correct: 0 },
      { label: "Verb", options: ["caught hiding", "publishes", "suppresses"], correct: 1 },
      { label: "What", options: ["consultancy report two weeks late", "secret dossier", "banned findings"], correct: 0 },
    ],
    neutral: "City hall publishes consultancy report two weeks late",
  },
];