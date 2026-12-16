import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

// Compile the actual standalone JSX without a listening server or a separate copy of the parser.
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const { readReview, reviewImages, saveBlobSmart, claimViewRequest, exportedScores } = await vite.ssrLoadModule("/artifacts/vibe-package/VibePackage.jsx")
  .finally(() => vite.close());

const variants = [
  { id: "one", label: "A", imageUrl: "data:image/png;base64,QQ==", thumbnailText: "A", starred: true },
  { id: "two", label: "B", imageUrl: "data:image/png;base64,Qg==", name: "private-filename" },
];
const images = await reviewImages(variants);
const note = {
  id: "n1", variantId: "one", category: "text", note: "Lift the subtitle",
  createdAt: "2026-01-01", tool: "box", x: 0.7, y: 0.6, w: -0.3, h: -0.2,
  color: "#72DFA5", resolved: false,
};
function review() {
  return {
    tool: "vibe-package", version: 2, activeTitle: "Example", activeVariantId: "one", images,
    feedback: [{ ...note }], titleCandidates: [], permanentRules: [],
    metadata: { videoJob: "search", channelStage: "small", progressPercent: 0 },
  };
}

test("reopening in a different order preserves the target image, reverse drag and favorite", async () => {
  const reopened = await reviewImages(variants.toReversed().map((v, i) => ({ ...v, id: `new${i}`, label: "AB"[i] })));
  assert.match(images[0].digest, /^[a-f0-9]{64}$/);
  assert.doesNotMatch(JSON.stringify(images), /private-filename|data:image/);
  const saved = readReview(review(), reopened);
  assert.equal(saved.activeVariantId, "new1");
  assert.equal(saved.feedback[0].variantId, "new1");
  assert.equal(saved.feedback[0].w, -0.3);
  assert.deepEqual(saved.edits.get("new1"), { thumbnailText: "A", starred: true });
});

test("no silent rebinding when pixels differ or duplicate images are ambiguous", () => {
  const ambiguous = images.map((v, i) => ({ ...v, id: `other${i}`, digest: images[0].digest }));
  assert.throws(() => readReview(review(), ambiguous), /Image mismatch/);
  assert.throws(() => readReview(review(), images.slice(1)), /Image mismatch/);
  assert.throws(() => readReview(review(), images.map(v => ({ ...v, digest: "b".repeat(64) }))), /Image mismatch/);
});

test("legacy and server reviews without a digest require matching live IDs", () => {
  const legacy = review();
  delete legacy.version;
  delete legacy.images;
  assert.equal(readReview(legacy, images).feedback[0].variantId, "one");
  assert.throws(() => readReview(legacy, []), /Image mismatch/);
  const session = review();
  session.images = images.map(v => ({ ...v, digest: "" }));
  assert.equal(readReview(session, images).activeVariantId, "one");
  assert.throws(() => readReview(session, images.map(v => ({ ...v, id: v.id + "_new" }))), /Image mismatch/);
});

test("reject malformed annotations before any data reaches the canvas or brief", () => {
  for (const invalid of [
    { x: "0" }, { y: Infinity }, { h: null }, { color: "url(external)" }, { category: {} },
    { tool: "arrow", x2: 0.2 }, { tool: "freehand", points: [{ x: -1, y: 1 }] },
    { note: " " }, { resolved: "no" }, { variantId: "missing" },
  ]) assert.throws(() => readReview({ ...review(), feedback: [{ ...note, ...invalid }] }, images));
  assert.throws(() => readReview({ ...review(), feedback: [note, note] }, images));
  assert.throws(() => readReview({ ...review(), titleCandidates: [{ text: {} }] }, images));
  assert.throws(() => readReview({ ...review(), version: 99 }, images));
});

test("ignore remote avatar and discard unrelated mark fields", () => {
  const data = review();
  data.metadata.channelAvatarUrl = "https://example.invalid/image.png";
  data.feedback[0].other = "unknown";
  const result = readReview(data, images);
  assert.equal(result.metadata.channelAvatarUrl, undefined);
  assert.equal(result.feedback[0].other, undefined);
  data.metadata.videoJob = "bad";
  assert.throws(() => readReview(data, images));
});

test("identical originals require explicit slot review after reopening, preserving exact live matches", () => {
  const data = review();
  data.images = images.map(v => ({ ...v, digest: images[0].digest }));
  assert.deepEqual(readReview(data, data.images).duplicateAssignments, []);
  const fresh = data.images.map(v => ({ ...v, id: "fresh-" + v.id })).reverse();
  const proposed = readReview(data, fresh);
  assert.equal(proposed.feedback[0].variantId, "fresh-one");
  assert.deepEqual(proposed.duplicateAssignments.map(m => m.to), ["A", "B"]);
  const partial = readReview(data, [data.images[1], fresh[1]]);
  assert.deepEqual(partial.duplicateAssignments.map(m => m.to), ["A"]);
  assert.throws(() => readReview(data, images), /Image mismatch/);
  const missing = { ...data, images: data.images.map(v => ({ ...v, digest: "" })) };
  assert.throws(() => readReview(missing, fresh), /session required/);
});

import { exportNotes, sameImages } from "../artifacts/vibe-package/notes.js";

test("shared image notes restore after a live echo and remap by digest", () => {
  const file = exportNotes(review());
  assert.equal(file.format, "vibe-note");
  assert.equal(file.media.kind, "image");
  assert.equal(file.notes[0].variant, "A");
  assert.equal(file.notes[0].marks[0].kind, "box");
  const restored = readReview(file, images.map(v => ({ ...v, id: "fresh-" + v.id })).reverse());
  assert.equal(restored.feedback[0].variantId, "fresh-one");
  assert.ok(Math.abs(restored.feedback[0].w + 0.3) < 1e-10);
  assert.ok(sameImages(variants, structuredClone(variants)));
  assert.ok(!sameImages(variants, [{ ...variants[0], imageUrl: "changed" }, variants[1]]));
  assert.throws(() => readReview({ ...file, version: 3 }, images), /Unsupported/);
});

test("standalone notes clamp points, accept aliases and preserve text when marks are incomplete", () => {
  const data = { format: "vibe-note", version: 1, media: { kind: "image", name: "different.png" }, notes: [
    { id: "a", variant: "B", category: "unfamiliar", text: "Clear this space", marks: [{ tool: "pin", points: [{ x: -1, y: 2 }] }] },
    { id: "b", variant: "A", category: "subject", text: "Move up", marks: [{ kind: "arrow", points: [] }] },
  ] };
  const result = readReview(data, variants);
  assert.ok(result.notesOnly && result.warn);
  assert.equal(result.feedback[0].category, "other");
  assert.deepEqual([result.feedback[0].x, result.feedback[0].y], [0,1]);
  assert.equal(result.feedback[1].note, "Move up");
  assert.equal(result.feedback[1].tool, "pin");
});

test("notes match real file names and documented labels, and fall back to the open image", () => {
  const open = [
    { id: "one", label: "A", name: "weak_16x9" }, { id: "two", label: "B", name: "strong_16x9" },
    { id: "three", label: "C", name: "close-up.png" },
  ];
  const file = (media, notes, extra = {}) => ({ format: "vibe-note", version: 1, media: { kind: "image", ...media }, notes, ...extra });
  const note = (id, more = {}) => ({ id, category: "text", text: "Bigger words", ...more });
  const slotsOf = (data, active) => readReview(data, open, active).feedback.map(n => n.variantId);

  const byName = readReview(file({ name: "strong_16x9.png" }, [note("a"), note("b")]), open);
  assert.deepEqual(byName.feedback.map(n => n.variantId), ["two", "two"]);
  assert.ok(!byName.warn);
  const explicit = readReview(file({ name: "strong_16x9.png" }, [note("a", { variant: "A" })]), open);
  assert.equal(explicit.feedback[0].variantId, "one");
  assert.ok(!explicit.warn);
  assert.deepEqual(slotsOf(file({ name: "Downloads/CLOSE-UP.PNG" }, [note("a")])), ["three"]);
  assert.deepEqual(slotsOf(file({ label: "Thumbnail B" }, [note("a"), note("b", { variant: "Thumbnail C" }), note("c", { variant: "a" })])),
    ["two", "three", "one"]);

  const unnamed = readReview(file({ name: "other.png" }, [note("a"), note("b", { variant: "Z" })]), open, "three");
  assert.deepEqual(unnamed.feedback.map(n => n.variantId), ["three", "three"]);
  assert.match(unnamed.warn, /image C/);
  assert.throws(() => readReview(file({ name: "strong_16x9.png" }, [note("a")]), []), /Image mismatch/);

  const compared = file({ name: "weak_16x9.png", label: "v1" }, [
    note("a", { atSec: 3, markedAtSec: 4, frame: 120, quote: "hello", rule: { text: "Keep faces large" } }),
    note("b", { sourceCut: "strong_16x9.png", marks: [{ kind: "box", points: [{ x: 0.1, y: 0.1 }, { x: 0.5, y: 0.4 }] }] }),
  ], { compare: { kind: "image", name: "strong_16x9.png", label: "v2" } });
  const result = readReview(compared, open);
  assert.deepEqual(result.feedback.map(n => n.variantId), ["one", "two"]);
  assert.ok(!result.warn);
  assert.equal(result.feedback[1].tool, "box");
  for (const key of ["atSec", "markedAtSec", "frame", "quote", "rule"]) assert.equal(result.feedback[0][key], undefined);
});

test("saved notes include scores only while scores are shown", () => {
  const report = { totalScore: 45, grade: "Rethink Before Filming", bensHits: 2, topFixes: [{ action: "Simplify" }], pillars: [] };
  assert.equal(exportedScores(report, false), null);
  assert.deepEqual(exportedScores(report, true), { totalScore: 45, grade: "Rethink Before Filming", bensHits: 2, topFixes: [{ action: "Simplify" }] });
  const hidden = exportNotes({ ...review(), exportedAt: "2026-01-01", scoreSummary: exportedScores(report, false) });
  assert.doesNotMatch(JSON.stringify(hidden), /Rethink|"totalScore"/);
});

test("each requested view opens once across reloads and tabs", () => {
  const saved = new Map();
  const storage = { getItem: k => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) };
  assert.equal(claimViewRequest({ id: "one", view: "blind" }, storage), true);
  assert.equal(claimViewRequest({ id: "one", view: "blind" }, storage), false);
  assert.equal(claimViewRequest({ id: "two", view: "compare" }, storage), true);
  assert.equal(claimViewRequest(undefined, storage), false);
  for (let i = 0; i < 30; i++) claimViewRequest({ id: `n${i}` }, storage);
  assert.equal(JSON.parse(saved.get("vibe-package-opened-views")).length, 20);
  saved.set("vibe-package-opened-views", "{broken");
  assert.equal(claimViewRequest({ id: "three" }, storage), true);
  const blocked = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
  assert.equal(claimViewRequest({ id: "four" }, blocked), true);
  assert.equal(claimViewRequest({ id: "four" }, null), true);
});

test("a host denial or sandbox never falls through to a silent download", async () => {
  try {
    for (const use of [
      async () => null, async () => { throw new Error("blocked"); },
      async () => ({ save: async () => { throw { code: "declined" }; } }),
    ]) {
      globalThis.window = { claude: { use } };
      const result = await saveBlobSmart(new Blob(["text"]), "notes.json");
      assert.ok(["blocked", "declined"].includes(result.status));
    }
    globalThis.window = { self: {}, top: {} };
    assert.equal((await saveBlobSmart(new Blob(), "x.png")).status, "blocked");
  } finally {
    delete globalThis.window;
  }
});
