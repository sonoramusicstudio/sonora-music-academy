# Contributing to SONORA

Thank you for helping build a careful music education platform.

## Workflow

1. Fork/clone the repository and create a feature branch.
2. Install with `npm ci`; use Node 20 for the current Capacitor 7 toolchain.
3. Make a small change with tests and documentation updates.
4. Run `npm run typecheck`, `npm test`, `npm run build`, and relevant Playwright tests.
5. Open a pull request describing the implementation, test output, and any remaining limitations.

## Content contributions

Use original, structured chapter content following the 15-part standard. Preserve English technical terminology in localized content. Cite sources and distinguish editorial review from draft translation. Do not copy commercial course material.

## Database contributions

Add reviewed, idempotent migrations. Include RLS and storage policies where relevant. Test both owner and non-owner access. Never commit credentials or private user data. Ask before applying destructive changes to a shared project.

## Audio contributions

Use deterministic signals for tests. Document whether an algorithm is calibrated or educational. Handle AudioContext lifecycle and cleanup, validate inputs, protect against clipping, and never upload private audio implicitly.
