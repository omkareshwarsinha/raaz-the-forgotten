# RAAZ: THE FORGOTTEN — Phase 0 Source Audit

**Source:** `Andheri_Haveli_3D_Modes_Controls.html` (711 lines, single file, Three.js r128 via CDN)
**Backup:** `backup/Andheri_Haveli_3D_Modes_Controls_ORIGINAL.html`
**SHA-256 (original, untouched):** `5689fb9de1cb291971531d1c2973f3c7872f473eeb87cf3cded2e00e70762dd7`
**Git baseline:** commit `98307d9` ("baseline: original haveli game + v2 checkpoint")
**Auditor note:** Original file was never modified. All changes happen in derived builds (`_v2`, `_v3`).

---

## 1. System inventory (original)

| System | Location (original lines) | Notes |
|---|---|---|
| Renderer / camera | ~128–137 | WebGLRenderer, adaptive pixel ratio, shadows off on touch |
| Procedural textures | ~139–177 | Canvas textures: walls, blood walls, floor, stone, ceiling, doors, carpet, books, portrait, web, paper, cloth |
| Materials | ~179–193 | MeshStandardMaterial set (`MT`) |
| Geometry builder | ~195–211 | `Bldr` class merges static geometry per material — good draw-call strategy |
| Haveli layout | ~213–257 | 4×4 room grid (RS=9), courtyard node 5, ring connections + 4 courtyard doors, doors with pivots |
| Furniture | ~259–335 | bed/dresser/shelf/mandir/counter/chulha/crate/throne/etc. + collision boxes (`fcols`) |
| Lights/sky | ~337–346 | moon spot, chulha, chandelier, pooja, havan, gate point lights |
| Interactive objects | ~348–444 | matchbox, 5 diyas, diary pages, doll, havan fire, tijori+key, main gate, batteries, throwables (lota/matka/botal) with physics |
| Ghost model | ~446–476 | Procedural Thakurain: cloth dress (vertex-animated), hair strands, articulated arms/fingers, eye glow |
| Player | ~479–483 | yaw/pitch, torch spotlight + shadow, near light |
| Audio | ~485–515 | WebAudio synthesized: drone, footsteps, lori melody, scream, creaks, spatial `at()` panner |
| Collision/LOS/path | ~517–531 | AABB push-out, segment LOS, BFS room-graph pathing (`buildWps`) |
| Game logic | ~533–549 | 5-stage mission chain, hide enter/exit, torch toggle, map toggle |
| Input | ~551–567 | WASD/mouse pointer-lock; touch joystick (fixed 130px) + look drag + buttons |
| Minimap | ~569–576 | Canvas: rooms, doors open/closed, player arrow, objective pulse |
| Update loop | ~578–687 | player/ghost/items/doors/ambience/win-lose |
| Menu/settings | ~689–698 | 5 difficulty modes, look sensitivity, localStorage |

## 2. Mission chain (must stay functional)

1. Rasoi se maachis → 2. Pooja Ghar diya → 3. Diary ke 3 panne → 4. Gudiya uthao + havan mein jalao → 5. Tijori chaabi → Deodhi gate → bahar (z>36.4 win).

## 3. Critical findings

### F1 — Diary pages: 3 of 6 random spots, uneven discoverability (HIGH)
`PAGE_SPOTS` (line ~376) lists 6 coordinates, `.sort(random).slice(0,3)` picks 3 per run.
Spot-by-spot (verified against furniture placement in code):

| Spot | Location | Verdict |
|---|---|---|
| `[22.8,.83,3.95]` | Pustakalaya table (22.5, 4.0), top y=.78 | OK — tabletop, visible |
| `[8.5,.83,20.3]` | Thakurain dresser (8.6, 20.0), top y≈.8 | OK |
| `[1.4,.83,29.0]` | Mehmaan table (1.4, 29.0) | OK |
| `[3.0,.03,15.8]` | Sangeet Kaksh **floor**, y=.03 | **PROBLEM** — floor-level in dark room, no elevation, easy to walk past; also not on any surface |
| `[32.6,.83,32.5]` | Bhojan dining table (32, 32.2) | OK |
| `[28.6,.73,10.4]` | Bhandaar crate (28.6, 10.4), top y=.7 | OK-ish — stacked crates at (28.7,10.5) partially crowd the view from some angles |

Aggravating factors: pages are flat planes (`.24×.3`), small sparkle only, no motion; interact requires facing dot>.35 within r=1.5 (line ~657); torch flickers near ghost/low battery; no map markers for pages; no search assistance. Player report "last page nahi milta" matches this design: if the floor spot is drawn, it is legitimately easy to miss for a full run.
**Fix (v3):** floor spot removed; 5 validated tabletop spots; runtime wall-collision filter; flutter animation; proximity rustle cue; map dots for remaining pages; "Diary n/3" counter (already in mission text, now also HUD chip); 75s no-find hint naming the room.

### F2 — Practice mode torch still drains (HIGH)
Ghost is disabled in Practice (`updateGhost` Practice branch, line ~598) but battery drain `P.bat-=.8*dt` (line ~640) has no mode guard → torch dies after ~125s of use even in Practice. HUD shows empty bar but mode promises exploration.
**Fix (v3):** drain disabled + battery pinned 100 in Practice; HUD label becomes "Torch — Unlimited".

### F3 — Battery allocation too sparse / random-blind (MEDIUM)
Only 4 of 11 hardcoded spots spawn (line ~406), no collision validation at spawn time. Full drain ≈125s of torch-on; matchbox→diya→pages→doll route easily needs more. Targets (user-approved): Easy 6, Medium 8, Hard 7, Extreme 5, Practice unlimited (0 needed). **Fix (v3):** counts per mode, runtime `freeAt()` validation with fallback points, larger model + stronger glow.

### F4 — Ghost too slow vs player run; hiding is binary-safe (MEDIUM, balance)
Hunt speed `(2.7+stage*.13)*cfg.hunt` ≈ 2.7–3.2 vs player run 5.6 → player outruns forever. Hiding: death only if `seenHide`; otherwise ghost never checks the spot → hide = guaranteed escape once unseen.
**Fix (v2/v3):** base hunt 3.1 + stage*0.18 (≈3.1–3.8 Medium; Extreme ×1.55 ≈ 4.8–5.9 — still < run 5.6 mostly, dangerous in corridors); hide-warning: ghost within 6m while hidden >1.4s warns, >3.2s counts as seen → kill path. Player gets a fair window to slip out.

### F5 — Touch joystick: no deadzone, wrong travel, unreachable sprint (HIGH for mobile)
Original `moveJoy`: travel clamped to fixed 50px while base is 130px/knob 50px (correct travel = 40px) → knob hits edge geometry before full deflection mapping; no deadzone (micro-drift); sprint requires `raw>.93` full-tilt (practically never); no size/opacity/side settings; portrait HUD bars overlap joystick zone; orientation change can leave stale inline positions.
**Fix (v2, kept in v3):** deadzone 12% with rescale, travel = size/2−28, run-zone >0.85 with visual ring + "BHAAGO", size (90–190px)/opacity/side (Left/Right/Floating) settings persisted, portrait/landscape CSS layouts, resize re-apply.

### F6 — No save/progression (MEDIUM)
Only mode + sensitivity persisted. No completed-level, best-time, or campaign unlock state.
**Fix (v3):** versioned `SaveManager` (`raazSaveV1`): completed levels, best times per level+mode, unlocked chapters, settings. Corrupt-save guard with try/catch + defaults.

### F7 — No pause (MEDIUM)
Pointer-lock exit on desktop leaves game running; no pause overlay on any platform.
**Fix (v3):** pause button (touch HUD) + auto-pause on pointer-lock loss (desktop); loop skips update while paused; resume re-locks.

### F8 — Ghost dress vertex pass cost (LOW, perf)
Every 3rd frame: full dress position rewrite + `computeVertexNormals()` over 30×14 cylinder. Acceptable on mid phones, wasteful on Ultra Low.
**Fix (v3):** graphics presets gate this (Ultra Low: every 6th frame, Low: every 4th).

### F9 — CDN dependency (LOW for web, HIGH for APK/offline)
Original loads three.js + Google Fonts from CDN → offline APK would show black screen if network blocked.
**Fix (v2/v3):** three.min.js + fonts bundled locally in `assets/`; same build works in browser folder and APK.

### F10 — External assets research (Phase 3 note)
Spec asks to research CC0 assets (Poly Haven/ambientCG/Kenney). Current game uses 100% procedural canvas textures — zero licence risk, tiny size, works offline. Decision: **keep procedural pipeline for Level 1 remaster** (documented in ARCHITECTURE.md); external GLB integration deferred until a Level-2 asset actually needs it, with licence logging then. No remote dependency may enter gameplay.

## 4. What is already good (preserve)

- Merged static geometry per material → low draw calls.
- BFS room-graph ghost pathing + door opening behaviour.
- Throwables physics + ghost investigation state (`inv`).
- Synthesized spatial audio (no audio files).
- Adaptive pixel-ratio scaler in loop.
- Difficulty framework (`MODE_CFG`) — extend, don't replace.
- Minimap with door states.

## 5. v2 checkpoint status (pre-existing, kept)

Joystick overhaul, donation modal (hold-to-reveal scrambled QR @ UPI `osinh8781@okaxis`, brand @omnintell), hide-warning, ghost speed bump, stamina rebalance. v3 (this phase) adds: RAAZ rename, diary fix, Practice-unlimited torch, approved battery counts, campaign/save/graphics/pause.

## 6. Regression risks & verification

| Change | Risk | Verification |
|---|---|---|
| Diary spot list | Spawn inside furniture | Runtime wall-filter + `tests/diary_test.py` (100-seed logic test) |
| Battery counts | Over/under-spawn | Logic test counts per mode |
| Practice torch | Drain code shared | Logic grep + manual code path check |
| Rename | Broke selectors | JS syntax check + grep for stale brand in v3 |
| Pause | Double rAF / stuck state | Code review + syntax check; manual note in TEST_REPORT |
