import { Img, interpolate, staticFile } from "remotion";
import { Headline } from "../../components/Headline";
import { CLAMP, EASE, ease, pulse, stampPose } from "../../motion";
import { alpha, type DocTheme } from "../../theme";
import type {
  BoardNode,
  BoardScene,
  CharacterScene,
  CinematicTransitionScene,
  ConclusionScene,
  DocScene,
  DocWord,
  EvidenceScene,
  ExplanationScene,
  HookScene,
  IntroScene,
  MapScene,
  OutroScene,
  RevelationScene,
  SceneComponent,
  TimelineScene,
} from "../../types";
import { PortraitStage, type PortraitBox } from "../lead-masks/PortraitStage";
import { MEDIA_BOX, VERTICAL_FPS, VERTICAL_SAFE } from "./geometry";
import { VerticalSceneFrame } from "./VerticalSceneFrame";

type VerticalPortraitScene = DocScene & {
  image?: string;
  imageLabel?: string;
  imageB?: string;
  imageLabelB?: string;
  lines?: string[];
};

const TOTAL_SCENES = 14;
const chapterLabel = (index: number) => `${String(index + 1).padStart(2, "0")} / ${TOTAL_SCENES}`;
const asData = (scene: DocScene) => scene as VerticalPortraitScene;

const wordAt = (words: DocWord[] | undefined, from: number, duration: number, pattern: RegExp, fallback: number) => {
  const found = words?.find((word) => {
    const local = Math.round(word.start * VERTICAL_FPS) - from;
    return local >= 6 && local < duration && pattern.test(word.word.toLowerCase());
  });
  return found ? Math.min(Math.round(found.start * VERTICAL_FPS) - from, Math.max(0, duration - 1)) : fallback;
};

const Pill: React.FC<{ text: string; theme: DocTheme; frame: number; danger?: boolean }> = ({ text, theme, frame, danger }) => (
  <div
    data-doc-el="pill"
    style={{
      display: "inline-block",
      padding: "7px 13px",
      border: `1px solid ${alpha(danger ? theme.color.danger : theme.color.accent, 70)}`,
      color: danger ? theme.color.danger : theme.color.accent,
      fontFamily: theme.font.type,
      fontSize: 17,
      letterSpacing: 3,
      textTransform: "uppercase",
      opacity: interpolate(frame, [0, 12], [0, 1], CLAMP),
    }}
  >
    {text}
  </div>
);

const Bullets: React.FC<{
  items: string[];
  theme: DocTheme;
  frame: number;
  at: number;
  activeIndex?: number | null;
  fontSize?: number;
  gap?: number;
}> = ({ items, theme, frame, at, activeIndex = null, fontSize = 24, gap = 10 }) => (
  <div data-doc-el="bullets" style={{ display: "flex", flexDirection: "column", gap }}>
    {items.map((item, index) => {
      const a = at + index * 7;
      const active = index === activeIndex;
      return (
        <div
          key={`${item}-${index}`}
          style={{
            display: "flex",
            gap: 12,
            alignItems: "baseline",
            padding: active ? "6px 12px 6px 8px" : "4px 10px",
            marginLeft: active ? -12 : 0,
            borderLeft: `4px solid ${active ? theme.color.accent : "transparent"}`,
            background: active ? alpha(theme.color.accent, 22) : "transparent",
            opacity: interpolate(frame, [a, a + 10], [0, 1], CLAMP),
            transform: `translateY(${ease(frame, a, 12, 14, 0)}px)`,
          }}
        >
          <span style={{ fontFamily: theme.font.type, fontSize: 17, color: theme.color.accent }}>{String(index + 1).padStart(2, "0")}</span>
          <span style={{ fontFamily: theme.font.body, fontSize, lineHeight: 1.35, fontWeight: active ? 700 : 400, color: active ? theme.color.accent : alpha(theme.color.text, 90) }}>{item}</span>
        </div>
      );
    })}
  </div>
);

const Stat: React.FC<{ value: string; label: string; theme: DocTheme; frame: number; at: number }> = ({ value, label, theme, frame, at }) => (
  <div
    data-doc-el="stat"
    style={{ opacity: interpolate(frame, [at, at + 10], [0, 1], CLAMP), transform: `translateY(${ease(frame, at, 14, 20, 0)}px)` }}
  >
    <div style={{ fontFamily: theme.font.display, fontSize: 48, fontWeight: 700, lineHeight: 1, color: theme.color.text }}>{value}</div>
    <div style={{ marginTop: 8, fontFamily: theme.font.type, fontSize: 15, letterSpacing: 2, textTransform: "uppercase", color: theme.color.accent }}>{label}</div>
  </div>
);

const Portrait: React.FC<{
  scene: DocScene;
  theme: DocTheme;
  frame: number;
  duration: number;
  box?: PortraitBox;
  label?: string;
  move?: "push" | "pull" | "driftUp" | "panLeft" | "panRight";
  tone?: "normal" | "cold";
  gid?: string;
}> = ({ scene, theme, frame, duration, box = MEDIA_BOX, label, move = "driftUp", tone = "normal", gid }) => {
  const data = asData(scene);
  if (!data.image) return null;
  return (
    <PortraitStage
      src={data.image}
      theme={theme}
      frame={frame}
      duration={duration}
      box={box}
      label={label ?? data.imageLabel}
      move={move}
      tone={tone}
      gid={gid ?? ""}
    />
  );
};

export const VHook: SceneComponent = ({ scene, theme, localFrame: frame, duration, timeline, from, index }) => {
  const s = scene as HookScene;
  const rule = ease(frame, 6, 22, 0, 240);
  return (
    <VerticalSceneFrame
      id={s.id}
      theme={theme}
      frame={frame}
      duration={duration}
      from={from}
      words={timeline.words}
      kicker={s.kicker}
      chapter={chapterLabel(index)}
      signature="rail"
      transitionOut={s.transitionOut}
      variant="deep"
    >
      <Portrait scene={scene} theme={theme} frame={frame} duration={duration} box={MEDIA_BOX} move="push" gid="FIG 01" />
      <div style={{ position: "absolute", left: 16, top: 48, width: 868 }}>
        <Headline text={s.headline} theme={theme} frame={frame} fps={VERTICAL_FPS} at={-12} size={74} variant="mask" maxWidth={848} lineHeight={1} />
      </div>
      <div style={{ position: "absolute", left: 16, top: 880, width: 868 }}>
        <div style={{ width: rule, height: 4, background: theme.color.accent }} />
        {s.subhead ? (
          <div
            data-doc-el="subhead"
            style={{ marginTop: 20, maxWidth: 818, fontFamily: theme.font.body, fontSize: 29, lineHeight: 1.4, color: alpha(theme.color.text, 90), opacity: interpolate(frame, [14, 28], [0, 1], CLAMP) }}
          >
            {s.subhead}
          </div>
        ) : null}
      </div>
    </VerticalSceneFrame>
  );
};

export const VIntro: SceneComponent = ({ scene, theme, localFrame: frame, duration, timeline, from, index }) => {
  const s = scene as IntroScene;
  return (
    <VerticalSceneFrame
      id={s.id}
      theme={theme}
      frame={frame}
      duration={duration}
      from={from}
      words={timeline.words}
      kicker={s.kicker}
      chapter={chapterLabel(index)}
      signature="grid"
      variant="split"
      transitionIn={s.transitionIn}
      transitionOut={s.transitionOut}
    >
      <Portrait scene={scene} theme={theme} frame={frame} duration={duration} box={MEDIA_BOX} move="driftUp" gid="FIG 02" />
      <div style={{ position: "absolute", left: 16, top: 48, width: 868 }}>
        <Headline text={s.question} theme={theme} frame={frame} fps={VERTICAL_FPS} at={6} size={66} variant="rise" maxWidth={848} lineHeight={1.02} />
      </div>
      <div style={{ position: "absolute", left: 16, top: 880, width: 868 }}>
        <div
          data-doc-el="context"
          style={{ paddingLeft: 18, borderLeft: `3px solid ${theme.color.accent}`, maxWidth: 828, fontFamily: theme.font.body, fontSize: 25, lineHeight: 1.45, color: alpha(theme.color.text, 90), opacity: interpolate(frame, [28, 44], [0, 1], CLAMP) }}
        >
          {s.context}
        </div>
        <div style={{ marginTop: 28, display: "flex", gap: 40 }}>
          {(s.facts ?? []).map((fact, i) => (
            <Stat key={fact.label} value={fact.value} label={fact.label} theme={theme} frame={frame} at={34 + i * 10} />
          ))}
        </div>
      </div>
    </VerticalSceneFrame>
  );
};

export const VTimeline: SceneComponent = ({ scene, theme, localFrame: frame, duration, timeline, from, index }) => {
  const s = scene as TimelineScene;
  const rail = ease(frame, 10, 40, 0, 460);
  return (
    <VerticalSceneFrame
      id={s.id}
      theme={theme}
      frame={frame}
      duration={duration}
      from={from}
      words={timeline.words}
      kicker={s.kicker}
      chapter={chapterLabel(index)}
      signature="rule"
      variant="deep"
      transitionIn={s.transitionIn}
      transitionOut={s.transitionOut}
    >
      <div style={{ position: "absolute", left: 16, top: 48, width: 868 }}>
        <Headline text={s.headline} theme={theme} frame={frame} fps={VERTICAL_FPS} at={4} size={58} variant="tracking" maxWidth={848} lineHeight={1.02} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 320, width: 900, height: 540 }}>
        <Portrait
          scene={scene}
          theme={theme}
          frame={frame}
          duration={duration}
          box={{ x: 610, y: 10, width: 260, height: 170 }}
          move="panLeft"
          gid="FIG 03"
        />
        <div style={{ position: "relative", paddingLeft: 42, width: 560 }}>
          <div style={{ position: "absolute", left: 10, top: 12, width: 2, height: rail, background: alpha(theme.color.accent, 70) }} />
          {s.events.map((event, i) => {
            const a = 18 + i * 14;
            const isDate = /^\d/.test(event.year);
            return (
              <div
                key={`${event.year}-${i}`}
                data-doc-el="timeline-event"
                style={{ position: "relative", paddingBottom: 28, opacity: interpolate(frame, [a, a + 12], [0, 1], CLAMP), transform: `translateY(${ease(frame, a, 16, 16, 0)}px)` }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: -42,
                    top: 10,
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: i === 0 ? theme.color.accent : theme.color.panel,
                    border: `2px solid ${theme.color.accent}`,
                  }}
                />
                <div style={{ fontFamily: theme.font.display, fontSize: isDate ? 44 : 38, fontWeight: 700, lineHeight: 0.95, color: theme.color.text }}>{event.year}</div>
                <div style={{ marginTop: 6, fontFamily: theme.font.body, fontSize: 30, fontWeight: 600, color: theme.color.accent }}>{event.label}</div>
                {event.detail ? <div style={{ marginTop: 6, maxWidth: 520, fontFamily: theme.font.body, fontSize: 29, lineHeight: 1.3, color: alpha(theme.color.text, 90) }}>{event.detail}</div> : null}
              </div>
            );
          })}
        </div>
      </div>
      <div
        data-doc-el="timeline-source"
        style={{ position: "absolute", left: 0, top: 900, fontFamily: theme.font.type, fontSize: 22, letterSpacing: 3, color: theme.color.muted, opacity: interpolate(frame, [40, 56], [0, 1], CLAMP) }}
      >
        FROM THE NARRATION ONLY
      </div>
    </VerticalSceneFrame>
  );
};

export const VMap: SceneComponent = ({ scene, theme, localFrame: frame, duration, timeline, from, index }) => {
  const s = scene as MapScene;
  const reveal = interpolate(frame, [8, 32], [0, 1], CLAMP);
  return (
    <VerticalSceneFrame
      id={s.id}
      theme={theme}
      frame={frame}
      duration={duration}
      from={from}
      words={timeline.words}
      kicker={s.kicker}
      chapter={chapterLabel(index)}
      signature="corner"
      variant="deep"
      transitionIn={s.transitionIn}
      transitionOut={s.transitionOut}
    >
      <div style={{ position: "absolute", left: 16, top: 48, width: 868, opacity: reveal }}>
        <div data-doc-el="map-region" style={{ fontFamily: theme.font.body, fontSize: 22, fontWeight: 600, letterSpacing: 5, textTransform: "uppercase", color: theme.color.accent }}>
          {s.region ?? "LOCATION"}
        </div>
        <div
          data-doc-el="map-place"
          style={{ marginTop: 14, fontFamily: theme.font.display, fontSize: 84, fontWeight: 700, lineHeight: 0.95, textTransform: "uppercase", color: theme.color.text }}
        >
          {s.place}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 320, width: 900, height: 540, opacity: reveal }}>
        <div data-doc-el="locator" style={{ position: "absolute", left: 0, top: 10, width: 400, height: 500 }}>
          <svg viewBox="0 0 440 500" width="100%" height="100%">
            <rect width="440" height="500" fill="none" stroke={alpha(theme.color.line, 60)} />
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx="220" cy="250" r={46 + i * 58} fill="none" stroke={alpha(theme.color.line, 45)} />
            ))}
            <circle cx="220" cy="250" r={9 + pulse(frame, 36) * 16} fill="none" stroke={theme.color.accent} strokeWidth={2} />
            <circle cx="220" cy="250" r={7} fill={theme.color.accent} />
            <line x1="266" y1="250" x2="440" y2="250" stroke={alpha(theme.color.accent, 70)} strokeWidth={3} />
          </svg>
        </div>
        <Portrait
          scene={scene}
          theme={theme}
          frame={frame}
          duration={duration}
          box={{ x: 430, y: 10, width: 440, height: 500 }}
          move="push"
          gid="FIG 04"
        />
      </div>
      {s.note ? (
        <div
          data-doc-el="map-note"
          style={{ position: "absolute", left: 16, top: 880, maxWidth: 828, padding: "16px 20px", borderLeft: `3px solid ${theme.color.signal}`, background: alpha(theme.color.void, 66), fontFamily: theme.font.body, fontSize: 30, lineHeight: 1.35, color: theme.color.text, opacity: interpolate(frame, [30, 46], [0, 1], CLAMP) }}
        >
          {s.note}
        </div>
      ) : null}
    </VerticalSceneFrame>
  );
};

export const VCharacter: SceneComponent = ({ scene, theme, localFrame: frame, duration, timeline, from, index }) => {
  const s = scene as CharacterScene;
  return (
    <VerticalSceneFrame
      id={s.id}
      theme={theme}
      frame={frame}
      duration={duration}
      from={from}
      words={timeline.words}
      kicker={s.kicker}
      chapter={chapterLabel(index)}
      signature="rail"
      variant="void"
      transitionIn={s.transitionIn}
      transitionOut={s.transitionOut}
    >
      <div style={{ position: "absolute", left: 16, top: 48, width: 868 }}>
        <div
          data-doc-el="character-name"
          style={{ fontFamily: theme.font.display, fontSize: 74, fontWeight: 700, lineHeight: 0.95, textTransform: "uppercase", color: theme.color.text, opacity: interpolate(frame, [4, 20], [0, 1], CLAMP), transform: `translateY(${ease(frame, 4, 18, 24, 0)}px)` }}
        >
          {s.name}
        </div>
        <div data-doc-el="character-role" style={{ marginTop: 16, fontFamily: theme.font.body, fontSize: 26, fontWeight: 600, color: theme.color.accent, opacity: interpolate(frame, [10, 26], [0, 1], CLAMP) }}>
          {s.role}
        </div>
        {s.years ? <div data-doc-el="character-years" style={{ marginTop: 8, fontFamily: theme.font.type, fontSize: 19, letterSpacing: 3, color: theme.color.muted }}>{s.years}</div> : null}
      </div>
      <Portrait scene={scene} theme={theme} frame={frame} duration={duration} box={MEDIA_BOX} move="driftUp" gid="FIG 05" />
      <div style={{ position: "absolute", left: 16, top: 880, width: 868 }}>
        <Bullets items={s.facts ?? []} theme={theme} frame={frame} at={18} fontSize={23} />
      </div>
    </VerticalSceneFrame>
  );
};

export const VEvidence: SceneComponent = ({ scene, theme, localFrame: frame, duration, timeline, from, index }) => {
  const s = scene as EvidenceScene;
  const data = asData(scene);
  const words = timeline.words ?? [];
  const lines = data.lines ?? [];
  const box = MEDIA_BOX;
  const absoluteTime = (from + frame) / VERTICAL_FPS;
  const findLine = (pattern: RegExp) => lines.findIndex((line) => pattern.test(line.toLowerCase()));
  const beatStart = (pattern: RegExp) => words.find((word) => pattern.test(word.word.toLowerCase()))?.start ?? null;
  const beats: { start: number | null; line: number }[] = [
    { start: beatStart(/chot|blood/), line: findLine(/blood/) },
    { start: beatStart(/ladai|struggle/), line: findLine(/struggle/) },
    { start: beatStart(/khaali|robbery/), line: findLine(/robbery/) },
    { start: beatStart(/notebook/), line: findLine(/notebook/) },
  ];
  let activeIndex: number | null = null;
  for (const beat of beats) {
    if (beat.line >= 0 && beat.start !== null && absoluteTime >= beat.start) activeIndex = beat.line;
  }
  const focusAt = Math.min(wordAt(words, from, duration, /notebook|note/, 42), Math.max(0, duration - 19));
  const focusProgress = interpolate(frame, [focusAt, focusAt + 18], [0, 1], CLAMP);
  const cropX = box.width * 0.42;
  const cropY = box.height * 0.42;

  return (
    <VerticalSceneFrame
      id={s.id}
      theme={theme}
      frame={frame}
      duration={duration}
      from={from}
      words={timeline.words}
      kicker={s.kicker}
      chapter={chapterLabel(index)}
      signature="corner"
      variant="deep"
      transitionIn={s.transitionIn}
      transitionOut={s.transitionOut}
    >
      <Portrait scene={scene} theme={theme} frame={frame} duration={duration} box={box} move="panLeft" gid="" />
      {data.image ? (
        <div
          data-doc-el="evidence-focus"
          data-doc-overflow-ok="true"
          style={{ position: "absolute", left: box.x + cropX, top: box.y + cropY, width: box.width - cropX, height: box.height - cropY, overflow: "hidden", opacity: focusProgress * 0.9 }}
        >
          <Img
            src={staticFile(data.image)}
            style={{ position: "absolute", left: -cropX, top: -cropY, width: box.width, height: box.height, objectFit: "contain", filter: "contrast(1.08) saturate(0.9)", transform: `scale(${(1 + focusProgress * 0.16).toFixed(3)})`, transformOrigin: "68% 78%" }}
          />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 16, top: 48, width: 868 }}>
        <div data-doc-el="exhibit" style={{ fontFamily: theme.font.type, fontSize: 18, letterSpacing: 4, color: theme.color.danger, opacity: interpolate(frame, [4, 16], [0, 1], CLAMP) }}>
          {s.exhibit}
        </div>
        <div style={{ marginTop: 10 }}>
          <Headline text={s.label} theme={theme} frame={frame} fps={VERTICAL_FPS} at={6} size={56} variant="mask" maxWidth={848} lineHeight={1.02} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 16, top: 880, width: 868 }}>
        {lines.length ? <Bullets items={lines} theme={theme} frame={frame} at={20} activeIndex={activeIndex} fontSize={26} gap={8} /> : null}
        {s.note ? (
          <div
            data-doc-el="evidence-note"
            style={{ marginTop: 16, maxWidth: 828, fontFamily: theme.font.body, fontSize: 24, lineHeight: 1.4, color: alpha(theme.color.text, 88), opacity: interpolate(frame, [36, 52], [0, 1], CLAMP) }}
          >
            {s.note}
          </div>
        ) : null}
      </div>
    </VerticalSceneFrame>
  );
};

const nodeColor = (node: BoardNode, theme: DocTheme) =>
  node.type === "person" ? theme.color.accent : node.type === "place" ? theme.color.signal : node.type === "event" ? theme.color.danger : theme.color.text;

export const VBoard: SceneComponent = ({ scene, theme, localFrame: frame, duration, timeline, from, index }) => {
  const s = scene as BoardScene;
  const data = asData(scene);
  const boardWidth = 840;
  const boardHeight = 500;
  const pos = (node: BoardNode) => ({ x: (node.x / 100) * boardWidth, y: (node.y / 100) * boardHeight });
  return (
    <VerticalSceneFrame
      id={s.id}
      theme={theme}
      frame={frame}
      duration={duration}
      from={from}
      words={timeline.words}
      kicker={s.kicker}
      chapter={chapterLabel(index)}
      signature="grid"
      variant="void"
      transitionIn={s.transitionIn}
      transitionOut={s.transitionOut}
    >
      <div style={{ position: "absolute", left: 16, top: 48, width: 868 }}>
        <Headline text={s.headline} theme={theme} frame={frame} fps={VERTICAL_FPS} at={-8} size={62} variant="mask" maxWidth={848} />
      </div>
      <div data-doc-el="board" style={{ position: "absolute", left: 30, top: 320, width: boardWidth, height: boardHeight }}>
        <svg width={boardWidth} height={boardHeight} style={{ position: "absolute", inset: 0 }}>
          {s.links.map(([fromId, toId], i) => {
            const a = s.nodes.find((node) => node.id === fromId);
            const b = s.nodes.find((node) => node.id === toId);
            if (!a || !b) return null;
            const pa = pos(a);
            const pb = pos(b);
            const progress = interpolate(frame, [-8 + i * 2, 10 + i * 2], [0, 1], CLAMP);
            return (
              <line key={`${fromId}-${toId}`} x1={pa.x + 150} y1={pa.y + 44} x2={pb.x + 150} y2={pb.y + 44} stroke={alpha(theme.color.accent, 34)} strokeWidth={3} strokeDasharray={1} pathLength={1} strokeDashoffset={1 - progress} />
            );
          })}
        </svg>
        {s.nodes.map((node, i) => {
          const a = -8 + i * 2;
          const p = pos(node);
          const color = nodeColor(node, theme);
          return (
            <div
              key={node.id}
              style={{
                position: "absolute",
                left: p.x,
                top: p.y,
                width: 300,
                minHeight: 88,
                padding: "12px 14px",
                background: i % 3 === 1 ? theme.color.paper : alpha(theme.color.panel, 96),
                color: i % 3 === 1 ? theme.color.ink : theme.color.text,
                borderTop: `4px solid ${color}`,
                boxShadow: `0 14px 30px ${alpha(theme.color.void, 55)}`,
                opacity: interpolate(frame, [a, a + 12], [0, 1], CLAMP),
                transform: `translateY(${ease(frame, a, 14, -18, 0)}px) rotate(${((i % 3) - 1) * 0.9}deg)`,
              }}
            >
              <div style={{ fontFamily: theme.font.type, fontSize: 18, letterSpacing: 2, textTransform: "uppercase", color }}>{node.type ?? "clue"}</div>
              <div style={{ fontFamily: theme.font.body, fontSize: 26, fontWeight: 600, lineHeight: 1.2, marginTop: 5 }}>{node.label}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 30, top: 880, width: 900, height: 200 }}>
        {data.image ? <PortraitStage src={data.image} theme={theme} frame={frame} duration={duration} box={{ x: 0, y: 0, width: 190, height: 200 }} label={data.imageLabel ?? "NOTEBOOK"} move="driftUp" gid="FIG 07A" /> : null}
        {data.imageB ? <PortraitStage src={data.imageB} theme={theme} frame={frame} duration={duration} box={{ x: 220, y: 0, width: 190, height: 200 }} label={data.imageLabelB ?? "METAL"} move="push" gid="FIG 07B" /> : null}
        {s.note ? (
          <div data-doc-el="board-note" style={{ position: "absolute", left: 400, top: 36, width: 460, fontFamily: theme.font.type, fontSize: 30, letterSpacing: 2, lineHeight: 1.35, color: theme.color.danger, opacity: interpolate(frame, [42, 56], [0, 1], CLAMP) }}>
            {s.note}
          </div>
        ) : null}
      </div>
    </VerticalSceneFrame>
  );
};

export const VExplanation: SceneComponent = ({ scene, theme, localFrame: frame, duration, timeline, from, index }) => {
  const s = scene as ExplanationScene;
  return (
    <VerticalSceneFrame
      id={s.id}
      theme={theme}
      frame={frame}
      duration={duration}
      from={from}
      words={timeline.words}
      kicker={s.kicker}
      chapter={chapterLabel(index)}
      signature="rule"
      variant="split"
      transitionIn={s.transitionIn}
      transitionOut={s.transitionOut}
    >
      <div style={{ position: "absolute", left: 16, top: 48, width: 868 }}>
        <Headline text={s.headline} theme={theme} frame={frame} fps={VERTICAL_FPS} at={4} size={54} variant="mask" maxWidth={848} lineHeight={1.02} />
      </div>
      <Portrait scene={scene} theme={theme} frame={frame} duration={duration} box={MEDIA_BOX} move="push" gid="FIG 08" />
      <div data-doc-el="steps" style={{ position: "absolute", left: 16, top: 880, width: 868, display: "flex", flexDirection: "column", gap: 12 }}>
        {s.steps.map((step, i) => {
          const a = 20 + i * 12;
          return (
            <div
              key={`${step.index}-${i}`}
              style={{ display: "flex", gap: 16, alignItems: "baseline", paddingBottom: 10, borderBottom: `1px solid ${alpha(theme.color.muted, 35)}`, opacity: interpolate(frame, [a, a + 12], [0, 1], CLAMP), transform: `translateY(${ease(frame, a, 14, 18, 0)}px)` }}
            >
              <span style={{ fontFamily: theme.font.display, fontSize: 40, fontWeight: 700, lineHeight: 0.9, color: alpha(theme.color.text, 32) }}>{step.index}</span>
              <span style={{ minWidth: 170, fontFamily: theme.font.display, fontSize: 29, fontWeight: 700, textTransform: "uppercase", color: theme.color.text }}>{step.title}</span>
              <span style={{ fontFamily: theme.font.body, fontSize: 22, lineHeight: 1.35, color: alpha(theme.color.text, 88) }}>{step.body}</span>
            </div>
          );
        })}
      </div>
    </VerticalSceneFrame>
  );
};

export const VConclusion: SceneComponent = ({ scene, theme, localFrame: frame, duration, timeline, from, index }) => {
  const s = scene as ConclusionScene;
  return (
    <VerticalSceneFrame
      id={s.id}
      theme={theme}
      frame={frame}
      duration={duration}
      from={from}
      words={timeline.words}
      kicker={s.kicker}
      chapter={chapterLabel(index)}
      signature="rail"
      variant="split"
      transitionIn={s.transitionIn}
      transitionOut={s.transitionOut}
    >
      <div style={{ position: "absolute", left: 16, top: 48, width: 868 }}>
        <Headline text={s.statement} theme={theme} frame={frame} fps={VERTICAL_FPS} at={8} size={66} variant="mask" maxWidth={848} lineHeight={1.02} />
      </div>
      <Portrait scene={scene} theme={theme} frame={frame} duration={duration} box={MEDIA_BOX} move="push" gid="FIG 11" />
      <div style={{ position: "absolute", left: 16, top: 880, width: 868 }}>
        <Bullets items={s.points ?? []} theme={theme} frame={frame} at={20} fontSize={23} />
        <div data-doc-el="record-note" style={{ marginTop: 18, fontFamily: theme.font.type, fontSize: 18, letterSpacing: 3, color: theme.color.muted }}>WHAT THE RECORD SHOWS</div>
      </div>
    </VerticalSceneFrame>
  );
};

export const VTransition: SceneComponent = ({ scene, theme, localFrame: frame, duration, timeline, from, index }) => {
  const s = scene as CinematicTransitionScene;
  const p = interpolate(frame, [0, duration - 1], [0, 1], CLAMP);
  const reveal = interpolate(frame, [0, 16], [0, 1], CLAMP);
  const exit = interpolate(frame, [duration - 16, duration], [1, 0], CLAMP);
  const haze = interpolate(p, [0, 1], [-28, 28], CLAMP);
  const glow = 0.1 + pulse(frame, 72) * 0.1;
  return (
    <VerticalSceneFrame id={s.id} theme={theme} frame={frame} duration={duration} from={from} words={timeline.words} kicker={s.kicker} chapter={chapterLabel(index)} signature="grid" variant="void">
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: "-8%", opacity: glow, transform: `translate3d(0, ${haze.toFixed(2)}px, 0)`, background: `radial-gradient(ellipse 40% 26% at 50% 48%, ${alpha(theme.color.signal, 34)}, transparent 72%)` }} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const offset = interpolate(p, [0, 1], [0, i % 2 === 0 ? 12 : -12], CLAMP);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: (i * 900) / 7 + offset,
                top: -200,
                width: 900 / 7 + 2,
                height: 1720,
                background: i % 2 === 0 ? alpha(theme.color.panel, 92) : alpha(theme.color.void, 92),
                transform: "skewY(-8deg)",
              }}
            />
          );
        })}
      </div>
      <div
        data-doc-el="transition-label"
        style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.min(reveal, exit), transform: `scale(${(0.985 + p * 0.015).toFixed(4)})` }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: theme.font.type, fontSize: 20, letterSpacing: 6, color: theme.color.accent }}>CASE FILE / UNRESOLVED</div>
          <div style={{ marginTop: 14, fontFamily: theme.font.display, fontSize: 104, fontWeight: 700, lineHeight: 0.95, textTransform: "uppercase", color: theme.color.text }}>
            {s.label ?? "Unsolved"}
          </div>
          <div style={{ width: 320 * p, height: 3, background: theme.color.accent, margin: "24px auto 0" }} />
        </div>
      </div>
    </VerticalSceneFrame>
  );
};

export const VRevelation: SceneComponent = ({ scene, theme, localFrame: frame, duration, timeline, from, index }) => {
  const s = scene as RevelationScene;
  const data = asData(scene);
  const stampAt = wordAt(timeline.words, from, duration, /spiritualists|ritual/, 42);
  const stamp = stampPose(frame, VERTICAL_FPS, stampAt);
  return (
    <VerticalSceneFrame
      id={s.id}
      theme={theme}
      frame={frame}
      duration={duration}
      from={from}
      words={timeline.words}
      kicker={s.kicker}
      chapter={chapterLabel(index)}
      signature="corner"
      variant="void"
      transitionIn={s.transitionIn}
      transitionOut={s.transitionOut}
    >
      <div style={{ position: "absolute", left: 16, top: 48, width: 868 }}>
        <Pill text="UNVERIFIED THEORY" theme={theme} frame={frame} danger />
        <div style={{ marginTop: 16 }}>
          <Headline text={s.headline} theme={theme} frame={frame} fps={VERTICAL_FPS} at={8} size={62} variant="stamp" maxWidth={848} lineHeight={1.02} />
        </div>
      </div>
      {data.image ? (
        <div
          data-doc-el="theory-visual"
          data-doc-overflow-ok="true"
          style={{ position: "absolute", left: MEDIA_BOX.x, top: MEDIA_BOX.y, width: MEDIA_BOX.width, height: MEDIA_BOX.height, overflow: "hidden", background: theme.color.deep, border: `1px solid ${alpha(theme.color.line, 90)}`, boxShadow: `0 38px 90px ${alpha(theme.color.void, 72)}` }}
        >
          <Img
            src={staticFile(data.image)}
            style={{ position: "absolute", inset: "-8%", width: "116%", height: "116%", objectFit: "cover", filter: "blur(26px) brightness(0.22) grayscale(0.85)", opacity: 0.5, transform: `scale(${(1 + pulse(frame, 72) * 0.03).toFixed(3)})` }}
          />
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 14%, ${alpha(theme.color.accent, 28)}, transparent 42%), linear-gradient(180deg, transparent 48%, ${alpha(theme.color.void, 88)})` }} />
          <div
            style={{ position: "absolute", left: "50%", top: 0, width: 480, height: "100%", transform: "translateX(-50%)", clipPath: "polygon(43% 0, 57% 0, 86% 100%, 14% 100%)", background: `linear-gradient(180deg, ${alpha(theme.color.signal, 24)}, transparent 82%)`, opacity: 0.55 + pulse(frame, 72) * 0.18 }}
          />
          <div style={{ position: "absolute", left: "50%", top: 60, width: 180, height: 180, transform: "translateX(-50%)", borderRadius: "50%", border: `1px solid ${alpha(theme.color.accent, 36)}`, opacity: 0.5 + pulse(frame, 72) * 0.2 }} />
          <div style={{ position: "absolute", left: 16, bottom: 16, padding: "8px 14px", background: alpha(theme.color.void, 86), borderLeft: `3px solid ${theme.color.accent}`, fontFamily: theme.font.type, fontSize: 21, letterSpacing: 2, color: theme.color.text }}>
            {data.imageLabel ?? "ILLUSTRATION / THEORY"}
          </div>
          <div style={{ position: "absolute", right: 14, top: 12, fontFamily: theme.font.type, fontSize: 16, letterSpacing: 2, color: alpha(theme.color.text, 55) }}>FIG 13</div>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 16, top: 880, width: 868 }}>
        {s.support ? (
          <div
            data-doc-el="theory-support"
            style={{ maxWidth: 838, fontFamily: theme.font.body, fontSize: 22, lineHeight: 1.4, color: alpha(theme.color.text, 88), opacity: interpolate(frame, [28, 44], [0, 1], CLAMP) }}
          >
            {s.support}
          </div>
        ) : null}
        <div
          data-doc-el="theory-stamp"
          style={{ marginTop: 28, display: "inline-block", transform: `rotate(-5deg) scale(${stamp.scale.toFixed(3)})`, opacity: stamp.opacity, padding: "9px 16px", border: `4px solid ${theme.color.danger}`, color: theme.color.danger, fontFamily: theme.font.display, fontSize: 30, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase" }}
        >
          {s.stamp ?? "THEORY / UNVERIFIED"}
        </div>
      </div>
    </VerticalSceneFrame>
  );
};

export const VOutro: SceneComponent = ({ scene, theme, localFrame: frame, duration, timeline, from, index }) => {
  const s = scene as OutroScene;
  const easeIn = { ...CLAMP, easing: EASE.enter };
  const mark = interpolate(frame, [0, 22], [0, 1], easeIn);
  const letters = interpolate(frame, [10, 30], [0, 1], easeIn);
  const text = interpolate(frame, [12, 30], [0, 1], easeIn);
  const cta = interpolate(frame, [24, 44], [0, 1], easeIn);
  const rule = interpolate(frame, [26, 46], [0, 260], easeIn);
  const echo = interpolate(frame, [8, 36], [0, 1], CLAMP);
  const glow = 40 + pulse(frame, 60) * 20;
  return (
    <VerticalSceneFrame id={s.id} theme={theme} frame={frame} duration={duration} from={from} words={timeline.words} kicker="STAY CURIOUS" chapter={chapterLabel(index)} signature="grid" variant="void" caption={false}>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", width: 900 }}>
          <div style={{ position: "relative", width: 128, height: 128, margin: "0 auto 36px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                position: "absolute",
                inset: -18,
                border: `1px solid ${alpha(theme.color.accent, 44)}`,
                opacity: (1 - echo) * 0.8,
                transform: `rotate(45deg) scale(${(0.88 + echo * 0.22).toFixed(3)})`,
              }}
            />
            <div
              style={{
                width: 108,
                height: 108,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: `3px solid ${theme.color.accent}`,
                opacity: mark,
                transform: `rotate(45deg) scale(${(0.82 + mark * 0.18).toFixed(3)})`,
                boxShadow: `0 0 ${glow.toFixed(1)}px ${alpha(theme.color.accent, 20)}`,
              }}
            >
              <div
                style={{
                  opacity: letters,
                  transform: `rotate(-45deg) scale(${(0.72 + letters * 0.28).toFixed(3)})`,
                  fontFamily: theme.font.display,
                  fontSize: 50,
                  fontWeight: 700,
                  color: theme.color.text,
                }}
              >
                {theme.channel.mark}
              </div>
            </div>
          </div>
          <div data-doc-el="outro-headline" style={{ opacity: text, transform: `translateY(${((1 - text) * 20).toFixed(1)}px)`, fontFamily: theme.font.display, fontSize: 76, fontWeight: 700, lineHeight: 1.02, textTransform: "uppercase", color: theme.color.text }}>
            Follow for more real cases
          </div>
          <div style={{ marginTop: 32, opacity: cta, transform: `translateY(${((1 - cta) * 14).toFixed(1)}px)` }}>
            <div style={{ width: rule, height: 3, background: theme.color.accent, margin: "0 auto 20px" }} />
            <div data-doc-el="outro-cta" style={{ fontFamily: theme.font.body, fontSize: 28, fontWeight: 600, color: theme.color.text }}>
              {s.cta ?? "That keep you up at night"}
            </div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: VERTICAL_SAFE.bottom + 24, textAlign: "center", fontFamily: theme.font.type, fontSize: 18, letterSpacing: 3, color: theme.color.muted }}>
        NARRATED CASE / END OF FILE
      </div>
    </VerticalSceneFrame>
  );
};
