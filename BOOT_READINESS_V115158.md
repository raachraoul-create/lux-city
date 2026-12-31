# Startup visual readiness

The login portal previously faded away after 1.28 s (220 ms with reduced
motion) from the auth/game-ready marker. This marker only starts base world
construction. Its chained static producers use separate async timers, and
masonry, PBR diffuse maps, and detailed models decode asynchronously; the
result was visible legacy-looking geometry before the current graphics.

Changes:
- The portal remains opaque from the successful auth event until the major
  current static city/road/neighborhood/storefront/ground/light/player stack
  is ready and the actual new frame counter has advanced.
- The game loop keeps simulation ticks while the portal blocks rendering,
  passes `willRender=false` and avoids submitting incomplete WebGL frames.
- The saved civic spawn must be restored before reveal. Real avatar
  ready/fallback are both valid, with a 5-second capped wait after the major
  stack. Nearby optional LOD assets get up to 2.5 seconds, not mandatory
  indoors. Global trim/foot path work and distant LOD remain incremental.
- If a required stage is delayed/fails, after 45 seconds the portal offers
  reload and explicitly entering with available graphics; this never
  exposes a blank canvas automatically. Fallback waits a fresh frame too.
- Logout removes and resets the barrier, and movement inputs are suppressed
  while the overlay is visible.

Scope: login-portal-v1500.js plus one minimal game-core-v711.js render hunk.
Bump both index script cache keys for release. No changes to authentication,
save formats, collisions, controls after entry, network policy or SW.

Validation: isolated fake-auth local WebGL fixture, no real player account
access. Synthetic recovery/cap tests run real DOM. Physical PC speed, user
actual account, and real public deployment are not verified here. Actual
cold established desktop on shared, highly contended SwiftShader host was
75.7 seconds from login click with the recovery buttons available at 45s;
all current meshes were ready at first visible frame and no page errors.
The browser routes SDK/CDN for fixture isolation; this is not literal HTTP
cache verification.

Final real normal-entry QA passed on both desktop and simulated landscape
touch; initial cover at frame 0, first visible frames 57/57, no page errors.
Desktop warm same-session reload passed, current player and player-car real
meshes loaded. Touch no errors, all three current diffuse maps and limestone B
ready, saved civic spawn restored. Actual timing is host-dependent; shared
software renderer cold touch took 38.0 seconds from click. Recovery suite
contains nine passing checks including actual predicates, optional cap,
terminal unavailable style, explicit fallback, fresh frame, re-login reset
and original fixed-timer regression.
