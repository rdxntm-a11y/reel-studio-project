import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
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
import { CLAMP, clamp01, countTo } from "../motion";

export const CYBER_HOOK_DURATION = 300;

const { emerald, crimson, ink, muted, text } = CYBER_HOOK_COLORS;
const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', monospace";
const SAFE_X = 60;
const SAFE_W = 840;
const WATERMARK_Y = 266;
const DEMO_LABEL_Y = 322;
const RAIL_Y = 1408;
const CAPTION_Y = 1490;

const Shell: React.FC<{ frame: number; children: ReactNode }> = ({ frame, children }) => (
  <AbsoluteFill style={{ backgroundColor: ink }}>
    <ThemeBackdrop frame={frame} duration={CYBER_HOOK_DURATION} flipAt={150} />
    <div
      data-doc-el="watermark"
      style={{
        position: "absolute",
        left: SAFE_X,
        top: WATERMARK_Y,
        width: SAFE_W,
        textAlign: "center",
        fontFamily: MONO,
        fontSize: 18,
        letterSpacing: 4,
        textTransform: "uppercase",
        color: text,
        opacity: 0.5,
      }}
    >
      THE VAULT DOCS
    </div>
    <div
      style={{
        position: "absolute",
        left: SAFE_X,
        top: DEMO_LABEL_Y,
        fontFamily: MONO,
        fontSize: 16,
        letterSpacing: 3,
        textTransform: "uppercase",
        color: muted,
      }}
    >
      FICTIONAL DEMO DATA
    </div>
    {children}
    <div
      data-doc-el="caption-lane"
      style={{
        position: "absolute",
        left: SAFE_X,
        top: CAPTION_Y,
        width: SAFE_W,
        textAlign: "center",
        fontFamily: MONO,
        fontSize: 17,
        letterSpacing: 2,
        textTransform: "uppercase",
        color: muted,
      }}
    >
      SPECIMEN REEL · NOT A REAL CLAIM · NO SOURCES
    </div>
  </AbsoluteFill>
);

const EmeraldPhase: React.FC<{ frame: number }> = ({ frame }) => {
  const countdown = Math.max(0, 10 - countTo(frame, 0, 90, 10));
  const views = countTo(frame, 75, 60, 2_480_000);
  const slide = interpolate(frame, [75, 90], [64, 0], CLAMP);
  const opacity = interpolate(frame, [75, 88], [0, 1], CLAMP);

  return (
    <>
      <div style={{ position: "absolute", right: SAFE_X, top: 380, textAlign: "right" }}>
        <RollingCounter value={countdown} label="T-MINUS" accent={emerald} size={72} />
      </div>
      <div style={{ position: "absolute", left: SAFE_X, top: 470 }}>
        <TerminalCard
          label="INTERCEPT / 00:03"
          text={"TRACE ID: VAULT-7734\nPINGING 12 NODES..."}
          frame={frame}
          at={0}
          cps={12}
          accent={emerald}
        />
      </div>
      <div style={{ position: "absolute", left: SAFE_X, top: 760 }}>
        <HighlightCard
          label="MATCH"
          text="PATTERN FOUND IN DEMO SET"
          stat="94% / SPECIMEN"
          frame={frame}
          at={20}
          length={40}
          accent={emerald}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: SAFE_X + slide,
          top: 1010,
          opacity,
          padding: "22px 28px",
          border: `1px solid ${emerald}66`,
          borderRadius: 12,
          backgroundColor: "rgba(4, 18, 14, 0.78)",
        }}
      >
        <RollingCounter value={views} label="VIEWS / 24H" accent={emerald} size={64} />
      </div>
    </>
  );
};

const CrimsonPhase: React.FC<{ frame: number }> = ({ frame }) => {
  const decrypt = clamp01((frame - 160) / 90);
  const unaccounted = Math.round(interpolate(frame, [180, 270], [0, 4_200_000], CLAMP));

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: SAFE_X,
          top: 380,
          width: SAFE_W,
          padding: "14px 24px",
          borderRadius: 8,
          backgroundColor: `${crimson}1F`,
          border: `1px solid ${crimson}`,
          boxShadow: `0 0 34px ${crimson}44`,
          fontFamily: MONO,
          fontSize: 24,
          letterSpacing: 3,
          textTransform: "uppercase",
          color: text,
        }}
      >
        ALERT: TRANSFER DETECTED · DEMO
      </div>
      <div style={{ position: "absolute", left: SAFE_X, top: 470 }}>
        <TerminalCard
          label="DECRYPT / LEDGER"
          text="LEDGER SYNC IN PROGRESS"
          frame={frame}
          at={155}
          cps={14}
          accent={crimson}
        >
          <ProgressBar progress={decrypt} label="DECRYPT" accent={crimson} width={780} />
        </TerminalCard>
      </div>
      <div style={{ position: "absolute", left: SAFE_X, top: 790 }}>
        <RollingCounter value={unaccounted} prefix="₹" label="UNACCOUNTED / DEMO" accent={crimson} size={76} />
      </div>
      <div
        style={{
          position: "absolute",
          left: SAFE_X,
          top: 920,
          padding: "12px 28px",
          borderRadius: 999,
          border: `1px solid ${crimson}`,
          backgroundColor: `${crimson}22`,
          boxShadow: `0 0 36px ${crimson}66`,
          color: text,
          fontFamily: MONO,
          fontSize: 22,
          letterSpacing: 3,
          textTransform: "uppercase",
        }}
      >
        CASE FLAGGED
      </div>
      <div style={{ position: "absolute", left: SAFE_X + 430, top: 990 }}>
        <StampSlam text="FLAGGED" frame={frame} at={235} accent={crimson} />
      </div>
      <TimelineRail
        progress={clamp01((frame - 150) / 150)}
        milestone={0.78}
        accent={crimson}
        width={SAFE_W}
        style={{ position: "absolute", left: SAFE_X, top: RAIL_Y }}
      />
    </>
  );
};

export const CyberHookDemo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Shell frame={frame}>
      {frame < 150 ? <EmeraldPhase frame={frame} /> : <CrimsonPhase frame={frame} />}
    </Shell>
  );
};
