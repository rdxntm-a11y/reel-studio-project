import type { DocWord } from "../../types";

export type U2SceneId =
  | "scn_001"
  | "scn_002"
  | "scn_003"
  | "scn_004"
  | "scn_005"
  | "scn_006"
  | "scn_007"
  | "scn_008";

export type SceneTiming = {
  scene_id: U2SceneId;
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
};

export const FPS = 30;
export const TOTAL_FRAMES = 1697; // 56.566...s (54.06 VO + 2.5s hold)

export const TIMING: SceneTiming[] = [
  { scene_id: "scn_001", startSec: 0, endSec: 10.767, durationSec: 10.767, startFrame: 0, endFrame: 323, durationInFrames: 323 },
  { scene_id: "scn_002", startSec: 10.767, endSec: 16.767, durationSec: 6.0, startFrame: 323, endFrame: 503, durationInFrames: 180 },
  { scene_id: "scn_003", startSec: 16.767, endSec: 28.3, durationSec: 11.533, startFrame: 503, endFrame: 849, durationInFrames: 346 },
  { scene_id: "scn_004", startSec: 28.3, endSec: 34.233, durationSec: 5.933, startFrame: 849, endFrame: 1027, durationInFrames: 178 },
  { scene_id: "scn_005", startSec: 34.233, endSec: 40.733, durationSec: 6.5, startFrame: 1027, endFrame: 1222, durationInFrames: 195 },
  { scene_id: "scn_006", startSec: 40.733, endSec: 48.933, durationSec: 8.2, startFrame: 1222, endFrame: 1468, durationInFrames: 246 },
  { scene_id: "scn_007", startSec: 48.933, endSec: 54.067, durationSec: 5.133, startFrame: 1468, endFrame: 1622, durationInFrames: 154 },
  { scene_id: "scn_008", startSec: 54.067, endSec: 56.567, durationSec: 2.5, startFrame: 1622, endFrame: 1697, durationInFrames: 75 },
];

export type SceneCopy = {
  scene_id: U2SceneId;
  kicker: string;
  headline: string;
  body: string;
  badge?: string;
};

export const COPY: SceneCopy[] = [
  { scene_id: "scn_001", kicker: "TOP SECRET / 25 APR 1960", headline: "Aakhiri U-2 flight: May 1 se pehle", body: "1 May 1960 ko Peshawar se Francis Gary Powers ne Operation Grand Slam shuru kiya.", badge: "PRIMARY MEMO + CIA DOC" },
  { scene_id: "scn_002", kicker: "1 MAY 1960", headline: "U-2 Soviet air defence ne gira diya", body: "Powers parachute se bacha, lekin zinda pakda gaya.", badge: "1960 WRECKAGE / ROUTE" },
  { scene_id: "scn_003", kicker: "COVER STORY", headline: "\"NASA weather plane\" off course", body: "Magar 25 April ka White House memo pehle hi secret operation approve kar chuka tha.", badge: "COVER VS. MEMO" },
  { scene_id: "scn_004", kicker: "MOSCOW", headline: "Cover story expose ho gayi", body: "Powers aur U-2 surveillance parts duniya ke saamne rakhe gaye.", badge: "WRECKAGE EVIDENCE" },
  { scene_id: "scn_005", kicker: "MOSCOW TRIAL", headline: "Sazaa: 3 saal jail + 7 saal hard labor", body: "Soviet archive photo (Nov 1960) — not May 1960 capture day.", badge: "VERDICT" },
  { scene_id: "scn_006", kicker: "10 FEB 1962", headline: "Glienicke Bridge: spy swap", body: "Powers ko Soviet spy Rudolf Abel ke badle chhod diya gaya.", badge: "PRISONER EXCHANGE" },
  { scene_id: "scn_007", kicker: "COLD WAR", headline: "Ek secret mission. Ek jhooth. Ek spy exchange.", body: "Sources: Wikipedia / CIA FOIA / NASA / NARA / Wikimedia Commons.", badge: "END CARD" },
  { scene_id: "scn_008", kicker: "FRANCIS GARY POWERS", headline: "U-2 INCIDENT", body: "1 May 1960", badge: "DOCUMENTARY END HOLD" },
];

export type SceneVisual = {
  scene_id: U2SceneId;
  primary: string;
  primaryLabel: string;
  primaryCredit: string;
  secondary?: string;
  secondaryLabel?: string;
  secondaryCredit?: string;
  tertiary?: string;
  tertiaryLabel?: string;
  tertiaryCredit?: string;
  contextLabel?: string;
  badge?: string;
};

const A = "documentary/u2-powers/assets";
export const VISUALS: SceneVisual[] = [
  {
    scene_id: "scn_001",
    primary: `${A}/ast_010_operation_grand_slam_cia_1960.jpg`,
    primaryLabel: "Operation GRAND SLAM (CIA document)",
    primaryCredit: "CIA / Wikimedia Commons (Public Domain)",
    secondary: `${A}/ast_009_goodpaster_memorandum_nara_186630.jpg`,
    secondaryLabel: "Goodpaster memo, 25 Apr 1960 (NARA 186630)",
    secondaryCredit: "U.S. National Archives (Public Domain)",
    tertiary: `${A}/ast_008_u2c_aircraft_public_domain.jpg`,
    tertiaryLabel: "Representative U-2C (not mission airframe)",
    tertiaryCredit: "U.S. Government / Wikimedia Commons (Public Domain)",
    contextLabel: "Primary authorization memo: before May 1 / not after May 1",
    badge: "TOP SECRET",
  },
  {
    scene_id: "scn_002",
    primary: `${A}/ast_011_u2_wreckage_1960.jpg`,
    primaryLabel: "U-2 wreckage shown after shootdown (1960)",
    primaryCredit: "Novosti press / Wikimedia Commons (Public Domain)",
    secondary: `${A}/ast_002_u2_grandslam_route.png`,
    secondaryLabel: "U-2 GRAND SLAM route map (FOIA-derived)",
    secondaryCredit: "CIA / Wikimedia Commons (CC0)",
    contextLabel: "1 May 1960 — shot down over USSR",
  },
  {
    scene_id: "scn_003",
    primary: `${A}/ast_001_nasa_u2_cover_1960.jpg`,
    primaryLabel: "NASA cover-story U-2 image (6 May 1960)",
    primaryCredit: "NASA / Wikimedia Commons (Public Domain)",
    secondary: `${A}/ast_009_goodpaster_memorandum_nara_186630.jpg`,
    secondaryLabel: "Goodpaster memo, 25 Apr 1960 (contrast proof)",
    secondaryCredit: "U.S. National Archives (Public Domain)",
    contextLabel: "Cover story vs. White House-approved secret operation",
    badge: "NASA WEATHER PLANE",
  },
  {
    scene_id: "scn_004",
    primary: `${A}/ast_011_u2_wreckage_1960.jpg`,
    primaryLabel: "U-2 wreckage presented publicly (1960)",
    primaryCredit: "Novosti press / Wikimedia Commons (Public Domain)",
    secondary: `${A}/ast_005_u2_wreckage_central_armed_forces_museum.jpg`,
    secondaryLabel: "Modern museum photo — artifact context",
    secondaryCredit: "Mike1979 Russia / Wikimedia Commons (CC BY 2.5)",
    contextLabel: "Moscow exposed pilot + surveillance parts",
  },
  {
    scene_id: "scn_005",
    primary: `${A}/ast_004_powers_pressure_suit_rian.jpg`,
    primaryLabel: "Soviet archive photo (Nov 1960) — not May 1960 capture day",
    primaryCredit: "Vladimir Chernov / RIA Novosti (CC BY-SA 3.0)",
    contextLabel: "Convicted Aug 1960: 3 years prison + 7 years hard labor",
    badge: "VERDICT",
  },
  {
    scene_id: "scn_006",
    primary: `${A}/ast_012_powers_with_wife_1962.jpg`,
    primaryLabel: "Aug 1962 (post-release) — visual context only",
    primaryCredit: "AP / U.S. Air Force / Wikimedia Commons (Public Domain)",
    secondary: `${A}/ast_006_rudolf_abel_fbi_mugshot.jpg`,
    secondaryLabel: "Rudolf Abel FBI mugshot (dossier context)",
    secondaryCredit: "FBI / Wikimedia Commons (Public Domain)",
    tertiary: `${A}/ast_007_glienicke_bridge_2010.jpg`,
    tertiaryLabel: "Modern photo (2010) — location context only",
    tertiaryCredit: "N719 / Wikimedia Commons (CC BY 3.0)",
    contextLabel: "10 Feb 1962 — Glienicke Bridge spy swap",
  },
  {
    scene_id: "scn_007",
    primary: `${A}/ast_002_u2_grandslam_route.png`,
    primaryLabel: "U-2 GRAND SLAM route map",
    primaryCredit: "CIA / Wikimedia Commons (CC0)",
    secondary: `${A}/ast_010_operation_grand_slam_cia_1960.jpg`,
    secondaryLabel: "Operation GRAND SLAM document",
    secondaryCredit: "CIA / Wikimedia Commons (Public Domain)",
    contextLabel: "Sources: Wikipedia / CIA FOIA / NASA / NARA / Wikimedia Commons",
  },
  {
    scene_id: "scn_008",
    primary: `${A}/ast_004_powers_pressure_suit_rian.jpg`,
    primaryLabel: "Soviet archive photo (Nov 1960) — not May 1960 capture day",
    primaryCredit: "Vladimir Chernov / RIA Novosti (CC BY-SA 3.0)",
    contextLabel: "Francis Gary Powers / U-2 Incident / 1 May 1960",
  },
];

export const getTiming = (id: U2SceneId) => TIMING.find((t) => t.scene_id === id)!;
export const getCopy = (id: U2SceneId) => COPY.find((c) => c.scene_id === id)!;
export const getVisual = (id: U2SceneId) => VISUALS.find((v) => v.scene_id === id)!;
