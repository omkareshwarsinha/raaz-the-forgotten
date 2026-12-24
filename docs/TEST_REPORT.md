# Test Report — RAAZ v3 milestone

## Automated (executed this session, real output)
| Test | Result |
|---|---|
| `node --check` on extracted v3 game script (99,190 chars) | **PASS** — syntax valid |
| `tests/diary_test.py` — 21 checks (spots on furniture, bounds, 100 seeded draws → exactly 3 unique, battery table 0/6/8/7/5, Practice guard, 18-level registry, no service_role, rename) | **21/21 PASS, 0 failures** |
| APK build (`android-app/build.sh`) | **PASS** — aapt2/javalang/d8/zipalign/apksigner v2+v3 verify OK |
| APK contents | classes.dex + assets/index.html (118,212 B) + three.min.js + fonts + qr.png present |
| Badging | package `io.github.omkareshwarsinha.raaz`, v3.0.0, minSdk 24, target 34 |

## Manual / device (NOT yet executed — honest status)
- Full playthrough on a physical Android device (portrait + landscape, multi-touch, joystick feel): **pending user install test**.
- FPS/memory numbers on real low-end devices: **pending** (see PERFORMANCE_REPORT.md).
- Desktop pointer-lock pause flow: code-path reviewed, not browser-tested this session.

## Regression checklist for user test (2 minutes)
1. Install `RAAZ_The_Forgotten.apk` → game opens (no CDN needed).
2. Menu shows RAAZ / THE FORGOTTEN, Level 1 tag, Campaign Map button.
3. Campaign Map opens, Level 1 marker pulsing, others locked.
4. Practice mode: torch on for 2 min — battery stays full, label "Unlimited".
5. Medium: diary counter reaches 3/3 (map dots + flutter help; room hint at 75s).
6. Joystick settings change size/side; pause button freezes game.
7. Support modal: hold QR unscrambler reveals scannable QR.
