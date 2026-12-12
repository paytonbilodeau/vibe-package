import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

// Compile the actual standalone JSX without a listening server or a separate copy of the parser.
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const { readReview, reviewImages } = await vite.ssrLoadModule("/artifacts/vibe-package/VibePackage.jsx")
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
