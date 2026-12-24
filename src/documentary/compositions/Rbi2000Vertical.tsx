import type { CSSProperties } from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import sceneScript from "../../../projects/rbi2000/scene-script.json";
import {
  CYBER_HOOK_COLORS,
  HighlightCard,
  ProgressBar,
  RollingCounter,
  StampSlam,
  TerminalCard,
  ThemeBackdrop,
  TimelineRail,
} from "../components/CyberHookKit";
import { formatCyberCount } from "../cyberHookMath";
import { ease, progress, revealPose } from "../motion";

export const RBI_2000_DURATION = sceneScript.duration_frames;

type Beat = (typeof sceneScript.beats)[number];
type Caption = (typeof sceneScript.captions)[number];

const { emerald, crimson, text, muted } = CYBER_HOOK_COLORS;
const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', monospace";
const SANS = "'Inter', 'Helvetica Neue', Arial, sans-serif";
const SAFE = sceneScript.safe;

const accentFor = (beat: Beat) => (beat.accent === "crimson" ? crimson : emerald);

const assetFor = (visual: string): string | null => {
  if (visual === "obverse") return "rbi2000_obverse.jpg";
  if (visual === "reverse") return "rbi2000_reverse.jpg";
  if (visual === "hq") return "rbi_mumbai_hq.jpg";
  return null;
};

const EvidenceImage: React.FC<{
  visual: string;
  credit: string;
  accent: string;
  frame: number;
  at: number;
  width?: number;
  height?: number;
}> = ({ visual, credit, accent, frame, at, width = 840, height = 250 }) => {
  const asset = assetFor(visual);
  if (!asset) return null;
  const pose = revealPose(frame, sceneScript.fps, at, 36);
  return (
    <div
      data-doc-el="evidence-image"
      style={{
        width,
        padding: "14px 18px 12px",
        borderRadius: 12,
        border: `1px solid ${accent}66`,
        backgroundColor: "rgba(4, 18, 14, 0.9)",
        boxShadow: `0 0 30px ${accent}22`,
        opacity: pose.opacity,
        transform: pose.transform,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: height - 38,
          padding: "10px 18px",
          backgroundColor: "rgba(241, 245, 242, 0.96)",
          borderRadius: 6,
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile(`documentary/rbi2000/assets/${asset}`)}
          style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", display: "block" }}
        />
      </div>
      <div
        style={{
          marginTop: 8,
          fontFamily: MONO,
          fontSize: 15,
          letterSpacing: 2,
          textTransform: "uppercase",
          color: muted,
          opacity: 0.8,
          textAlign: "right",
        }}
      >
        {credit}
      </div>
    </div>
  );
};

const BeatStage: React.FC<{ beat: Beat; frame: number }> = ({ beat, frame }) => {
  const accent = accentFor(beat);
  const span = Math.max(1, beat.to - beat.from);
  const enter = ease(frame, beat.from, 8, 0, 1);
  const exitStart = beat.to - 8;
  const exit = frame >= exitStart ? 1 - (frame - exitStart) / 8 : 1;
  const outer: CSSProperties = {
    position: "absolute",
    left: SAFE.x,
    top: SAFE.stage_y,
    width: SAFE.width,
    height: SAFE.rail_y - SAFE.stage_y - 28,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  };
  const inner: CSSProperties = {
    width: SAFE.width,
    opacity: Math.min(enter, Math.max(0, exit)),
    transform: `translateY(${interpolate(enter, [0, 1], [14, 0])}px)`,
  };
  const Wrap: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div style={outer}><div style={inner}>{children}</div></div>
  );

  if (beat.kind === "hook") {
    return (
      <Wrap>
        <EvidenceImage visual={beat.visual} credit={beat.credit} accent={accent} frame={frame} at={beat.from + 6} height={210} />
        <div style={{ marginTop: 24 }}>
          <StampSlam text="NOT BANNED" frame={frame} at={beat.from + 18} accent={emerald} style={{ fontSize: 52, width: "fit-content" }} />
        </div>
        <div style={{ marginTop: 24 }}>
          <HighlightCard
            label={beat.kicker}
            text={beat.headline}
            stat={beat.stat}
            frame={frame}
            at={beat.from + 24}
            length={70}
            accent={accent}
            style={{ fontSize: 40 }}
          />
        </div>
      </Wrap>
    );
  }

  if (beat.kind === "event") {
    return (
      <Wrap>
        <HighlightCard
          label={beat.kicker}
          text={beat.headline}
          stat="WITHDRAWAL ORDER"
          frame={frame}
          at={beat.from + 8}
          length={90}
          accent={accent}
        />
        <div style={{ marginTop: 28 }}>
          <div
            data-doc-el="event-detail"
            style={{
              width: SAFE.width,
              padding: "24px 28px",
              borderRadius: 12,
              border: `1px solid ${accent}`,
              backgroundColor: "rgba(4, 18, 14, 0.9)",
              fontFamily: SANS,
              fontSize: 30,
              lineHeight: 1.4,
              color: text,
              whiteSpace: "pre-line",
            }}
          >
            {beat.detail}
          </div>
        </div>
      </Wrap>
    );
  }

  if (beat.kind === "quote") {
    return (
      <Wrap>
        <EvidenceImage visual={beat.visual} credit={beat.credit} accent={accent} frame={frame} at={beat.from + 12} height={230} />
        <div style={{ marginTop: 26 }}>
          <HighlightCard
            label={beat.kicker}
            text={beat.headline}
            stat={beat.stat}
            frame={frame}
            at={beat.from + 30}
            length={120}
            accent={accent}
            width={SAFE.width}
            style={{ marginTop: 12 }}
          />
        </div>
        <div
          style={{
            marginTop: 22,
            padding: "22px 28px",
            borderRadius: 12,
            border: `1px solid ${accent}66`,
            backgroundColor: "rgba(4, 18, 14, 0.9)",
            fontFamily: SANS,
            fontSize: 30,
            lineHeight: 1.35,
            color: text,
          }}
        >
          “{beat.detail}”
        </div>
      </Wrap>
    );
  }

  if (beat.kind === "precedent") {
    return (
      <Wrap>
        <HighlightCard
          label={beat.kicker}
          text={beat.headline}
          stat={beat.stat}
          frame={frame}
          at={beat.from}
          length={45}
          accent={accent}
        />
        <div style={{ marginTop: 24, fontFamily: SANS, fontSize: 30, lineHeight: 1.4, color: text }}>
          {beat.detail}
        </div>
      </Wrap>
    );
  }

  if (beat.kind === "counter") {
    const target = beat.counter_to ?? 0;
    const startCount = beat.counter_from ?? 0;
    const countStart = Math.max(beat.cue_frame, beat.from);
    const countEnd = Math.min(beat.to - 24, countStart + 90);
    const value = startCount + (target - startCount) * ease(frame, countStart, countEnd - countStart, 0, 1);
    const suffix = beat.counter_suffix ?? "";
    return (
      <Wrap>
        <div data-doc-el="dated-label" style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: muted }}>
          {beat.kicker}
        </div>
        <div style={{ marginTop: 18, width: SAFE.width }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 14, flexWrap: "wrap" }}>
            <div style={{ fontFamily: MONO, fontSize: 74, fontWeight: 700, lineHeight: 0.95, color: accent, fontVariantNumeric: "tabular-nums" }}>
              {formatCyberCount(value, beat.counter_prefix ?? "")}
            </div>
            {suffix ? (
              <div style={{ fontFamily: MONO, fontSize: 28, fontWeight: 700, letterSpacing: 2, color: accent, marginBottom: 10 }}>
                {suffix.trim().toUpperCase() === "CR" ? "CRORE" : suffix.trim().toUpperCase()}
              </div>
            ) : null}
          </div>
          <div style={{ marginTop: 12, fontFamily: SANS, fontSize: 24, fontWeight: 600, color: text, letterSpacing: 0.5 }}>{beat.stat_label}</div>
          <div style={{ marginTop: 6, fontFamily: MONO, fontSize: 20, letterSpacing: 2, color: `${accent}cc` }}>
            TARGET {formatCyberCount(target, beat.counter_prefix ?? "")}{suffix ? ` ${suffix.trim().toUpperCase() === "CR" ? "CRORE" : suffix.trim().toUpperCase()}` : ""}
          </div>
        </div>
        {beat.visual !== "none" ? (
          <div style={{ marginTop: 22 }}>
            <EvidenceImage visual={beat.visual} credit={beat.credit} accent={accent} frame={frame} at={beat.from + 10} height={210} />
          </div>
        ) : null}
        <div style={{ marginTop: 24 }}>
          <HighlightCard
            text={beat.stat}
            frame={frame}
            at={beat.from + 16}
            length={60}
            label={beat.headline}
            stat={beat.detail}
            accent={accent}
            width={SAFE.width}
          />
        </div>
      </Wrap>
    );
  }

  if (beat.kind === "progress") {
    const p = ease(frame, beat.from, span - 30, beat.progress_from ?? 1, beat.progress_to ?? 0);
    const pct = Math.round(p * 1000) / 10;
    return (
      <Wrap>
        <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: muted }}>{beat.kicker}</div>
        <div style={{ marginTop: 24 }}>
          <HighlightCard
            label={beat.headline}
            text={beat.stat}
            stat={beat.stat_label}
            frame={frame}
            at={beat.from + 8}
            length={70}
            accent={accent}
          />
        </div>
        <div style={{ marginTop: 36 }}>
          <ProgressBar progress={p} label={beat.progress_label ?? "₹2000 RETURNED (19 MAY–30 JUN 2023)"} accent={accent} width={SAFE.width} />
          <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 22, fontWeight: 700, color: accent, letterSpacing: 1 }}>
            {beat.progress_note ?? `${pct.toFixed(1)}% RETURNED`}
          </div>
        </div>
        <div style={{ marginTop: 24, fontFamily: SANS, fontSize: 28, lineHeight: 1.4, color: text }}>
          {beat.detail}
        </div>
      </Wrap>
    );
  }

  if (beat.kind === "stamp") {
    return (
      <Wrap>
        <StampSlam text={beat.headline} frame={frame} at={beat.from + 8} accent={accent} style={{ width: "fit-content" }} />
        <div style={{ marginTop: 30 }}>
          <TerminalCard label={beat.kicker} text={beat.detail} frame={frame} at={beat.from + 12} cps={40} accent={accent} />
        </div>
        <div style={{ marginTop: 24 }}>
          <HighlightCard text={beat.stat} frame={frame} at={beat.from + 36} length={48} accent={emerald} />
        </div>
      </Wrap>
    );
  }

  if (beat.kind === "tweet") {
    return (
      <Wrap>
        <div
          data-doc-el="source-tweet"
          style={{
            width: SAFE.width,
            padding: "28px 30px",
            borderRadius: 14,
            border: `1px solid ${accent}`,
            backgroundColor: "rgba(4, 18, 14, 0.92)",
            boxShadow: `0 0 36px ${accent}33`,
            opacity: ease(frame, beat.from, 14, 0, 1),
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: MONO, fontSize: 20, letterSpacing: 2, color: text }}>
            <span>@RBI · 9 JUL 2026</span>
            <span style={{ color: accent }}>VERIFIED</span>
          </div>
          <div style={{ marginTop: 22, fontFamily: SANS, fontSize: 32, fontWeight: 700, lineHeight: 1.3, color: text }}>
            {beat.headline}
          </div>
          <div style={{ marginTop: 18, whiteSpace: "pre-line", fontFamily: SANS, fontSize: 25, lineHeight: 1.5, color: text }}>
            {beat.detail}
          </div>
          <div style={{ marginTop: 22, fontFamily: MONO, fontSize: 16, color: muted, letterSpacing: 1 }}>
            x.com/RBI/status/2075078294144438691
          </div>
        </div>
      </Wrap>
    );
  }

  if (beat.kind === "checklist") {
    const items = beat.items ?? [];
    const itemFrames = "item_frames" in beat ? beat.item_frames : undefined;
    return (
      <Wrap>
        <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: muted }}>{beat.kicker}</div>
        <div style={{ marginTop: 18, fontFamily: SANS, fontSize: 52, fontWeight: 800, color: text, textShadow: `0 0 24px ${accent}66` }}>
          {beat.headline}
        </div>
        <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 20 }}>
          {items.map((item, index) => {
            const pose = revealPose(frame, sceneScript.fps, itemFrames?.[index] ?? beat.from + 24 + index * 40, 30);
            return (
              <div
                key={item}
                data-doc-el="checklist-item"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "22px 24px",
                  borderRadius: 12,
                  border: `1px solid ${accent}66`,
                  backgroundColor: "rgba(4, 18, 14, 0.9)",
                  opacity: pose.opacity,
                  transform: pose.transform,
                }}
              >
                <div
                  style={{
                    flex: "0 0 auto",
                    width: 52,
                    height: 52,
                    borderRadius: "50%",
                    border: `2px solid ${accent}`,
                    color: accent,
                    fontFamily: MONO,
                    fontSize: 28,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {index + 1}
                </div>
                <div style={{ fontFamily: SANS, fontSize: 29, fontWeight: 600, lineHeight: 1.35, color: text }}>{item}</div>
              </div>
            );
          })}
        </div>
        <div
          data-doc-el="expired-note"
          style={{
            marginTop: 34,
            padding: "14px 20px",
            borderRadius: 8,
            border: `1px solid ${crimson}88`,
            backgroundColor: `${crimson}18`,
            fontFamily: MONO,
            fontSize: 19,
            letterSpacing: 1,
            color: text,
          }}
        >
          {beat.expired_note}
        </div>
      </Wrap>
    );
  }

  return (
    <Wrap>
      <StampSlam text="VERIFIED" frame={frame} at={beat.from + 10} accent={emerald} style={{ width: "fit-content", fontSize: 50 }} />
      <div style={{ marginTop: 34 }}>
        <HighlightCard
          label={beat.kicker}
          text={beat.headline}
          stat={beat.detail}
          frame={frame}
          at={beat.from + 20}
          length={60}
          accent={accent}
        />
      </div>
    </Wrap>
  );
};

const CaptionLane: React.FC<{ frame: number }> = ({ frame }) => {
  const cue = (sceneScript.captions as Caption[]).find((c) => frame >= c.start && frame < c.end);
  if (!cue) return null;
  const words = cue.text.split(" ");
  const ratio = Math.min(1, Math.max(0, (frame - cue.start) / Math.max(1, cue.end - cue.start)));
  const active = Math.min(words.length - 1, Math.floor(ratio * words.length));
  return (
    <div
      data-doc-el="caption-lane"
      style={{
        position: "absolute",
        left: SAFE.x,
        top: SAFE.caption_y,
        width: SAFE.width,
        textAlign: "center",
        fontFamily: SANS,
        fontSize: 34,
        fontWeight: 700,
        lineHeight: 1.3,
      }}
    >
      {words.map((word, index) => (
        <span
          key={`${cue.start}-${index}`}
          style={{
            marginRight: 8,
            color: index === active ? text : muted,
            textShadow: index === active ? `0 0 18px ${emerald}` : "none",
            opacity: index === active ? 1 : 0.72,
          }}
        >
          {word}
        </span>
      ))}
    </div>
  );
};

export const Rbi2000Vertical: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = (sceneScript.beats as Beat[]).find((b) => frame >= b.from && frame < b.to) ?? sceneScript.beats[sceneScript.beats.length - 1];
  const credit = beat.credit || "RBI · PIB · @RBI";

  return (
    <AbsoluteFill style={{ backgroundColor: CYBER_HOOK_COLORS.ink }}>
      <Audio src={staticFile("documentary/rbi2000/audio/track.mp3")} />
      <ThemeBackdrop frame={frame} duration={RBI_2000_DURATION} flipAt={sceneScript.mood_flip_frame} />
      <div
        data-doc-el="watermark"
        style={{
          position: "absolute",
          left: SAFE.x,
          top: SAFE.watermark_y,
          width: SAFE.width,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: 18,
          letterSpacing: 4,
          textTransform: "uppercase",
          color: text,
          opacity: 0.5,
        }}
      >
        THE VAULT DOCS · FACT CHECK
      </div>
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          top: SAFE.label_y,
          fontFamily: MONO,
          fontSize: 16,
          letterSpacing: 3,
          textTransform: "uppercase",
          color: muted,
        }}
      >
        VERIFIED SOURCES · RBI / PIB / @RBI
      </div>
      <BeatStage beat={beat} frame={frame} />
      <TimelineRail
        progress={progress(frame, 0, RBI_2000_DURATION - 1)}
        milestone={0.63}
        accent={frame < sceneScript.mood_flip_frame ? crimson : emerald}
        width={SAFE.width}
        style={{ position: "absolute", left: SAFE.x, top: SAFE.rail_y }}
      />
      <CaptionLane frame={frame} />
      <div
        data-doc-el="credit-line"
        style={{
          position: "absolute",
          left: SAFE.x,
          top: SAFE.credit_y,
          width: SAFE.width,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: 15,
          letterSpacing: 1,
          textTransform: "uppercase",
          color: muted,
          opacity: 0.65,
        }}
      >
        {credit}
      </div>
    </AbsoluteFill>
  );
};
