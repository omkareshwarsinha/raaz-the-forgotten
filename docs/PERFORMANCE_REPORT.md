# Performance Report (honest)

## Measured in this session
- APK size: **371 KB** (game JS+three.js bundled, compressed in APK).
- Static analysis: merged geometry per material, no per-frame geometry/material allocation in hot loop (existing design), adaptive pixel-ratio scaler retained.

## Design mitigations present
- Touch devices: shadow maps off for renderer; torch shadow off on Ultra Low.
- Graphics presets: Ultra Low caps pixel ratio =1×, no shadows, ghost-dress vertex pass every 6th frame; Low every 4th.
- Textures: procedural canvas sizes modest (512² walls/floors); anisotropy ≤8.

## NOT measured (do not quote numbers)
No FPS/memory/load-time figures were collected on real devices in this session. User acceptance test on their phone should record: device model, preset, average FPS feel (smooth/choppy), heating after 10 min. If choppy on Ultra Low, next levers: reduce fog far plane, disable grain pass (desktop only today), simplify ghost dress segments.
