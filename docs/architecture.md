# SONORA architecture notes

## Data flow

The static client keeps a versioned `LocalState` in localStorage. Public curriculum and chapter content are bundled for offline reading. Supabase Auth identifies a user; RLS-protected `learning_progress`, `user_notes`, `bookmarks`, and `user_preferences` rows provide cloud synchronization. Newer timestamps win during the initial merge; pending changes remain visible in local state.

## Security boundaries

The browser receives only the public publishable key. Postgres RLS authorizes rows, and separate storage policies authorize files. The AI Edge Function retrieves approved public chapters with the caller JWT and keeps provider credentials server-side. Admin role checks in React are not a security control.

## Audio boundaries

Theory and lab sounds are synthesized locally after user interaction. The audio graph cleans up nodes on stop/unmount. FFT, compressor and metering functions are deterministic and unit-tested where practical. LUFS and true peak are educational approximations, not calibrated delivery measurements.

## Static/PWA deployment

`next.config.mjs` uses `output: 'export'` and `trailingSlash: true`. The resulting `out/` directory is suitable for GitHub Pages. The service worker caches only same-origin application assets and explicitly bypasses Auth, REST and Edge Function requests.
