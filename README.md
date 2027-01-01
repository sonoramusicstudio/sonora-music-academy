# SONORA

**Understand Sound. Create Music. Engineer Excellence.**

SONORA is a textbook-first Music & Audio Engineering Academy. This repository contains the working Next.js application, original educational content, deterministic music/DSP libraries, Supabase schema and seed data, PWA assets, Capacitor configuration, and automated tests.

> **Brand notice:** SONORA is a configurable project brand. Domain and trademark clearance have not been independently verified. Do not treat the name as a cleared commercial trademark.

## Current release status

This is a working implementation, not a claim that every item in the original master prompt is finished.

| Area | Status |
| --- | --- |
| Responsive Next.js App Router application | Implemented and statically exported |
| Premium dashboard and responsive navigation | Implemented |
| English / Sinhala / Tamil interface | Implemented; long-form localized editorial review remains |
| Textbook library and chapter reader | Implemented with 8 original chapters |
| Chapter diagrams, formulas, audio demos, quizzes | Implemented |
| Local progress, bookmarks, notes, highlights, offline selections | Implemented with localStorage |
| Supabase PostgreSQL schema and RLS/storage policies | Applied to the remote project |
| Supabase Auth UI and cloud progress/note helpers | Implemented; end-to-end account testing is documented separately |
| Music Theory Studio | Piano, scales, chords, metronome, interval trainer and MIDI export implemented |
| Audio Lab | EQ, compressor, FFT/waveform analysis and pitch ear training implemented |
| Educational metering | Approximate LUFS/true peak, explicitly not calibrated metering |
| Grounded AI tutor | Citation-first local fallback implemented; optional Edge Function source included, not deployed |
| Admin Studio | Role-checked lesson editor and audit-log UI implemented; an admin role must be assigned by an owner |
| PWA | Manifest and service-worker shell cache implemented |
| Capacitor Android project | Android project generated and synced with branded launcher/splash assets and HTTPS deep linking; no APK or Play Store release is claimed |
| Automated tests | Vitest unit tests and Playwright browser tests included |

### Deliberately unfinished scope

- The 12-module curriculum is mapped, but only 8 chapters across levels 1, 2, 4, 5, 9 and 10 are currently authored.
- Sinhala and Tamil titles, navigation and glossary terms are present; full long-form translations still require human editorial review. The reader labels this rather than presenting machine translation as final authority.
- Limiter, reverb and delay labs, private audio upload, calibrated metering, full migration/RLS integration tests, and Android device testing remain roadmap items.
- The AI tutor uses a deterministic grounded fallback until a provider and Edge Function are configured and deployed.

## Stack

- Next.js 15 App Router, React 19, TypeScript, Tailwind CSS
- Supabase PostgreSQL, Auth, Storage and optional Edge Functions
- Web Audio API, AudioWorklet with native-node fallback
- Vitest, React Testing Library tooling, Playwright
- Capacitor 7 (Node 20 compatible) for the Android wrapper roadmap
- Static export in `out/` for GitHub Pages or any static host

## Quick start

```bash
npm ci
cp .env.example .env.local
# Add your public Supabase URL and publishable key to .env.local.
npm run dev
```

Open `http://localhost:3000`. The app also works in local-learning mode without an account; cloud sync requires Supabase Auth.

### Scripts

```bash
npm run typecheck       # strict TypeScript check
npm test                # deterministic Vitest unit tests
npm run build           # static production export to out/
npm run test:e2e        # Playwright browser tests (builds/serves out/)
npx playwright install chromium
npm run cap:sync        # build and sync the Capacitor Android project
```

## Project structure

```text
src/app/                 App Router pages and static chapter routes
src/components/          Dashboard, reader, theory, audio lab, account, admin, tutor
src/lib/                 Types, music theory, DSP, storage, Supabase and tutor retrieval
src/lib/content/         Original curriculum, chapters and deterministic IDs
supabase/migrations/     PostgreSQL schema, triggers, RLS and storage policies
supabase/seed/           Idempotent seed data
supabase/functions/      Provider-independent AI tutor Edge Function source
public/                  PWA manifest, icons, service worker and audio worklet
tests/                   Unit and Playwright tests
docs/                    Architecture and operational notes
```

## Supabase

The remote development project is `sonora-academy` (project ref `kjjdzpgjdxsxjoyspgiw`, region `ap-southeast-1`). The applied schema contains 30 public tables, 46 public RLS policies and two storage buckets:

- `lesson-assets` — public educational assets, admin write policies
- `user-audio` — private owner-only audio storage

Apply migrations through the Supabase dashboard/CLI in a development environment. Do not paste service-role credentials into the browser or a static export.

```bash
# With the Supabase CLI installed and authenticated:
supabase link --project-ref kjjdzpgjdxsxjoyspgiw
supabase db push
supabase db seed
```

The seed uses deterministic UUIDs shared with `src/lib/content/ids.ts`, making local-first progress and cloud records align. Re-running the seed is intended to be idempotent; review it before applying to a production database.

### Authentication and roles

- Email/password authentication uses Supabase Auth.
- Student private rows are isolated by `user_id` RLS policies.
- Administrator access requires a separate `public.user_roles` row with `admin` or `super_admin`.
- Do not grant yourself an admin role from the browser. An existing owner must perform and audit the role change.
- Public lessons and paid/private lessons use separate access levels and policies.

## Audio and music engine

`src/lib/music-theory.ts` provides deterministic note/MIDI/frequency conversion, scales, chords, intervals, transposition and Standard MIDI File generation. `src/lib/dsp.ts` provides RBJ biquad magnitude responses, compressor/limiter math, RMS, phase correlation, an educational LUFS approximation, true-peak estimation and a radix-2 FFT.

The browser audio graph uses native `BiquadFilterNode` and `DynamicsCompressorNode`, with `public/audio-processor.js` as an AudioWorklet gain/soft-clip stage when supported. Audio starts only after an explicit user action. No audio is uploaded by the lab.

**Metering warning:** SONORA's LUFS and true-peak readouts are educational approximations. Use calibrated metering and the relevant delivery specification for professional masters.

## PWA and Android

`public/manifest.webmanifest` and `public/sw.js` provide installable-app metadata and a controlled app-shell cache. API, Auth and private storage requests are excluded from the cache. Selected public chapters can be marked for offline use; private content is not cached indiscriminately.

`capacitor.config.ts` uses app ID `com.sonora.academy`, app name `SONORA`, and `webDir: out`. Run `npm run cap:sync` after a production build, then open the generated Android project in Android Studio. An APK, signed bundle, deep-link device test and Play Store release have **not** been built or claimed.

## AI tutor security

`supabase/functions/ai-tutor/index.ts` is provider-independent. It reads `AI_PROVIDER_API_KEY`, `AI_PROVIDER_BASE_URL`, and `AI_MODEL` only from server-side environment variables. It retrieves approved public chapters using the caller's JWT and cites chapter slugs. The browser includes a deterministic grounded fallback if the function is absent. Do not send private recordings or credentials to the tutor.

## Testing

```bash
npm test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

Unit tests cover note/MIDI conversion, scales/chords, MIDI bytes, filter response, compression, limiting, RMS, phase, FFT, true-peak estimation, local state, chapter structure and grounded retrieval. Playwright tests cover dashboard rendering, language switching, library search, chapter progress, theory/lab controls, tutor citations and signed-out admin protection.

Record the actual command output in release notes; do not mark a feature complete without its implementation and supporting tests.

## Deployment

The static site can be published to GitHub Pages. The requested public destination is:

`https://sonoramusicstudio.github.io`

The source repository is `sonoramusicstudio/sonora-music-academy`; the user-site repository is `sonoramusicstudio/sonoramusicstudio.github.io`. Deployment must be verified with an HTTP request before reporting it as live. Never commit the GitHub PAT or Supabase service-role key.

## Documentation and license

See `AGENTS.md`, `CONTRIBUTING.md`, `SECURITY.md`, `docs/`, and `THIRD_PARTY_NOTICES.md`. `LICENSE` deliberately leaves licensing pending owner confirmation rather than inventing copyright ownership or relicensing third-party dependencies.
