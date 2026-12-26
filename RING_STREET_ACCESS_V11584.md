# Lux City 11.5.84 — ring street access

The original ring buildings are exterior scenery, not new enterable apartments.
The real facade dimensions are retained. The old circle is retained for existing
layout reservations and as a fallback if the matching ring rectangle failed to
load; only that exact matching circle is replaced for real gameplay queries.
The old NPC loop retains its conservative circle and also respects wall corners.
Driving uses an additional four-axis separating-axis test with the existing
vehicle half-width and half-length, scaled as before, against the new ring
walls only. Steering, unsticking and legacy parked positions use the same test.
No existing player-to-vehicle/traffic rules, repair costs, damage, catalog or
account schemas are changed.

The new pedestrian approaches are ground-level paved ribbons, sharing one
draw call and using the existing sidewalk texture. Each segment is sampled
against the true road widths and static collision at centre and both sides;
paths that cannot reach a real sidewalk safely are omitted. Only legacy random
vegetation obstructing verified paths is pruned. Original lot positions, roads
and civic doors are preserved. No new crossing over a motorway is created.

Outdoor saves can now include the actual outer-ring street. Hidden interior
pockets remain excluded, including the home pocket at (-430,430); the account
key and payload schema are unchanged. Formerly invalid parked vehicle positions
that overlap a new wall are corrected locally to the nearest verified free
position, never by rewriting the saved record while loading.

## Reproduction (local fixture, no real account)

Install the existing Three.js 0.180 package/browser as for the prior regression
suite. Set THREE_BUILD to its build directory, CHROMIUM to the browser binary,
LUX_ARCH_BASE to a verified 11.5.83 source tree, LUX_STREET_OUTPUT to an empty
capture directory. Then run:

- node tests/ring-approach-v84.cjs; node tests/ring-vehicle-obb-v84.cjs.
- python tests/ring-approach-browser.py (same actual game cameras, login,
  walk, front/side/corner sweeps; real desktop and simulated touch).
- LUX_CIVIC_COMBINED=1 LUX_CIVIC_OUTPUT=... python tests/civic-ring-workflow-browser.py
  (old civic/home/street, new ring street save/rejoin and hidden-pocket rejection).
- AFTER_ONLY=1 LUX_73_BASE=... LUX_73_OUTPUT=... python tests/ring-traffic-browser.py
  (actual legacy NPC ring corner, routed car/walker/parked-car and bus tests).
- LUX_DAMAGE_OUTPUT=... python tests/ring-drive-browser.py (actual driving
  callbacks for front/rear damage and repair, ring front/body/turn/recovery,
  reverse escape and old parked pose, actual avatar motion and missing-part fallback).
- Existing tests/*.cjs regression suite (historical comparison
  requires the documented original Git baseline).
