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

test("evaluates WCAG contrast, color-wheel harmony, and brightest-quadrant dead-zone risk", () => {
  const strongVisual = scorePackage({
    title: "I Replaced 4 Paid Apps With 1 Free AI Workflow (Full Setup)",
    thumbnailText: "$0/MO",
    telemetry: {
      width: 1920,
      height: 1080,
      fileSizeBytes: 850 * 1024,
      aspectRatio: 16 / 9,
      contrastRange: 72,
      meanLuminance: 105,
      edgeDensity: 20,
      deadZoneRisk: 12,
      darkFeedEdgeDiff: 35,
      lightFeedEdgeDiff: 45,
      loudestColorQuadrant: "top-left",
      meanSaturation: 45,
      peakSaturation: 82,
      wcagPeakContrast: 11.4,
      dominantHueSepDeg: 165,
      colorHarmony: "complementary",
      brightestQuadrant: "top-left",
    },
  });
  const weakVisual = scorePackage({
    title: "I Replaced 4 Paid Apps With 1 Free AI Workflow (Full Setup)",
    thumbnailText: "$0/MO",
    telemetry: {
      width: 1920,
      height: 1080,
      fileSizeBytes: 850 * 1024,
      aspectRatio: 16 / 9,
      contrastRange: 42,
      meanLuminance: 120,
      edgeDensity: 20,
      deadZoneRisk: 12,
      darkFeedEdgeDiff: 35,
      lightFeedEdgeDiff: 45,
      loudestColorQuadrant: "top-left",
      meanSaturation: 45,
      peakSaturation: 82,
      wcagPeakContrast: 2.8,
      dominantHueSepDeg: 25,
      colorHarmony: "analogous",
      brightestQuadrant: "bottom-right",
    },
  });

  const strongPillar = strongVisual.pillars.find((p) => p.id === "visual_stun")!;
  const weakPillar = weakVisual.pillars.find((p) => p.id === "visual_stun")!;
  assert.ok(strongPillar.score > weakPillar.score, `expected strong (${strongPillar.score}) > weak (${weakPillar.score})`);
  assert.ok(strongPillar.findings.some((f) => /Complementary color-wheel/i.test(f)));
  assert.ok(strongPillar.findings.some((f) => /WCAG contrast ratio/i.test(f)));
  assert.ok(weakPillar.findings.some((f) => /Low WCAG contrast/i.test(f)));
  assert.ok(weakPillar.findings.some((f) => /Brightest highlight sits in the bottom-right/i.test(f)));
  assert.ok(weakPillar.fixes.some((f) => /complementary accent/i.test(f)));
});

test("separates Dynamic Thumbnails from Test & Compare on every channel stage", () => {
  const base = {
    title: "How I Cut Editing Time in Half",
    thumbnailText: "HALF",
    videoJob: "browse" as const,
  };
  for (const channelStage of ["small", "growing", "established"] as const) {
    const rules = scorePackage({ ...base, channelStage }).abTestAdvice.rules.join(" ");
    assert.match(rules, /Dynamic Thumbnails are not Test & Compare/);
    assert.match(rules, /Home and Watch Next only/);
    assert.match(rules, /30,000 impressions/);
    assert.match(rules, /Only one experiment can run on a video/);
  }
});

test("Shorts use minimum height and mobile video accepts files above 2 MB", () => {
  const cover = {
    width: 360,
    height: 640,
    fileSizeBytes: 3 * 1024 * 1024,
    aspectRatio: 9 / 16,
    contrastRange: 60,
    meanLuminance: 100,
    edgeDensity: 20,
    deadZoneRisk: 10,
    darkFeedEdgeDiff: 30,
    lightFeedEdgeDiff: 30,
    loudestColorQuadrant: "center",
    meanSaturation: 35,
    peakSaturation: 60,
  } as const;
  assert.ok(evaluateFileSpecs(cover, true).every(s => s.severity === "pass"));
  assert.ok(evaluateFileSpecs(cover, false).some(s => s.severity === "fail"));
  assert.ok(evaluateFileSpecs({ ...cover, height: 639 }, true).some(s => s.severity === "fail"));
});
