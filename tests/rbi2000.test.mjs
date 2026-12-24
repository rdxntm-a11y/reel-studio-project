import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const root = process.cwd();
const readJson = (p) => JSON.parse(readFileSync(`${root}/${p}`, "utf8"));
const evidence = readJson("projects/rbi2000/evidence.json");
const scene = readJson("projects/rbi2000/scene-script.json");
const rights = readFileSync(`${root}/projects/rbi2000/rights.jsonl`, "utf8")
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line));

const sourceIds = new Set(evidence.sources.map((s) => s.id));

test("evidence sources are primary, dated, and archived", () => {
  assert.ok(evidence.sources.length >= 6);
  for (const s of evidence.sources) {
    assert.match(s.url, /^https:\/\//);
    assert.match(s.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(s.verified_via, `missing verified_via on ${s.id}`);
    if (s.publisher === "Reserve Bank of India" || s.publisher.startsWith("Press Information Bureau")) {
      assert.match(s.archive_url, /^https?:\/\/web\.archive\.org\//, `missing archive_url on ${s.id}`);
    }
    const len = (s.facts ?? []).length + (s.exact_quotes ?? []).length + (s.tweet_text ? 1 : 0);
    assert.ok(len > 0, `no facts on ${s.id}`);
  }
});

test("every claim cites a known source and rumours are explicitly marked", () => {
  assert.ok(evidence.claims.length >= 8);
  for (const c of evidence.claims) {
    assert.ok(c.source_ids.length > 0, `claim ${c.id} has no citations`);
    for (const id of c.source_ids) assert.ok(sourceIds.has(id), `unknown source ${id} on ${c.id}`);
  }
  const rumour = evidence.claims.find((c) => c.id === "cl_09");
  assert.equal(rumour.status, "no_proof");
});

test("scene script is 65s at 30fps with contiguous beats and valid cues", () => {
  assert.equal(scene.fps, 30);
  assert.equal(scene.width, 1080);
  assert.equal(scene.height, 1920);
  assert.equal(scene.duration_frames, 1950);
  assert.ok(scene.duration_frames <= 1950);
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
});

test("closing checklist states only current rules and marks expired window CLOSED", () => {
  const checklist = scene.beats.find((b) => b.kind === "checklist");
  assert.ok(checklist);
  assert.equal(checklist.items.length, 3);
  assert.match(checklist.items[0], /19 RBI Issue Offices/);
  assert.match(checklist.items[1], /India Post/);
  assert.match(checklist.items[2], /Legal tender/);
  assert.match(checklist.expired_note, /CLOSED/);
  assert.match(checklist.expired_note, /7 Oct 2023/);
  assert.doesNotMatch(checklist.items.join(" "), /30 Sep/i);
});

test("dated 2023 stats are explicitly labelled", () => {
  const stats = scene.beats.filter((b) => b.kind === "counter" || b.kind === "progress");
  assert.ok(stats.length >= 5);
  for (const b of stats) {
    assert.match(b.stat_label ?? "", /\d{4}/, `undated stat label on ${b.id}`);
    assert.match(b.stat, /₹|%/);
  }
});

test("captions tile the whole timeline with no gaps", () => {
  let cursor = 0;
  for (const c of scene.captions) {
    assert.equal(c.start, cursor, `caption gap at ${cursor}`);
    assert.ok(c.end > c.start);
    assert.ok(c.text.length > 0 && c.text.length <= 52, `caption too long: ${c.text}`);
    cursor = c.end;
  }
  assert.equal(cursor, scene.duration_frames);
});

test("audio cues are bounded and use known generators", () => {
  const allowed = new Set([
    "type_tick", "tick", "stamp", "sub_hit", "whoosh", "paper", "riser", "chime", "camera", "silence_drop",
  ]);
  for (const cue of scene.audio_cues) {
    assert.ok(cue.frame >= 0 && cue.frame < scene.duration_frames);
    assert.ok(allowed.has(cue.type), `unknown cue type ${cue.type}`);
    assert.ok(cue.gain > 0 && cue.gain <= 1);
  }
});

test("visual rights are complete, local, and attributed", () => {
  assert.equal(rights.length, evidence.visual_assets.length);
  assert.equal(rights.length, 3);
  const files = new Set(rights.map((r) => r.local_file));
  for (const r of rights) {
    assert.equal(r.rights_status, "approved");
    assert.equal(r.attribution_required, true);
    assert.ok(r.author && r.license && r.source_url);
    assert.ok(files.has(r.local_file));
    assert.ok(existsSync(`${root}/${r.local_file}`), `missing ${r.local_file}`);
    assert.match(r.notes, /framed/i);
  }
  const attribution = readFileSync(`${root}/projects/rbi2000/exports/attribution.txt`, "utf8");
  assert.match(attribution, /GODL-India/);
  assert.match(attribution, /CC BY 4\.0/);
  assert.match(attribution, /DesiBoy101/);
  assert.match(attribution, /Reserve Bank of India/);
});

test("saved oEmbed payloads are authentic @RBI posts", () => {
  for (const [id, date] of [["2018300704818164141", "February 2, 2026"], ["2075078294144438691", "July 9, 2026"]]) {
    const data = readJson(`projects/rbi2000/oembed/${id}.json`);
    assert.equal(data.author_name, "ReserveBankOfIndia");
    assert.equal(data.author_url, "https://x.com/RBI");
    assert.match(data.html, new RegExp(id));
    assert.match(data.html, new RegExp(date));
  }
});

test("render code and audio script have zero live network calls", () => {
  const comp = readFileSync(`${root}/src/documentary/compositions/Rbi2000Vertical.tsx`, "utf8");
  const audio = readFileSync(`${root}/tools/audio/gen-rbi2000-audio.py`, "utf8");
  assert.doesNotMatch(comp, /fetch\(|XMLHttpRequest|axios|new Image\(/);
  assert.doesNotMatch(audio, /urllib|requests\b|http\.client|socket\b/);
  assert.match(comp, /staticFile\(/);
});

test("audio track exists and matches the 65s duration", () => {
  const check = readJson("public/documentary/rbi2000/audio/check.json");
  assert.ok(existsSync(`${root}/public/documentary/rbi2000/audio/track.mp3`));
  assert.equal(check.duration_seconds, 65);
  assert.ok(Math.abs(Number(check.probe_duration) - 65) < 0.2);
  assert.ok(check.bytes > 100000);
  assert.ok(Number(check.loudnorm_final.output_i) <= -13 && Number(check.loudnorm_final.output_i) >= -15);
});
