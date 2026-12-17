import type { CSSProperties, ReactNode } from "react";
import { Easing, Img, interpolate, staticFile } from "remotion";
import { Headline } from "../../components/Headline";
import { CLAMP, clamp01, ease, stampPose } from "../../motion";
import { alpha, type DocTheme } from "../../theme";
import type { DocScene, SceneComponent } from "../../types";
import { MEDIA_BOX, VERTICAL_FPS } from "../lead-masks-vertical/geometry";
import { VerticalSceneFrame } from "../lead-masks-vertical/VerticalSceneFrame";
import { CIA_BEATS, getCopy, getTiming, SCENE_VISUALS, type CiaSceneId, type Lang } from "./data";

type CiaScene = DocScene & { sceneId: CiaSceneId; lang: Lang };

const TOTAL = 7;
const chapterLabel = (i: number) => `${String(i + 1).padStart(2, "0")} / ${TOTAL}`;

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
const EASE_POP = Easing.bezier(0.34, 1.56, 0.64, 1);

const riseIn = (frame: number, at: number, length = 14) =>
  interpolate(frame, [at, at + Math.max(1, length)], [0, 1], { ...CLAMP, easing: EASE_OUT });

const popIn = (frame: number, at: number, length = 14) =>
  interpolate(frame, [at, at + Math.max(1, length)], [0, 1], { ...CLAMP, easing: EASE_POP });

const toneColor = (theme: DocTheme, tone: "accent" | "danger" | "signal") =>
  tone === "danger" ? theme.color.danger : tone === "signal" ? theme.color.signal : theme.color.accent;

const Badge: React.FC<{ text: string; theme: DocTheme; frame: number; tone?: "accent" | "danger" | "signal" }> = ({ text, theme, frame, tone = "accent" }) => {
  const color = toneColor(theme, tone);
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

const AttributionBar: React.FC<{
  imageLabel: string;
  credit: string;
  theme: DocTheme;
  frame: number;
  revealAt?: number;
  revealFrames?: number;
}> = ({ imageLabel, credit, theme, frame, revealAt = 8, revealFrames = 14 }) => {
  const p = riseIn(frame, revealAt, revealFrames);
  return (
    <div
      data-doc-el="attribution"
      style={{
        position: "absolute",
        left: 16,
        top: 870,
        width: 868,
        opacity: p,
        transform: `translateY(${((1 - p) * 8).toFixed(2)}px)`,
      }}
    >
      <div
        style={{
          display: "inline-block",
          maxWidth: 868,
          padding: "8px 12px",
          background: alpha(theme.color.void, 76),
          borderLeft: `3px solid ${theme.color.accent}`,
        }}
      >
        <div style={{ fontFamily: theme.font.body, fontSize: 19, fontWeight: 600, lineHeight: 1.22, color: theme.color.text }}>{imageLabel}</div>
        <div style={{ marginTop: 3, fontFamily: theme.font.type, fontSize: 15, lineHeight: 1.32, letterSpacing: 0.7, color: alpha(theme.color.text, 86) }}>{credit}</div>
      </div>
    </div>
  );
};

const ArchivalPhoto: React.FC<{
  src: string;
  theme: DocTheme;
  frame: number;
  duration: number;
  drift: "in" | "out";
  gid: string;
  children?: ReactNode;
}> = ({ src, theme, frame, duration, drift, gid, children }) => {
  const p = interpolate(frame, [0, Math.max(1, duration - 1)], [0, 1], { ...CLAMP, easing: EASE_IN_OUT });
  const scale = drift === "in" ? 1 + 0.07 * p : 1.07 - 0.07 * p;

  return (
    <div
      data-doc-el="archival-photo"
      data-doc-overflow-ok="true"
      style={{
        position: "absolute",
        left: MEDIA_BOX.x,
        top: MEDIA_BOX.y,
        width: MEDIA_BOX.width,
        height: MEDIA_BOX.height,
        overflow: "hidden",
        background: theme.color.deep,
        border: `1px solid ${alpha(theme.color.line, 90)}`,
        boxShadow: `0 38px 90px ${alpha(theme.color.void, 72)}`,
      }}
    >
      <div style={{ position: "absolute", inset: "-12%", transform: `scale(${scale.toFixed(4)})` }}>
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(26px) brightness(0.38) saturate(0.55)",
          }}
        />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${scale.toFixed(4)})` }}>
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            filter: "contrast(1.08) saturate(0.82) sepia(0.06)",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `linear-gradient(180deg, transparent 58%, ${alpha(theme.color.void, 82)})`,
        }}
      />
      <div style={{ position: "absolute", left: 0, top: 0, width: 110, height: 3, background: theme.color.accent, opacity: 0.85 }} />
      <div
        style={{
          position: "absolute",
          right: 14,
          top: 12,
          fontFamily: theme.font.type,
          fontSize: 16,
          letterSpacing: 2,
          color: alpha(theme.color.text, 60),
        }}
      >
        {gid.toUpperCase()}
      </div>
      {children}
    </div>
  );
};

const CalloutChip: React.FC<{
  at: number;
  frame: number;
  theme: DocTheme;
  text: string;
  sub?: string;
  tone?: "accent" | "danger" | "signal";
  style?: CSSProperties;
  dataName?: string;
}> = ({ at, frame, theme, text, sub, tone = "accent", style, dataName = "callout" }) => {
  if (frame < at) return null;
  const p = popIn(frame, at, 14);
  const o = riseIn(frame, at, 8);
  const color = toneColor(theme, tone);
  return (
    <div
      data-doc-el={dataName}
      style={{
        position: "absolute",
        padding: "9px 13px",
        background: alpha(theme.color.void, 88),
        borderLeft: `4px solid ${color}`,
        boxShadow: `0 12px 30px ${alpha(theme.color.void, 60)}`,
        opacity: o,
        transform: `translateY(${((1 - clamp01(p)) * 16).toFixed(2)}px) scale(${(0.9 + clamp01(p) * 0.1).toFixed(3)})`,
        transformOrigin: "left center",
        ...style,
      }}
    >
      <div style={{ fontFamily: theme.font.body, fontWeight: 700, fontSize: 20, lineHeight: 1.2, letterSpacing: 0.3, color: theme.color.text }}>{text}</div>
      {sub ? (
        <div style={{ marginTop: 4, fontFamily: theme.font.type, fontSize: 13, lineHeight: 1.3, letterSpacing: 1.2, color: alpha(theme.color.text, 74) }}>{sub}</div>
      ) : null}
    </div>
  );
};

const Stamp: React.FC<{
  at: number;
  frame: number;
  theme: DocTheme;
  lines: string[];
  tone?: "danger" | "signal" | "accent";
  style?: CSSProperties;
  rotate?: number;
  dataName?: string;
}> = ({ at, frame, theme, lines, tone = "danger", style, rotate = -4, dataName = "stamp" }) => {
  if (frame < at) return null;
  const pose = stampPose(frame, VERTICAL_FPS, at);
  const color = toneColor(theme, tone);
  return (
    <div
      data-doc-el={dataName}
      style={{
        position: "absolute",
        padding: "10px 16px",
        border: `4px solid ${color}`,
        outline: `1px solid ${alpha(color, 55)}`,
        outlineOffset: 3,
        background: alpha(theme.color.void, 80),
        color,
        textAlign: "center",
        fontFamily: theme.font.display,
        fontWeight: 700,
        textTransform: "uppercase",
        opacity: pose.opacity,
        transform: `translateX(${pose.shake.toFixed(2)}px) rotate(${rotate}deg) scale(${pose.scale.toFixed(3)})`,
        boxShadow: `0 12px 30px ${alpha(theme.color.void, 55)}`,
        ...style,
      }}
    >
      {lines.map((line, index) => (
        <div
          key={line}
          style={{
            fontFamily: index === 0 ? theme.font.display : theme.font.type,
            fontSize: index === 0 ? 24 : 14,
            lineHeight: 1.15,
            letterSpacing: index === 0 ? 1.6 : 1.8,
            fontWeight: 700,
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
};

const PullQuoteCard: React.FC<{ at: number; frame: number; theme: DocTheme; lang: Lang }> = ({ at, frame, theme, lang }) => {
  if (frame < at) return null;
  const p = riseIn(frame, at, 16);
  const quote = lang === "en" ? "The agency knew — investigators were not given the full picture." : "Agency jo jaanti thi, poori picture investigators ko nahi di.";
  return (
    <div
      data-doc-el="pull-quote"
      style={{
        position: "absolute",
        left: 20,
        bottom: 20,
        width: MEDIA_BOX.width - 40,
        padding: "14px 18px",
        background: alpha(theme.color.void, 88),
        borderLeft: `4px solid ${theme.color.accent}`,
        boxShadow: `0 18px 44px ${alpha(theme.color.void, 66)}`,
        opacity: p,
        transform: `translateY(${((1 - p) * 24).toFixed(2)}px)`,
      }}
    >
      <div
        style={{
          fontFamily: theme.font.type,
          fontSize: 15,
          lineHeight: 1.2,
          letterSpacing: 2,
          color: theme.color.accent,
          textTransform: "uppercase",
        }}
      >
        KEY CONTRADICTION — REPORT ALLEGATION
      </div>
      <div style={{ marginTop: 8, fontFamily: theme.font.body, fontWeight: 600, fontSize: 27, lineHeight: 1.24, color: theme.color.text }}>“{quote}”</div>
      <div
        style={{
          marginTop: 8,
          fontFamily: theme.font.type,
          fontSize: 14,
          lineHeight: 1.3,
          letterSpacing: 0.8,
          color: alpha(theme.color.text, 68),
          textTransform: "uppercase",
        }}
      >
        — Report allegation (paraphrased)
      </div>
    </div>
  );
};

const DossierTimelineGraphic: React.FC<{ frame: number; theme: DocTheme }> = ({ frame, theme }) => {
  const beats = CIA_BEATS.joannides_role;
  const headerP = riseIn(frame, beats.header, 14);
  const node1O = frame >= beats.node1 ? riseIn(frame, beats.node1, 8) : 0;
  const node1P = frame >= beats.node1 ? popIn(frame, beats.node1, 16) : 0;
  const node2O = frame >= beats.node2 ? riseIn(frame, beats.node2, 8) : 0;
  const node2P = frame >= beats.node2 ? popIn(frame, beats.node2, 16) : 0;
  const linkP = interpolate(frame, [beats.node1 + 28, beats.node2], [0, 1], { ...CLAMP, easing: EASE_IN_OUT });
  const arrowTip = 146 * linkP;
  const arrowBase = 132 * linkP;

  const nodeStyle = (left: number, accent: string, p: number, o: number): CSSProperties => ({
    position: "absolute",
    left,
    top: 166,
    width: 300,
    height: 164,
    padding: "14px 16px",
    background: alpha(theme.color.void, 74),
    border: `1px solid ${alpha(theme.color.line, 90)}`,
    borderTop: `3px solid ${accent}`,
    boxShadow: `0 16px 38px ${alpha(theme.color.void, 52)}`,
    opacity: o,
    transform: `translateY(${((1 - clamp01(p)) * 18).toFixed(2)}px) scale(${(0.94 + clamp01(p) * 0.06).toFixed(3)})`,
    transformOrigin: "left bottom",
  });

  return (
    <div
      data-doc-el="timeline-graphic"
      data-doc-overflow-ok="true"
      style={{
        position: "absolute",
        left: MEDIA_BOX.x,
        top: MEDIA_BOX.y,
        width: MEDIA_BOX.width,
        height: MEDIA_BOX.height,
        overflow: "hidden",
        background: `linear-gradient(155deg, ${alpha(theme.color.deep, 96)}, ${alpha(theme.color.void, 98)})`,
        border: `1px solid ${alpha(theme.color.line, 90)}`,
        boxShadow: `0 38px 90px ${alpha(theme.color.void, 72)}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `repeating-linear-gradient(0deg, ${alpha(theme.color.line, 12)} 0 1px, transparent 1px 44px), repeating-linear-gradient(90deg, ${alpha(theme.color.line, 10)} 0 1px, transparent 1px 44px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 26,
          top: 22,
          opacity: headerP,
          transform: `translateY(${((1 - headerP) * 12).toFixed(2)}px)`,
        }}
      >
        <div style={{ fontFamily: theme.font.type, fontSize: 13, letterSpacing: 2.2, color: theme.color.accent }}>PERSONNEL FILE</div>
        <div style={{ marginTop: 4, fontFamily: theme.font.display, fontSize: 42, fontWeight: 700, lineHeight: 1.0, color: theme.color.text }}>GEORGE JOANNIDES</div>
        <div style={{ marginTop: 5, fontFamily: theme.font.type, fontSize: 15, letterSpacing: 2, color: alpha(theme.color.text, 68) }}>CIA OFFICER</div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 26,
          top: 24,
          fontFamily: theme.font.type,
          fontSize: 13,
          letterSpacing: 1.8,
          color: alpha(theme.color.text, 54),
        }}
      >
        FIG 05 / TIMELINE
      </div>

      <div style={nodeStyle(34, theme.color.accent, node1P, node1O)}>
        <div style={{ fontFamily: theme.font.display, fontSize: 44, fontWeight: 700, lineHeight: 0.95, color: theme.color.accent }}>1963</div>
        <div style={{ marginTop: 8, fontFamily: theme.font.display, fontSize: 21, fontWeight: 700, lineHeight: 1.08, color: theme.color.text }}>ANTI-CASTRO OPERATIONS</div>
        <div style={{ marginTop: 8, fontFamily: theme.font.type, fontSize: 13, lineHeight: 1.32, letterSpacing: 0.6, color: alpha(theme.color.text, 68) }}>CIA OFFICER</div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 344,
          top: 218,
          width: 156,
          textAlign: "center",
          fontFamily: theme.font.type,
          fontSize: 12,
          letterSpacing: 2,
          color: alpha(theme.color.text, 56),
          opacity: linkP,
        }}
      >
        LATER
      </div>
      <svg width={156} height={32} style={{ position: "absolute", left: 342, top: 244, overflow: "visible", opacity: frame >= beats.node1 + 20 ? 1 : 0 }}>
        <line x1={4} y1={16} x2={4 + 136 * linkP} y2={16} stroke={theme.color.accent} strokeWidth={3} strokeLinecap="round" />
        {linkP > 0.1 ? (
          <polygon
            points={`${4 + arrowTip},16 ${4 + arrowBase},10 ${4 + arrowBase},22`}
            fill={theme.color.accent}
            opacity={clamp01((linkP - 0.75) / 0.25)}
          />
        ) : null}
      </svg>

      <div style={nodeStyle(506, theme.color.signal, node2P, node2O)}>
        <div style={{ fontFamily: theme.font.display, fontSize: 44, fontWeight: 700, lineHeight: 0.95, color: theme.color.signal }}>1978</div>
        <div style={{ marginTop: 8, fontFamily: theme.font.display, fontSize: 21, fontWeight: 700, lineHeight: 1.08, color: theme.color.text }}>APPOINTED HSCA CIA LIAISON</div>
        <div style={{ marginTop: 8, fontFamily: theme.font.type, fontSize: 13, lineHeight: 1.32, letterSpacing: 0.6, color: alpha(theme.color.text, 68) }}>
          HOUSE SELECT COMMITTEE ON ASSASSINATIONS
        </div>
      </div>

      <CalloutChip
        at={beats.conflict}
        frame={frame}
        theme={theme}
        text="CONFLICT OF INTEREST"
        sub="PRIOR ROLE CONCEALED • INVESTIGATORS OBSTRUCTED"
        tone="danger"
        style={{ left: 34, top: 356, maxWidth: 420 }}
      />
      <Stamp
        at={beats.stamp}
        frame={frame}
        theme={theme}
        lines={["RECORDS WITHHELD", "MISLEADING BRIEFINGS"]}
        tone="danger"
        rotate={-5}
        style={{ right: 34, top: 382 }}
      />
      <div
        style={{
          position: "absolute",
          left: 26,
          bottom: 14,
          fontFamily: theme.font.type,
          fontSize: 12,
          letterSpacing: 1.4,
          color: alpha(theme.color.text, 46),
        }}
      >
        REPORT ALLEGATIONS — HOUSE OVERSIGHT TASK FORCE (2026)
      </div>
    </div>
  );
};

const CaveatCard: React.FC<{ frame: number; theme: DocTheme; lang: Lang; backdropCredit?: string }> = ({ frame, theme, lang, backdropCredit }) => {
  const beats = CIA_BEATS.critical_caveat;
  const cardO = interpolate(frame, [0, 10], [0.45, 1], CLAMP);
  const beat1O = frame >= beats.caveat ? riseIn(frame, beats.caveat, 10) : 0;
  const proofO = frame >= beats.proof ? riseIn(frame, beats.proof, 12) : 0;
  const beat2O = frame >= beats.context ? riseIn(frame, beats.context, 12) : 0;
  const rows = ["CONCEALMENT OF ROLE", "WITHHELD FILES", "MISLEADING CONGRESS"];

  return (
    <div
      data-doc-el="caveat-card"
      data-doc-overflow-ok="true"
      style={{
        position: "absolute",
        left: MEDIA_BOX.x,
        top: MEDIA_BOX.y,
        width: MEDIA_BOX.width,
        height: MEDIA_BOX.height,
        overflow: "hidden",
        opacity: cardO,
        background: alpha(theme.color.void, 88),
        border: `1px solid ${alpha(theme.color.line, 95)}`,
        borderTop: `3px solid ${theme.color.danger}`,
        boxShadow: `0 38px 90px ${alpha(theme.color.void, 72)}`,
      }}
    >
      <div style={{ position: "absolute", left: 26, right: 26, top: 22 }}>
        {frame >= beats.caveat ? (
          <div style={{ opacity: beat1O, transform: `translateY(${((1 - beat1O) * 14).toFixed(2)}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 10, height: 10, background: theme.color.danger, transform: "rotate(45deg)" }} />
              <div style={{ fontFamily: theme.font.type, fontSize: 15, letterSpacing: 2.2, color: theme.color.danger, textTransform: "uppercase" }}>
                {lang === "en" ? "KEY POINT" : "ZAROORI BAAT"}
              </div>
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: theme.font.display,
                fontSize: 34,
                fontWeight: 700,
                lineHeight: 1.02,
                color: theme.color.text,
                textTransform: "uppercase",
              }}
            >
              WHAT THIS REPORT DOES NOT PROVE
            </div>
          </div>
        ) : null}

        {frame >= beats.proof ? (
          <div
            style={{
              marginTop: 14,
              padding: "12px 14px",
              border: `1px solid ${alpha(theme.color.danger, 72)}`,
              background: alpha(theme.color.danger, 10),
              opacity: proofO,
              transform: `translateY(${((1 - proofO) * 14).toFixed(2)}px)`,
            }}
          >
            <div style={{ fontFamily: theme.font.display, fontSize: 24, fontWeight: 700, lineHeight: 1.05, letterSpacing: 0.8, color: theme.color.danger }}>
              NO DIRECT PROOF
            </div>
            <div style={{ marginTop: 4, fontFamily: theme.font.body, fontSize: 19, fontWeight: 600, lineHeight: 1.25, color: theme.color.text }}>
              CIA ordered the assassination
            </div>
            <div style={{ marginTop: 4, fontFamily: theme.font.type, fontSize: 13, lineHeight: 1.3, letterSpacing: 0.5, color: alpha(theme.color.text, 72) }}>
              {lang === "en" ? "This is the report's own caveat." : "Yeh report ka apna caveat hai."}
            </div>
          </div>
        ) : null}

        {frame >= beats.context ? (
          <div style={{ marginTop: 16, opacity: beat2O, transform: `translateY(${((1 - beat2O) * 14).toFixed(2)}px)` }}>
            <div style={{ fontFamily: theme.font.display, fontSize: 26, fontWeight: 700, lineHeight: 1.05, color: theme.color.signal, textTransform: "uppercase" }}>
              WHAT IS DOCUMENTED
            </div>
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
              {rows.map((row, i) => {
                const at = beats.context + i * 6;
                const p = frame >= at ? riseIn(frame, at, 10) : 0;
                return (
                  <div
                    key={row}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      opacity: p,
                      transform: `translateX(${((1 - p) * 12).toFixed(2)}px)`,
                    }}
                  >
                    <div style={{ width: 8, height: 8, background: theme.color.accent, transform: "rotate(45deg)", flexShrink: 0 }} />
                    <div
                      style={{
                        fontFamily: theme.font.body,
                        fontWeight: 600,
                        fontSize: 18,
                        lineHeight: 1.25,
                        letterSpacing: 0.3,
                        color: alpha(theme.color.text, 92),
                        textTransform: "uppercase",
                      }}
                    >
                      {row}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
      {backdropCredit ? (
        <div
          style={{
            position: "absolute",
            left: 26,
            bottom: 12,
            fontFamily: theme.font.type,
            fontSize: 11,
            letterSpacing: 0.5,
            color: alpha(theme.color.text, 46),
          }}
        >
          {backdropCredit}
        </div>
      ) : null}
    </div>
  );
};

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
  const hasAttributionBar = Boolean(visual.image && visual.imageLabel && visual.credit);
  const bodyTop = hasAttributionBar ? 950 : 900;
  const gid = `FIG 0${index + 1}`;

  let visualNode: ReactNode = null;
  let attribution: { imageLabel: string; credit: string; frame: number; revealAt: number; revealFrames: number } | null = null;

  if (visual.image && visual.imageLabel && visual.credit) {
    attribution = { imageLabel: visual.imageLabel, credit: visual.credit, frame, revealAt: 8, revealFrames: 14 };
  }

  if (s.sceneId === "joannides_role") {
    visualNode = <DossierTimelineGraphic frame={frame} theme={theme} />;
  } else if (s.sceneId === "critical_caveat") {
    visualNode = <CaveatCard frame={frame} theme={theme} lang={lang} backdropCredit={visual.credit} />;
  } else if (s.sceneId === "pre_1963_file" && visual.image && visual.secondaryImage) {
    const cut = CIA_BEATS.pre_1963_file.cut;
    const firstBeat = frame < cut;
    const beatFrame = firstBeat ? frame : frame - cut;
    const beatDuration = firstBeat ? cut : duration - cut;
    const src = firstBeat ? visual.image : visual.secondaryImage;
    const imageLabel = firstBeat ? visual.imageLabel! : visual.secondaryImageLabel!;
    const credit = firstBeat ? visual.credit! : visual.secondaryCredit!;
    const flash = firstBeat ? 0 : interpolate(frame, [cut, cut + 2, cut + 8], [0, 0.55, 0], CLAMP);
    attribution = {
      imageLabel,
      credit,
      frame: firstBeat ? frame : frame - cut,
      revealAt: firstBeat ? 8 : 1,
      revealFrames: firstBeat ? 14 : 5,
    };

    visualNode = (
      <>
        <ArchivalPhoto src={src} theme={theme} frame={beatFrame} duration={beatDuration} drift={firstBeat ? "in" : "out"} gid={gid}>
          <CalloutChip
            at={CIA_BEATS.pre_1963_file.chip1}
            frame={frame}
            theme={theme}
            text="1959–1963"
            sub="PRE-ASSASSINATION INTEREST"
            style={{ left: 24, bottom: 84 }}
          />
          <CalloutChip
            at={CIA_BEATS.pre_1963_file.chip2}
            frame={frame}
            theme={theme}
            text="20+ CIA EMPLOYEES / OFFICIALS"
            sub="DRAFTED OR SIGNED OSWALD REPORTS"
            style={{ left: 24, bottom: 14 }}
          />
          {flash > 0 ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: alpha(theme.color.paper, 70),
                opacity: flash,
                pointerEvents: "none",
              }}
            />
          ) : null}
        </ArchivalPhoto>
      </>
    );
  } else if (visual.image) {
    const drift = s.sceneId === "official_basis" || s.sceneId === "rebuke_close" ? "out" : "in";
    visualNode = (
      <ArchivalPhoto src={visual.image} theme={theme} frame={frame} duration={duration} drift={drift} gid={gid}>
        {s.sceneId === "official_basis" ? (
          <>
            <CalloutChip
              at={CIA_BEATS.official_basis.callout1}
              frame={frame}
              theme={theme}
              text="US HOUSE OVERSIGHT TASK FORCE"
              style={{ left: 24, bottom: 68, maxWidth: 560 }}
            />
            <CalloutChip
              at={CIA_BEATS.official_basis.callout2}
              frame={frame}
              theme={theme}
              text="“WHAT WE KNOW NOW” • 30 NOV 2026"
              style={{ left: 24, bottom: 14, maxWidth: 560 }}
            />
          </>
        ) : null}
        {s.sceneId === "misleading_accounts" ? (
          <>
            <PullQuoteCard at={CIA_BEATS.misleading_accounts.pullQuote} frame={frame} theme={theme} lang={lang} />
            <Stamp
              at={CIA_BEATS.misleading_accounts.allegation}
              frame={frame}
              theme={theme}
              lines={["REPORT ALLEGATION", "NOT AN ESTABLISHED FACT"]}
              tone="danger"
              rotate={-4}
              style={{ right: 20, top: 18 }}
            />
          </>
        ) : null}
        {s.sceneId === "rebuke_close" ? (
          <>
            <CalloutChip
              at={CIA_BEATS.rebuke_close.callout}
              frame={frame}
              theme={theme}
              text="THE RECOMMENDATION"
              sub="CONGRESS → CIA REBUKE"
              tone="signal"
              style={{ left: 24, bottom: 18, maxWidth: 520 }}
            />
            <Stamp
              at={CIA_BEATS.rebuke_close.stamp}
              frame={frame}
              theme={theme}
              lines={["ACCOUNTABILITY", "PUBLIC TRUST AT STAKE"]}
              tone="signal"
              rotate={-4}
              style={{ right: 20, top: 18 }}
            />
          </>
        ) : null}
      </ArchivalPhoto>
    );
  } else {
    visualNode = null;
  }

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
      backgroundImage={s.sceneId === "critical_caveat" ? visual.backdropImage : undefined}
      imageBrightness={0.12}
      scrim={s.sceneId === "critical_caveat"}
      scrimStrength={0.5}
    >
      {visualNode}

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

      {attribution ? (
        <AttributionBar
          imageLabel={attribution.imageLabel}
          credit={attribution.credit}
          theme={theme}
          frame={attribution.frame}
          revealAt={attribution.revealAt}
          revealFrames={attribution.revealFrames}
        />
      ) : null}

      <div style={{ position: "absolute", left: 16, top: bodyTop, width: 868 }}>
        <div style={{ width: ease(frame, 8, 20, 0, 220), height: 4, background: tone === "danger" ? theme.color.danger : tone === "signal" ? theme.color.signal : theme.color.accent }} />
        <div
          data-doc-el="body"
          style={{
            marginTop: 18,
            maxWidth: 830,
            padding: "14px 18px",
            borderLeft: `3px solid ${alpha(toneColor(theme, tone), 80)}`,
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
            marginTop: 12,
            fontFamily: theme.font.type,
            fontSize: 18,
            lineHeight: 1.3,
            letterSpacing: 1.8,
            color: alpha(theme.color.text, 88),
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
