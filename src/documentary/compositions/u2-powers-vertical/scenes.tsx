import { Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Headline } from "../../components/Headline";
import { CLAMP } from "../../motion";
import { alpha, type DocTheme } from "../../theme";
import type { DocScene, SceneComponent } from "../../types";
import { VERTICAL_FPS } from "../lead-masks-vertical/geometry";
import { VerticalSceneFrame } from "../lead-masks-vertical/VerticalSceneFrame";
import { getCopy, getVisual, type U2SceneId } from "./data";

type U2Scene = DocScene & { sceneId: U2SceneId };

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_IN = Easing.bezier(0.65, 0, 0.35, 1);
const rise = (frame: number, at: number, len = 14) => interpolate(frame, [at, at + len], [0, 1], { ...CLAMP, easing: EASE_OUT });

const PhotoCard: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  frame: number;
  duration: number;
  label?: string;
  credit?: string;
  theme: DocTheme;
  fit?: "cover" | "contain";
  tone?: "photo" | "doc";
  badge?: string;
  revealAt?: number;
  labelSize?: number;
  creditSize?: number;
  pad?: number;
}> = ({ src, x, y, w, h, frame, duration, label, credit, theme, fit = "cover", tone = "photo", badge, revealAt = 0, labelSize = 17, creditSize = 12, pad = 0 }) => {
  const p = interpolate(frame, [0, Math.max(1, duration - 1)], [0, 1], { ...CLAMP, easing: EASE_IN });
  const scale = 1 + p * 0.035;
  const o = rise(frame, revealAt, 12);
  const filter = tone === "doc" ? "contrast(1.08) brightness(0.92) sepia(0.08)" : "contrast(1.06) saturate(0.82) brightness(0.88)";
  return (
    <div data-doc-el="photo" style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: o, border: `1px solid ${alpha(theme.color.line, 85)}`, boxShadow: `0 18px 44px ${alpha(theme.color.void, 65)}`, background: theme.color.deep, overflow: "hidden" }}>
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%" }}>
        <div style={{ position: "relative", flex: 1, minHeight: 0, overflow: "hidden", background: theme.color.void }}>
          <div style={{ position: "absolute", inset: fit === "contain" ? pad : "-5%", transform: `scale(${scale.toFixed(4)})`, transformOrigin: "50% 50%" }}>
            <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: fit, filter }} />
          </div>
          {badge ? <div style={{ position: "absolute", left: 10, top: 10, padding: "6px 10px", background: alpha(theme.color.danger, 0.2), border: `1px solid ${alpha(theme.color.danger, 0.85)}`, color: theme.color.danger, fontFamily: theme.font.type, fontSize: 13, letterSpacing: 2, zIndex: 2 }}>{badge}</div> : null}
        </div>
        {label || credit ? (
          <div style={{ padding: "9px 12px 10px", background: "rgba(10,10,12,0.94)", borderTop: `1px solid ${alpha(theme.color.line, 70)}` }}>
            {label ? <div style={{ fontFamily: theme.font.body, fontSize: labelSize, lineHeight: 1.28, color: theme.color.text, fontWeight: 600, whiteSpace: "normal", overflow: "visible", textOverflow: "clip" }}>{label}</div> : null}
            {credit ? <div style={{ marginTop: 3, fontFamily: theme.font.type, fontSize: creditSize, lineHeight: 1.3, color: alpha(theme.color.text, 0.78), letterSpacing: 0.4, whiteSpace: "normal", overflow: "visible", textOverflow: "clip" }}>{credit}</div> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
};

const LabelPill: React.FC<{ text: string; theme: DocTheme; frame: number; at?: number; x: number; y: number; w?: number; tone?: "accent" | "danger" | "neutral"; align?: "left" | "center" }> = ({ text, theme, frame, at = 0, x, y, w, tone = "neutral", align = "left" }) => {
  const p = rise(frame, at, 12);
  const border = tone === "danger" ? alpha(theme.color.danger, 0.85) : tone === "accent" ? alpha(theme.color.accent, 0.75) : alpha(theme.color.line, 0.9);
  const fg = tone === "danger" ? theme.color.danger : theme.color.text;
  return (
    <div data-doc-el="label" style={{ position: "absolute", left: x, top: y, width: w, opacity: p, transform: `translateY(${((1 - p) * 8).toFixed(1)}px)` }}>
      <div style={{ display: "inline-block", maxWidth: "100%", padding: "9px 14px", background: "rgba(0,0,0,0.84)", border: `1px solid ${border}`, borderLeft: `4px solid ${border}`, boxShadow: `0 8px 24px ${alpha(theme.color.void, 0.45)}` }}>
        <div style={{ fontFamily: theme.font.type, fontSize: 14, lineHeight: 1.35, letterSpacing: 1.1, color: fg, textTransform: "uppercase", whiteSpace: "normal", overflow: "visible", textOverflow: "clip", textAlign: align }}>{text}</div>
      </div>
    </div>
  );
};

const MemoQuote: React.FC<{ theme: DocTheme; frame: number; at: number; x?: number; y?: number; w?: number }> = ({ theme, frame, at, x = 0, y = 0, w = 900 }) => {
  if (frame < at) return null;
  const p = rise(frame, at, 14);
  return (
    <div data-doc-el="quote" style={{ position: "absolute", left: x, top: y, width: w, opacity: p, transform: `translateY(${((1 - p) * 14).toFixed(1)}px)` }}>
      <div style={{ padding: "16px 18px", background: "rgba(10,10,12,0.96)", border: `1px solid ${alpha(theme.color.danger, 0.55)}`, borderLeft: `5px solid ${theme.color.danger}`, boxShadow: `0 16px 40px ${alpha(theme.color.void, 0.55)}` }}>
        <div style={{ fontFamily: theme.font.type, fontSize: 14, color: theme.color.danger, letterSpacing: 2.2, marginBottom: 8 }}>GOODPASTER MEMO / 25 APR 1960</div>
        <div style={{ fontFamily: theme.font.body, fontSize: 28, lineHeight: 1.28, color: theme.color.text, fontWeight: 700, whiteSpace: "normal" }}>
          "No operation is to be carried out after May 1."
        </div>
      </div>
    </div>
  );
};

const VerdictBanner: React.FC<{ theme: DocTheme; frame: number; at: number; x: number; y: number; w: number }> = ({ theme, frame, at, x, y, w }) => {
  if (frame < at) return null;
  const p = rise(frame, at, 16);
  return (
    <div data-doc-el="verdict" style={{ position: "absolute", left: x, top: y, width: w, opacity: p, transform: `translateY(${((1 - p) * 10).toFixed(1)}px)` }}>
      <div style={{ padding: "18px 22px", background: "rgba(10,10,12,0.96)", border: `2px solid ${alpha(theme.color.danger, 0.85)}`, boxShadow: `0 18px 40px ${alpha(theme.color.void, 0.55)}`, textAlign: "center" }}>
        <div style={{ fontFamily: theme.font.type, fontSize: 15, letterSpacing: 3, color: theme.color.danger, marginBottom: 8 }}>MOSCOW VERDICT / AUG 1960</div>
        <div style={{ fontFamily: theme.font.display, fontSize: 42, lineHeight: 1.12, color: theme.color.text, fontWeight: 800 }}>3 YEARS PRISON</div>
        <div style={{ fontFamily: theme.font.display, fontSize: 32, lineHeight: 1.18, color: theme.color.accent, fontWeight: 700, marginTop: 6 }}>+ 7 YEARS HARD LABOR</div>
      </div>
    </div>
  );
};

const HookOverlay: React.FC<{ theme: DocTheme; frame: number }> = ({ theme, frame }) => {
  const opacity = interpolate(frame, [0, 8, 58, 75], [0, 1, 1, 0], { ...CLAMP, easing: EASE_OUT });
  const y = interpolate(frame, [0, 12], [16, 0], { ...CLAMP, easing: EASE_OUT });
  if (frame > 75) return null;
  return (
    <div
      data-doc-el="hook-overlay"
      style={{
        position: "absolute",
        left: -20,
        top: 280,
        width: 940,
        opacity,
        transform: `translateY(${y.toFixed(1)}px)`,
        zIndex: 30,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: "22px 24px 20px",
          background: "rgba(10,10,12,0.92)",
          border: `2px solid ${alpha(theme.color.danger, 0.9)}`,
          borderLeft: `8px solid ${theme.color.accent}`,
          boxShadow: `0 18px 48px ${alpha(theme.color.void, 0.75)}`,
        }}
      >
        <div style={{ fontFamily: theme.font.type, fontSize: 18, letterSpacing: 4, color: theme.color.danger, marginBottom: 10 }}>
          TOP SECRET DEADLINE
        </div>
        <div style={{ fontFamily: theme.font.display, fontSize: 58, lineHeight: 0.98, fontWeight: 800, color: theme.color.text }}>
          1 MAY KE BAAD MANA THA.
        </div>
        <div style={{ marginTop: 12, fontFamily: theme.font.type, fontSize: 20, letterSpacing: 3, color: theme.color.accent }}>
          AAKHIRI U-2 FLIGHT
        </div>
      </div>
    </div>
  );
};

const CtaCard: React.FC<{ theme: DocTheme; frame: number }> = ({ theme, frame }) => {
  const p = rise(frame, 10, 16);
  return (
    <div
      data-doc-el="cta"
      style={{
        position: "absolute",
        left: 0,
        top: 980,
        width: 900,
        opacity: p,
        transform: `translateY(${((1 - p) * 14).toFixed(1)}px)`,
        zIndex: 20,
      }}
    >
      <div
        style={{
          padding: "18px 22px",
          background: "rgba(10,10,12,0.88)",
          border: `1px solid ${alpha(theme.color.accent, 0.55)}`,
          borderTop: `3px solid ${theme.color.accent}`,
          textAlign: "center",
          boxShadow: `0 12px 30px ${alpha(theme.color.void, 0.5)}`,
        }}
      >
        <div style={{ fontFamily: theme.font.display, fontSize: 34, lineHeight: 1.15, fontWeight: 800, color: theme.color.text, letterSpacing: 0.5 }}>
          AISI REAL SPY FILES KE LIYE FOLLOW KARO
        </div>
        <div style={{ marginTop: 10, fontFamily: theme.font.type, fontSize: 16, lineHeight: 1.4, letterSpacing: 2.2, color: theme.color.accent }}>
          AGLA COLD WAR CASE KAUNSA? COMMENT KARO
        </div>
      </div>
    </div>
  );
};

const EndCard: React.FC<{ theme: DocTheme; frame: number }> = ({ theme, frame }) => {
  const p = rise(frame, 8, 18);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: p }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 920, textAlign: "center" }}>
        <div style={{ fontFamily: theme.font.type, fontSize: 18, letterSpacing: 4, color: theme.color.accent, marginBottom: 12 }}>COLD WAR SPY EXCHANGE</div>
        <div style={{ fontFamily: theme.font.display, fontSize: 54, lineHeight: 1.1, color: theme.color.text, fontWeight: 800 }}>SECRET MISSION.</div>
        <div style={{ fontFamily: theme.font.display, fontSize: 54, lineHeight: 1.1, color: theme.color.accent, fontWeight: 800 }}>COVER STORY.</div>
        <div style={{ fontFamily: theme.font.display, fontSize: 54, lineHeight: 1.1, color: theme.color.text, fontWeight: 800 }}>SPY SWAP.</div>
        <div style={{ marginTop: 24, fontFamily: theme.font.type, fontSize: 14, letterSpacing: 1.2, color: alpha(theme.color.text, 0.76), lineHeight: 1.7 }}>
          Sources: Wikipedia / CIA FOIA / NASA / NARA / Wikimedia Commons
        </div>
      </div>
    </div>
  );
};

const DarkStageOverlay: React.FC<{ alphaValue?: number; blur?: number }> = ({ alphaValue = 0.84, blur = 6 }) => (
  <div
    data-doc-el="overlay"
    style={{
      position: "absolute",
      left: -120,
      top: -320,
      width: 1200,
      height: 2100,
      background: `rgba(10,10,12,${alphaValue})`,
      backdropFilter: `blur(${blur}px)`,
      WebkitBackdropFilter: `blur(${blur}px)`,
    }}
  />
);

export const U2SceneCard: SceneComponent = ({ scene, timeline, theme, localFrame: frame, duration, from, index }) => {
  const s = scene as unknown as U2Scene;
  const copy = getCopy(s.sceneId);
  const v = getVisual(s.sceneId);
  const titleEnter = rise(frame, 6, 16);
  const chapter = `${String(index + 1).padStart(2, "0")} / 08`;
  const heavyBg = s.sceneId === "scn_001" || s.sceneId === "scn_007";

  return (
    <VerticalSceneFrame
      id={s.sceneId}
      theme={theme}
      frame={frame}
      duration={duration}
      variant={index % 2 === 0 ? "void" : "deep"}
      backgroundImage={v.primary}
      camera="push"
      cameraStrength={0.32}
      words={timeline.words ?? []}
      from={from}
      kicker={copy.kicker}
      chapter={chapter}
      signature={index % 3 === 0 ? "rule" : index % 3 === 1 ? "rail" : "corner"}
      transitionIn="fade"
      transitionOut="fade"
      scrim={!heavyBg}
      scrimStrength={heavyBg ? 0 : 0.62}
      imageBrightness={heavyBg ? 0.28 : 0.42}
      caption={s.sceneId !== "scn_008"}
    >
      {heavyBg ? <DarkStageOverlay alphaValue={s.sceneId === "scn_007" ? 0.86 : 0.84} blur={s.sceneId === "scn_007" ? 8 : 6} /> : null}

      <div style={{ position: "absolute", left: 0, top: 84, width: 900, opacity: titleEnter, transform: `translateY(${((1 - titleEnter) * 18).toFixed(1)}px)`, zIndex: 5 }}>
        <Headline text={copy.headline} theme={theme} frame={frame} fps={VERTICAL_FPS} size={s.sceneId === "scn_007" || s.sceneId === "scn_008" ? 72 : 64} color={theme.color.text} maxWidth={900} lineHeight={0.98} />
        <div data-doc-el="body" style={{ marginTop: 14, fontFamily: theme.font.body, fontSize: 28, lineHeight: 1.35, color: alpha(theme.color.text, 0.92), maxWidth: 860 }}>
          {copy.body}
        </div>
      </div>

      {s.sceneId === "scn_001" && (
        <>
          <HookOverlay theme={theme} frame={frame} />
          <MemoQuote theme={theme} frame={frame} at={18} x={0} y={300} w={900} />
          <PhotoCard src={v.tertiary!} x={0} y={470} w={430} h={360} frame={frame} duration={duration} label={v.tertiaryLabel} credit={v.tertiaryCredit} theme={theme} fit="contain" revealAt={28} pad={8} labelSize={16} />
          <PhotoCard src={v.secondary!} x={470} y={470} w={430} h={360} frame={frame} duration={duration} label={v.secondaryLabel} credit={v.secondaryCredit} theme={theme} fit="contain" tone="doc" revealAt={36} pad={8} labelSize={16} />
          <LabelPill text="Primary memo: no operation after May 1" theme={theme} frame={frame} at={10} x={0} y={860} w={900} tone="danger" align="center" />
        </>
      )}

      {s.sceneId === "scn_002" && (
        <>
          <PhotoCard src={v.primary} x={0} y={300} w={900} h={430} frame={frame} duration={duration} label={v.primaryLabel} credit={v.primaryCredit} theme={theme} fit="cover" badge="1 MAY 1960" />
          <PhotoCard src={v.secondary!} x={580} y={500} w={300} h={250} frame={frame} duration={duration} label={v.secondaryLabel} credit={v.secondaryCredit} theme={theme} fit="contain" tone="doc" revealAt={30} pad={6} labelSize={15} />
          <LabelPill text={v.contextLabel!} theme={theme} frame={frame} at={10} x={0} y={744} w={540} tone="danger" />
        </>
      )}

      {s.sceneId === "scn_003" && (
        <>
          <PhotoCard src={v.primary} x={0} y={300} w={900} h={420} frame={frame} duration={duration} label={v.primaryLabel} credit={v.primaryCredit} theme={theme} fit="cover" badge={v.badge} />
          <PhotoCard src={v.secondary!} x={580} y={500} w={300} h={250} frame={frame} duration={duration} label="Goodpaster memo (25 Apr 1960 — contrast)" credit={v.secondaryCredit} theme={theme} fit="contain" tone="doc" revealAt={40} pad={6} labelSize={15} />
          <LabelPill text={v.contextLabel!} theme={theme} frame={frame} at={10} x={0} y={734} w={540} tone="accent" />
        </>
      )}

      {s.sceneId === "scn_004" && (
        <>
          <PhotoCard src={v.primary} x={0} y={300} w={900} h={430} frame={frame} duration={duration} label={v.primaryLabel} credit={v.primaryCredit} theme={theme} fit="cover" badge="COVER BLOWN" />
          <PhotoCard src={v.secondary!} x={580} y={500} w={300} h={250} frame={frame} duration={duration} label={v.secondaryLabel} credit={v.secondaryCredit} theme={theme} fit="cover" revealAt={28} labelSize={15} />
          <LabelPill text={v.contextLabel!} theme={theme} frame={frame} at={10} x={0} y={744} w={540} tone="danger" />
        </>
      )}

      {s.sceneId === "scn_005" && (
        <>
          <PhotoCard src={v.primary} x={120} y={300} w={660} h={410} frame={frame} duration={duration} label={undefined} credit={v.primaryCredit} theme={theme} fit="cover" />
          <LabelPill text={v.primaryLabel!} theme={theme} frame={frame} at={8} x={120} y={718} w={660} tone="neutral" align="center" />
          <VerdictBanner theme={theme} frame={frame} at={42} x={40} y={768} w={820} />
          <div style={{ position: 'absolute', left: 120, top: 926, width: 660, textAlign: 'center' }}>
            <div style={{ display: 'inline-block', padding: '7px 14px', background: 'rgba(0,0,0,0.84)', border: '1px solid rgba(200,70,70,0.7)', fontFamily: theme.font.type, fontSize: 13, letterSpacing: 1.1, color: theme.color.danger, textTransform: 'uppercase' as const }}>{v.contextLabel}</div>
          </div>
        </>
      )}

      {s.sceneId === "scn_006" && (
        <>
          <PhotoCard src={v.primary} x={0} y={300} w={900} h={300} frame={frame} duration={duration} label={v.primaryLabel} credit={v.primaryCredit} theme={theme} fit="contain" labelSize={16} />
          <PhotoCard src={v.tertiary!} x={0} y={618} w={560} h={220} frame={frame} duration={duration} label={v.tertiaryLabel} credit={v.tertiaryCredit} theme={theme} fit="cover" revealAt={22} labelSize={14} />
          <PhotoCard src={v.secondary!} x={580} y={618} w={300} h={220} frame={frame} duration={duration} label={v.secondaryLabel} credit={v.secondaryCredit} theme={theme} fit="contain" tone="doc" revealAt={36} pad={10} labelSize={13} creditSize={10} />
          <LabelPill text={v.contextLabel!} theme={theme} frame={frame} at={10} x={0} y={852} w={900} tone="accent" />
        </>
      )}

      {s.sceneId === "scn_007" && (
        <>
          <PhotoCard src={v.primary} x={0} y={295} w={900} h={285} frame={frame} duration={duration} label={v.primaryLabel} credit={v.primaryCredit} theme={theme} fit="contain" tone="doc" pad={6} labelSize={16} />
          <PhotoCard src={v.secondary!} x={20} y={596} w={860} h={250} frame={frame} duration={duration} label={v.secondaryLabel} credit={v.secondaryCredit} theme={theme} fit="contain" tone="doc" revealAt={20} pad={10} labelSize={17} />
          <EndCard theme={theme} frame={frame} />
        </>
      )}

      {s.sceneId === "scn_008" && (
        <>
          <PhotoCard src={v.primary} x={120} y={290} w={660} h={410} frame={frame} duration={duration} label={undefined} credit={v.primaryCredit} theme={theme} fit="cover" />
          <LabelPill text={v.primaryLabel!} theme={theme} frame={frame} at={6} x={120} y={706} w={660} tone="neutral" align="center" />
          <div data-doc-el="endhold" style={{ position: "absolute", left: 0, right: 0, top: 780, textAlign: "center", opacity: rise(frame, 4, 12) }}>
            <div style={{ fontFamily: theme.font.display, fontSize: 52, color: theme.color.text, fontWeight: 800, lineHeight: 1.1 }}>FRANCIS GARY POWERS</div>
            <div style={{ fontFamily: theme.font.type, fontSize: 22, color: theme.color.accent, letterSpacing: 4, marginTop: 8 }}>U-2 INCIDENT / 1 MAY 1960</div>
          </div>
          <CtaCard theme={theme} frame={frame} />
        </>
      )}
    </VerticalSceneFrame>
  );
};
