const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const hash = (value: number) => {
  const v = Math.sin(value * 12.9898 + 78.233) * 43758.5453123;
  return v - Math.floor(v);
};

export const formatCyberCount = (value: number, prefix = "") =>
  `${prefix}${new Intl.NumberFormat("en-IN").format(Math.round(value))}`;

export const typedText = (text: string, frame: number, at: number, fps: number, cps: number) => {
  const elapsed = Math.max(0, frame - at);
  const count = Math.min(text.length, Math.floor((elapsed / Math.max(1, fps)) * cps));
  return { text: text.slice(0, count), cursor: Math.floor(elapsed / 8) % 2 === 0 };
};

const GLYPHS = "01ABCDEF<>/";

export const seededEdgeRain = (frame: number, cols: number, rows: number, seed: number) => {
  const columnCount = Math.max(1, Math.floor(cols));
  const rowCount = Math.max(1, Math.floor(rows));
  const count = Math.min(5, columnCount);
  const drops: { col: number; row: number; glyph: string }[] = [];
  for (let index = 0; index < count; index += 1) {
    const col = Math.floor(hash(seed * 131 + frame * 17 + index * 53) * columnCount) % columnCount;
    const row = Math.floor(hash(seed * 197 + frame * 11 + index * 71) * rowCount) % rowCount;
    const glyph = GLYPHS[Math.floor(hash(seed * 61 + frame * 7 + index * 29) * GLYPHS.length) % GLYPHS.length];
    drops.push({ col, row, glyph });
  }
  return drops;
};

export const phaseAt = (frame: number, flip = 150, length = 150) => {
  const t = frame - flip;
  if (t < 0) return { kind: "emerald" as const, progress: 0 };
  return { kind: "crimson" as const, progress: clamp01(t / Math.max(1, length)) };
};

export const highlightSweep = (frame: number, at: number, length: number) =>
  clamp01((frame - at) / Math.max(1, length));
