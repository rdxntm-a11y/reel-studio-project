import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import sceneScript from "../../../projects/roopkund/scene-script.json";
import { StampSlam, TerminalCard, TimelineRail } from "../components/CyberHookKit";
import { CLAMP, ease } from "../motion";

export const ROOPKUND_DURATION = sceneScript.duration_frames;

type Beat = (typeof sceneScript.beats)[number];
type Caption = (typeof sceneScript.captions)[number];

const EMERALD = "#2BF5B0";
const CRIMSON = "#FF3B5C";
const AMBER = "#FFB35C";
const TEXT = "#F2EBDD";
const INK = "#0A0A0C";
const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', monospace";
const SANS = "'Inter', 'Helvetica Neue', Arial, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";
const SAFE = sceneScript.safe;
const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

const accentFor = (beat: Beat) => (beat.accent === "crimson" ? CRIMSON : EMERALD);
const bgFor = (frame: number): string => {
  if (frame < sceneScript.mood_flip_frame) return "roopkund_lake_2014.jpg";
  if (frame < 1090) return "roopkund_trishul_2013.jpg";
  return "roopkund_mystery_lake_2016.jpg";
};
const chapterLabel = (beat: Beat): string => {
  const k = beat.kind;
  if (k === "hook" || k === "setup" || k === "folklore") return "COMMON BELIEF";
  if (k === "contradiction" || k === "counter") return "CONTRADICT";
  if (k === "timeline") return "STAY";
  if (k === "verdict" || k === "outro") return "WHY";
  return "SOURCE";
};

const rise = (frame: number, at: number, len = 14) =>
  at === 0 ? 1 : interpolate(frame, [at, at + len], [0, 1], { ...CLAMP, easing: EASE_OUT });

const snapPose = (frame: number, at: number, distance = 20) => {
  if (at <= 0) return { opacity: 1, transform: "translateY(0px)" };
  const t = interpolate(frame, [at, at + 6], [0, 1], CLAMP);
  return { opacity: 0.8 + 0.2 * t, transform: `translateY(${Math.round((1 - t) * distance)}px)` };
};

const Backdrop: React.FC<{ frame: number }> = ({ frame }) => {
  const asset = bgFor(frame);
  const p = interpolate(frame, [0, ROOPKUND_DURATION - 1], [0, 1], CLAMP);
  const scale = 1.08 + p * 0.04;
  const tint = frame >= sceneScript.mood_flip_frame ? "rgba(10, 50, 34, 0.18)" : "rgba(70, 10, 18, 0.16)";
  return (
    <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: "-6%",
          transform: `scale(${scale.toFixed(4)}) translateY(${(-p * 18).toFixed(1)}px)`,
          transformOrigin: "50% 40%",
        }}
      >
        <Img
          src={staticFile(`documentary/roopkund/assets/${asset}`)}
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(8px) saturate(0.72) brightness(0.58) contrast(1.06)" }}
        />
      </div>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,10,12,0.42) 0%, ${tint} 36%, rgba(10,10,12,0.62) 100%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 72% 58% at 50% 40%, rgba(0,0,0,0.02), rgba(0,0,0,0.44) 100%)" }} />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(242,235,221,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(242,235,221,0.02) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 180px rgba(0,0,0,0.55)" }} />
    </AbsoluteFill>
  );
};

const LabelPill: React.FC<{
  text: string;
  x: number;
  y: number;
  tone?: "emerald" | "crimson" | "neutral";
  frame: number;
  at?: number;
  w?: number;
}> = ({ text, x, y, tone = "neutral", frame, at = 0, w }) => {
  const p = rise(frame, at, 12);
  const border = tone === "crimson" ? `${CRIMSON}cc` : tone === "emerald" ? `${EMERALD}cc` : "rgba(242,235,221,0.55)";
  const fg = tone === "crimson" ? CRIMSON : tone === "emerald" ? EMERALD : TEXT;
  return (
    <div
      data-doc-el="label-pill"
      style={{ position: "absolute", left: x, top: y, width: w, opacity: p, transform: `translateY(${((1 - p) * 10).toFixed(1)}px)` }}
    >
      <div
        style={{
          display: "inline-block",
          maxWidth: "100%",
          padding: "10px 16px",
          background: "rgba(0,0,0,0.82)",
          border: `1px solid ${border}`,
          borderLeft: `4px solid ${border}`,
          boxShadow: "0 8px 28px rgba(0,0,0,0.45)",
        }}
      >
        <div style={{ fontFamily: MONO, fontSize: 16, letterSpacing: 2.2, textTransform: "uppercase", color: fg }}>{text}</div>
      </div>
    </div>
  );
};

const DossierCard: React.FC<{
  label: string;
  headline: string;
  body?: string;
  accent: string;
  frame: number;
  at: number;
  width?: number;
  style?: CSSProperties;
  children?: ReactNode;
  headlineSize?: number;
}> = ({ label, headline, body, accent, frame, at, width = SAFE.width, style, children, headlineSize = 50 }) => {
  const pose = snapPose(frame, at, 24);
  return (
    <div
      data-doc-el="dossier-card"
      style={{
        width,
        padding: "22px 26px 24px",
        background: "rgba(10,10,12,0.86)",
        border: `1px solid ${accent}88`,
        borderLeft: `5px solid ${accent}`,
        boxShadow: `0 18px 50px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.04) inset`,
        opacity: pose.opacity,
        transform: pose.transform,
        ...style,
      }}
    >
      <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: 3, textTransform: "uppercase", color: accent, marginBottom: 10 }}>{label}</div>
      <div style={{ fontFamily: SERIF, fontSize: headlineSize, lineHeight: 1.06, fontWeight: 700, color: TEXT, whiteSpace: "pre-line" }}>{headline}</div>
      {body ? <div style={{ marginTop: 14, fontFamily: SANS, fontSize: 26, lineHeight: 1.4, color: "rgba(242,235,221,0.94)", whiteSpace: "pre-line" }}>{body}</div> : null}
      {children}
    </div>
  );
};

const EvidenceInset: React.FC<{
  file: string;
  credit: string;
  accent: string;
  frame: number;
  at: number;
  width?: number;
  height?: number;
  label?: string;
  fit?: "cover" | "contain";
  tone?: "photo" | "doc";
}> = ({ file, credit, accent, frame, at, width = SAFE.width, height = 300, label, fit = "contain", tone = "doc" }) => {
  const pose = snapPose(frame, at, 24);
  const isPhoto = tone === "photo" || fit === "cover";
  return (
    <div
      data-doc-el="evidence-image"
      style={{
        width,
        padding: isPhoto ? 0 : "12px 14px 10px",
        border: `1px solid ${isPhoto ? "rgba(242,235,221,0.28)" : "rgba(242,235,221,0.38)"}`,
        borderTop: `3px solid ${accent}`,
        backgroundColor: "rgba(10,10,12,0.92)",
        boxShadow: "0 18px 46px rgba(0,0,0,0.55)",
        opacity: pose.opacity,
        transform: pose.transform,
        overflow: "hidden",
      }}
    >
      {label && !isPhoto ? <div style={{ marginBottom: 8, fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: accent, textTransform: "uppercase" }}>{label}</div> : null}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: isPhoto ? height : height - 42,
          padding: isPhoto ? 0 : "10px 14px",
          backgroundColor: isPhoto ? "#0A0A0C" : "rgba(241,245,242,0.98)",
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile(`documentary/roopkund/assets/${file}`)}
          style={{
            width: isPhoto ? "100%" : undefined,
            height: isPhoto ? "100%" : undefined,
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: fit,
            display: "block",
            filter: isPhoto ? "saturate(0.82) contrast(1.04) brightness(0.92)" : "none",
            opacity: 1,
          }}
        />
        {label && isPhoto ? (
          <div style={{ position: "absolute", left: 16, top: 14, padding: "7px 10px", background: "rgba(0,0,0,0.72)", borderLeft: `3px solid ${accent}` }}>
            <div style={{ fontFamily: MONO, fontSize: 12, letterSpacing: 1.8, color: accent, textTransform: "uppercase" }}>{label}</div>
          </div>
        ) : null}
      </div>
      <div style={{ padding: isPhoto ? "8px 12px 10px" : "8px 0 0", fontFamily: MONO, fontSize: 13, letterSpacing: 1.2, textTransform: "uppercase", color: "rgba(242,235,221,0.72)", textAlign: "right" }}>{credit}</div>
    </div>
  );
};

const ChapterFrame: React.FC<{ beat: Beat; frame: number; children: ReactNode }> = ({ beat, frame, children }) => {
  const accent = accentFor(beat);
  const chapter = chapterLabel(beat);
  const index = sceneScript.beats.findIndex((b) => b.id === beat.id) + 1;
  const total = sceneScript.beats.length;
  const opacity = beat.from === 0 ? 1 : ease(frame, beat.from, 8, 0.85, 1);
  return (
    <AbsoluteFill style={{ opacity }}>
      <LabelPill text={chapter} x={SAFE.x} y={SAFE.label_y} tone={beat.accent === "crimson" ? "crimson" : "emerald"} frame={frame} at={beat.from} />
      <div
        data-doc-el="chapter-index"
        style={{
          position: "absolute",
          right: SAFE.x,
          top: SAFE.label_y + 10,
          fontFamily: MONO,
          fontSize: 14,
          letterSpacing: 2,
          color: "rgba(242,235,221,0.55)",
          opacity: rise(frame, beat.from === 0 ? 0 : beat.from + 4, 8),
        }}
      >
        {String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </div>
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          top: SAFE.stage_y,
          width: SAFE.width,
          height: SAFE.caption_y - SAFE.stage_y - 28,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          gap: 18,
        }}
      >
        {children}
      </div>
      <div style={{ position: "absolute", left: SAFE.x, top: SAFE.rail_y, width: SAFE.width }}>
        <TimelineRail progress={(frame - beat.from) / Math.max(1, beat.to - beat.from)} milestone={frame >= sceneScript.mood_flip_frame ? 1 : 0} accent={accent} width={SAFE.width} />
      </div>
    </AbsoluteFill>
  );
};

const StatBadge: React.FC<{ text: string; accent: string; label?: string }> = ({ text, accent, label }) => (
  <div style={{ marginTop: 14 }}>
    <div style={{ display: "inline-block", padding: "9px 14px", border: `1px solid ${accent}aa`, background: "rgba(0,0,0,0.22)", fontFamily: MONO, fontSize: 20, letterSpacing: 2, color: accent }}>
      {text}
    </div>
    {label ? <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 14, letterSpacing: 1.8, color: "rgba(242,235,221,0.72)" }}>{label}</div> : null}
  </div>
);

const BeatStage: React.FC<{ beat: Beat; frame: number }> = ({ beat, frame }) => {
  const accent = accentFor(beat);
  const at = beat.cue_frame;

  if (beat.kind === "hook") {
    return (
      <ChapterFrame beat={beat} frame={frame}>
        <DossierCard label={beat.kicker} headline={beat.headline} body={beat.detail} accent={CRIMSON} frame={frame} at={0} headlineSize={58}>
          <StatBadge text={beat.stat} accent={CRIMSON} label={beat.stat_label} />
        </DossierCard>
        <EvidenceInset file={beat.visual} credit={beat.credit} accent={CRIMSON} frame={frame} at={0} height={420} fit="cover" tone="photo" label="ROOPKUND LAKE / CHAMOLI" />
      </ChapterFrame>
    );
  }

  if (beat.kind === "setup") {
    return (
      <ChapterFrame beat={beat} frame={frame}>
        <DossierCard label={beat.kicker} headline={beat.headline} body={beat.detail} accent={accent} frame={frame} at={at - 4}>
          <StatBadge text={beat.stat} accent={accent} label={beat.stat_label} />
        </DossierCard>
        <EvidenceInset file={beat.visual} credit={beat.credit} accent={accent} frame={frame} at={at + 2} height={420} fit="contain" tone="doc" label="UTTARAKHAND / LOCATOR MAP" />
      </ChapterFrame>
    );
  }

  if (beat.kind === "folklore") {
    return (
      <ChapterFrame beat={beat} frame={frame}>
        <DossierCard label={beat.kicker} headline={beat.headline} body={beat.detail} accent={CRIMSON} frame={frame} at={at - 4}>
          <div style={{ marginTop: 16, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
            <div>
              <div style={{ fontFamily: MONO, fontSize: 14, letterSpacing: 1.8, color: "rgba(242,235,221,0.68)" }}>{beat.stat_label}</div>
            </div>
            <StampSlam text={beat.disputed_label || "DISPUTED"} frame={frame} at={at + 8} accent={CRIMSON} style={{ fontSize: 34, width: "fit-content", transform: "none" }} />
          </div>
        </DossierCard>
        <EvidenceInset file={beat.visual} credit={beat.credit} accent={CRIMSON} frame={frame} at={at + 4} height={420} fit="cover" tone="photo" label="SKELETAL REMAINS / ARCHIVE PHOTO" />
      </ChapterFrame>
    );
  }

  if (beat.kind === "contradiction") {
    return (
      <ChapterFrame beat={beat} frame={frame}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
          <div style={{ flex: 1 }}>
            <DossierCard label={beat.kicker} headline={beat.headline} body={beat.detail} accent={accent} frame={frame} at={at} width={560}>
              <StatBadge text="38 GENOMES · 3 GROUPS" accent={EMERALD} />
            </DossierCard>
          </div>
          <div style={{ paddingTop: 10 }}>
            <StampSlam text="NOT ONE EVENT" frame={frame} at={at + 2} accent={EMERALD} style={{ fontSize: 34, width: 250, textAlign: "center" }} />
          </div>
        </div>
        <EvidenceInset file={beat.visual} credit={beat.credit} accent={EMERALD} frame={frame} at={beat.from} height={430} fit="contain" tone="doc" label="GENOME DATA / HARNEY ET AL. 2019" />
      </ChapterFrame>
    );
  }

  if (beat.kind === "counter") {
    const marks = "counter_beats" in beat ? (beat.counter_beats ?? []) : [];
    const shown = marks.filter((m) => frame >= m.at);
    const latest = shown[shown.length - 1] ?? null;
    const countPose = latest ? snapPose(frame, latest.at, 12) : null;
    return (
      <ChapterFrame beat={beat} frame={frame}>
        <div style={{ padding: "24px 26px", background: "rgba(10,10,12,0.86)", border: `1px solid ${accent}88`, borderLeft: `5px solid ${accent}`, boxShadow: "0 18px 50px rgba(0,0,0,0.55)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
            <div>
              <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: 3, textTransform: "uppercase", color: accent }}>{beat.kicker}</div>
              <div style={{ marginTop: 10, fontFamily: SERIF, fontSize: 48, lineHeight: 1.06, fontWeight: 700, color: TEXT }}>{beat.headline}</div>
              <div style={{ marginTop: 10, fontFamily: SANS, fontSize: 24, lineHeight: 1.35, color: "rgba(242,235,221,0.9)" }}>{beat.detail}</div>
            </div>
            <div style={{ minWidth: 210, textAlign: "right" }}>
              <div
                data-doc-el="counter-value"
                style={{ fontFamily: MONO, fontSize: 96, fontWeight: 700, lineHeight: 0.9, color: accent, fontVariantNumeric: "tabular-nums", opacity: countPose?.opacity ?? 1, transform: countPose?.transform ?? "none" }}
              >
                {latest ? String(latest.value) : "38"}
              </div>
              <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 18, letterSpacing: 2, color: accent }}>{latest ? latest.label : "GENOMES"}</div>
            </div>
          </div>
          <div style={{ marginTop: 18, display: "flex", gap: 10, flexWrap: "wrap" }}>
            {marks.map((m) => {
              const active = frame >= m.at;
              return (
                <div key={m.label} style={{ padding: "8px 12px", border: `1px solid ${active ? accent : "rgba(242,235,221,0.28)"}`, background: active ? `${EMERALD}22` : "rgba(0,0,0,0.35)", fontFamily: MONO, fontSize: 16, letterSpacing: 1.5, color: active ? accent : "rgba(242,235,221,0.52)" }}>
                  {m.value} · {m.label}
                </div>
              );
            })}
          </div>
        </div>
        <EvidenceInset file={beat.visual} credit={beat.credit} accent={accent} frame={frame} at={at + 2} height={390} fit="contain" tone="doc" label="CRETE / EASTERN MEDITERRANEAN" />
      </ChapterFrame>
    );
  }

  if (beat.kind === "timeline") {
    const marks = "markers" in beat ? (beat.markers ?? []) : [];
    const aActive = frame >= (marks[0]?.frame ?? 9999);
    const bActive = frame >= (marks[1]?.frame ?? 9999);
    return (
      <ChapterFrame beat={beat} frame={frame}>
        <DossierCard label={beat.kicker} headline={beat.headline} body={beat.detail} accent={accent} frame={frame} at={beat.from}>
          <StatBadge text={beat.stat} accent={EMERALD} label={beat.stat_label} />
        </DossierCard>
        <div style={{ padding: "22px 24px", background: "rgba(10,10,12,0.86)", border: `1px solid ${accent}66`, boxShadow: "0 16px 38px rgba(0,0,0,0.45)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 14, letterSpacing: 1.4, color: TEXT, marginBottom: 10 }}>
            <span>RADIOCARBON CALIBRATED RANGES (95% CI)</span>
            <span style={{ color: EMERALD, fontWeight: 700 }}>~1,000 YR GAP</span>
          </div>
          <div style={{ position: "relative", height: 142, marginTop: 8 }}>
            <div style={{ position: "absolute", left: "39%", top: 0, fontFamily: MONO, fontSize: 15, fontWeight: 700, letterSpacing: 1.5, color: AMBER }}>~1,000 YEARS</div>
            <div style={{ position: "absolute", left: "26%", width: "46%", top: 34, height: 2, background: TEXT }} />
            <div style={{ position: "absolute", left: "26%", top: 26, width: 2, height: 16, background: TEXT }} />
            <div style={{ position: "absolute", left: "72%", top: 26, width: 2, height: 16, background: TEXT }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 70, height: 2, background: "rgba(242,235,221,0.35)" }} />
            <div style={{ position: "absolute", left: "6%", right: "6%", top: 70, height: 2, background: "rgba(43,245,176,0.35)" }} />
            <div style={{ position: "absolute", left: "10%", width: "16%", top: 56, height: 30, border: `2px solid ${aActive ? EMERALD : TEXT}`, background: aActive ? "rgba(43,245,176,0.28)" : "rgba(242,235,221,0.12)" }} />
            <div style={{ position: "absolute", left: "72%", width: "12%", top: 56, height: 30, border: `2px solid ${bActive ? EMERALD : TEXT}`, background: bActive ? "rgba(43,245,176,0.28)" : "rgba(242,235,221,0.12)" }} />
            <div style={{ position: "absolute", left: "10%", top: 92, fontFamily: MONO, fontSize: 14, fontWeight: 700, color: aActive ? EMERALD : TEXT, whiteSpace: "nowrap" }}>Roopkund_A (~800 CE)</div>
            <div style={{ position: "absolute", left: "72%", top: 92, fontFamily: MONO, fontSize: 14, fontWeight: 700, color: bActive ? EMERALD : TEXT, whiteSpace: "nowrap" }}>Roopkund_B (~1800 CE)</div>
            <div style={{ position: "absolute", left: "10%", top: 118, fontFamily: MONO, fontSize: 14, color: TEXT }}>I6943: 675–769 · I6941: 894–985 CE</div>
            <div style={{ position: "absolute", right: "8%", top: 118, fontFamily: MONO, fontSize: 13, color: TEXT, textAlign: "right" }}>NON-OVERLAPPING 95% CIs</div>
          </div>
        </div>
        <EvidenceInset file={beat.visual} credit={beat.credit} accent={accent} frame={frame} at={beat.from} height={360} fit="contain" tone="doc" label="RADIOCARBON + ISOTOPES / HARNEY ET AL. 2019" />
      </ChapterFrame>
    );
  }

  if (beat.kind === "verdict") {
    return (
      <ChapterFrame beat={beat} frame={frame}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
          <div style={{ flex: 1 }}>
            <DossierCard label={beat.kicker} headline={beat.headline} body={beat.detail} accent={accent} frame={frame} at={beat.from} width={560}>
              <StatBadge text="2 ERAS · ~1,000 YR GAP" accent={EMERALD} />
            </DossierCard>
          </div>
          <div style={{ paddingTop: 10 }}>
            <StampSlam text="NO SINGLE EVENT" frame={frame} at={at} accent={EMERALD} style={{ fontSize: 32, width: 250, textAlign: "center" }} />
          </div>
        </div>
        <EvidenceInset file={beat.visual} credit={beat.credit} accent={accent} frame={frame} at={beat.from} height={420} fit="cover" tone="photo" label="ROOPKUND / ARCHIVE PHOTO" />
      </ChapterFrame>
    );
  }

  return (
    <ChapterFrame beat={beat} frame={frame}>
      <TerminalCard label="OPEN QUESTION" text={beat.detail} frame={frame} at={at} cps={34} accent={EMERALD} />
      <DossierCard label={beat.kicker} headline={beat.headline} accent={accent} frame={frame} at={at + 8}>
        <div style={{ marginTop: 18, textAlign: "center", fontFamily: MONO, fontSize: 28, letterSpacing: 5, color: EMERALD }}>{beat.stat}</div>
        <div style={{ marginTop: 10, fontFamily: MONO, fontSize: 13, letterSpacing: 1.4, color: "rgba(242,235,221,0.62)", textAlign: "center" }}>{beat.stat_label}</div>
      </DossierCard>
      <EvidenceInset file={beat.visual} credit={beat.credit} accent={accent} frame={frame} at={at + 4} height={360} fit="cover" tone="photo" label="ROOPKUND LAKE / CHAMOLI" />
    </ChapterFrame>
  );
};

const CaptionLane: React.FC<{ frame: number }> = ({ frame }) => {
  const cue = (sceneScript.captions as Caption[]).find((c) => frame >= c.start && frame < c.end);
  if (!cue) return null;
  const words = cue.text.split(" ");
  const ratio = Math.min(1, Math.max(0, (frame - cue.start) / Math.max(1, cue.end - cue.start)));
  const active = Math.min(words.length - 1, Math.floor(ratio * words.length));
  const currentBeat = (sceneScript.beats as Beat[]).find((b) => frame >= b.from && frame < b.to);
  const accent = currentBeat && currentBeat.accent === "crimson" ? CRIMSON : EMERALD;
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
        fontSize: 36,
        fontWeight: 700,
        lineHeight: 1.3,
        textShadow: "0 2px 10px rgba(0,0,0,0.95)",
      }}
    >
      {words.map((word, index) => (
        <span
          key={`${cue.start}-${index}`}
          style={{
            marginRight: 8,
            color: index === active ? TEXT : "rgba(242,235,221,0.58)",
            textShadow: index === active ? `0 0 18px ${accent}, 0 2px 10px rgba(0,0,0,0.95)` : "0 2px 8px rgba(0,0,0,0.9)",
          }}
        >
          {word}
        </span>
      ))}
    </div>
  );
};

export const RoopkundVertical: React.FC = () => {
  const frame = useCurrentFrame();
  const beat =
    (sceneScript.beats as Beat[]).find((b) => frame >= b.from && frame < b.to) ??
    (sceneScript.beats[sceneScript.beats.length - 1] as Beat);
  const credit = beat.credit || "Harney et al., Nature Communications 2019 · CC BY 4.0";

  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <Audio src={staticFile("documentary/roopkund/audio/track.mp3")} />
      <Backdrop frame={frame} />
      <div
        data-doc-el="watermark"
        style={{
          position: "absolute",
          left: SAFE.x,
          top: SAFE.watermark_y,
          width: SAFE.width,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: MONO,
          fontSize: 17,
          letterSpacing: 3,
          textTransform: "uppercase",
          color: TEXT,
          opacity: 0.78,
          textShadow: "0 1px 8px rgba(0,0,0,0.9)",
        }}
      >
        <span>THE UNTOLD FILES</span>
        <span style={{ color: frame >= sceneScript.mood_flip_frame ? EMERALD : CRIMSON, opacity: 0.95 }}>
          {frame >= sceneScript.mood_flip_frame ? "DNA VERIFIED" : "CLAIM CHECK"}
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          top: SAFE.watermark_y + 28,
          width: SAFE.width,
          height: 1,
          background: "linear-gradient(90deg, rgba(242,235,221,0.35), rgba(242,235,221,0.05))",
        }}
      />
      <BeatStage beat={beat} frame={frame} />
      <CaptionLane frame={frame} />
      <div
        data-doc-el="source-credit"
        style={{
          position: "absolute",
          left: SAFE.x,
          top: SAFE.credit_y,
          width: SAFE.width,
          fontFamily: MONO,
          fontSize: 13,
          letterSpacing: 1.2,
          textTransform: "uppercase",
          color: "rgba(242,235,221,0.68)",
          textAlign: "right",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {credit}
      </div>
    </AbsoluteFill>
  );
};
