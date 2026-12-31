# Lux City 11.5.157 – Parkplatz- und Garagendetails

Opaque static details that share their material are combined only inside each existing parking-space or garage group. The visibility governor continues to cull every group independently. The explicitly tagged parking surfaces are not merged. Transparent signs and other textured materials keep their independent meshes; identical sign texture objects are shared within the original model construction. Identical immutable materials are reused, and the parking lights' synchronized emissive material is updated once per tick rather than once per lamp. No new texture source, vehicle, obstacle, parking position, collider, network or save change is introduced.

This reduces parking-area object submissions and duplicate texture storage, not a promise of higher overall frame rate on a specific physical device. Existing parking operation, coordinates, signs, material settings and illumination remain unchanged.
