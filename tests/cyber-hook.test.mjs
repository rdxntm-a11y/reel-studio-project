import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const ts = require("typescript");

require.extensions[".ts"] = (mod, filename) => {
  const source = readFileSync(filename, "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: filename,
  }).outputText;
  mod._compile(js, filename);
};

const {
  formatCyberCount,
  typedText,
  seededEdgeRain,
  phaseAt,
  highlightSweep,
} = require("../src/documentary/cyberHookMath.ts");

test("rupee counters use en-IN digit grouping", () => {
  assert.equal(formatCyberCount(123456, "₹"), "₹1,23,456");
  assert.equal(formatCyberCount(123456), "1,23,456");
  assert.equal(formatCyberCount(999, "₹"), "₹999");
});

test("terminal typing reveals a fixed prefix at frame-derived speed", () => {
  const text = "SIGNAL FOUND";
  assert.equal(typedText(text, 5, 0, 30, 6).text, "S");
  assert.equal(typedText(text, 30, 0, 30, 6).text, "SIGNAL");
  assert.equal(typedText(text, 90, 0, 30, 6).text, text);
  assert.equal(typedText(text, 300, 0, 30, 6).text, text);
});

test("terminal cursor blinks on a frame cadence", () => {
  assert.equal(typedText("X", 0, 0, 30, 6).cursor, true);
  assert.equal(typedText("X", 7, 0, 30, 6).cursor, true);
  assert.equal(typedText("X", 8, 0, 30, 6).cursor, false);
  assert.equal(typedText("X", 16, 0, 30, 6).cursor, true);
});

test("edge rain is deterministic, bounded and independent of Math.random", () => {
  const originalRandom = Math.random;
  Math.random = () => {
    throw new Error("Math.random is not deterministic");
  };
  try {
    const first = seededEdgeRain(0, 8, 6, 7);
    assert.deepEqual(first, seededEdgeRain(0, 8, 6, 7));
    assert.notDeepEqual(first, seededEdgeRain(0, 8, 6, 8));
    for (let frame = 0; frame < 30; frame += 1) {
      for (const drop of seededEdgeRain(frame, 8, 6, 7)) {
        assert.ok(drop.col >= 0 && drop.col < 8);
        assert.ok(drop.row >= 0 && drop.row < 6);
        assert.equal(drop.glyph.length, 1);
      }
    }
  } finally {
    Math.random = originalRandom;
  }
});

test("phase flips from emerald to crimson at frame 150 with clamped progress", () => {
  assert.equal(phaseAt(0).kind, "emerald");
  assert.equal(phaseAt(149).kind, "emerald");
  assert.equal(phaseAt(150).kind, "crimson");
  assert.equal(phaseAt(0).progress, 0);
  assert.equal(phaseAt(150).progress, 0);
  assert.equal(phaseAt(225).progress, 0.5);
  assert.equal(phaseAt(400).progress, 1);
  assert.equal(phaseAt(-10).progress, 0);
});

test("highlight sweep is clamped and monotonic inside its window", () => {
  assert.equal(highlightSweep(9, 10, 20), 0);
  assert.equal(highlightSweep(10, 10, 20), 0);
  assert.equal(highlightSweep(20, 10, 20), 0.5);
  assert.equal(highlightSweep(30, 10, 20), 1);
  assert.equal(highlightSweep(99, 10, 20), 1);
  let previous = 0;
  for (let frame = 10; frame <= 30; frame += 1) {
    const value = highlightSweep(frame, 10, 20);
    assert.ok(value >= previous);
    previous = value;
  }
});
