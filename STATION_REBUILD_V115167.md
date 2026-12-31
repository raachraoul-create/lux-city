# Lux City station rebuild — candidate 11.5.167

Exact base commit 332d14add1d7555041e7c8156a6e97c661269a10 / tree 18f252882010c12e43e325dad33799e39383b5ec (.166). This candidate changes four files only; main road route and location unchanged. No deployment by subagent.

## Root cause and redesign
- The original code created a whole basic model and a second overlay: two overlapping canopies/roof slabs, two pump bodies per station point, redundant AC/DC chargers elsewhere, and an unimplemented car wash outside the verified parcel. The shop glass covered a solid white shell and faced away from the service bays.
- Real collision QA showed additional hidden old .166 issue: the uncollidable previous station petrol pump was physically on house #11's accepted driveway at z=-60. Simply making the old layout solid rejected an existing approach. The final model moves the four actual pumps to local x=-0.7,2.4,5.8,9.2, z=-2 (IDs, prices, charging rates unchanged), keeps the protected house corridor; service buildings and shared canopy occupy only one side of it. One visible marked two-way entrance/exit, no duplicate visual layers, real stations exactly at interaction coordinates. No detached EV props or unsupported wash-box building.
- Textured asphalt uses exact city road's existing aggregate map and world-scale UVs. Four physical marked pump islands, one canopy, front-facing shop with real window openings/interior shells, both-face price sign, low entrance/exit sign. Ten precise station-only colliders appended through existing spatial index (`localNeighborhoodDetail`), no global steering/collision rule change. Station bay interaction IDs, rates and all player account state preserved.

## Actual game normal fictional account — final desktop
- 26 exact original car approach IDs including house #11, and 21 exact original foot link IDs; no blocked physical samples, no changed route geometry.
- 383 station approach body and center clearance samples all pass. Ten intentional structure center collision checks pass; all four displayed pump positions within ~1e-14m of interaction centers.
- Ray-traced pavement coverage along full service route (left, center, right) has **0 gaps**; min height .09m, max .125m. At 25 exact house #11 crossing coordinates, station plane .105m, original driveway .076m, only 0.029m difference; house approach preserved and no abrupt raised curb through station. No grass exposed on sampled driving surface.
- Actual production car controller drives 90.564m, max deviation .980m, zero collisions, AC selected then 79.855%→100%, cash 2500→2495.77. Actual reverse egress returns to shared main Oststrasse carriageway (71.994m, 359 production simulation steps, zero impact and zero collision) at world (121.409,-117.787). The reverse route stops at proper host-road merge, not arbitrary pre-merge branch start inside an intersection. No teleportation.
- Normal simulated login only; user real account never accessed. Zero JS page errors, two existing road/facade regression suites passed. Dynamic test traffic excluded/restored for deterministic physics. Actual physical user device performance and every possible interaction remain untested. The prototype is not a GTA-quality claim.
- Real inspected screenshots `qa/side-False.png`, `qa/driver-False.png`, `qa/connection-False.png`, `qa/overhead-False.png`. Test hides avatar only because free camera is at its location (first screenshots had avatar shoe blocking view); station, city, traffic and terrain are actually in game.

## Exact patch hashes
31a4c5be09530524553095ff18e151626c18967b747144592436e1cff84b706c  lux167station/patch/collision-v500.js
89cb8860c0852ed4852e81082b6f7c0dff9618570e19ff661216615686fbb14f  lux167station/patch/fuel-access-plan-v115160.js
80336718dfe6b78bc72f0e336d734777891a235599d3d3a486477d98bf16e955  lux167station/patch/fuel-station-v710.js
f2e3af7630aae7bf77b6fc9c49fd34bd4795f9b93b24c4e7aeb0fd4decc7e099  lux167station/patch/fuel-station-visual-v930.js

## Final identical candidate on simulated touch mobile
- Normal fixture login; same 26/21 paths, 383 clear station/body probes, ten intentional collider centers, four exact visual/interaction alignments and 25 flush crossing probes. No grass gaps, no JS page errors.
- Actual production car drive 90.518m, max deviation .987m, zero collisions, AC charge 79.855%→100%; reverse egress returns to host main carriageway for 72.081m in 357 physics steps, zero impact and zero collision. Host-road merge endpoint (121.432,-117.923).
- Actual clean shots `qa/connection-True.png` (complete entrance route and intersection visible from aerial), `qa/driver-True.png` (correct entrance lane and sign), `qa/side-True.png`, `qa/overhead-True.png` visually inspected. Exact provenance from local production Three, no generated images.
