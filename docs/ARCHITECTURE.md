# RAAZ: THE FORGOTTEN — Architecture

## Decision log
| Decision | Choice | Why |
|---|---|---|
| Map architecture | **Hybrid**: shared engine/assets, unique layouts per level | User-locked. Engine stays one codebase; each level = config + builder function |
| Progression | Chapter-based (3 acts × 6 levels) | User-locked |
| Level select | Interactive world map (canvas-drawn cinematic map, tap markers) | User-locked; true WebGL 3D map deferred (perf on low-end Android) — layout is 3D-ready |
| Assets | 100% procedural (canvas textures + merged geometry) | Zero licence risk, offline-safe, tiny APK. External CC0 GLB only if a later level truly needs it, with licence log |
| Backend | Supabase (Postgres + Storage + Auth) behind GitHub Pages admin | Free tier; RLS is the security boundary; anon key is public by design |
| Android | Native WebView shell (Java, no framework) + bundled local assets | Proven pipeline (StudySprint), ~1MB shell, no CDN dependency |
| Saves | localStorage versioned (`raazSaveV1`) | Single-device scope; no secrets stored |

## Module map (single-file game, v3)
- **Engine core** (unchanged): renderer, `Bldr` geometry merger, materials/textures, collision (`wcols/fcols`), LOS, BFS pathing, audio synth.
- **CampaignManager / SaveMan**: `raazSaveV1` {completed, best{}, chaptersUnlocked} — corrupt-safe.
- **LevelRegistry (`LEVELS`)**: 18 entries {id,name,chapter,blurb}; only Level 1 playable in this milestone; others render locked on the map (never fake-playable).
- **Level lifecycle (Level 1)**: load config → build haveli → spawn player(Deodhi)/ghost(Bachchon) → objectives → play → `SaveMan.complete()` on win → dispose = page reload on replay (documented; full scene disposal is a later refactor).
- **Fixed systems (v3)**: diary validated spawns + flutter/proximity/hint; Practice-unlimited torch; per-mode battery counts; pause; graphics presets (pixel-ratio cap, shadows, dress-pass stride — apply-on-restart); volume setting.
- **Monetization (separate)**: voluntary Support modal (hold-to-reveal QR), Supabase claims `pending` → admin verify → manual IG story. Never gates gameplay. Portal builds must strip it (CrazyGames/Poki rules).

## Performance strategy
Merged static geometry, material reuse, adaptive pixel ratio, touch devices ship without shadow maps, Ultra Low preset drops shadows + halves dress-vertex pass. No per-frame allocations in hot paths (existing code already follows this mostly).
