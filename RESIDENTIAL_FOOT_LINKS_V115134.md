# Lux City 11.5.134 — actual pedestrian access for unresolved houses

The original 26 verified vehicle driveways and both residential access lanes
stay unchanged. Of the 25 unverified base-home straight driveway corridors,
21 have a safe narrower 1.64m pedestrian link to an actual public sidewalk.
Four remain unverified and are not represented as connected. The routes
start on the existing near-door paved pad; where a link has been completely
verified, only its matching old 4.2m black slab is hidden. Those previous
straight slabs could visually run through a neighboring building. The near
door pad, playable house, ownership, collisions and road and parking data
are not altered. These are pedestrian links, not new vehicle routes.

The exhaustive search took 8.5 seconds in a local browser and is not
executed in gameplay. Exact candidates are precomputed from the actual
city, checked again against the current house location, road geometry,
parking, static collisions and junctions in incremental ~3ms time slices.
Failed/obsolete routes leave the original visuals unchanged. The accepted
paths are batched spatially: 15 draw submissions/504 triangles total.
A stride-checked path is connected to its sidewalk at height .105m, with
2.9cm height difference between the stone strip and existing sidewalk.

Actual game entry with local synthetic account in desktop and simulated
touch mode: 21 valid and 21 exact obsolete black slabs hidden in each,
4 remain visible and unverified. Maximum observed validation time slice
6.5ms desktop, 5.6ms touch (does not include final one-time geometry
installation; browser scheduling and GC may vary). All 9,084 actual
ground-ray probes hit new paving, zero sampled static center collisions,
all 42 endpoints hit the genuine existing sidewalk. Six representative
real walks through complete bent paths, maximum measured endpoint error
5.2e-12m. Previous 26 car driveways retained. No actual user PC or
physical phone tested. No database or save changes.

Reproduce: tests/residential-foot-links-v134.cjs; tests/foot-links-v134-browser.py
with THREE_BUILD/CHROMIUM/LUX_STREET_OUTPUT. Test probes are offset slightly
inside each strip to avoid Float32 triangle-edge ambiguity, while all
endpoints are separately tested against actual road-sidewalk mesh.
