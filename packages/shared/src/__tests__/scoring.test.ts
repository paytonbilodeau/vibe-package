import test from "node:test";
import assert from "node:assert/strict";
import { scorePackage, evaluateFileSpecs } from "../scoring.js";

test("scores a strong BENS + Faraday + Kallaway package high", () => {
  const report = scorePackage({
    title: "How I Built a $10K/mo AI System in 7 Days (Without Coding)",
    thumbnailText: "ZERO CODE",
    videoJob: "business",
    channelStage: "growing",
    openingLines: "Seven days ago I started with a blank screen and built a live workflow that already handles client leads.",
    telemetry: {
      width: 3840,
      height: 2160,
      fileSizeBytes: 6.4 * 1024 * 1024, // 6.4 MB: valid under 2026 50 MB desktop limit!
      aspectRatio: 16 / 9,
      contrastRange: 76,
      meanLuminance: 112,
      edgeDensity: 22,
      deadZoneRisk: 14,
      darkFeedEdgeDiff: 34,
      lightFeedEdgeDiff: 52,
      loudestColorQuadrant: "top-left",
      meanSaturation: 42,
      peakSaturation: 78,
    },
  });

  assert.ok(report.totalScore >= 82, `expected >=82, got ${report.totalScore}`);
  assert.ok(report.bensHits >= 3, `expected >=3 BENS hits, got ${report.bensHits}`);
  assert.equal(report.clickPrinciples.clause2AntiTimidityPass, true);
  // Confirm 6.4 MB does NOT fail 2026 50 MB desktop limit
  assert.equal(report.fileSpecs.some((s) => s.severity === "fail"), false);
  assert.ok(report.fileSpecs.some((s) => /50 MB/.test(s.label)));
});

test("flags >50 MB files as hard fail under 2026 YouTube limits", () => {
  const specs = evaluateFileSpecs({
    width: 3840,
    height: 2160,
    fileSizeBytes: 54 * 1024 * 1024,
    aspectRatio: 16 / 9,
    contrastRange: 60,
    meanLuminance: 100,
    edgeDensity: 20,
    deadZoneRisk: 10,
    darkFeedEdgeDiff: 30,
    lightFeedEdgeDiff: 30,
    loudestColorQuadrant: "center",
    meanSaturation: 35,
    peakSaturation: 60,
  });
  assert.equal(specs.some((s) => s.severity === "fail" && /50 MB/.test(s.label)), true);
});

test("penalizes timid boring titles, AI slop, and title-thumbnail word repetition", () => {
  const report = scorePackage({
    title: "Everything You Need To Know About Unleash Your Ultimate Guide",
    thumbnailText: "ULTIMATE GUIDE EVERYTHING",
    videoJob: "browse",
    channelStage: "small",
    openingLines: "Hey guys, welcome back to the channel!",
    telemetry: {
      width: 1280,
      height: 720,
      fileSizeBytes: 900 * 1024,
      aspectRatio: 16 / 9,
      contrastRange: 25,
      meanLuminance: 120,
      edgeDensity: 65,
      deadZoneRisk: 72,
      darkFeedEdgeDiff: 8,
      lightFeedEdgeDiff: 40,
      loudestColorQuadrant: "bottom-right",
      meanSaturation: 20,
      peakSaturation: 35,
    },
  });

  assert.ok(report.totalScore < 55, `expected <55, got ${report.totalScore}`);
  assert.equal(report.clickPrinciples.clause2AntiTimidityPass, false);
  assert.ok(report.topFixes.length >= 3);
  assert.match(report.abTestAdvice.headline, /Big Brother/i);
});
