import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, spring } from "remotion";
import { formatCyberCount, highlightSweep, seededEdgeRain, typedText } from "../cyberHookMath";
import { HEIGHT, WIDTH } from "../../layout";
import { clamp01, stampPose } from "../motion";

const EMERALD = "#2BF5B0";
const CRIMSON = "#FF3B5C";
const INK = "#020508";
const TEXT = "#E9FFF8";
const MUTED = "#7EA79F";
const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', monospace";
const SANS = "'Inter', 'Helvetica Neue', Arial, sans-serif";

const borderedPanel = (accent: string): CSSProperties => ({
  border: `1px solid ${accent}`,
  borderRadius: 14,
  backgroundColor: "rgba(4, 18, 14, 0.88)",
  boxShadow: `0 0 0 1px rgba(255, 255, 255, 0.04) inset, 0 0 34px ${accent}33`,
});

export const ThemeBackdrop: React.FC<{
  frame: number;
  duration: number;
  flipAt?: number;
  floor?: string;
}> = ({ frame, duration, flipAt, floor = INK }) => {
  const flip = flipAt ?? Math.floor(duration / 2);
  const shift = clamp01((frame - (flip - 12)) / 24);
  const drift = clamp01(frame / Math.max(1, duration - 1));
  const cx = 50 + Math.sin(drift * Math.PI) * 4;
  const rain = seededEdgeRain(frame, 12, 8, 17);

  return (
    <AbsoluteFill style={{ backgroundColor: floor, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 58% 42% at ${cx.toFixed(1)}% 42%, rgba(43, 245, 176, 0.17), transparent 72%)`,
          opacity: 1 - shift,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 58% 42% at ${cx.toFixed(1)}% 42%, rgba(255, 59, 92, 0.19), transparent 72%)`,
          opacity: shift,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(126, 167, 159, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(126, 167, 159, 0.06) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
          maskImage: "radial-gradient(ellipse at center, black, transparent 78%)",
        }}
      />
      {rain.map((drop, index) => (
        <div
          key={index}
          style={{
            position: "absolute",
            left: drop.col < 6 ? 18 + drop.col * 28 : undefined,
            right: drop.col >= 6 ? 18 + (11 - drop.col) * 28 : undefined,
            top: (drop.row * HEIGHT) / 8 + 120,
            color: shift > 0.5 ? "rgba(255, 110, 135, 0.55)" : "rgba(43, 245, 176, 0.55)",
            fontFamily: MONO,
            fontSize: 18,
            opacity: 0.16 + (drop.col % 3) * 0.08,
          }}
        >
          {drop.glyph}
        </div>
      ))}
    </AbsoluteFill>
  );
};

export const TerminalCard: React.FC<{
  label: string;
  text: string;
  frame: number;
  at?: number;
  fps?: number;
  cps?: number;
  accent?: string;
  width?: number;
  style?: CSSProperties;
  children?: ReactNode;
}> = ({ label, text, frame, at = 0, fps = 30, cps = 8, accent = EMERALD, width = 840, style, children }) => {
  const typed = typedText(text, frame, at, fps, cps);
  return (
    <div
      data-doc-el="terminal-card"
      style={{ width, padding: "26px 30px 30px", ...borderedPanel(accent), ...style }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: index === 0 ? accent : "rgba(126, 167, 159, 0.45)",
            }}
          />
        ))}
        <div
          style={{
            marginLeft: 12,
            fontFamily: MONO,
            fontSize: 21,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: TEXT,
            textShadow: `0 0 14px ${accent}`,
          }}
        >
          {label}
        </div>
      </div>
      <div style={{ fontFamily: MONO, fontSize: 34, lineHeight: 1.35, color: TEXT, minHeight: 92 }}>
        {typed.text}
        <span style={{ color: accent, opacity: typed.cursor ? 1 : 0 }}>|</span>
      </div>
      {children ? <div style={{ marginTop: 28 }}>{children}</div> : null}
    </div>
  );
};

export const RollingCounter: React.FC<{
  value: number;
  prefix?: string;
  label?: string;
  accent?: string;
  size?: number;
  style?: CSSProperties;
}> = ({ value, prefix = "", label, accent = EMERALD, size = 76, style }) => (
  <div data-doc-el="rolling-counter" style={{ fontFamily: SANS, ...style }}>
    {label ? (
      <div style={{ fontFamily: MONO, fontSize: 19, letterSpacing: 4, textTransform: "uppercase", color: MUTED }}>
        {label}
      </div>
    ) : null}
    <div
      style={{
        fontVariantNumeric: "tabular-nums",
        fontFeatureSettings: "'tnum' 1",
        fontSize: size,
        fontWeight: 700,
        letterSpacing: -2,
        color: TEXT,
        textShadow: `0 0 30px ${accent}66`,
      }}
    >
      {formatCyberCount(value, prefix)}
    </div>
  </div>
);

export const ProgressBar: React.FC<{
  progress: number;
  accent?: string;
  label?: string;
  width?: number;
  style?: CSSProperties;
}> = ({ progress, accent = CRIMSON, label, width = 780, style }) => {
  const value = clamp01(progress);
  return (
    <div data-doc-el="progress-bar" style={{ width, ...style }}>
      {label ? (
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontFamily: MONO, fontSize: 22, color: TEXT }}>
          <span>{label}</span>
          <span style={{ color: TEXT, textShadow: `0 0 14px ${accent}` }}>{Math.round(value * 100)}%</span>
        </div>
      ) : null}
      <div style={{ height: 10, borderRadius: 6, backgroundColor: "rgba(126, 167, 159, 0.18)", overflow: "hidden" }}>
        <div style={{ width: `${(value * 100).toFixed(2)}%`, height: "100%", backgroundColor: accent, boxShadow: `0 0 26px ${accent}` }} />
      </div>
    </div>
  );
};

export const HighlightCard: React.FC<{
  text: string;
  frame: number;
  at: number;
  length: number;
  label?: string;
  stat?: string;
  accent?: string;
  width?: number;
  style?: CSSProperties;
}> = ({ text, frame, at, length, label, stat, accent = EMERALD, width = 840, style }) => {
  const sweep = highlightSweep(frame, at, length);
  return (
    <div
      data-doc-el="highlight-card"
      style={{
        position: "relative",
        width,
        padding: "26px 32px 30px",
        borderRadius: 12,
        backgroundColor: "#F1F5F2",
        color: "#07110D",
        boxShadow: "0 18px 60px rgba(0, 0, 0, 0.45)",
        overflow: "hidden",
        ...style,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(sweep * 100).toFixed(2)}%`, backgroundColor: accent, opacity: 0.28 }} />
      {label ? (
        <div style={{ position: "relative", fontFamily: MONO, fontSize: 18, letterSpacing: 3, textTransform: "uppercase", color: "#35564C" }}>
          {label}
        </div>
      ) : null}
      <div style={{ position: "relative", marginTop: 12, fontFamily: SANS, fontSize: 44, fontWeight: 700, lineHeight: 1.12 }}>{text}</div>
      {stat ? (
        <div
          style={{
            position: "relative",
            display: "inline-block",
            marginTop: 22,
            padding: "8px 16px",
            border: `2px solid ${accent}`,
            borderRadius: 6,
            fontFamily: MONO,
            fontSize: 24,
            fontWeight: 700,
            color: "#07110D",
          }}
        >
          {stat}
        </div>
      ) : null}
    </div>
  );
};

export const StampSlam: React.FC<{
  text: string;
  frame: number;
  at: number;
  fps?: number;
  accent?: string;
  style?: CSSProperties;
}> = ({ text, frame, at, fps = 30, accent = CRIMSON, style }) => {
  const springValue = spring({
    frame: Math.max(0, frame - at),
    fps,
    config: { damping: 12, stiffness: 240, mass: 0.7 },
  });
  const pose = stampPose(frame, fps, at);
  const scale = 1.45 - 0.45 * springValue;
  const opacity = clamp01(springValue * 1.8);
  return (
    <div
      data-doc-el="stamp-slam"
      style={{
        transform: `rotate(${(-10 + pose.shake * 0.08).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        opacity,
        padding: "20px 38px",
        border: `3px solid ${accent}`,
        borderRadius: 8,
        fontFamily: SANS,
        fontSize: 58,
        fontWeight: 800,
        letterSpacing: 4,
        textTransform: "uppercase",
        color: TEXT,
        backgroundColor: "rgba(20, 2, 8, 0.78)",
        boxShadow: `0 0 48px ${accent}88, 0 0 0 2px rgba(255, 255, 255, 0.08) inset`,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

export const TimelineRail: React.FC<{
  progress: number;
  milestone?: number;
  accent?: string;
  width?: number;
  style?: CSSProperties;
}> = ({ progress, milestone, accent = CRIMSON, width = 840, style }) => {
  const p = clamp01(progress);
  const dot = clamp01(milestone ?? p);
  return (
    <div data-doc-el="timeline-rail" style={{ position: "relative", width, height: 24, ...style }}>
      <div style={{ position: "absolute", top: 11, left: 0, right: 0, height: 2, backgroundColor: "rgba(126, 167, 159, 0.24)" }} />
      <div style={{ position: "absolute", top: 11, left: 0, width: `${(p * 100).toFixed(2)}%`, height: 2, backgroundColor: accent, boxShadow: `0 0 18px ${accent}` }} />
      <div
        style={{
          position: "absolute",
          top: 12,
          left: `${(dot * 100).toFixed(2)}%`,
          width: 16,
          height: 16,
          marginLeft: -8,
          marginTop: -7,
          borderRadius: "50%",
          backgroundColor: accent,
          boxShadow: `0 0 24px ${accent}, 0 0 0 4px rgba(255, 59, 92, 0.18)`,
        }}
      />
    </div>
  );
};

export const CYBER_HOOK_COLORS = { emerald: EMERALD, crimson: CRIMSON, ink: INK, text: TEXT, muted: MUTED } as const;

export const CYBER_HOOK_CANVAS = { width: WIDTH, height: HEIGHT } as const;
