# Contributing to Vibe Package

Contributions that sharpen YouTube 2026 UI accuracy, add evidence-backed packaging diagnostics, or improve cross-AI skill ergonomics are welcome.

## Local Development

```bash
npm install
npm run typecheck
npm run build
npm test
npm run test:e2e
```

## Single Source of Truth Rule

`artifacts/vibe-package/VibePackage.jsx` is the single UI source of truth for:
1. The standalone Claude Artifact (`VibePackage.jsx`)
2. The zero-CDN offline single-file HTML bundle (`artifacts/vibe-package/index.html`, built by `npm run build:artifact`)
3. The local Live-Sync Studio served by `npm start`

Always run `npm run build:artifact` and `npm test` after changing `VibePackage.jsx` so the offline HTML bundle and regression guards stay in sync.

## Privacy & Quality Gates
- Never commit API keys, tokens, personal machine paths, or private third-party paid course worksheets.
- Keep `artifacts/vibe-package/index.html` 100% free of external CDN `<script>` or `<link>` tags.
- Every PR must pass `scripts/privacy_guard.py`, `scripts/verify_artifact.py`, TypeScript checks, unit tests, and `scripts/smoke_e2e.mjs`.
