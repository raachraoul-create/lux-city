# Lux City 11.5.132 — performance / building collision repair

Actual local Chromium (software SwiftShader) desktop game entry, same central
street route and 18 instrumented simulation/render steps. Synthetic local
authentication only, no production data. Median of warmed, steady CPU render
submission (not physical FPS): 43.3 → 39.7 ms; worst measured simulation step
36.0 → 18.2 ms; measured maximum of LOD callback 27.4 → 4.4 ms. This removes
repeated recursive lookups of 12 named visual groups while retaining nested
owners, normal distance visibility and intentional static suppression.
Software rendering remains slow; no claim that Raoul's physical PC is fixed.

Actual oriented footprint audit: desktop six prior overlaps, touch five.
Each intersecting synthetic premium house is considered against the existing
playable houses, service buildings and other premium homes. Five safe homes
were moved 8–16 m; the sixth desktop-only site had no verified safe candidate
and is omitted. All tested solid building overlaps are now zero. This does
not certify visual trim or every decorative intersection. The 128 district
lots, 51 base homes, 14 service buildings and 20/12 ring houses remain.
Both residential lanes and all 26 base-home driveway connections remain.
Additional missing walk/drive connections still require dedicated geometry
work: 28/37 premium homes have connected walks on desktop, 17/22 on touch.

No production data, saves, accounts, settings or multiplayer changes.
Rejected render-only culling experiment is not included (no meaningful
improvement and insufficient conservative bounds). Future work should target
draw-call reduction (~2,400 desktop calls still present) and shader stalls.

Regression: tests/premium-placement-v132.cjs, mobile-render-start.cjs,
static-lod-suppression-v87.cjs, and tests/performance-placement-v132-browser.py
with local Three.js 0.180 build, THREE_BUILD, CHROMIUM, LUX_STREET_OUTPUT.
