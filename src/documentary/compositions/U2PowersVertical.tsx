import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useDelayRender, interpolate } from "remotion";
import { useEffect, useState } from "react";
import { Documentary } from "../Documentary";
import { untoldStory } from "../theme";
import type { DocTimeline, DocWord } from "../types";
import { VERTICAL_FPS, VERTICAL_SAFE, VERTICAL_SAFE_BOX } from "./lead-masks-vertical/geometry";
import { VerticalDocProbe } from "./lead-masks-vertical/VerticalDocProbe";
import { COPY, TIMING, TOTAL_FRAMES, type U2SceneId } from "./u2-powers-vertical/data";
import { U2SceneCard } from "./u2-powers-vertical/scenes";

export type U2PowersVerticalProps = {
  probe?: boolean;
  debugSafeZones?: boolean;
};

const WORDS_URL = staticFile("documentary/u2-powers/captions.words.json");
const VO_URL = "documentary/u2-powers/vo.wav";

const sceneKinds: Record<U2SceneId, DocTimeline["scenes"][number]["kind"]> = {
  scn_001: "hook",
  scn_002: "evidence",
  scn_003: "revelation",
  scn_004: "evidence",
  scn_005: "character",
  scn_006: "map",
  scn_007: "conclusion",
  scn_008: "outro",
};

const buildTimeline = (words: DocWord[]): DocTimeline => ({
  id: "U2PowersVertical",
  title: "Francis Gary Powers / U-2 Incident (Hinglish)",
  theme: "untoldStory",
  fps: VERTICAL_FPS,
  words,
  audio: {
    voiceover: { src: VO_URL, gain: 1, fadeInFrames: 2, fadeOutFrames: 12 },
  },
  scenes: TIMING.map((t) => {
    const c = COPY.find((x) => x.scene_id === t.scene_id)!;
    return {
      id: t.scene_id,
      kind: sceneKinds[t.scene_id],
      durationInFrames: t.durationInFrames,
      from: t.startFrame,
      headline: c.headline,
      subhead: c.body,
      kicker: c.kicker,
      sceneId: t.scene_id,
    } as unknown as DocTimeline["scenes"][number];
  }),
});

const sceneComponents = {
  hook: U2SceneCard,
  intro: U2SceneCard,
  timeline: U2SceneCard,
  map: U2SceneCard,
  character: U2SceneCard,
  evidence: U2SceneCard,
  board: U2SceneCard,
  explanation: U2SceneCard,
  revelation: U2SceneCard,
  transition: U2SceneCard,
  conclusion: U2SceneCard,
  outro: U2SceneCard,
} as const;

const Watermark: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [TOTAL_FRAMES - 15, TOTAL_FRAMES - 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      data-doc-el="watermark"
      style={{
        position: "absolute",
        left: VERTICAL_SAFE_BOX.x,
        top: VERTICAL_SAFE.top + 46,
        width: VERTICAL_SAFE_BOX.width,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 100,
        opacity,
      }}
    >
      <div
        style={{
          fontFamily: untoldStory.font.type,
          fontSize: 18,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "#F2EBDD",
          opacity: 0.48,
          textShadow: "0 1px 6px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)",
          padding: "2px 8px",
          backgroundColor: "rgba(0,0,0,0.10)",
          borderRadius: 2,
          userSelect: "none",
        }}
      >
        THE VAULT DOCS
      </div>
    </div>
  );
};

type SfxCue = { frame: number; src: string; volume: number; durationInFrames: number };

const SFX_CUES: SfxCue[] = [
  { frame: 0, src: "documentary/u2-powers/sfx/sub_hit.wav", volume: 0.34, durationInFrames: 40 },
  { frame: 4, src: "documentary/u2-powers/sfx/stamp_thud.wav", volume: 0.3, durationInFrames: 20 },
  { frame: 177, src: "documentary/u2-powers/sfx/whoosh_dark.wav", volume: 0.26, durationInFrames: 24 },
  { frame: 179, src: "documentary/u2-powers/sfx/radar_ping.wav", volume: 0.2, durationInFrames: 24 },
  { frame: 367, src: "documentary/u2-powers/sfx/distant_impact.wav", volume: 0.28, durationInFrames: 36 },
  { frame: 503, src: "documentary/u2-powers/sfx/paper_flip.wav", volume: 0.22, durationInFrames: 20 },
  { frame: 849, src: "documentary/u2-powers/sfx/camera_shutter.wav", volume: 0.24, durationInFrames: 12 },
  { frame: 1027, src: "documentary/u2-powers/sfx/sub_hit.wav", volume: 0.2, durationInFrames: 36 },
  { frame: 1117, src: "documentary/u2-powers/sfx/stamp_thud.wav", volume: 0.28, durationInFrames: 20 },
  { frame: 1222, src: "documentary/u2-powers/sfx/whoosh_dark.wav", volume: 0.22, durationInFrames: 24 },
  { frame: 1468, src: "documentary/u2-powers/sfx/whoosh_dark.wav", volume: 0.2, durationInFrames: 24 },
  { frame: 1468, src: "documentary/u2-powers/sfx/tick_soft.wav", volume: 0.18, durationInFrames: 8 },
  { frame: 1528, src: "documentary/u2-powers/sfx/tick_soft.wav", volume: 0.18, durationInFrames: 8 },
  { frame: 1586, src: "documentary/u2-powers/sfx/tick_soft.wav", volume: 0.18, durationInFrames: 8 },
  { frame: 1622, src: "documentary/u2-powers/sfx/sub_hit.wav", volume: 0.18, durationInFrames: 36 },
  { frame: 1632, src: "documentary/u2-powers/sfx/tick_soft.wav", volume: 0.16, durationInFrames: 8 },
];

const SfxLayer: React.FC = () => {
  return (
    <>
      <Audio
        src={staticFile("documentary/u2-powers/sfx/drone_bed.mp3")}
        volume={(f) => {
          const fadeIn = interpolate(f, [0, 30], [0, 0.11], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const fadeOut = interpolate(f, [TOTAL_FRAMES - 45, TOTAL_FRAMES - 1], [0.11, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return Math.min(fadeIn, fadeOut);
        }}
      />
      {SFX_CUES.map((cue, i) => (
        <Sequence key={`${cue.src}-${cue.frame}-${i}`} from={cue.frame} durationInFrames={cue.durationInFrames} layout="none">
          <Audio src={staticFile(cue.src)} volume={cue.volume} />
        </Sequence>
      ))}
    </>
  );
};

export const U2PowersVertical: React.FC<U2PowersVerticalProps> = ({ probe = false, debugSafeZones = false }) => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("u2-powers-words"));
  const [words, setWords] = useState<DocWord[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(WORDS_URL);
        if (!res.ok) throw new Error(`Failed to load captions: ${res.status}`);
        const data = (await res.json()) as DocWord[];
        if (!cancelled) {
          setWords(Array.isArray(data) ? data : []);
          setReady(true);
          continueRender(handle);
        }
      } catch (e) {
        if (!cancelled) cancelRender(e);
      }
    };
    void load();
    return () => { cancelled = true; };
  }, [continueRender, cancelRender, handle]);

  if (!ready) return <AbsoluteFill style={{ backgroundColor: "#000" }} />;

  const timeline = buildTimeline(words);
  return (
    <AbsoluteFill>
      <Documentary timeline={timeline} sceneComponents={sceneComponents} probe={false} debugSafeZones={false} />
      <SfxLayer />
      <Watermark />
      <VerticalDocProbe probe={probe} debug={debugSafeZones} />
    </AbsoluteFill>
  );
};

export const U2_POWERS_DURATION = TOTAL_FRAMES;
