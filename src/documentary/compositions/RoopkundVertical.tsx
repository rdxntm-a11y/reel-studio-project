import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import sceneScript from "../../../projects/roopkund/scene-script.json";
import check from "../../../public/documentary/roopkund/audio/check.json";
import { CLAMP } from "../motion";

export const ROOPKUND_DURATION = sceneScript.duration_frames;

type Beat = (typeof sceneScript.beats)[number];

const FPS = sceneScript.fps;
const SAFE = sceneScript.safe;
const SANS = "'Inter', 'Helvetica Neue', Arial, sans-serif";
const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', monospace";
const INK = "#06080A";
const TEXT = "#F4EEE2";
const MUTED = "rgba(244,238,226,0.58)";
const CRIMSON = "#FF4D5E";
const AMBER = "#F5C36B";
const EMERALD = "#3DF2B0";
const TEAL = "#4CE2D9";

const LAND = Easing.bezier(0.16, 1, 0.3, 1);
const LEAVE = Easing.bezier(0.7, 0, 0.84, 0);

const WORDS = [
  "agar", "Roopkund", "skeleton", "lake", "ki", "kahani", "suni", "hai,", "to",
  "ek", "DNA", "report", "ne", "sab", "palat", "diya", "—", "ek", "minute", "mein",
  "jaano", "asli", "sach.", "Uttarakhand", "mein", "paanch", "hazaar", "untees", "meter", "oopar",
  "unn", "sau", "bayalis", "mein", "saikdon", "kankal", "mile.", "suna", "tha", "—",
  "ek", "raja", "ki", "sena", "olavrasti", "mein", "khatm", "hui", "ya", "Japanese",
  "sainik", "the.", "par", "do", "hazaar", "unnis", "ki", "Nature", "study", "mein",
  "ulta", "nikla.", "ye", "ek", "saath", "nahin", "mare", "—", "aur", "ruko",
  "ye", "aaye", "kahan", "se", "the?", "adtees", "sample", "mein", "teees", "South",
  "Asian", "chaudah", "Eastern", "Mediterranean", "aur", "ek", "Southeast", "Asian", "nikla.",
  "waqt", "bhi", "alag", "—", "kareeb", "aath", "sau", "aur", "atharah", "sau",
  "isvi,", "yaani", "hazaar", "saal", "ka", "farq.", "unka", "khana", "tak", "alag",
  "tha.", "to", "na", "zyadatar", "Greek", "the,", "na", "koi", "ek", "hadsa",
  "—", "ye", "alag-alag", "sadiyon", "ke", "log", "the.", "ise", "SAVE", "karo,",
  "SHARE", "karo,", "aur", "FOLLOW", "karo."
];

const at = (i: number) => Math.round(check.words[i].start * FPS);
const wordEnd = (i: number) => Math.round(check.words[i].end * FPS);
const atText = (word: string) => {
  const idx = WORDS.findIndex((w) => w.toLowerCase() === word.toLowerCase());
  return idx < 0 ? 0 : at(idx);
};

const pIn = (frame: number, start: number, len = 11) =>
  start <= 0 ? 1 : interpolate(frame, [start, start + len], [0, 1], { ...CLAMP, easing: LAND });
const pOut = (frame: number, start: number, len = 8) =>
  1 - interpolate(frame, [start, start + len], [0, 1], { ...CLAMP, easing: LEAVE });
const land = (frame: number, start: number, from: number, to: number, len = 11) =>
  start <= 0 ? to : interpolate(frame, [start, start + len], [from, to], { ...CLAMP, easing: LAND });
const drift = (frame: number, period: number, amp: number) =>
  Math.sin((frame / period) * Math.PI * 2) * amp;
const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return v - Math.floor(v);
};

const phaseColor = (beat: Beat) => {
  if (beat.kind === "hook" || beat.kind === "folklore") return CRIMSON;
  if (beat.kind === "setup" || beat.kind === "timeline") return AMBER;
  if (beat.kind === "counter") return TEAL;
  return EMERALD;
};

const ASSET = (file: string) => staticFile(`documentary/roopkund/assets/${file}`);

const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.14 }}>
    {Array.from({ length: 34 }, (_, i) => {
      const seed = frame * 41 + i * 17;
      const x = hash(seed) * 1080;
      const y = hash(seed + 7) * 1920;
      const size = 1 + hash(seed + 13) * 2.2;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: size,
            height: size,
            backgroundColor: TEXT,
            opacity: 0.25 + hash(seed + 29) * 0.55,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

const PhotoAtmos: React.FC<{
  frame: number;
  since: number;
  file: string;
  color: string;
  blur?: number;
  from?: number;
  to?: number;
  brightness?: number;
}> = ({ frame, since, file, color, blur = 0, from = 1.05, to = 1.12, brightness = 0.62 }) => {
  const span = Math.max(30, ROOPKUND_DURATION - since);
  const p = interpolate(frame, [since, since + span], [0, 1], CLAMP);
  const scale = from + (to - from) * p + drift(frame, 430, 0.003);
  const x = drift(frame, 310, 14);
  const y = drift(frame, 260, 9) - p * 18;
  const lightX = 44 + drift(frame, 510, 7);
  return (
    <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: "-8%",
          transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
          transformOrigin: "50% 42%",
        }}
      >
        <Img
          src={ASSET(file)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: `saturate(0.78) contrast(1.08) brightness(${brightness})${blur ? ` blur(${blur}px)` : ""}`,
          }}
        />
      </div>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(6,8,10,0.56) 0%, ${color}1F 44%, rgba(6,8,10,0.76) 100%)` }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 48% 32% at ${lightX.toFixed(1)}% 30%, ${color}38, transparent 72%)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 62% at 50% 42%, transparent 12%, rgba(0,0,0,0.60) 100%)" }} />
      <Grain frame={frame} />
    </AbsoluteFill>
  );
};

const Stage: React.FC<{ children: ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      left: SAFE.x,
      top: 240,
      width: SAFE.width,
      height: 1180,
    }}
  >
    {children}
  </div>
);

const KineticLine: React.FC<{
  frame: number;
  at: number;
  color: string;
  size: number;
  weight?: number;
  lineHeight?: number;
  letterSpacing?: number;
  fromScale?: number;
  fromY?: number;
  opacity?: number;
  width?: number;
  style?: CSSProperties;
  children: ReactNode;
}> = ({
  frame,
  at: start,
  color,
  size,
  weight = 800,
  lineHeight = 1.02,
  letterSpacing = -2,
  fromScale = 1,
  fromY = 18,
  opacity = 1,
  width,
  style,
  children,
}) => {
  const p = pIn(frame, start, 11);
  const scale = land(frame, start, fromScale, 1, 11);
  const y = land(frame, start, fromY, 0, 11) + drift(frame, 240, 0.8);
  return (
    <div
      style={{
        width,
        opacity: p * opacity,
        transform: `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
        transformOrigin: "left center",
        fontFamily: SANS,
        fontSize: size,
        fontWeight: weight,
        lineHeight,
        letterSpacing,
        color,
        textShadow: "0 4px 26px rgba(0,0,0,0.85)",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const RuleSweep: React.FC<{ frame: number; at: number; color: string; width?: number; y?: number }> = ({
  frame,
  at: start,
  color,
  width = SAFE.width,
  y,
}) => {
  const p = pIn(frame, start, 12);
  return (
    <div style={{ position: "absolute", left: 0, top: y, width, height: 3, backgroundColor: `${color}44` }}>
      <div style={{ width: `${(p * 100).toFixed(2)}%`, height: 3, backgroundColor: color, boxShadow: `0 0 18px ${color}` }} />
    </div>
  );
};

const HardStamp: React.FC<{
  frame: number;
  at: number;
  color: string;
  size: number;
  text: string;
  width?: number;
  rotate?: number;
  y?: number;
}> = ({ frame, at: start, color, size, text, width, rotate = -3, y }) => {
  const p = pIn(frame, start, 11);
  const scale = land(frame, start, 1.25, 1, 11);
  return (
    <div
      style={{
        position: "relative",
        width,
        opacity: p,
        transform: `translate3d(0, ${drift(frame, 300, 1.2).toFixed(2)}px, 0) rotate(${rotate}deg) scale(${scale.toFixed(4)})`,
        padding: "14px 26px",
        border: `3px solid ${color}`,
        background: "rgba(6,8,10,0.86)",
        boxShadow: `0 10px 40px rgba(0,0,0,0.65), ${color}33 0 0 28px`,
        fontFamily: SANS,
        fontSize: size,
        fontWeight: 900,
        letterSpacing: 2,
        textTransform: "uppercase",
        color,
        textAlign: "center",
        top: y,
      }}
    >
      {text}
    </div>
  );
};

const HookStage: React.FC<{ beat: Beat; frame: number }> = ({ beat, frame }) => {
  const cut = at(10);
  const color = phaseColor(beat);
  const headlineIn = 0;
  const detailIn = at(6);
  const statIn = at(17);
  const trishul = frame >= cut;
  return (
    <>
      <PhotoAtmos frame={frame} since={trishul ? cut : 0} file={trishul ? "roopkund_trishul_2013.jpg" : "roopkund_lake_2014.jpg"} color={color} from={1.04} to={1.14} />
      <Stage>
        <div style={{ position: "absolute", top: 120, left: 0, width: SAFE.width }}>
          <KineticLine frame={frame} at={headlineIn} color={TEXT} size={86} fromScale={1.18} fromY={14}>
            {beat.headline.split("\n").map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </KineticLine>
          <RuleSweep frame={frame} at={at(5)} color={color} />
          <div style={{ position: "absolute", top: 246, opacity: pIn(frame, detailIn, 11) }}>
            <div style={{ fontFamily: SANS, fontSize: 30, lineHeight: 1.3, color: "rgba(244,238,226,0.9)", maxWidth: 760 }}>
              {beat.detail}
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              top: 392,
              opacity: pIn(frame, statIn, 11),
              transform: `translate3d(0, ${(1 - pIn(frame, statIn, 11)) * 16}px, 0)`,
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 56, fontWeight: 700, letterSpacing: -1, color }}>{beat.stat}</div>
            <div style={{ marginTop: 10, fontFamily: MONO, fontSize: 16, letterSpacing: 2, color: MUTED }}>{beat.stat_label}</div>
          </div>
        </div>
      </Stage>
    </>
  );
};

const DiscoveryStage: React.FC<{ beat: Beat; frame: number }> = ({ beat, frame }) => {
  const color = phaseColor(beat);
  const counterTrigger = at(23);
  const count = Math.round(land(frame, counterTrigger, 0, 5029, 20));
  const pinP = pIn(frame, at(23), 11);
  const pulse = 0.5 + 0.5 * Math.sin((frame / 22) * Math.PI * 2);
  const detailP = pIn(frame, at(30), 11);
  const reportP = pIn(frame, at(32), 11);
  return (
    <>
      <PhotoAtmos frame={frame} since={beat.from} file="roopkund_trishul_2013.jpg" color={color} blur={10} brightness={0.42} />
      <Stage>
        <div style={{ position: "absolute", top: 70, left: 0, width: SAFE.width }}>
          <KineticLine frame={frame} at={at(23)} color={TEXT} size={66} fromScale={1.16}>
            {beat.headline}
          </KineticLine>
          <div
            data-doc-el="elevation-counter"
            style={{
              marginTop: 18,
              fontFamily: MONO,
              fontSize: 108,
              fontWeight: 800,
              lineHeight: 0.95,
              letterSpacing: -4,
              color,
              fontVariantNumeric: "tabular-nums",
              textShadow: `0 0 40px ${color}66`,
            }}
          >
            {count.toLocaleString("en-US")}
            <span style={{ fontSize: 42, marginLeft: 10, letterSpacing: 0 }}>m</span>
          </div>
          <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 16, letterSpacing: 2.4, color: MUTED }}>{beat.stat_label}</div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 420,
            left: -40,
            width: 920,
            height: 660,
            overflow: "hidden",
            background: `radial-gradient(ellipse at 50% 50%, ${color}18, transparent 72%)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: -60,
              transform: `scale(${(1.32 + drift(frame, 500, 0.02)).toFixed(4)}) translate3d(${drift(frame, 340, 12).toFixed(1)}px, ${drift(frame, 290, 8).toFixed(1)}px, 0)`,
              opacity: pinP,
            }}
          >
            <Img src={ASSET("uttarakhand_locator.svg")} style={{ width: "100%", height: "100%", objectFit: "contain", filter: "brightness(1.35) contrast(1.08) saturate(0.9)" }} />
          </div>
          <div
            style={{
              position: "absolute",
              left: "61%",
              top: "24%",
              width: 64 + pulse * 28,
              height: 64 + pulse * 28,
              marginLeft: -(32 + pulse * 14),
              marginTop: -(32 + pulse * 14),
              borderRadius: "50%",
              border: `3px solid ${color}`,
              boxShadow: `0 0 28px ${color}`,
              opacity: pinP * (0.85 - pulse * 0.35),
            }}
          />
          <div
            style={{
              position: "absolute",
              left: "61%",
              top: "24%",
              width: 14,
              height: 14,
              marginLeft: -7,
              marginTop: -7,
              borderRadius: "50%",
              backgroundColor: color,
              boxShadow: `0 0 22px ${color}`,
              opacity: pinP,
            }}
          />
        </div>
        <div style={{ position: "absolute", top: 1120, opacity: detailP, transform: `translate3d(0, ${(1 - detailP) * 14}px, 0)` }}>
          <div style={{ fontFamily: SANS, fontSize: 28, lineHeight: 1.32, color: TEXT }}>{beat.detail}</div>
          <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 18, letterSpacing: 1.6, color, opacity: reportP }}>
            1942: H. K. MADHWAL KI OFFICIAL REPORT
          </div>
        </div>
      </Stage>
    </>
  );
};

const MythStage: React.FC<{ beat: Beat; frame: number }> = ({ beat, frame }) => {
  const color = phaseColor(beat);
  const stampAt = at(49);
  const nuanceAt = at(48);
  return (
    <>
      <PhotoAtmos frame={frame} since={beat.from} file="roopkund_skeletons_2014.jpg" color={color} from={1.08} to={1.16} brightness={0.58} />
      <Stage>
        <div style={{ position: "absolute", top: 90, left: 0, width: SAFE.width }}>
          <KineticLine frame={frame} at={at(40)} color={TEXT} size={76} fromScale={1.16}>
            {beat.headline.split("\n").map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </KineticLine>
          <RuleSweep frame={frame} at={at(44)} color={color} />
        </div>
        <div style={{ position: "absolute", top: 500, left: 0 }}>
          <HardStamp frame={frame} at={stampAt} color={color} size={54} text={beat.disputed_label || "DISPUTED HYPOTHESIS"} rotate={-4} />
        </div>
        <div style={{ position: "absolute", top: 700, opacity: pIn(frame, nuanceAt, 11) }}>
          <div style={{ fontFamily: SANS, fontSize: 30, lineHeight: 1.35, color: TEXT, maxWidth: 800 }}>
            {beat.detail}
          </div>
          <div style={{ marginTop: 16, fontFamily: MONO, fontSize: 16, letterSpacing: 2, color: MUTED }}>{beat.stat_label}</div>
        </div>
      </Stage>
    </>
  );
};

const CropProof: React.FC<{
  frame: number;
  since: number;
  file: string;
  rect: [number, number, number, number];
  color: string;
  pan?: number;
  zoom?: number;
  fullWidth: number;
  boxWidth?: number;
}> = ({ frame, since, file, rect, color, pan = 0, zoom = 1.1, fullWidth, boxWidth = 840 }) => {
  const [x1, y1, x2, y2] = rect;
  const cw = x2 - x1;
  const ch = y2 - y1;
  const p = interpolate(frame, [since, since + 90], [0, 1], CLAMP);
  const scale = zoom + p * 0.05 + drift(frame, 420, 0.003);
  const shiftX = pan * p + drift(frame, 330, 8);
  const shiftY = drift(frame, 270, 7);
  const aspect = cw / ch;
  const boxW = boxWidth;
  const boxH = Math.round(boxW / aspect);
  return (
    <div
      style={{
        position: "relative",
        width: boxW,
        height: boxH,
        overflow: "hidden",
        background: "#F5F5F2",
        boxShadow: `0 20px 60px rgba(0,0,0,0.65), 0 0 0 2px ${color}66`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: cw,
          height: ch,
          transformOrigin: "50% 50%",
          transform: `scale(${scale.toFixed(4)}) translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0)`,
        }}
      >
        <Img
          src={ASSET(file)}
          style={{
            position: "absolute",
            left: -x1,
            top: -y1,
            width: fullWidth,
            maxWidth: "none",
            display: "block",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(100deg, transparent ${Math.round(p * 100 - 18)}%, ${color}55 ${Math.round(p * 100)}%, transparent ${Math.round(p * 100 + 18)}%)`,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

const DnaTwistStage: React.FC<{ beat: Beat; frame: number }> = ({ beat, frame }) => {
  const color = phaseColor(beat);
  const proofAt = beat.from;
  const slamAt = at(62);
  const caveatAt = at(66);
  return (
    <>
      <PhotoAtmos frame={frame} since={beat.from} file="nature_fig2_genetics.png" color={color} blur={18} brightness={0.3} />
      <Stage>
        <div style={{ position: "absolute", top: 60, left: 0, width: SAFE.width }}>
          <KineticLine frame={frame} at={proofAt} color={TEXT} size={64} fromScale={1.16}>
            {beat.headline.split("\n").map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </KineticLine>
        </div>
        <div style={{ position: "absolute", top: 290, left: 0, opacity: pIn(frame, proofAt, 11) }}>
          <CropProof frame={frame} since={proofAt} file="nature_fig2_genetics.png" rect={[40, 0, 880, 580]} color={color} pan={-30} zoom={1.12} fullWidth={2025} />
          <div style={{ marginTop: 12, fontFamily: MONO, fontSize: 14, letterSpacing: 1.6, color: MUTED, textAlign: "right" }}>
            PCA / HARNEY ET AL. 2019 · 3 DISTINCT CLUSTERS
          </div>
        </div>
        <div style={{ position: "absolute", top: 920, left: 0 }}>
          <KineticLine frame={frame} at={slamAt} color={color} size={60} fromScale={1.22} fromY={14}>
            DNA ne bataya:
          </KineticLine>
          <KineticLine frame={frame} at={at(64)} color={TEXT} size={54} fromScale={1.16} fromY={12}>
            ye ek saath nahi mare
          </KineticLine>
          <div style={{ marginTop: 22, fontFamily: SANS, fontSize: 27, lineHeight: 1.34, color: "rgba(244,238,226,0.9)", opacity: pIn(frame, caveatAt, 11) }}>
            {beat.detail}
          </div>
        </div>
      </Stage>
    </>
  );
};

const AncestryStage: React.FC<{ beat: Beat; frame: number }> = ({ beat, frame }) => {
  const color = phaseColor(beat);
  const marks = "counter_beats" in beat ? (beat.counter_beats ?? []) : [];
  const t38 = at(75);
  const t23 = at(78);
  const t14 = at(81);
  const t1 = at(85);
  const latest = frame >= t1 ? marks[2] : frame >= t14 ? marks[1] : frame >= t23 ? marks[0] : null;
  const creteIn = t14;
  const creteOut = at(84);
  const creteOpacity = pIn(frame, creteIn, 11) * pOut(frame, creteOut, 8);
  const caveatP = pIn(frame, at(88), 11);
  const baseP = pIn(frame, t38, 10);
  const dotColor = (idx: number) => (idx < 23 ? AMBER : idx < 37 ? TEAL : CRIMSON);
  const dotThreshold = (idx: number) => (idx < 23 ? t23 : idx < 37 ? t14 : t1);
  return (
    <>
      <PhotoAtmos frame={frame} since={beat.from} file="roopkund_trishul_2013.jpg" color={color} blur={12} brightness={0.36} />
      <Stage>
        <div style={{ position: "absolute", top: 50, left: 0, width: SAFE.width }}>
          <KineticLine frame={frame} at={at(69)} color={TEXT} size={68} fromScale={1.16}>
            {beat.headline}
          </KineticLine>
          <div style={{ marginTop: 12, fontFamily: MONO, fontSize: 16, letterSpacing: 2.2, color: MUTED }}>
            38 GENOMES / 2019 STUDY
          </div>
        </div>
        <div style={{ position: "absolute", top: 270, left: 0, width: SAFE.width }}>
          <div
            data-doc-el="ancestry-matrix"
            style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 14, width: 840 }}
          >
            {Array.from({ length: 38 }, (_, i) => {
              const on = pIn(frame, dotThreshold(i), 10);
              const c = dotColor(i);
              const bg = on > 0 ? `${c}${Math.round(on * 230).toString(16).padStart(2, "0")}` : `rgba(244,238,226,${(0.14 + baseP * 0.42).toFixed(3)})`;
              return (
                <div
                  key={i}
                  style={{
                    height: 58,
                    borderRadius: 4,
                    border: "1px solid rgba(244,238,226,0.28)",
                    backgroundColor: bg,
                    boxShadow: on > 0 ? `0 0 20px ${c}88` : "none",
                    transform: `scale(${(0.86 + Math.max(on, baseP) * 0.14).toFixed(3)})`,
                  }}
                />
              );
            })}
          </div>
          <div style={{ marginTop: 34, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontFamily: MONO, fontSize: 96, fontWeight: 800, lineHeight: 0.9, color: color, fontVariantNumeric: "tabular-nums" }}>
                {latest ? latest.value : 38}
              </div>
              <div style={{ marginTop: 10, fontFamily: MONO, fontSize: 18, letterSpacing: 2, color }}>
                {latest ? latest.label : "GENOMES"}
              </div>
            </div>
            <div style={{ display: "flex", gap: 16, fontFamily: MONO, fontSize: 15, letterSpacing: 1.4 }}>
              <span style={{ color: AMBER }}>23 SOUTH ASIAN</span>
              <span style={{ color: TEAL }}>14 E. MED</span>
              <span style={{ color: CRIMSON }}>1 SE ASIAN</span>
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", top: 620, left: 0, width: SAFE.width, height: 360, opacity: creteOpacity }}>
          <div style={{ width: SAFE.width, height: 330, overflow: "hidden", background: "rgba(6,8,10,0.88)", boxShadow: `0 16px 48px rgba(0,0,0,0.6), 0 0 0 2px ${TEAL}88` }}>
            <Img src={ASSET("crete_locator.svg")} style={{ width: "100%", height: "100%", objectFit: "contain", filter: "brightness(1.25)" }} />
          </div>
          <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 14, letterSpacing: 1.8, color: TEAL, textAlign: "right" }}>
            CRETE / EASTERN MEDITERRANEAN · ANCESTRY AFFINITY
          </div>
        </div>
        <svg
          width={SAFE.width}
          height={190}
          viewBox="0 0 840 190"
          style={{ position: "absolute", top: 940, left: 0, opacity: pIn(frame, t23, 11) }}
        >
          <path d="M 90 40 Q 380 10 640 130" fill="none" stroke={TEAL} strokeWidth={3} strokeDasharray="10 8" opacity={pIn(frame, t14, 11)} />
          <path d="M 700 35 Q 520 60 640 130" fill="none" stroke={AMBER} strokeWidth={3} opacity={pIn(frame, t23, 11)} />
          <path d="M 430 165 Q 560 155 640 130" fill="none" stroke={CRIMSON} strokeWidth={2} opacity={pIn(frame, t1, 11)} />
          <circle cx={640} cy={130} r={11 + drift(frame, 26, 3)} fill={color} />
          <text x={650} y={136} fill={TEXT} fontFamily={MONO} fontSize={18}>ROOPKUND</text>
        </svg>
        <div style={{ position: "absolute", top: 1120, opacity: caveatP }}>
          <div style={{ fontFamily: SANS, fontSize: 30, fontWeight: 700, color: TEXT }}>
            DNA match ≠ modern Greek passport
          </div>
        </div>
      </Stage>
    </>
  );
};

const TimelineStage: React.FC<{ beat: Beat; frame: number }> = ({ beat, frame }) => {
  const color = phaseColor(beat);
  const marks = "markers" in beat ? (beat.markers ?? []) : [];
  const aAt = at(94);
  const bAt = at(97);
  const gapAt = at(101);
  const figAt = beat.from;
  const baseP = pIn(frame, beat.from, 11);
  const aP = pIn(frame, aAt, 11);
  const bP = pIn(frame, bAt, 11);
  const gapP = pIn(frame, gapAt, 11);
  const figP = pIn(frame, figAt, 11) * pOut(frame, beat.to - 6, 6);
  return (
    <>
      <PhotoAtmos frame={frame} since={beat.from} file="roopkund_lake_2014.jpg" color={color} blur={12} brightness={0.36} />
      <Stage>
        <div style={{ position: "absolute", top: 60, left: 0, width: SAFE.width }}>
          <KineticLine frame={frame} at={at(89)} color={TEXT} size={72} fromScale={1.16}>
            {beat.headline}
          </KineticLine>
          <div style={{ marginTop: 12, fontFamily: SANS, fontSize: 28, color: "rgba(244,238,226,0.88)" }}>
            Carbon dates overlap nahi karti — alag sadiyan
          </div>
          <RuleSweep frame={frame} at={at(91)} color={color} />
        </div>
        <div style={{ position: "absolute", top: 1030, left: 0, width: SAFE.width, opacity: baseP }}>
          <div style={{ position: "relative", height: 210 }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 104, height: 3, backgroundColor: "rgba(244,238,226,0.22)" }} />
            <div style={{ position: "absolute", left: "10%", width: "18%", top: 86, height: 38, border: `2px solid ${AMBER}55`, opacity: 0.5 + aP * 0.5 }} />
            <div style={{ position: "absolute", left: "70%", width: "18%", top: 86, height: 38, border: `2px solid ${color}55`, opacity: 0.5 + bP * 0.5 }} />
            <div style={{ position: "absolute", left: "10%", width: `${(aP * 18).toFixed(2)}%`, top: 86, height: 38, border: `3px solid ${AMBER}`, background: `${AMBER}44`, opacity: aP }} />
            <div style={{ position: "absolute", left: "70%", width: `${(bP * 18).toFixed(2)}%`, top: 86, height: 38, border: `3px solid ${color}`, background: `${color}44`, opacity: bP }} />
            <div style={{ position: "absolute", left: "28%", width: `${(gapP * 42).toFixed(2)}%`, top: 104, height: 3, backgroundColor: CRIMSON, boxShadow: `0 0 20px ${CRIMSON}`, opacity: gapP }} />
            <div style={{ position: "absolute", left: "28%", top: 46, fontFamily: MONO, fontSize: 22, fontWeight: 800, letterSpacing: 2, color: CRIMSON, opacity: gapP }}>
              ~1,000 YEAR GAP
            </div>
            <div style={{ position: "absolute", left: "10%", top: 136, fontFamily: MONO, fontSize: 19, fontWeight: 700, color: AMBER, opacity: aP }}>
              Roopkund_A · ~800 CE
            </div>
            <div style={{ position: "absolute", left: "70%", top: 136, fontFamily: MONO, fontSize: 19, fontWeight: 700, color, opacity: bP }}>
              Roopkund_B · ~1800 CE
            </div>
            <div style={{ position: "absolute", left: "10%", top: 172, fontFamily: MONO, fontSize: 16, color: TEXT, opacity: aP }}>
              I6943 675–769 · I6941 894–985 CE
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", top: 320, left: 0, opacity: figP }}>
          <CropProof frame={frame} since={figAt} file="nature_fig3_radiocarbon_isotopes.png" rect={[0, 0, 840, 903]} color={color} pan={-24} zoom={1.08} fullWidth={1765} boxWidth={620} />
          <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 13, letterSpacing: 1.6, color: MUTED, textAlign: "right" }}>
            RADIOCARBON / HARNEY ET AL. 2019
          </div>
        </div>
        <div style={{ position: "absolute", top: 1270, fontFamily: MONO, fontSize: 16, letterSpacing: 1.5, color: MUTED }}>
          {marks.length === 2 ? "TWO SEPARATE PERIODS · NON-OVERLAPPING 95% CIs" : ""}
        </div>
      </Stage>
    </>
  );
};

const isotopeDots = Array.from({ length: 42 }, (_, i) => {
  const groupA = i < 21;
  const k = groupA ? i : i - 21;
  return {
    groupA,
    x: groupA ? 110 + (k % 7) * 46 + hash(i * 3) * 26 : 500 + (k % 7) * 44 + hash(i * 5) * 24,
    y: groupA ? 190 + Math.floor(k / 7) * 92 + hash(i * 7) * 34 : 120 + Math.floor(k / 7) * 88 + hash(i * 11) * 32,
  };
});

const DietVerdictStage: React.FC<{ beat: Beat; frame: number }> = ({ beat, frame }) => {
  const color = phaseColor(beat);
  const dietAt = at(105);
  const verdictAt = at(110);
  return (
    <>
      <PhotoAtmos frame={frame} since={beat.from} file="roopkund_trishul_2013.jpg" color={color} blur={12} brightness={0.34} />
      <Stage>
        <div style={{ position: "absolute", top: 50, left: 0, width: SAFE.width }}>
          <KineticLine frame={frame} at={dietAt} color={TEXT} size={60} fromScale={1.16}>
            Lifetime diet fingerprint
          </KineticLine>
          <div style={{ marginTop: 10, fontFamily: SANS, fontSize: 28, color: "rgba(244,238,226,0.9)" }}>
            ancestry groups se match hua · δ13C / δ15N
          </div>
          <RuleSweep frame={frame} at={at(106)} color={color} />
        </div>
        <div
          data-doc-el="isotope-plot"
          style={{
            position: "absolute",
            top: 250,
            left: 0,
            width: SAFE.width,
            height: 560,
            background: "rgba(6,8,10,0.62)",
            boxShadow: `0 18px 50px rgba(0,0,0,0.55), 0 0 0 1px ${color}44`,
            opacity: pIn(frame, dietAt, 11),
          }}
        >
          <svg width={840} height={560} viewBox="0 0 840 560" style={{ position: "absolute", inset: 0 }}>
            <line x1={70} y1={470} x2={780} y2={470} stroke="rgba(244,238,226,0.3)" strokeWidth={2} />
            <line x1={70} y1={50} x2={70} y2={470} stroke="rgba(244,238,226,0.3)" strokeWidth={2} />
            <ellipse cx={230} cy={275} rx={170} ry={130} fill={`${AMBER}1A`} stroke={AMBER} strokeWidth={2} strokeDasharray="8 6" />
            <ellipse cx={640} cy={230} rx={150} ry={125} fill={`${TEAL}1A`} stroke={TEAL} strokeWidth={2} strokeDasharray="8 6" />
            {isotopeDots.map((d, i) => {
              const c = d.groupA ? AMBER : TEAL;
              const p = pIn(frame, dietAt + (i % 8), 10);
              return <circle key={i} cx={d.x} cy={d.y} r={8 * p + drift(frame, 220 + i, 0.4)} fill={c} opacity={p * 0.9} />;
            })}
          </svg>
          <div style={{ position: "absolute", left: 110, top: 470, fontFamily: MONO, fontSize: 17, fontWeight: 700, color: AMBER }}>GROUP A</div>
          <div style={{ position: "absolute", left: 510, top: 470, fontFamily: MONO, fontSize: 17, fontWeight: 700, color: TEAL }}>GROUP B</div>
          <div style={{ position: "absolute", right: 24, bottom: 14, fontFamily: MONO, fontSize: 14, color: MUTED }}>δ13C →</div>
          <div style={{ position: "absolute", left: 16, top: 32, fontFamily: MONO, fontSize: 14, color: MUTED }}>δ15N ↑</div>
        </div>
        <div style={{ position: "absolute", top: 880, left: 0 }}>
          <HardStamp frame={frame} at={verdictAt} color={color} size={52} text="NO SINGLE EVENT" rotate={-3} />
        </div>
        <div style={{ position: "absolute", top: 1040, fontFamily: SANS, fontSize: 29, lineHeight: 1.34, color: TEXT, opacity: pIn(frame, at(118), 11) }}>
          {beat.detail}
        </div>
      </Stage>
    </>
  );
};

const ActionStrike: React.FC<{
  frame: number;
  at: number;
  color: string;
  label: string;
  sub: string;
  top: number;
}> = ({ frame, at: start, color, label, sub, top }) => {
  const p = pIn(frame, start, 11);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        width: SAFE.width,
        opacity: p,
        transform: `translate3d(${land(frame, start, 26, 0, 11).toFixed(1)}px, 0, 0)`,
        borderBottom: `2px solid ${color}44`,
        paddingBottom: 14,
      }}
    >
      <div style={{ fontFamily: SANS, fontSize: 66, fontWeight: 900, letterSpacing: 1, lineHeight: 1, color }}>
        {label}
      </div>
      <div style={{ marginTop: 8, fontFamily: SANS, fontSize: 28, fontWeight: 600, color: TEXT }}>{sub}</div>
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: -2,
          width: `${(p * 100).toFixed(2)}%`,
          height: 3,
          backgroundColor: color,
          boxShadow: `0 0 20px ${color}`,
        }}
      />
    </div>
  );
};

const OutroStage: React.FC<{ beat: Beat; frame: number }> = ({ beat, frame }) => {
  const color = phaseColor(beat);
  const strikeIn = beat.from;
  const saveAt = atText("SAVE");
  const shareAt = atText("SHARE");
  const followAt = atText("FOLLOW");
  const caseAt = wordEnd(133) + 30;
  const hold = pIn(frame, caseAt, 10);
  const settle = land(frame, caseAt + 10, 1.02, 1, 10);
  return (
    <>
      <PhotoAtmos frame={frame} since={beat.from} file="roopkund_trishul_2013.jpg" color={color} from={1.04} to={1.12} brightness={0.48} />
      <Stage>
        <div style={{ position: "absolute", top: 30, left: 0, width: SAFE.width, transform: `scale(${settle.toFixed(4)})`, transformOrigin: "50% 30%" }}>
          <KineticLine frame={frame} at={strikeIn} color={MUTED} size={32} weight={600} letterSpacing={0} fromY={10}>
            DNA ne "kahan se" bata diya.
          </KineticLine>
          <KineticLine frame={frame} at={strikeIn} color={TEXT} size={64} fromScale={1.25} fromY={10} lineHeight={1.0} letterSpacing={-1.5}>
            <div>1,000 SAAL BAAD BHI...</div>
            <div style={{ color }}>WAHI LAKE KYUN?</div>
          </KineticLine>
          <KineticLine frame={frame} at={strikeIn + 12} color={TEXT} size={30} weight={600} letterSpacing={0} fromY={10}>
            "Kyun" ka jawab aaj bhi missing hai.
          </KineticLine>
          <RuleSweep frame={frame} at={strikeIn + 12} color={color} />
        </div>
        <ActionStrike frame={frame} at={saveAt} color={color} label="SAVE" sub="jab koi purani story sunaye" top={470} />
        <ActionStrike frame={frame} at={shareAt} color={color} label="SHARE" sub="1 friend jise yeh twist nahi pata" top={640} />
        <ActionStrike frame={frame} at={followAt} color={color} label="FOLLOW" sub="next DNA-verified mystery file" top={810} />
        <div style={{ position: "absolute", top: 1010, left: 0, opacity: hold, transform: `scale(${settle.toFixed(4)})`, transformOrigin: "left center" }}>
          <HardStamp frame={frame} at={caseAt} color={color} size={48} text="CASE: STILL OPEN" rotate={-2} />
          <div style={{ marginTop: 18, fontFamily: SANS, fontSize: 30, fontWeight: 700, color: TEXT }}>
            Best theory comments mein likho.
          </div>
          <div style={{ marginTop: 16, fontFamily: MONO, fontSize: 15, letterSpacing: 1.2, color: MUTED }}>
            Harney et al., Nature Communications 2019
          </div>
        </div>
      </Stage>
    </>
  );
};

const CaptionLane: React.FC<{ frame: number; beat: Beat }> = ({ frame, beat }) => {
  const color = phaseColor(beat);
  let activeWord = -1;
  for (let i = 0; i < WORDS.length; i++) {
    if (frame >= at(i) && frame < wordEnd(i) + 4) activeWord = i;
  }
  if (activeWord < 0) return null;
  const cue = sceneScript.captions.find((c) => frame >= c.start && frame < c.end);
  if (!cue) return null;
  const tokens = cue.text.split(" ");
  let cursor = 0;
  const startIndex = sceneScript.captions.findIndex((c) => c.start === cue.start);
  for (let c = 0; c < startIndex; c++) {
    cursor += sceneScript.captions[c].text.split(" ").length;
  }
  return (
    <div
      data-doc-el="caption-lane"
      style={{
        position: "absolute",
        left: SAFE.x,
        top: SAFE.caption_y - 18,
        width: SAFE.width,
        textAlign: "center",
        fontFamily: SANS,
        fontSize: 30,
        fontWeight: 700,
        lineHeight: 1.24,
        wordBreak: "break-word",
        textShadow: "0 2px 12px rgba(0,0,0,0.98)",
      }}
    >
      {tokens.map((token, i) => {
        const index = cursor + i;
        const active = index === activeWord;
        return (
          <span
            key={`${cue.start}-${i}`}
            style={{
              marginRight: 7,
              color: active ? color : "rgba(244,238,226,0.72)",
              textShadow: active ? `0 0 18px ${color}, 0 2px 10px rgba(0,0,0,0.98)` : "0 2px 8px rgba(0,0,0,0.95)",
            }}
          >
            {token}
          </span>
        );
      })}
    </div>
  );
};

const CreditLine: React.FC<{ beat: Beat; frame: number }> = ({ beat, frame }) => {
  const credit = frame < at(10)
    ? sceneScript.beats[0].credit
    : beat.kind === "outro"
      ? sceneScript.beats[7].credit
      : beat.credit;
  return (
    <div
      data-doc-el="source-credit"
      style={{
        position: "absolute",
        left: SAFE.x,
        top: 1424,
        width: SAFE.width,
        fontFamily: MONO,
        fontSize: 12,
        letterSpacing: 1,
        color: "rgba(244,238,226,0.62)",
        textAlign: "right",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}
    >
      {credit}
    </div>
  );
};

const BeatStage: React.FC<{ beat: Beat; frame: number }> = ({ beat, frame }) => {
  if (beat.kind === "hook") return <HookStage beat={beat} frame={frame} />;
  if (beat.kind === "setup") return <DiscoveryStage beat={beat} frame={frame} />;
  if (beat.kind === "folklore") return <MythStage beat={beat} frame={frame} />;
  if (beat.kind === "contradiction") return <DnaTwistStage beat={beat} frame={frame} />;
  if (beat.kind === "counter") return <AncestryStage beat={beat} frame={frame} />;
  if (beat.kind === "timeline") return <TimelineStage beat={beat} frame={frame} />;
  if (beat.kind === "verdict") return <DietVerdictStage beat={beat} frame={frame} />;
  return <OutroStage beat={beat} frame={frame} />;
};

export const RoopkundVertical: React.FC = () => {
  const frame = useCurrentFrame();
  const beat =
    (sceneScript.beats as Beat[]).find((b) => frame >= b.from && frame < b.to) ??
    (sceneScript.beats[sceneScript.beats.length - 1] as Beat);
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <Audio src={staticFile("documentary/roopkund/audio/track.mp3")} />
      <BeatStage beat={beat} frame={frame} />
      <CaptionLane frame={frame} beat={beat} />
      <CreditLine beat={beat} frame={frame} />
    </AbsoluteFill>
  );
};
