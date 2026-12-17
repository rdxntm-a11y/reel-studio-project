import { AbsoluteFill, staticFile, useDelayRender } from "remotion";
import { useEffect, useState } from "react";
import { Documentary } from "../Documentary";
import type { DocTimeline, DocWord } from "../types";
import { CiaSceneCard } from "./cia-jfk-vertical/scenes";
import { getAudioPath, getCaptionsPath, getCopy, getTiming, type Lang } from "./cia-jfk-vertical/data";
import { VerticalDocProbe } from "./lead-masks-vertical/VerticalDocProbe";
import { VERTICAL_FPS } from "./lead-masks-vertical/geometry";

export type CiaJfkOswaldVerticalProps = {
  lang?: Lang;
  debugSafeZones?: boolean;
};

const HINGLISH_WORDS_URL = staticFile("reels/cia-jfk-oswald-coverup-hinglish/captions.words.json");

const buildTimeline = (lang: Lang, words: DocWord[]): DocTimeline => {
  const timing = getTiming(lang);
  const copy = getCopy(lang);
  const scenes = timing.scenes.map((t) => {
    const c = copy.find((x) => x.scene_id === t.scene_id)!;
    return {
      id: `${lang}-${t.scene_id}`,
      kind: "hook" as const,
      durationInFrames: t.durationInFrames,
      from: t.startFrame,
      // carry scene-specific payload via extra fields read by our component
      headline: c.headline,
      subhead: c.body,
      kicker: c.kicker,
      sceneId: t.scene_id,
      lang,
    };
  });
  const hasAudio = lang === "hinglish"; // only hinglish audio is guaranteed present now
  return {
    id: `CiaJfkOswaldVertical-${lang}`,
    title: `CIA, JFK, and Oswald (${lang})`,
    theme: "untoldStory",
    fps: VERTICAL_FPS,
    words: lang === "hinglish" ? words : [],
    audio: hasAudio ? { voiceover: { src: getAudioPath(lang), gain: 1, fadeInFrames: 2, fadeOutFrames: 12 } } : undefined,
    scenes: scenes as unknown as DocTimeline["scenes"],
  };
};

const sceneComponents = {
  hook: CiaSceneCard,
  intro: CiaSceneCard,
  timeline: CiaSceneCard,
  map: CiaSceneCard,
  character: CiaSceneCard,
  evidence: CiaSceneCard,
  board: CiaSceneCard,
  explanation: CiaSceneCard,
  revelation: CiaSceneCard,
  transition: CiaSceneCard,
  conclusion: CiaSceneCard,
  outro: CiaSceneCard,
} as const;

export const CiaJfkOswaldVertical: React.FC<CiaJfkOswaldVerticalProps> = ({ lang = "hinglish", debugSafeZones = false }) => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender(`cia-jfk-words-${lang}`));
  const [words, setWords] = useState<DocWord[]>([]);
  const [ready, setReady] = useState(lang !== "hinglish"); // EN can render without words

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (lang !== "hinglish") {
        // EN: try to load words if they exist, but never crash
        try {
          const res = await fetch(staticFile(getCaptionsPath("en")));
          if (res.ok) {
            const data = (await res.json()) as DocWord[];
            if (!cancelled) setWords(Array.isArray(data) ? data : []);
          }
        } catch {
          // safe fallback: no captions
        }
        if (!cancelled) {
          setReady(true);
          continueRender(handle);
        }
        return;
      }
      try {
        const res = await fetch(HINGLISH_WORDS_URL);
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
    return () => {
      cancelled = true;
    };
  }, [lang, continueRender, cancelRender, handle]);

  if (!ready) return <AbsoluteFill style={{ backgroundColor: "#000" }} />;

  const timeline = buildTimeline(lang, words);
  return (
    <AbsoluteFill>
      <Documentary timeline={timeline} sceneComponents={sceneComponents} probe={false} debugSafeZones={debugSafeZones} />
      <VerticalDocProbe probe={false} debug={debugSafeZones} />
    </AbsoluteFill>
  );
};

export const CIA_JFK_HINGLISH_TIMELINE = buildTimeline("hinglish", []);
export const CIA_JFK_EN_TIMELINE = buildTimeline("en", []);
export const getCiaJfkDuration = (lang: Lang) => getTiming(lang).totalFrames;
