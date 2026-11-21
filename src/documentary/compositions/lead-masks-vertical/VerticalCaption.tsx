import { useCurrentFrame } from "remotion";
import { clamp01, springAt } from "../../motion";
import { alpha, type DocTheme } from "../../theme";
import type { DocWord } from "../../types";
import { VERTICAL_FPS, VERTICAL_SAFE, VERTICAL_SAFE_BOX } from "./geometry";

type VerticalCaptionProps = {
  words: DocWord[];
  from: number;
  theme: DocTheme;
  duration: number;
  fps?: number;
  size?: number;
  groupSize?: number;
};

export const VerticalCaption: React.FC<VerticalCaptionProps> = ({
  words,
  from,
  theme,
  duration,
  fps = VERTICAL_FPS,
  size = 46,
  groupSize = 4,
}) => {
  const local = useCurrentFrame();
  const absolute = from + local;
  const time = absolute / fps;
  if (!words.length) return null;

  let activeIndex = -1;
  for (let i = 0; i < words.length; i++) {
    if (time >= words[i].start && time < words[i].end) {
      activeIndex = i;
      break;
    }
  }
  if (activeIndex < 0) return null;

  const group = Math.floor(activeIndex / groupSize);
  const start = group * groupSize;
  const visible = words.slice(start, start + groupSize);
  const localStart = Math.round(words[start].start * fps) - from;

  return (
    <div
      data-doc-el="caption"
      data-doc-keep-transform="true"
      style={{
        position: "absolute",
        left: VERTICAL_SAFE_BOX.x,
        bottom: VERTICAL_SAFE.bottom + 24,
        width: VERTICAL_SAFE_BOX.width,
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "0 16px",
        padding: "12px 22px",
        background: `linear-gradient(90deg, transparent, ${alpha(theme.color.void, 76)} 10%, ${alpha(theme.color.void, 76)} 90%, transparent)`,
      }}
    >
      {visible.map((word, index) => {
        const isActive = start + index === activeIndex;
        const enter = springAt(local, fps, localStart + index * 2);
        const opacity = clamp01(enter * (isActive ? 1 : 0.72));
        const scale = isActive ? 1.05 : 0.97 + clamp01(enter) * 0.03;
        return (
          <span
            key={`${word.word}-${start + index}`}
            style={{
              fontFamily: theme.font.body,
              fontSize: size,
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: "-0.5px",
              color: isActive ? theme.color.accent : theme.color.text,
              opacity,
              padding: isActive ? "0 4px 5px" : "0 4px",
              borderBottom: isActive ? `3px solid ${theme.color.accent}` : "3px solid transparent",
              transform: `translateY(${(1 - clamp01(enter)) * 12}px) scale(${scale.toFixed(3)})`,
              textShadow: `0 5px 20px ${alpha(theme.color.void, 96)}, 0 0 3px ${alpha(theme.color.void, 96)}`,
            }}
          >
            {word.word}
          </span>
        );
      })}
    </div>
  );
};
