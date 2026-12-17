import type { DocWord } from "../../types";

export type Lang = "hinglish" | "en";

export type CiaSceneId =
  | "hook"
  | "official_basis"
  | "pre_1963_file"
  | "misleading_accounts"
  | "joannides_role"
  | "critical_caveat"
  | "rebuke_close";

export type SceneTiming = {
  scene_id: CiaSceneId;
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
};

export type LangTiming = {
  fps: number;
  audio: { path: string; durationSec: number; lastWordEndSec?: number; tailPaddingSec?: number };
  totalDurationSec: number;
  totalFrames: number;
  scenes: SceneTiming[];
};

export type SceneCopy = {
  scene_id: CiaSceneId;
  kicker: string;
  headline: string;
  body: string;
  badge?: string;
  note?: string;
};

export type SceneVisual = {
  scene_id: CiaSceneId;
  visual_type: "archival_photo" | "editorial_graphic";
  image: string;
  imageLabel: string;
  credit: string;
  badge?: string;
  move: "push" | "pull" | "driftUp" | "panLeft" | "panRight";
};

const MEDIA = "reels/cia-jfk-oswald-coverup/media";

export const SCENE_VISUALS: SceneVisual[] = [
  {
    scene_id: "hook",
    visual_type: "archival_photo",
    image: `${MEDIA}/JFK_limousine.png`,
    imageLabel: "Dallas motorcade, Nov. 22, 1963",
    credit: "Photo: Walt Cisco, Dallas Morning News / Wikimedia Commons (Public Domain)",
    move: "push",
  },
  {
    scene_id: "official_basis",
    visual_type: "editorial_graphic",
    image: `${MEDIA}/John_F_Kennedy_White_House_color_photo_portrait.jpg`,
    imageLabel: "President John F. Kennedy (official portrait)",
    credit: "Photo: Cecil W. Stoughton, White House / JFK Library (Public Domain)",
    badge: "EDITORIAL CONTEXT GRAPHIC",
    move: "driftUp",
  },
  {
    scene_id: "pre_1963_file",
    visual_type: "archival_photo",
    image: `${MEDIA}/Lee_Harvey_Oswald-USMC.jpg`,
    imageLabel: "Lee Harvey Oswald, U.S. Marine Corps photo",
    credit: "Photo: U.S. Marine Corps / Wikimedia Commons (Public Domain)",
    move: "panLeft",
  },
  {
    scene_id: "misleading_accounts",
    visual_type: "editorial_graphic",
    image: `${MEDIA}/Texas_School_Book_Depository_from_Houston_Street,_CE360.jpg`,
    imageLabel: "Texas School Book Depository, Warren Commission exhibit CE360",
    credit: "Photo: Warren Commission exhibit / Wikimedia Commons (Public Domain)",
    badge: "REPORT ALLEGATION — EDITORIAL GRAPHIC",
    move: "driftUp",
  },
  {
    scene_id: "joannides_role",
    visual_type: "editorial_graphic",
    image: `${MEDIA}/Lee_Harvey_Oswald_arrest_card_1963.jpg`,
    imageLabel: "Oswald arrest card, Dallas Police, 1963",
    credit: "Photo: Dallas Police / Warren Commission / Wikimedia Commons (Public Domain)",
    badge: "REPORT EXCERPT GRAPHIC",
    move: "panRight",
  },
  {
    scene_id: "critical_caveat",
    visual_type: "archival_photo",
    image: `${MEDIA}/Texas_School_Book_Depository_from_Houston_Street,_CE360.jpg`,
    imageLabel: "Texas School Book Depository, Warren Commission exhibit CE360",
    credit: "Photo: Warren Commission exhibit / Wikimedia Commons (Public Domain)",
    badge: "KEY CAVEAT FROM REPORT",
    move: "pull",
  },
  {
    scene_id: "rebuke_close",
    visual_type: "editorial_graphic",
    image: `${MEDIA}/Warren_commission_cover.jpg`,
    imageLabel: "Warren Commission report cover (archival document)",
    credit: "Image: Warren Commission / Wikimedia Commons (Public Domain)",
    badge: "REPORT RECOMMENDATION — NOT ENACTED LAW",
    move: "driftUp",
  },
];

export const HINGLISH_COPY: SceneCopy[] = [
  {
    scene_id: "hook",
    kicker: "2026 HOUSE REPORT",
    headline: "JFK case mein poori kahani nahi batayi gayi",
    body: "Ek 2026 House report ke mutabik, CIA aur Oswald par official story poori nahi thi.",
  },
  {
    scene_id: "official_basis",
    kicker: "OFFICIAL BASIS",
    headline: "Yeh internet theory nahi, ek official report hai",
    body: "US House Oversight Task Force ne 30 Nov 2026 ko 'What We Know Now' release ki — declassified JFK records par based.",
    badge: "EDITORIAL CONTEXT GRAPHIC",
  },
  {
    scene_id: "pre_1963_file",
    kicker: "REPORT ALLEGATION",
    headline: "Assassination se pehle Oswald par CIA ki nazar",
    body: "Report ke mutabik 1959–1963 ke beech 20+ CIA employees/officials ne Oswald par reports draft/sign ki.",
  },
  {
    scene_id: "misleading_accounts",
    kicker: "REPORT ALLEGATION",
    headline: "Investigators ko misleading accounts diye gaye",
    body: "Report allege karti hai: senior CIA officials ne agency jo jaanti thi, uski poori picture nahi di.",
    badge: "REPORT ALLEGATION — EDITORIAL GRAPHIC",
  },
  {
    scene_id: "joannides_role",
    kicker: "JOANNIDES / HSCA",
    headline: "Role chhupaya, investigation obstruct hui",
    body: "George Joannides ne HSCA liaison role mein apna 1963 ka role chhupaya — report ka allegation.",
    badge: "REPORT EXCERPT GRAPHIC",
  },
  {
    scene_id: "critical_caveat",
    kicker: "CRITICAL CAVEAT",
    headline: "Report CIA ko plot ka hissa nahi kehti",
    body: "Sawaal credibility aur disclosure ka hai — proven murder conspiracy ka nahi. Yeh report ka apna caveat hai.",
    badge: "KEY CAVEAT FROM REPORT",
  },
  {
    scene_id: "rebuke_close",
    kicker: "RECOMMENDATION",
    headline: "Congress ko CIA ko rebuke karna chahiye",
    body: "Debate ab sirf Oswald par nahi — records, transparency, aur public trust par bhi hai.",
    badge: "REPORT RECOMMENDATION — NOT ENACTED LAW",
  },
];

export const EN_COPY: SceneCopy[] = [
  {
    scene_id: "hook",
    kicker: "2026 HOUSE REPORT",
    headline: "The official story wasn't the full picture",
    body: "A 2026 House report alleges the CIA–Oswald story before JFK's assassination was incomplete.",
  },
  {
    scene_id: "official_basis",
    kicker: "OFFICIAL BASIS",
    headline: "Not an internet theory — an official report",
    body: "The U.S. House Oversight Task Force released “What We Know Now” (Nov 30, 2026), based on declassified JFK records.",
    badge: "EDITORIAL CONTEXT GRAPHIC",
  },
  {
    scene_id: "pre_1963_file",
    kicker: "REPORT ALLEGATION",
    headline: "CIA tracked Oswald before the assassination",
    body: "The report says 20+ CIA employees/officials drafted or signed intelligence reports on Oswald (1959–1963).",
  },
  {
    scene_id: "misleading_accounts",
    kicker: "REPORT ALLEGATION",
    headline: "Investigators got misleading accounts",
    body: "The report alleges senior CIA officials gave misleading accounts of what the agency knew about Oswald.",
    badge: "REPORT ALLEGATION — EDITORIAL GRAPHIC",
  },
  {
    scene_id: "joannides_role",
    kicker: "JOANNIDES / HSCA",
    headline: "A concealed role, an obstructed inquiry",
    body: "It alleges George Joannides hid his 1963 role while serving as HSCA liaison and obstructed investigators.",
    badge: "REPORT EXCERPT GRAPHIC",
  },
  {
    scene_id: "critical_caveat",
    kicker: "CRITICAL CAVEAT",
    headline: "The report does NOT allege a CIA plot",
    body: "The issue is credibility and disclosure — not a proven murder conspiracy. This is the report's own caveat.",
    badge: "KEY CAVEAT FROM REPORT",
  },
  {
    scene_id: "rebuke_close",
    kicker: "RECOMMENDATION",
    headline: "Congress should rebuke the CIA",
    body: "The debate is about records, transparency, and public trust — not just Oswald.",
    badge: "REPORT RECOMMENDATION — NOT ENACTED LAW",
  },
];

// Hinglish timing source of truth (from production/langs/hinglish/timing.json) with +15 frames tail padding.
export const HINGLISH_TIMING: LangTiming = {
  fps: 30,
  audio: { path: "reels/cia-jfk-oswald-coverup-hinglish/vo.wav", durationSec: 124.056009, lastWordEndSec: 122.62, tailPaddingSec: 1.0 },
  totalDurationSec: 124.12,
  totalFrames: 3724,
  scenes: [
    { scene_id: "hook", startSec: 0, endSec: 12.08, durationSec: 12.08, startFrame: 0, endFrame: 362, durationInFrames: 362 },
    { scene_id: "official_basis", startSec: 12.067, endSec: 34.62, durationSec: 22.553, startFrame: 362, endFrame: 1039, durationInFrames: 677 },
    { scene_id: "pre_1963_file", startSec: 34.633, endSec: 53.44, durationSec: 18.807, startFrame: 1039, endFrame: 1603, durationInFrames: 564 },
    { scene_id: "misleading_accounts", startSec: 53.433, endSec: 68.46, durationSec: 15.027, startFrame: 1603, endFrame: 2054, durationInFrames: 451 },
    { scene_id: "joannides_role", startSec: 68.467, endSec: 90.48, durationSec: 22.013, startFrame: 2054, endFrame: 2714, durationInFrames: 660 },
    { scene_id: "critical_caveat", startSec: 90.467, endSec: 107.86, durationSec: 17.393, startFrame: 2714, endFrame: 3236, durationInFrames: 522 },
    { scene_id: "rebuke_close", startSec: 107.867, endSec: 124.12, durationSec: 16.253, startFrame: 3236, endFrame: 3724, durationInFrames: 488 },
  ],
};

// English fallback timing (proportional, no-audio-safe). Used when EN audio/captions aren't generated.
export const EN_TIMING: LangTiming = {
  fps: 30,
  audio: { path: "reels/cia-jfk-oswald-coverup-en/vo.wav", durationSec: 0, lastWordEndSec: 0, tailPaddingSec: 0 },
  totalDurationSec: 68.0,
  totalFrames: 2040,
  scenes: [
    { scene_id: "hook", startSec: 0, endSec: 8.5, durationSec: 8.5, startFrame: 0, endFrame: 255, durationInFrames: 255 },
    { scene_id: "official_basis", startSec: 8.5, endSec: 20.0, durationSec: 11.5, startFrame: 255, endFrame: 600, durationInFrames: 345 },
    { scene_id: "pre_1963_file", startSec: 20.0, endSec: 30.0, durationSec: 10.0, startFrame: 600, endFrame: 900, durationInFrames: 300 },
    { scene_id: "misleading_accounts", startSec: 30.0, endSec: 39.0, durationSec: 9.0, startFrame: 900, endFrame: 1170, durationInFrames: 270 },
    { scene_id: "joannides_role", startSec: 39.0, endSec: 50.5, durationSec: 11.5, startFrame: 1170, endFrame: 1515, durationInFrames: 345 },
    { scene_id: "critical_caveat", startSec: 50.5, endSec: 59.5, durationSec: 9.0, startFrame: 1515, endFrame: 1785, durationInFrames: 270 },
    { scene_id: "rebuke_close", startSec: 59.5, endSec: 68.0, durationSec: 8.5, startFrame: 1785, endFrame: 2040, durationInFrames: 255 },
  ],
};

export const getCopy = (lang: Lang): SceneCopy[] => (lang === "en" ? EN_COPY : HINGLISH_COPY);
export const getTiming = (lang: Lang): LangTiming => (lang === "en" ? EN_TIMING : HINGLISH_TIMING);
export const getAudioPath = (lang: Lang): string => getTiming(lang).audio.path;
export const getCaptionsPath = (lang: Lang): string =>
  lang === "en"
    ? "reels/cia-jfk-oswald-coverup-en/captions.words.json"
    : "reels/cia-jfk-oswald-coverup-hinglish/captions.words.json";

export type WordJson = DocWord[];
