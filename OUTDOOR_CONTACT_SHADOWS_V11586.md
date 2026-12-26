# Lux City 11.5.86 — grounded outdoor contact shade

The old premium visual module allocated one separate transparent shadow
plane for the player and up to 28 cars (14 touch), at a fixed height below the
real road surface. It did not honour actor visibility. Those obsolete planes
are removed. The new moving shadow field uses one instanced draw, a deterministic
original rounded alpha texture, and the same road/curb/sidewalk height
convention as existing grounded debris. It includes the actual player car,
near visible cars and people; hidden objects do not leave a phantom shade.
At most 25 desktop / 15 touch moving shadows are selected near the actual
camera. Inside home/civic rooms the outdoor field is hidden.

Purely visual soft, low-poly perimeter rings add modest ambient contact
shading at actual building, planter, fence and bench footprints. Small objects
use fewer triangles; tiny pole shadows are omitted. Spatial chunks are hidden
at distance. No real-time shadow maps, collider, road, account/save, vehicle,
day/night light source or economy changes.

## Measured local reproduction, not device FPS

Use the existing synthetic-account local browser fixture, Three.js 0.180,
THREE_BUILD, CHROMIUM, LUX_ARCH_BASE pointing to verified 11.5.85, and
LUX_STREET_OUTPUT to an empty output folder. Run:
- node tests/outdoor-shadow-v86.cjs
- python tests/outdoor-shadow-browser.py
- Existing tests/*.cjs and ring-drive-browser.py, ring-traffic-browser.py
  (AFTER_ONLY=1), civic-court-workflow-browser.py (LUX_CIVIC_COMBINED=1),
  with their existing output environment variables.

The same actual rendered scene is measured with the new shadow root enabled
and disabled, without moving the camera or actors. The old release's legacy
shadow planes are isolated in its actual scene as well. This controls for
other scene LOD and browser timing differences. No physical iPhone, FPS or
live multiplayer claim is made.
