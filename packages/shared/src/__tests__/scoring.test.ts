import test from "node:test";
import assert from "node:assert/strict";
import { scorePackage, evaluateFileSpecs } from "../scoring.js";

test("scores a clear title and image high", () => {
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

  assert.ok(report.totalScore! >= 82, `expected >=82, got ${report.totalScore}`);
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

  assert.ok(report.totalScore! < 55, `expected <55, got ${report.totalScore}`);
  assert.equal(report.clickPrinciples.clause2AntiTimidityPass, false);
  assert.ok(report.topFixes.length >= 3);
  assert.match(report.abTestAdvice.headline, /one strong choice/i);
});

test("evaluates contrast ratio, color-wheel harmony, and brightest-quadrant dead-zone risk", () => {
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
  assert.ok(strongPillar.findings.some((f) => /^Contrast across the image/.test(f)));
  assert.ok(weakPillar.findings.some((f) => /^Low contrast across the image/.test(f)));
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
    assert.match(rules, /Experiments in YouTube Studio/);
    assert.match(rules, /familiar face for returning viewers/);
    assert.match(rules, /pause one option or lock a single thumbnail/);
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

import { measurePixels } from "../pixels.js";

test("title scores explain the difference between an introduction and a specific result", () => {
  const weak = scorePackage({ title: "A practical guide to gardening" });
  const strong = scorePackage({ title: "I Built a Greenhouse in 3 Days Without Tools" });
  assert.equal(strong.grade, "Title only");
  assert.equal(strong.totalScore, null);
  assert.ok(strong.titleScore > weak.titleScore + 35);
  assert.equal(strong.pillars[1].score, 0);
  assert.equal(strong.pillars[3].score, 0);
  assert.match(weak.pillars[0].fixes.join(" "), /introduction/);
  const short = scorePackage({ title: "I Built a Greenhouse in 3 Days Without Tools", format: "shorts" });
  assert.ok(short.titleScore < strong.titleScore);
  assert.equal(short.truncation[0].truncated, true);
});

test("a simple subject beats flat gray, noise, low contrast and undersized copies", () => {
  const sample = (pixel: (x: number, y: number) => number) => {
    const rgba = new Uint8Array(160 * 90 * 4);
    for (let i = 0; i < 160 * 90; i++) {
      const v = pixel(i % 160, Math.floor(i / 160));
      rgba.set([v, v, v, 255], i * 4);
    }
    return measurePixels(rgba, 1280, 720, 20000);
  };
  const clean = sample((x, y) => (x - 50) ** 2 + (y - 43) ** 2 < 900 ? 250 : 60);
  const grade = (telemetry: typeof clean) => scorePackage({
    title: "How I Built a Free Greenhouse in 3 Days", thumbnailText: "NO TOOLS", telemetry,
  }).totalScore!;
  assert.ok(grade(clean) >= 80);
  let seed = 24;
  for (const image of [
    sample(() => 128), sample((x, y) => (x + y) % 2 ? 125 : 137),
    sample(() => (seed = seed * 16807 % 2147483647) % 256),
    { ...clean, width: 500, height: 281 }, { ...clean, fileSizeBytes: 53 * 1024 * 1024 },
  ]) assert.ok(grade(image) < 50);
});

test("a mid-clutter grid of cards names its cause and leads with it when the image caps the score", () => {
  // Twelve light cards with fine text lines on a dark page: busy, but under the heavy clutter limit.
  const rgba = new Uint8Array(160 * 90 * 4);
  for (let i = 0; i < 160 * 90; i++) {
    const x = i % 160, y = Math.floor(i / 160), cx = x % 40, cy = y % 30;
    const card = cx >= 3 && cx < 37 && cy >= 3 && cy < 27 && x >= 6 && x < 154 && y >= 5 && y < 85;
    const line = card && cy >= 8 && cy < 22 && Math.floor((cy - 8) / 3) % 2 === 0 && cx >= 6 && cx < 34;
    const v = card ? (line ? 170 : 180) : 18;
    rgba.set(card ? [v, v - 30, v - 60, 255] : [v, v, v + 4, 255], i * 4);
  }
  const telemetry = measurePixels(rgba, 1280, 720, 300000);
  assert.ok(telemetry.edgeDensity > 28 && telemetry.edgeDensity <= 46, `edge density ${telemetry.edgeDensity}`);
  const report = scorePackage({ title: "How I Built a Free Greenhouse in 3 Days", thumbnailText: "NO TOOLS", telemetry });
  const visual = report.pillars.find(p => p.id === "visual_stun")!;
  assert.ok(visual.score < 15, `phone readability ${visual.score}`);
  assert.ok(report.totalScore! <= 65);
  assert.match(visual.fixes[0], /one subject and fewer words/);
  assert.equal(report.topFixes[0].pillar, "Phone readability");
  assert.equal(report.topFixes[0].priority, "P0");
  assert.equal(report.topFixes[0].action, visual.fixes[0]);
});

test("every low image score lists at least one image fix", () => {
  const base = {
    width: 1280, height: 720, fileSizeBytes: 300000, aspectRatio: 16 / 9, meanLuminance: 110, deadZoneRisk: 10,
    loudestColorQuadrant: "top-left", brightestQuadrant: "top-left", meanSaturation: 30,
  } as const;
  for (const contrastRange of [10, 30, 40, 50, 60, 80]) for (const edgeDensity of [10, 25, 30, 40, 46, 50, 70])
    for (const wcagPeakContrast of [undefined, 2, 3, 4, 5, 9]) for (const feed of [5, 20]) for (const peakSaturation of [20, 60]) {
      const report = scorePackage({ title: "How I Built a Free Greenhouse in 3 Days", telemetry: {
        ...base, contrastRange, edgeDensity, wcagPeakContrast, darkFeedEdgeDiff: feed, lightFeedEdgeDiff: feed, peakSaturation,
      } });
      const visual = report.pillars[1];
      if (visual.score < 15) {
        assert.ok(visual.fixes.length > 0, JSON.stringify({ contrastRange, edgeDensity, wcagPeakContrast, feed }));
        assert.ok(report.topFixes.some(f => f.pillar === visual.label));
      }
    }
});

test("measures topHalfWeight and flags bottom-heavy thumbnails for TV 50% below-the-fold previews", () => {
  const make = (bandYStart: number, bandYEnd: number) => {
    const rgba = new Uint8Array(160 * 90 * 4);
    for (let y = 0; y < 90; y++) {
      for (let x = 0; x < 160; x++) {
        const active = y >= bandYStart && y < bandYEnd && x >= 24 && x < 136 && (x + y) % 6 < 3;
        const v = active ? 240 : 28;
        rgba.set([v, v, v, 255], (y * 160 + x) * 4);
      }
    }
    return measurePixels(rgba, 1280, 720, 120000);
  };
  const bottomHeavy = make(56, 82);
  const topHeavy = make(8, 34);
  assert.ok((bottomHeavy.topHalfWeight ?? 50) < 28, `expected bottomHeavy topHalfWeight < 28, got ${bottomHeavy.topHalfWeight}`);
  assert.ok((topHeavy.topHalfWeight ?? 50) > 70, `expected topHeavy topHalfWeight > 70, got ${topHeavy.topHalfWeight}`);

  const bottomReport = scorePackage({
    title: "How I Built a Free Greenhouse in 3 Days",
    thumbnailText: "NO TOOLS",
    telemetry: bottomHeavy,
  });
  const topReport = scorePackage({
    title: "How I Built a Free Greenhouse in 3 Days",
    thumbnailText: "NO TOOLS",
    telemetry: topHeavy,
  });
  assert.ok(bottomReport.pillars[1].findings.some((f) => /top half/i.test(f)));
  assert.ok(bottomReport.pillars[1].fixes.some((f) => /TV below-the-fold/i.test(f)));
  assert.equal(topReport.pillars[1].findings.some((f) => /top half/i.test(f)), false);
  assert.match(topReport.abTestAdvice.rules.join(" "), /stops the test automatically/i);
});
