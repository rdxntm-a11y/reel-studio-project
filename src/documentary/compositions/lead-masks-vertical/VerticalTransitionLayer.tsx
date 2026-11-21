import { clamp01 } from "../../motion";
import { alpha, type DocTheme } from "../../theme";
import type { TransitionKind } from "../../types";
import { VERTICAL_HEIGHT, VERTICAL_WIDTH } from "./geometry";

type TransitionLayerProps = {
  theme: DocTheme;
  mode: TransitionKind | undefined;
  frame: number;
  duration: number;
  phase: "in" | "out";
};

const LENGTH = 15;
const DIP_MIN = 0.12;
const DIP_MAX = 0.9;

const dip = (p: number) => DIP_MIN + (1 - DIP_MIN) * clamp01(p) * DIP_MAX;

export const VerticalTransitionLayer: React.FC<TransitionLayerProps> = ({ theme, mode, frame, duration, phase }) => {
  if (!mode || mode === "none") return null;
  const local = phase === "in" ? frame : frame - Math.max(0, duration - LENGTH);
  if (local < 0 || local > LENGTH) return null;
  const raw = clamp01(local / LENGTH);
  const p = phase === "in" ? 1 - raw : raw;

  if (mode === "fade") {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at 50% 50%, ${alpha(theme.color.accent, 12)}, transparent 62%), linear-gradient(175deg, ${theme.color.panel}, ${theme.color.deep})`,
          opacity: dip(p),
          pointerEvents: "none",
        }}
      />
    );
  }

  if (mode === "match") {
    const sweep = phase === "in" ? raw : 1 - raw;
    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(180deg, ${theme.color.deep}, ${theme.color.panel}, ${theme.color.deep})`,
            opacity: dip(p) * 0.72,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${(sweep * 118 - 9).toFixed(1)}%`,
            height: 3,
            background: alpha(theme.color.accent, 85),
            boxShadow: `0 0 42px ${alpha(theme.color.accent, 55)}`,
          }}
        />
      </div>
    );
  }

  if (mode === "whip") {
    const y = phase === "in" ? -100 + raw * (VERTICAL_HEIGHT + 600) : -VERTICAL_HEIGHT - 500 + raw * (VERTICAL_HEIGHT + 400);
    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {[0, 1, 2, 3, 4].map((index) => (
          <div
            key={index}
            style={{
              position: "absolute",
              left: index * (VERTICAL_WIDTH / 5),
              top: y - index * 60,
              width: VERTICAL_WIDTH / 5 + 2,
              height: VERTICAL_HEIGHT + 400,
              background: index % 2 === 0 ? alpha(theme.color.deep, 96) : alpha(theme.color.panel, 92),
              transform: "skewY(-6deg)",
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: y + 260,
            width: VERTICAL_WIDTH,
            height: 6,
            background: alpha(theme.color.accent, 85),
            boxShadow: `0 0 60px ${alpha(theme.color.accent, 45)}`,
          }}
        />
      </div>
    );
  }

  if (mode === "iris") {
    const radius = phase === "in" ? 20 + raw * 120 : 140 - raw * 120;
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: theme.color.deep,
          maskImage: `radial-gradient(circle at 50% 50%, transparent ${radius.toFixed(1)}%, black ${(radius + 3).toFixed(1)}%)`,
          pointerEvents: "none",
        }}
      />
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 8 }, (_, index) => {
        const delay = index * 1.4;
        const bar = clamp01((raw * LENGTH - delay) / (LENGTH - delay));
        const amount = phase === "in" ? bar : 1 - bar;
        const direction = phase === "in" ? -1 : 1;
        return (
          <div
            key={index}
            style={{
              position: "absolute",
              left: (index * VERTICAL_WIDTH) / 8,
              top: 0,
              width: VERTICAL_WIDTH / 8 + 2,
              height: VERTICAL_HEIGHT,
              background: index % 2 === 0 ? alpha(theme.color.deep, 96) : alpha(theme.color.panel, 88),
              transform: `translateY(${(direction * amount * VERTICAL_HEIGHT).toFixed(1)}px)`,
            }}
          />
        );
      })}
    </div>
  );
};
