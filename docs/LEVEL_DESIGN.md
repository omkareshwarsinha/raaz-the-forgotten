# Level Design — Level 1: Andheri Haveli (remaster notes)

## Identity
Thakur haveli, Raazpur, 1952. Player trapped inside; Thakurain's soul (lori, white saree, long hair) hunts. Torch + stamina + hiding + throwables. 12 rooms + Aangan around courtyard.

## Remaster changes (v3, gameplay-safe)
- Diary pages: floor spot removed → 5 validated tabletop spots (Pustakalaya table, Thakurain dresser, Mehmaan table, Bhojan table, Bhandaar crate), runtime wall-filter, flutter + proximity rustle + 75s room hint + map dots.
- Torch: Practice = unlimited (HUD labelled). Batteries: Easy 6 / Medium 8 / Hard 7 / Extreme 5, validated spawns, larger glowing model.
- Ghost hunt speed raised (3.1 + 0.18/stage × mode) so running is tense but still possible; hiding now has a fair warning → seen-kill window.
- Pause (touch button + desktop lock-loss), graphics presets, volume.

## Explicitly NOT changed
Room layout, door graph, mission chain, ghost model/animation approach, audio synth, collision system. Decoration-only additions can come later without touching gameplay data.

## Level 2 — Sunsaan School (next slice, spec only)
Classrooms corridor loop, principal office, library, lab, playground, storage. 3 puzzles (bell timing, classroom register code, lab diya/battery route), 5 objectives, unique encounter: */
the "Teacher" who only moves when the bell rings (sound-driven patrol), ending with burning the old attendance register. No haveli geometry reused as layout; shared furniture builders only.
