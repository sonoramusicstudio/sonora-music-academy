# Deployment runbook

1. Run `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`.
2. Run `npx playwright install chromium` and `npm run test:e2e`.
3. Publish `out/` to the intended GitHub Pages repository without including `.env`, service-role keys, test results, or local state.
4. Configure Supabase Auth `site_url` and redirect allow-list for the public HTTPS origin.
5. Request `https://sonoramusicstudio.github.io/` and representative chapter/lab URLs; record the HTTP status and content.
6. Do not report deployment until the public request succeeds.

The Android wrapper is a separate release track. Build and test an APK/signed bundle on an Android device before claiming an Android release.
