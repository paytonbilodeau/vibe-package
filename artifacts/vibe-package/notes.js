// Vibe notes use normalized points. Studio boxes store signed width and height.
const unit = n => Math.min(1, Math.max(0, n));
const point = ({ x, y }) => ({ x: unit(x), y: unit(y) });

export function exportNotes({ feedback, ...review }) {
  const slots = new Map(review.images.map(v => [v.id, v.label]));
  const notes = feedback.map(n => {
    let points = [point(n)];
    if (n.tool === "arrow") points.push(point({ x: n.x2, y: n.y2 }));
    if (["circle", "box"].includes(n.tool)) points.push(point({ x: n.x + n.w, y: n.y + n.h }));
    if (n.tool === "freehand") points = n.points.map(point);
    const kind = n.tool === "pin" ? "point" : n.tool;
    return {
      id: n.id, variant: slots.get(n.variantId), category: n.category, text: n.note,
      resolved: n.resolved, createdAt: n.createdAt, promoteToRule: n.promoteToRule,
      marks: points.length < 2 && kind !== "point" ? [] : [{ kind, points, color: n.color }],
    };
  });
  return {
    ...review, format: "vibe-note", version: 1,
    source: { app: "Vibe Package", exportedAt: review.exportedAt },
    media: { kind: "image", label: slots.get(review.activeVariantId) }, notes,
  };
}

function shape(mark) {
  const kind = mark?.kind ?? mark?.tool;
  if (!["pin", "point", "arrow", "box", "circle", "freehand"].includes(kind)) return null;
  if (!Array.isArray(mark.points) || mark.points.length > 10000 ||
      mark.points.length < (["pin", "point"].includes(kind) ? 1 : 2) ||
      !mark.points.every(p => Number.isFinite(p?.x) && Number.isFinite(p?.y))) return null;
  const points = mark.points.map(point);
  const [start, end] = points;
  const item = { ...start, tool: kind === "point" ? "pin" : kind,
    color: typeof mark.color === "string" && /^#[0-9a-f]{6}$/i.test(mark.color) ? mark.color : "#72DFA5" };
  if (kind === "freehand") item.points = points;
  if (kind === "arrow") Object.assign(item, { x2: end.x, y2: end.y });
  if (kind === "circle" || kind === "box") Object.assign(item, { w: end.x - start.x, h: end.y - start.y });
  return item;
}

// "strong_16x9.png" matches an image opened as "strong_16x9", and "Thumbnail B" or "b" matches slot B.
const stem = name => typeof name === "string"
  ? name.replace(/^.*[\\/]/, "").replace(/\.[a-z0-9]{1,5}$/i, "").trim().toLowerCase() : "";
const letter = label => typeof label === "string"
  ? /^(?:thumbnail|variant|image|slot)?\s*([a-d])$/i.exec(label.trim())?.[1].toUpperCase() : undefined;
const byName = (slots, name) => stem(name) ? slots.find(v => stem(v.name) === stem(name)) : undefined;
const byLabel = (slots, label) => typeof label === "string" && label
  ? slots.find(v => v.id === label || v.label === label || (letter(label) && v.label === letter(label))) : undefined;
const pick = (slots, file) => file ? byName(slots, file.name) || byLabel(slots, file.label) : undefined;

// Feed both versions through the same strict Studio validation and digest matching.
// Image notes ignore the video fields: times, frames, quotes and proposed rules.
export function importNotes(data, images, categories, activeId) {
  if (data.version !== 1) throw new Error("Unsupported vibe-note version");
  if (data.media?.kind !== "image") throw new Error("Choose a file with image notes.");
  if (!Array.isArray(data.notes) || data.notes.length > 200) throw new Error("Invalid notes");
  const restore = data.tool === "vibe-package" && Array.isArray(data.images);
  const slots = restore ? data.images : images;
  const main = pick(slots, data.media);
  const compared = pick(slots, data.compare);
  let warn = !restore && stem(data.media.name) && !byName(slots, data.media.name)
    ? "The image name in these notes differs from your images. Check where the notes belong." : "";
  const seen = new Set();
  const feedback = data.notes.flatMap(n => {
    if (typeof n?.id !== "string" || !n.id || seen.has(n.id)) throw new Error("Invalid note");
    seen.add(n.id);
    const cut = typeof n.sourceCut === "string" && n.sourceCut
      ? byName(slots, n.sourceCut) || (stem(n.sourceCut) === stem(data.compare?.name) ? compared : undefined) : undefined;
    let target = byLabel(slots, n.variant) || cut || (!n.variant && !n.sourceCut ? main : undefined);
    if (!target) {
      if (restore || !slots.length) throw new Error("Image mismatch");
      target = slots.find(v => v.id === activeId) || slots[0];
      if (slots.length > 1 || n.variant || n.sourceCut) {
        warn = `Some notes do not name one of your images, so they are on image ${target.label}. Check where they belong.`;
      }
    }
    const marks = Array.isArray(n.marks) ? n.marks.map(shape).filter(Boolean) : [];
    if (!marks.length) marks.push({ tool: "pin", x: 0.5, y: 0.5, color: "#72DFA5" });
    return marks.map((mark, i) => ({
      ...mark, id: i === 0 ? n.id : `${n.id}-${i}`, variantId: target.id,
      category: categories.some(c => c.id === n.category) ? n.category : "other",
      note: n.text, resolved: n.resolved ?? false, promoteToRule: n.promoteToRule === true,
      createdAt: n.createdAt || new Date().toISOString(),
    }));
  });
  const defaults = { activeTitle: "", metadata: { videoJob: "browse", channelStage: "growing", progressPercent: 0 },
    titleCandidates: [], permanentRules: [] };
  return { ...(restore ? data : defaults), tool: "vibe-package", version: restore ? 2 : undefined,
    feedback, notesOnly: !restore, warn };
}

export function sameImages(before, after) {
  return before.length === after.length && before.every(v => after.some(w => v.id === w.id &&
    (v.imageUrl === w.imageUrl || (v.digest && v.digest === w.digest))));
}
