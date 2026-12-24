# Changelog

## v3.0.0 — RAAZ: The Forgotten (this milestone)
- **Rename**: Andheri Haveli → **RAAZ: THE FORGOTTEN** (title, menu, APK label/icon). Level 1 keeps name "Andheri Haveli".
- **Diary fix**: floor spot removed; 5 validated tabletop spots, runtime wall-filter, flutter animation, proximity rustle, map dots, 75s room hint. Mission counter (n/3) retained.
- **Practice torch**: unlimited (no drain, HUD labelled). Batteries: Easy 6 / Medium 8 / Hard 7 / Extreme 5, validated spawns, 1.5× glowing model.
- **Campaign**: interactive world map (18 markers, 3 acts, locked/completed states), SaveMan (`raazSaveV1`: completed, best times, chapter unlocks). Only Level 1 playable — rest honestly locked.
- **Pause**: touch ❚❚ button + desktop lock-loss auto-pause, resume/restart overlay.
- **Graphics presets**: Ultra Low/Low/Medium/High (pixel-ratio cap, shadows, dress-pass stride; apply on restart) + volume slider.
- **Android APK**: native WebView shell, bundled assets (no CDN), immersive fullscreen, screenshot file-chooser for donation form, signed, 371 KB.
- Docs: AUDIT_REPORT, ARCHITECTURE, CAMPAIGN_DESIGN, LEVEL_DESIGN, TEST_REPORT, SECURITY_REPORT, PERFORMANCE_REPORT, ROLLBACK, SETUP.

## v2 checkpoint (previous session, preserved in v3)
- Joystick overhaul (deadzone, travel, run-zone, size/opacity/side settings, portrait/landscape CSS).
- Donation modal: hold-to-reveal scrambled UPI QR, donor IG/amount/UTR/screenshot form, Supabase-ready (local demo until configured), brand @omnintell.
- Balance: ghost hunt speed up, stamina rebalance, hide-warning window, per-mode grace + battery table (superseded by v3 counts).

## Baseline
- Original untouched: `backup/Andheri_Haveli_3D_Modes_Controls_ORIGINAL.html` (sha256 in `backup/original.sha256`), git commit `98307d9`.
