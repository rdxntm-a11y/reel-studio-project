import { Img, interpolate, staticFile } from "remotion";
import { Headline } from "../../components/Headline";
import { CLAMP, ease } from "../../motion";
import { alpha, type DocTheme } from "../../theme";
import type { DocScene, SceneComponent } from "../../types";
import { PortraitStage } from "../lead-masks/PortraitStage";
import { MEDIA_BOX, VERTICAL_FPS } from "../lead-masks-vertical/geometry";
import { VerticalSceneFrame } from "../lead-masks-vertical/VerticalSceneFrame";
import { getCopy, getTiming, SCENE_VISUALS, type CiaSceneId, type Lang } from "./data";

type CiaScene = DocScene & { sceneId: CiaSceneId; lang: Lang };

const TOTAL = 7;
const chapterLabel = (i: number) => `${String(i + 1).padStart(2, "0")} / ${TOTAL}`;

const Badge: React.FC<{ text: string; theme: DocTheme; frame: number; tone?: "accent" | "danger" | "signal" }> = ({ text, theme, frame, tone = "accent" }) => {
  const color = tone === "danger" ? theme.color.danger : tone === "signal" ? theme.color.signal : theme.color.accent;
  return (
    <div
      data-doc-el="badge"
      style={{
        display: "inline-block",
        padding: "8px 14px",
        border: `1px solid ${alpha(color, 78)}`,
        background: alpha(theme.color.void, 58),
        color,
        fontFamily: theme.font.type,
        fontSize: 16,
        letterSpacing: 2.2,
        textTransform: "uppercase",
        opacity: interpolate(frame, [0, 12], [0, 1], CLAMP),
      }}
    >
      {text}
    </div>
  );
};

const LowerThird: React.FC<{ credit: string; theme: DocTheme; frame: number; imageLabel: string }> = ({ credit, theme, frame, imageLabel }) => (
  <div
    data-doc-el="lower-third"
    style={{
      position: "absolute",
      left: 16,
      top: 834,
      width: 868,
      opacity: interpolate(frame, [10, 24], [0, 1], CLAMP),
      transform: `translateY(${ease(frame, 10, 14, 10, 0)}px)`,
    }}
  >
    <div style={{ display: "inline-block", maxWidth: 820, padding: "10px 14px", background: alpha(theme.color.void, 72), borderLeft: `3px solid ${theme.color.accent}` }}>
      <div style={{ fontFamily: theme.font.body, fontSize: 18, fontWeight: 600, lineHeight: 1.25, color: theme.color.text }}>{imageLabel}</div>
      <div style={{ marginTop: 4, fontFamily: theme.font.type, fontSize: 13, lineHeight: 1.35, letterSpacing: 0.8, color: alpha(theme.color.muted, 95) }}>{credit}</div>
    </div>
  </div>
);

const sceneTone = (id: CiaSceneId): "accent" | "danger" | "signal" => {
  if (id === "critical_caveat") return "danger";
  if (id === "rebuke_close") return "signal";
  return "accent";
};

export const CiaSceneCard: SceneComponent = ({ scene, theme, localFrame: frame, duration, timeline, from, index }) => {
  const s = scene as CiaScene;
  const lang = s.lang ?? "hinglish";
  const copy = getCopy(lang).find((c) => c.scene_id === s.sceneId)!;
  const visual = SCENE_VISUALS.find((v) => v.scene_id === s.sceneId)!;
  const badge = copy.badge ?? visual.badge;
  const tone = sceneTone(s.sceneId);
  const bodyTop = 900;

  return (
    <VerticalSceneFrame
      id={s.id}
      theme={theme}
      frame={frame}
      duration={duration}
      from={from}
      words={timeline.words}
      kicker={copy.kicker}
      chapter={chapterLabel(index)}
      signature={index % 2 === 0 ? "rail" : "corner"}
      transitionOut={index === TOTAL - 1 ? "fade" : "slice"}
      transitionIn={index === 0 ? "fade" : undefined}
      variant="deep"
    >
      <PortraitStage
        src={visual.image}
        theme={theme}
        frame={frame}
        duration={duration}
        box={MEDIA_BOX}
        label={visual.imageLabel}
        move={visual.move}
        tone={s.sceneId === "critical_caveat" ? "cold" : "normal"}
        gid={`FIG 0${index + 1}`}
      />

      <div style={{ position: "absolute", left: 16, top: 48, width: 868 }}>
        {badge ? <Badge text={badge} theme={theme} frame={frame} tone={tone} /> : null}
        <div style={{ marginTop: badge ? 14 : 0 }}>
          <Headline
            text={copy.headline}
            theme={theme}
            frame={frame}
            fps={VERTICAL_FPS}
            at={badge ? 4 : -8}
            size={s.sceneId === "hook" ? 72 : 60}
            variant="mask"
            maxWidth={848}
            lineHeight={1.02}
          />
        </div>
      </div>

      <LowerThird credit={visual.credit} imageLabel={visual.imageLabel} theme={theme} frame={frame} />

      <div style={{ position: "absolute", left: 16, top: bodyTop, width: 868 }}>
        <div style={{ width: ease(frame, 8, 20, 0, 220), height: 4, background: tone === "danger" ? theme.color.danger : theme.color.accent }} />
        <div
          data-doc-el="body"
          style={{
            marginTop: 18,
            maxWidth: 830,
            padding: "14px 18px",
            borderLeft: `3px solid ${alpha(tone === "danger" ? theme.color.danger : theme.color.accent, 80)}`,
            background: alpha(theme.color.void, 44),
            fontFamily: theme.font.body,
            fontSize: 28,
            lineHeight: 1.42,
            color: alpha(theme.color.text, 94),
            opacity: interpolate(frame, [16, 30], [0, 1], CLAMP),
            transform: `translateY(${ease(frame, 16, 16, 16, 0)}px)`,
          }}
        >
          {copy.body}
        </div>
        <div
          data-doc-el="source-note"
          style={{
            marginTop: 14,
            fontFamily: theme.font.type,
            fontSize: 15,
            letterSpacing: 2,
            color: alpha(theme.color.muted, 92),
            opacity: interpolate(frame, [24, 36], [0, 1], CLAMP),
          }}
        >
          SOURCE: U.S. HOUSE OVERSIGHT TASK FORCE — “WHAT WE KNOW NOW” (NOV 30, 2026)
        </div>
      </div>
    </VerticalSceneFrame>
  );
};

export const buildCiaScenes = (lang: Lang) => {
  const timing = getTiming(lang);
  return timing.scenes.map((t) => ({
    sceneId: t.scene_id as CiaSceneId,
    lang,
    id: `${lang}-${t.scene_id}`,
    kind: "hook" as const, // component is overridden in timeline rendering; kind only needs a valid key
    durationInFrames: t.durationInFrames,
    from: t.startFrame,
  }));
};
