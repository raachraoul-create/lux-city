# Lux City 11.5.87 — exact static property batching and persistent removal

Profiled the real full-city renderer and identified authored residential
property façades and residential-yard props as two large material/draw-call
sources. This release interns only identical immutable material parameters
within each authoring module, batches opaque static meshes within the
original building/yard group, preserves tagged path meshes, all transforms,
all triangles, geometry bounds, material parameters and group-level LOD.
Nested authored static groups are included; dynamic actors, doors, gameplay
objects and accounts are not touched. Identical emissive window/porch light
families use a single material with their original per-frame interpolation.
No collision shapes or save keys are changed.

The older distance LOD callbacks unconditionally re-enabled deliberately
replaced objects. Both actual visibility owners now preserve an explicit
per-object static suppression flag. Only the original street lamps/shelters
that the already verified modern furniture installer replaces, previously
conflicting legacy random trees, and old urban decorative shelters with a
matching nearby named modern stop are marked. The actual four-stop route,
platforms, bus boarding and current street furniture stay unchanged.
A hidden legacy tree that conflicts with the real street/path is still
checked, rather than being missed solely because distance LOD hid it.

## Measured local QA

Actual game entry with synthetic local account, same camera/real distance LOD
and additional all-visible property-detail stress comparison. The renderer
call counts are not physical device FPS.

- Desktop central: 2,527 -> 2,178 actual-quality draw calls;
  stress 3,884 -> 2,630 (-32.3%), targeted property/yard stress 1,889 -> 605.
- Simulated touch central: 2,334 -> 2,199 actual-quality draw calls;
  stress 3,963 -> 2,767 (-30.2%), targeted stress 1,805 -> 626.
- Desktop property 3,107 -> 1,032 meshes (61,368 exact triangles),
  yard 3,005 -> 866 (87,924 exact triangles).
- Touch property 2,954 -> 930 (53,820 exact triangles),
  yard 1,808 -> 688 (46,336 exact triangles).
- Identical isolated visible day/night authored detail: desktop 5 differing
  pixels each, touch 0 day / 1 night at >8 RGB threshold. Material-triangle
  histogram and world bounds match; original light interpolation matches.
- Four exact previously hidden conflicting tree positions and older fixtures
  were forced near actual LOD in both releases: old .86 resurrected them; .87
  retained suppression, while ordinary near/far/return visibility still worked.

Reproduce with Three.js 0.180, local browser fixture, THREE_BUILD, CHROMIUM,
LUX_ARCH_BASE pointing to verified 11.5.86, and LUX_STREET_OUTPUT:
- node tests/property-static-v87.cjs
- node tests/static-lod-suppression-v87.cjs
- python tests/property-performance-browser.py
- Existing tests/*.cjs and ring-drive-browser.py, ring-traffic-browser.py
  (AFTER_ONLY=1), civic-court-workflow-browser.py (LUX_CIVIC_COMBINED=1),
  with their existing output parameters.
Physical iPhone and production live multiplayer are not verified.
