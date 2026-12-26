import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const root = process.cwd();
const readJson = (p) => JSON.parse(readFileSync(`${root}/${p}`, "utf8"));
const evidence = readJson("projects/roopkund/evidence.json");
const scene = readJson("projects/roopkund/scene-script.json");
const check = readJson("public/documentary/roopkund/audio/check.json");
const rights = readFileSync(`${root}/projects/roopkund/rights.jsonl`, "utf8")
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line));

const sourceIds = new Set(evidence.sources.map((s) => s.id));
const rightsByFile = new Map(rights.map((r) => [r.file, r]));

test("evidence sources are primary, dated, and verified", () => {
  assert.ok(evidence.sources.length >= 8);
  for (const s of evidence.sources) {
    assert.match(s.url, /^https:\/\//);
    assert.ok(s.verified_via, `missing verified_via on ${s.id}`);
    assert.ok((s.facts ?? []).length + (s.exact_quotes ?? []).length > 0, `no facts on ${s.id}`);
  }
  const paper = evidence.sources.find((s) => s.id === "harney2019");
  assert.match(paper.url, /PMC6702210/);
  assert.match(paper.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(paper.archive_url, /S41467-019-11357-9\.pdf/);
});

test("every claim cites a known source and key myths are explicitly DISPUTED", () => {
  assert.ok(evidence.claims.length >= 11);
  for (const c of evidence.claims) {
    assert.ok(c.source_ids.length > 0, `claim ${c.id} has no citations`);
    for (const id of c.source_ids) assert.ok(sourceIds.has(id), `unknown source ${id} on ${c.id}`);
  }
  const disputed = evidence.claims.filter((c) => c.status === "DISPUTED");
  assert.ok(disputed.length >= 3);
  assert.ok(disputed.some((c) => /king's army/i.test(c.text)));
  assert.ok(disputed.some((c) => /Greek|Cretan/i.test(c.text)));
  assert.ok(disputed.some((c) => /Japanese/i.test(c.text)));
});

test("scene script is under 60s at 30fps with contiguous beats, valid cues, and no hook verdict leak", () => {
  assert.equal(scene.fps, 30);
  assert.equal(scene.width, 1080);
  assert.equal(scene.height, 1920);
  assert.equal(scene.duration_frames, check.duration_frames);
  assert.ok(scene.duration_frames <= 1800);
  assert.ok(scene.mood_flip_frame > 0 && scene.mood_flip_frame < scene.duration_frames);

  let cursor = 0;
  for (const b of scene.beats) {
    assert.equal(b.from, cursor, `beat ${b.id} does not start at ${cursor}`);
    assert.ok(b.to > b.from, `beat ${b.id} has empty span`);
    assert.ok(b.cue_frame >= b.from && b.cue_frame < b.to, `cue out of range on ${b.id}`);
    for (const id of b.source_ids) assert.ok(sourceIds.has(id), `unknown source ${id} on beat ${b.id}`);
    cursor = b.to;
  }
  assert.equal(cursor, scene.duration_frames);

  const hook = scene.beats[0];
  assert.equal(hook.format, "COMMON_BELIEF");
  assert.equal(hook.accent, "crimson");
  assert.doesNotMatch(`${hook.headline} ${hook.detail} ${hook.stat}`, /DNA|2019|23|14|1,000|800|1800|NOT ONE EVENT/i);
  assert.equal(scene.beats.filter((b) => /SAVE · SHARE · FOLLOW/.test(b.stat)).length, 1);
  assert.equal(scene.beats.filter((b) => b.stat === "NO SINGLE EVENT").length, 1);
  assert.ok(scene.beats.some((b) => b.id === "diet_and_verdict" && b.stat === "NO SINGLE EVENT"));
  assert.doesNotMatch(JSON.stringify(scene.beats), /CASE CLOSED/);
});

test("exact radiocarbon and DNA claims are source-locked, with no false 1,000-year claim on I6943/I6941", () => {
  const paper = evidence.sources.find((s) => s.id === "harney2019");
  const facts = paper.facts.join("\n");
  assert.match(facts, /I6943 675-769 CE, I6941 894-985 CE/);
  assert.match(facts, /Roopkund_A 7th-10th centuries CE \(~800 CE\); Roopkund_B 17th-20th centuries CE \(~1800 CE\)/);
  assert.match(facts, /Roopkund_A 23 .* South Asian-related; Roopkund_B 14 .* eastern Mediterranean-related; Roopkund_C 1 .* Southeast Asian-related/);

  const timeline = scene.beats.find((b) => b.kind === "timeline");
  assert.match(timeline.detail, /675–769.*894–985/);
  assert.equal(timeline.markers.length, 2);
  for (const m of timeline.markers) assert.ok(m.frame >= timeline.from && m.frame < timeline.to);

  const counter = scene.beats.find((b) => b.kind === "counter");
  assert.deepEqual(counter.counter_beats.map((c) => c.value), [23, 14, 1]);
  for (const c of counter.counter_beats) assert.ok(c.at >= counter.from && c.at < counter.to);
});

test("captions tile the whole timeline with no gaps", () => {
  assert.ok(scene.captions.length >= 12);
  let cursor = 0;
  for (const c of scene.captions) {
    assert.equal(c.start, cursor, `caption gap at ${cursor}`);
    assert.ok(c.end > c.start);
    assert.ok(c.text.length > 0 && c.text.length <= 90, `caption too long: ${c.text}`);
    cursor = c.end;
  }
  assert.ok(cursor >= scene.duration_frames - 8);
});

test("audio master matches check.json with bounded, word-anchored cues", () => {
  assert.equal(check.mode, "full_master");
  assert.equal(check.fps, 30);
  assert.equal(check.words.length, 134);
  assert.ok(check.probe_duration && Number(check.probe_duration) < 60);
  assert.ok(existsSync(`${root}/public/documentary/roopkund/audio/track.mp3`));
  assert.equal(check.pivots.length, 4);
  assert.deepEqual(check.pivots.map((p) => p.id), ["contradiction", "origin", "timeline", "verdict"]);
  const allowed = new Set(["tick", "stamp", "sub_hit", "whoosh", "paper", "riser", "chime"]);
  for (const cue of scene.audio_cues) {
    assert.ok(cue.frame >= 0 && cue.frame < scene.duration_frames);
    assert.ok(allowed.has(cue.type), `unknown cue type ${cue.type}`);
    assert.ok(cue.gain > 0 && cue.gain <= 1);
  }
});

test("rendered scene text is Roman Hinglish with zero Devanagari characters", () => {
  const devanagari = /[\u0900-\u097F]/;
  const composition = readFileSync(`${root}/src/documentary/compositions/RoopkundVertical.tsx`, "utf8");
  const script = readFileSync(`${root}/projects/roopkund/scene-script.json`, "utf8");
  assert.doesNotMatch(composition, devanagari);
  assert.doesNotMatch(script, devanagari);
});

test("all 8 visual assets are local, licensed, attributed, and match rights.jsonl", () => {
  assert.equal(rights.length, 8);
  for (const r of rights) {
    assert.equal(r.attribution_required, true);
    assert.ok(r.author && r.license && r.source_url && r.credit);
    assert.ok(existsSync(`${root}/public/documentary/roopkund/assets/${r.file}`), `missing ${r.file}`);
  }
  const attribution = readFileSync(`${root}/projects/roopkund/attribution.txt`, "utf8");
  assert.match(attribution, /CC BY-SA 4\.0/);
  assert.match(attribution, /CC BY-SA 3\.0/);
  assert.match(attribution, /CC BY 4\.0/);
  assert.match(attribution, /Harney/);

  const used = new Set(scene.beats.flatMap((b) => [b.visual, b.secondary_visual].filter(Boolean)));
  assert.equal(used.size, 8, `expected all 8 assets used, got ${[...used].join(", ")}`);
  for (const file of used) {
    const r = rightsByFile.get(file);
    assert.ok(r, `unlicensed visual ${file}`);
  }
  for (const b of scene.beats) {
    assert.equal(rightsByFile.get(b.visual).credit, b.credit);
    if (b.secondary_visual) assert.equal(rightsByFile.get(b.secondary_visual).credit, b.secondary_credit);
  }
});
