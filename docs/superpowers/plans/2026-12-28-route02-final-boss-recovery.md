# Brumaflor: final boss recovery and stable PWA delivery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Make the final section of Travessia Vetorial stable, visually coherent and smooth: recover current assets in the PWA, hide test telemetry, stage Lari's entrance, remove the giant hit flash and reduce asteroids during/after the boss.

**Architecture:** Treat cache invalidation, boss lifecycle, boss presentation and final hazard density as explicit boundaries. Add a service-worker network-first policy with offline fallback; keep test metrics internal; model Lari's approach as a camera-held state before combat; limit only the final asteroid population. Keep the already-tested ship renderer and asteroid hazard module intact.

**Tech Stack:** JavaScript ES modules, Canvas 2D, Service Worker Cache API, Node.js 22, GitHub Actions, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-28-route02-final-boss-recovery-design.md`

## Global Constraints
- Base branch: `fix/route02-final-gate-top-entry`; do not merge or modify `main`.
- Preserve the prior top-only enemy ingress, pre-Lari visible clear gate, 96,000-unit route, 13 segments, four Lari damage stages, player mechanics and the real ship spritesheet.
- Preserve `src/space/space-route-02-renderer.js` ship draw path and `assets/space-route-02/ship-spritesheet-v2.png`; no asset substitution.
- Do not modify `src/space/space-route-02-hazards.js` or common asteroid physics/trajectories/collision/culling.
- Test mode cannot persist campaign rewards and cannot render telemetry text over gameplay.
- The final boss approach must not attack, accept damage, or move the camera before the ship can see the full boss.
- Keep all changes on this isolated branch; publish preview only.

## Review Focus
- An installed v6 service worker with existing cached JavaScript/images must install the new version, prefer current network responses and keep a working offline fallback.
- A valid ship atlas that fails transiently at Canvas draw time must keep rendering the procedural ship that same frame and retry the atlas next frame.
- Large frame deltas, hidden tabs/resume, low frame rates and the final formation release must not skip Lari's entrance or let the camera scroll ahead.
- Lari's hit flash must remain limited to her silhouette and must not expose hitboxes or bounding rectangles.
- Asteroids already spawned near the last asteroid window must be capped deterministically and completely cleared after boss defeat without changing regular route generation.
- The test shortcut must no longer write any monospaced debug line to the visible interface.

---

### Task 1: Reproduce final boss, telemetry, PWA cache, and asteroid overload

**Files:**
- Create: `test-space-route-02-final-boss-recovery.mjs`
- Modify: `test-space-route-02-preboss-gate.mjs`
- Modify: `test-space-route-02-full-route-smoke.mjs`
- Modify: `test-space-route-02-final-audit.mjs`
- Modify: `.github/workflows/node-tests.yml`

**Interfaces:**
- Consumes: `createSpaceRoute02(options)`, `updateSpaceRoute02(state,input,dt)`, `resolveBossVictory(state)`, `SPACE_ROUTE_02.playfield`, `createRouteAsteroid(seed,id,worldY,options)`.
- Produces: regression contract for staged entrance, bounded boss asteroids, local boss hit feedback, silent test telemetry and service-worker network-first cache behavior.

- [x] Test the last formation clearing transition for ten seeds: Lari starts fully above the top edge, camera remains held, no projectiles/telegraphs occur during approach, and Lari reaches its target over 2.8 seconds before a one-time transition to `BOSS_ACTIVE`.
- [x] Test the first regular attack is not telegraphed until at least 1.25 seconds after approach completion.
- [x] Test the boss hit renderer does not emit a `boss.w × boss.h` rectangle and contains no visible collision polygon/debug path.
- [x] Test final asteroid generation: at most four remnant asteroids survive while Lari is active, no new asteroids spawn after Lari creation, and none remain after victory.
- [x] Test that test mode accumulates `state.testMetrics` without an on-screen diagnostics element or diagnostics `textContent` assignment.
- [x] Test service worker behavior in a Node VM: installs a new cache version, serves fresh network resources over stale cache entries, and returns cached content when offline.
- [x] Add the recovery branch to the Node workflow and run the new regression first.

**Expected RED:** the current engine spawns Lari on-screen and immediately active, the renderer draws a full boss bounding rectangle, the shortcut has a visible diagnostics output, the last asteroid stream is unrestricted, and service-worker cache-first returns stale assets.

### Task 2: Implement Lari's full approach lifecycle

**Files:**
- Modify: `src/space/space-route-02-engine.js`
- Modify: `test-space-route-02-preboss-gate.mjs`
- Modify: `test-space-route-02-boss.mjs`
- Modify: `test-space-route-02-boss-arms-and-ship.mjs`
- Modify: `test-space-route-02-lari-combat.mjs`
- Modify: `test-space-route-02-full-route-smoke.mjs`
- Modify: `test-space-route-02-final-audit.mjs`

**Interfaces:**
- Consumes: Task 1's approach contract.
- Produces: `state.bossApproachActive`; boss `state='APPROACH'`, `approachElapsed`, `approachDuration=2.8`, `approachStartY`, and `approachTargetY`; one `boss-approach-complete` event.

- [x] Create Lari fully above the viewport at `cameraY + field.y - boss.h - 64`; target `cameraY + field.y + 108`.
- [x] Set `bossApproachActive=true`, `bossEncounterState='BOSS_INTRO'` and keep the camera locked until the transition completes.
- [x] Advance approach time using capped elapsed time and smoothstep easing; update boss body, core, head and arm hitbox positions together.
- [x] Prevent telegraphs, projectiles, vulnerability, dash/EMP damage and normal boss attack-cycle updates until approach ends.
- [x] After 2.8 seconds, set `bossApproachActive=false`, `bossEncounterState='BOSS_ACTIVE'`, `boss.state='MANIFESTATION'`, set a minimum 1.25-second first attack cooldown, publish `boss-approach-complete` once, then allow the camera to resume on the next frame.
- [x] Update all boss tests to explicitly wait for approach completion when they need active combat; preserve direct unit tests for damage phase transitions.
- [x] Run all focused boss and full-route tests.

**Expected GREEN:** ten-seed gate tests show a complete visible entrance, no early fire/damage, one intro and one completion event, with all four damage stages unchanged.

### Task 3: Remove the hitbox-shaped flash and make final asteroid pressure intentional

**Files:**
- Modify: `src/space/space-route-02-renderer.js`
- Modify: `src/space/space-route-02-engine.js`
- Modify: `test-space-route-02-final-boss-recovery.mjs`

- [x] Remove the boss-wide `fillRect(-boss.w/2,-boss.h/2,boss.w,boss.h)` flash.
- [x] Apply hit feedback to the boss silhouette polygon (and/or the struck vulnerable part), keeping it within the painted geometry only; do not render collision boxes.
- [x] During boss approach/combat, stop spawning asteroid belt candidates, retain no more than four visible remnants and prioritize rocks farthest from the player's ship center.
- [x] After `boss.defeated`, remove all remaining asteroids so the post-boss route to Fäng is visually calm.
- [x] Keep the normal asteroid schedule and `src/space/space-route-02-hazards.js` byte-for-byte unchanged.
- [x] Run focused boss renderer, asteroid, and full-route regressions.

**Expected GREEN:** no giant rectangle on a boss hit; at most four asteroids during the fight; zero after victory; pre-boss asteroids unchanged.

### Task 4: Invalidate stale PWA assets and remove visible diagnostics

**Files:**
- Modify: `sw.js`
- Modify: `space-route-02.html`
- Modify: `src/space/space-route-02.js`
- Modify: `test-space-route-02-final-audit.mjs`
- Modify: `test-space-route-02-final-boss-recovery.mjs`

- [x] Bump service-worker cache to `brumaflor-8-5-pwa-v7-route02-final-recovery`.
- [x] Replace cache-first with network-first for same-origin GET requests, cache successful responses and fall back to cached content on fetch failure.
- [x] Register the service worker with `updateViaCache: 'none'` so the browser does not reuse a stale worker script from HTTP cache.
- [x] Remove `#test-diagnostics` markup/styles and all visible diagnostics assignments, while keeping metrics in `state.testMetrics` for tests.
- [x] Keep the test infinite-health button and test-only persistence guard.
- [x] Preserve the existing ship renderer and real atlas; run all ship sprite lifecycle tests and ensure procedural fallback still handles a transient `drawImage` exception.
- [x] Run all focused cache, telemetry and ship regressions.

**Expected GREEN:** an existing v6 install updates to v7, fresh scripts/images replace old cached data, offline fallback remains available, test metrics no longer render text, and ship sprite tests remain green.

### Task 5: Full verification, review and preview publication

**Files:**
- Modify: `.github/workflows/pages.yml`
- Create: `RELATORIO_ROUTE02_FINAL_BOSS_RECOVERY_2026-12-28.md`
- Modify: this implementation plan.

- [x] Publish only the recovery branch at `/preview/space-route-02.html`; leave `main` unchanged.
- [x] Run Node 22 syntax checks, `git diff --check`, focused regressions, all space-route tests and the full native Node suite.
- [x] Simulate all 21 waves, the 88% gate, Lari's 2.8-second approach, first attack telegraph, all four damage stages, boss defeat and the full post-boss approach to Fäng for ten seeds.
- [x] Review changed files and confirm the ship PNG/metadata and asteroid hazards module are unchanged.
- [x] Perform a separate read-only self-review of the branch diff; record any deferred items honestly.
- [x] Verify both Node Actions and Pages Actions succeed on the same branch head SHA.
- [x] Open a draft PR stacked on `fix/route02-final-gate-top-entry`; do not merge or change `main`.
- [x] Report that real Safari/iPhone playtest still needs the user's visual confirmation.

**Expected:** full test suite passes, preview deploys the exact tested head, and the previous ship-visibility and top-only enemy contracts remain green.
