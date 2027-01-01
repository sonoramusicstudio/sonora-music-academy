# AGENTS.md — SONORA contributor instructions

1. Build real functionality; never substitute a landing page or mockup for an requested feature.
2. Work in small, reversible phases. Commit only working changes and keep the repository updated when authorized.
3. Run `npm run typecheck`, `npm test`, and `npm run build` after meaningful changes. Run Playwright for browser behavior.
4. Never print, log, commit, or client-side expose a GitHub PAT, Supabase service-role key, AI provider key, password, or private audio.
5. Preserve existing user data. Ask before destructive operations, paid activations, or irreversible remote changes.
6. Use original educational writing. Do not reproduce copyrighted books or course material. Technical terms stay in English beside Sinhala/Tamil explanations.
7. Do not present machine translation as final editorial authority. Mark localized long-form review status honestly.
8. Keep RLS and storage authorization in Postgres. Frontend role checks are UX only, never security boundaries.
9. Keep private audio owner-only and require explicit consent before upload or processing.
10. Label educational DSP/metering approximations. Never claim calibrated professional metering.
11. DAW content must be version-aware. In particular, do not invent features absent from Cubase 5.
12. Distinguish implemented, tested, deployed, and roadmap states in every status report.
13. Keep bash heredocs below the tool command limit; author large content in smaller files or chunks.
14. Do not claim an APK, Play Store release, deployment, or feature completion without verification.
