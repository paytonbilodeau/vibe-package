import fs from "node:fs";
import crypto from "node:crypto";
import sharp from "sharp";
import { measurePixels, sampleSize } from "@vibe-package/shared";

export async function inspectImage(file: string) {
  const fileSizeBytes = fs.statSync(file).size;
  if (fileSizeBytes > 55 * 1024 * 1024) throw new Error("Use an image up to 55 MB.");
  const bytes = fs.readFileSync(file);
  const digest = crypto.createHash("sha256").update(bytes.toString("base64")).digest("hex");
  const image = sharp(bytes, { limitInputPixels: 48_000_000 }).autoOrient();
  const metadata = await image.metadata();
  const { width, height } = metadata.autoOrient;
  const [w, h] = sampleSize(width, height);
  const pixels = await image.resize(w, h, { fit: "fill", kernel: "nearest", fastShrinkOnLoad: false })
    .toColourspace("srgb").ensureAlpha().raw().toBuffer();
  return { fileSizeBytes, digest, telemetry: measurePixels(pixels, width, height, fileSizeBytes) };
}
