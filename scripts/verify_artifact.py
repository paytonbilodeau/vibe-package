#!/usr/bin/env python3
"""Regression guard for artifacts/vibe-package (VibePackage.jsx + zero-CDN index.html).

Ensures Claude Artifact hooks, cancelled-save guards, zero external CDNs,
2026 50 MB YouTube spec logic, light-mode contrast tokens, Video Context bridge,
and em-dash hygiene stay intact across every build.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / "artifacts" / "vibe-package"
JSX = ART / "VibePackage.jsx"
HTML = ART / "index.html"


def main() -> int:
    errors: list[str] = []
    jsx = JSX.read_text(encoding="utf-8")
    html = HTML.read_text(encoding="utf-8")

    scoring = (ROOT / "packages/shared/src/scoring.ts").read_text(encoding="utf-8")
    jsx_checks = [
        ('host.use("downloads")' in jsx and 'data: blob' in jsx, "Missing Claude downloads capability hook"),
        ('host.use("dictation")' in jsx and 'dict.start()' in jsx, "Missing Claude dictation capability hook"),
        ('err.code === "declined"' in jsx, "Missing cancelled-save guard (err.code === 'declined')"),
        ("useState(() =>" in jsx and "vibe-package-theme" in jsx, "Theme must initialize lazily before first paint"),
        ("document.documentElement.style.backgroundColor" in jsx, "Root document backgroundColor must track theme"),
        ("swatchIdle" in jsx and "border-[#B8B2AD]" in jsx, "Missing light-mode visible white swatch border"),
        ("markCount" in jsx and "text-[#3F7F5E]" in jsx, "Missing light-mode contrast markCount token"),
        ("mb > 50" in scoring and "50 MB" in scoring and "shared/src/index.ts" in jsx, "Missing 2026 50 MB YouTube desktop limit check"),
        ("videoSummary" in jsx and "aiContextExtractorPrompt" in jsx, "Missing Video Context & AI Context Prompt bridge"),
        ("saliencyUrl" in jsx and "deadzone" in jsx and "glanceOpen" in jsx, "Missing visual lenses or glance test"),
        ("30,000 impressions" in scoring and "Watch Next" in scoring, "Missing Dynamic Thumbnails rule"),
        ("Experiments in YouTube Studio" in scoring and "familiar face for returning viewers" in scoring, "Missing Dynamic Thumbnails setup and audience-pair rule"),
        ("\u2014" not in jsx, "Em dash found in VibePackage.jsx"),
    ]
    for ok, msg in jsx_checks:
        if not ok:
            errors.append(f"JSX: {msg}")

    ext_tags = re.findall(r"<(?:script|link)[^>]*(?:src|href)=['\"]https?://", html, re.I)
    html_checks = [
        (len(ext_tags) == 0, f"External CDN tags found in index.html: {ext_tags}"),
        ('rel="icon"' in html and "data:image/svg+xml" in html, "Missing inline SVG favicon in index.html"),
        ("vibe-package-theme" in html and "downloads" in html and "dictation" in html, "index.html bundle looks stale"),
        ("50 MB" in html and "videoSummary" in html, "index.html missing latest 50 MB spec or Video Context bridge"),
        ("30,000 impressions" in html and "Watch Next" in html, "index.html missing Dynamic Thumbnails rule"),
        ("Experiments in YouTube Studio" in html and "familiar face for returning viewers" in html, "index.html missing Dynamic Thumbnails setup and audience-pair rule"),
    ]
    for ok, msg in html_checks:
        if not ok:
            errors.append(f"HTML: {msg}")

    if errors:
        print("Vibe Package artifact regression guard FAILED:", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        return 1

    print(f"Artifact regression guard passed (JSX {len(jsx):,} chars, HTML {len(html):,} bytes).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
