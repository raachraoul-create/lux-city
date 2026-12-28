# Lux City 11.5.133 — opaque industrial yard and wheel-rim batching

Real central street profiling in 11.5.132 measured 2,826 render submissions,
including 1,031 from 113 traffic/pedestrian actors and 167 attributable to
visible industrial yards in that camera state. Other runs can hide the
yards depending on adaptive quality. This is not a measured physical GPU FPS.

Reuse the existing tested static mesh helper inside each independent factory
yard and rigid wheel rim. Industrial materials have exactly identical local
color/roughness/metalness/emissive parameters; sharing the one lamp material
updates its emissive interpolation once, preserving the original behavior.
No transparent material is merged. A rim remains in its original rotating
wheel parent, all spokes, rotor, cap, tire and style remain unchanged. No
collision, road, routing, save, vehicle prices, server or multiplayer changes.

Actual desktop and simulated-touch game entry, then isolated rendering of
the original authored assets in identically lit comparison stages:
- desktop industrial yard objects / submissions 85→15, 75→14, 92→12
  (252→41, 211 fewer; 15,180 original triangles all retained).
- touch 50→14, 52→13, 70→11 (172→38, 134 fewer).
- six rim styles including tire: 17→5, 19→4, 10→4, 13→4, 10→4, 14→4.
  All wheel rotations retained. The categories match material triangle
  histograms, precise transformed vertex bounds (max 1.8e-9m difference)
  and exact rendered triangle counts.
- 24 before/after image pairs: desktop wheel images pixel-identical; desktop
  industrial worst mean RGB difference 0.00012 / 255, at most 5 pixels
  exceeding eight channel levels. Touch worst mean 0.0363 / 255 with
  only one pixel exceeding eight channel levels; remaining rounding
  differences imperceptible. Original conservative rotated AABBs widen
  where several rigid meshes are merged; precise geometry remains equal.

119 existing CJS regression tests passed. Reproduce isolated comparison with
tests/static-vehicle-industrial-batch-v133-browser.py (THREE_BUILD,
CHROMIUM, LUX_STREET_OUTPUT and LUX_ARCH_BASE with .132 versions of the two
modified modules). Local synthetic account, no production data. No claim
that overall lag is gone; actors and other scene modules still need profiling.
