import { AbsoluteFill, staticFile, useDelayRender } from "remotion";
import { useEffect, useState } from "react";
import { Documentary } from "../Documentary";
import type { DocTimeline, DocWord, SoundCue } from "../types";
import { CiaSceneCard } from "./cia-jfk-vertical/scenes";
import { CIA_BEATS, getAudioPath, getCaptionsPath, getCopy, getTiming, type Lang } from "./cia-jfk-vertical/data";
import { VerticalDocProbe } from "./lead-masks-vertical/VerticalDocProbe";
import { VERTICAL_FPS } from "./lead-masks-vertical/geometry";

export type CiaJfkOswaldVerticalProps = {
  lang?: Lang;
  probe?: boolean;
  debugSafeZones?: boolean;
};

const HINGLISH_WORDS_URL = staticFile("reels/cia-jfk-oswald-coverup-hinglish/captions.words.json");
const HINGLISH_AUDIO = "reels/cia-jfk-oswald-coverup/audio";

const buildHinglishAudio = (): NonNullable<DocTimeline["audio"]> => {
  const timing = getTiming("hinglish");
  const startFrame = (sceneId: string) => timing.scenes.find((s) => s.scene_id === sceneId)!.startFrame;
  const atFrame = (frame: number) => frame / timing.fps;
  const cue = (frame: number, name: string, file: string, gain: number, note: string): SoundCue => ({
    at: atFrame(frame),
    name,
    src: `${HINGLISH_AUDIO}/${file}`,
    gain,
    note,
  });

  return {
    voiceover: { src: getAudioPath("hinglish"), gain: 1, fadeInFrames: 2, fadeOutFrames: 12 },
    music: { src: `${HINGLISH_AUDIO}/ambient-bed.mp3`, gain: 0.12, fadeInFrames: 15, fadeOutFrames: 36 },
    sfx: [
      cue(0, "hook bass hit", "sfx-bass-hit.mp3", 0.75, "Low impact under the opening hook"),
      cue(startFrame("official_basis"), "scene 2 whoosh", "sfx-whoosh.mp3", 0.55, "Scene transition"),
      cue(startFrame("pre_1963_file"), "scene 3 whoosh", "sfx-whoosh.mp3", 0.55, "Scene transition"),
      cue(startFrame("misleading_accounts"), "scene 4 whoosh", "sfx-whoosh.mp3", 0.55, "Scene transition"),
      cue(startFrame("joannides_role"), "scene 5 whoosh", "sfx-whoosh.mp3", 0.55, "Scene transition"),
      cue(startFrame("critical_caveat"), "scene 6 whoosh", "sfx-whoosh.mp3", 0.55, "Scene transition"),
      cue(startFrame("rebuke_close"), "scene 7 whoosh", "sfx-whoosh.mp3", 0.55, "Scene transition"),
      cue(startFrame("pre_1963_file") + CIA_BEATS.pre_1963_file.cut, "evidence cut paper", "sfx-paper.mp3", 0.5, "Photo swap to arrest card"),
      cue(startFrame("joannides_role") + CIA_BEATS.joannides_role.node1, "timeline node 1", "sfx-tick.mp3", 0.6, "1963 node"),
      cue(startFrame("joannides_role") + CIA_BEATS.joannides_role.node2, "timeline node 2", "sfx-tick.mp3", 0.6, "1978 node"),
      cue(startFrame("joannides_role") + CIA_BEATS.joannides_role.stamp, "withheld stamp", "sfx-tick.mp3", 0.55, "Records withheld stamp"),
      cue(startFrame("critical_caveat") + CIA_BEATS.critical_caveat.caveat, "caveat reveal", "sfx-tick.mp3", 0.5, "Key point reveal"),
      cue(startFrame("critical_caveat") + CIA_BEATS.critical_caveat.context, "documented reveal", "sfx-tick.mp3", 0.5, "What is documented reveal"),
    ],
  };
};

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
    audio: hasAudio ? buildHinglishAudio() : undefined,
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

export const CiaJfkOswaldVertical: React.FC<CiaJfkOswaldVerticalProps> = ({ lang = "hinglish", probe = false, debugSafeZones = false }) => {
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
      <Documentary timeline={timeline} sceneComponents={sceneComponents} probe={false} debugSafeZones={false} />
      <VerticalDocProbe probe={probe} debug={debugSafeZones} />
    </AbsoluteFill>
  );
};

export const CIA_JFK_HINGLISH_TIMELINE = buildTimeline("hinglish", []);
export const CIA_JFK_EN_TIMELINE = buildTimeline("en", []);
export const getCiaJfkDuration = (lang: Lang) => getTiming(lang).totalFrames;
