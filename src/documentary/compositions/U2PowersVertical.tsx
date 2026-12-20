import { AbsoluteFill, staticFile, useDelayRender } from "remotion";
import { useEffect, useState } from "react";
import { Documentary } from "../Documentary";
import type { DocTimeline, DocWord } from "../types";
import { VERTICAL_FPS } from "./lead-masks-vertical/geometry";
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
      <VerticalDocProbe probe={probe} debug={debugSafeZones} />
    </AbsoluteFill>
  );
};

export const U2_POWERS_DURATION = TOTAL_FRAMES;
