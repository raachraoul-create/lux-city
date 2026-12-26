# Lux City 11.5.85 — existing ring building frontages

The original 11.5.84 ring street and verified sidewalk paths are unchanged.
These are still exterior ring facades, not new enterable apartments.
The courtyard planner places a flush landing at the actual entry, side
planting beds, a bench, open-ended side fencing and a small tree only after
checking every sample of their footprint against current static collision,
real road widths (including the closing segment of closed roads) and a reserved
clear pedestrian passage. The tree crown footprint is checked as well.
If a candidate does not fit, it is omitted rather than placed in a road.
Only legacy random scenery within verified new zones is pruned.

The original ring wall dimensions and side/back foundation bands are retained.
The decorative front foundation is split at the actual residential doorway or
retail bay; it no longer covers the bottom of the visible door.
All raised solid furniture has a matching oriented collision rectangle.
The existing ring vehicle footprint solver and legacy NPC wall query now use
the same spatial index for nearby ring courts. No full-map collision scan per
car, no new collision on the plain paving, no change to vehicle price, condition,
repair or accounts. Existing sidewalk links remain walkable.
The distant detail groups are culled, while all collision boxes stay active.

If an old saved street/parked position overlaps one of the new fixtures,
only a local nearest clear pose is chosen; no saved account fields are
modified during mount. Other streets, the business, bank and apartment logic
remain unchanged.

## Local reproduction without real accounts

As for 11.5.84, use Three.js 0.180 and the browser fixture. Set THREE_BUILD,
CHROMIUM, and the 11.5.84 source tree LUX_ARCH_BASE. Each output path is a
new capture directory. The following tests supplement all tests/*.cjs:

- node tests/ring-court-plan-v85.cjs, tests/ring-court-collision-v85.cjs,
  tests/ring-threshold-v85.cjs: exact planning, indexed rectangles, and all
  twenty original ring types on each render budget.
- LUX_STREET_OUTPUT=... python tests/ring-court-browser.py: actual game A/B,
  route walk, every solid, clear path, grounded details, distant culling.
- LUX_CIVIC_COMBINED=1 LUX_CIVIC_OUTPUT=... python tests/civic-court-workflow-browser.py:
  original street/identity/flat/bank, outer-ring save, and old bench-position correction.
- LUX_DAMAGE_OUTPUT=... python tests/ring-drive-browser.py: existing real
  front/rear damage and repair, car model/old driver, ring wall/reverse/turn/park fallback.
- LUX_DAMAGE_OUTPUT=... python tests/ring-court-drive-browser.py: actual car
  approach to the new fence, visible shell gap, walking stop, old parked bench pose.
- AFTER_ONLY=1 LUX_73_BASE=... LUX_73_OUTPUT=... python tests/ring-traffic-browser.py:
  legacy NPC, traffic crossing, parked car and four-stop bus regression.
