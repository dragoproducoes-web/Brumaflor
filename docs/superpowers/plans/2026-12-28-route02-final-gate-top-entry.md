# Travessia Vetorial final gate and top-only enemy ingress Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unblock the 88% pre-Lari gate, make enemy ships enter from the top edge only, and stop the pre-Lari `pulse-ring` attack from throwing at runtime.

**Architecture:** Keep the route engine and current formation model. Remove lateral/bottom enemy spawn paths, add bounded visible top entry for stationary sentry/anchor patrols, let the pre-Lari formation complete its 2.1-second descent before holding it in the combat lane, and initialize the projectile emitter before any pattern uses it.

**Tech Stack:** JavaScript ES modules, native Node.js 22 tests, GitHub Actions, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-28-route02-final-gate-top-entry-design.md`

## Global Constraints
- Base branch: `fix/route02-ship-sprite-reliability`; never change `main`.
- Keep the prior ship-sprite reliability fix intact.
- Preserve the route's 96,000-unit length, pre-Lari clear gate, enemy catalogue, formations, attack patterns, health, damage, and player mechanics.
- Do not modify `src/space/space-route-02-hazards.js` or asteroid behavior in any other file.
- Enemy spawns must originate fully above the top boundary; their initial X coordinates must be inside the playfield.
- Do not leave any gate enemy outside the visible playfield after the formation-entry phase.

## Review Focus
- Every archetype, including sentry/anchor, starts above the top edge rather than at a lateral or lower edge; the same is true for patrol spawns.
- Formation offsets cannot push the initial body into the side or bottom edge, and the full enemy body is outside the top before entry begins.
- The pre-Lari gate holds the camera while allowing its formation to descend into view; it must not freeze hidden enemies.
- Anchored patrols must enter visibly, then remain stationary at their intended lane position.
- Radial and special firing patterns, especially `pulse-ring`, must emit their expected projectiles without stopping the update loop.
- Clearing the pre-Lari formation must release the gate and start exactly one Lari encounter.
- Asteroid tests and source remain unchanged.

---

### Task 1: Add regression coverage for top-only entry, the 88% gate, and pulse-ring

**Files:**
- Create: `test-space-route-02-enemy-top-ingress-and-gate.mjs`
- Modify: `.github/workflows/node-tests.yml`

**Interfaces:**
- Consumes: `createSpaceRoute02(options)`, `updateSpaceRoute02(state, input, dt)`, `spawnSpaceRouteEnemyPattern(state, enemy, pattern)`, `ENEMY_ARCHETYPES`, `createRouteWaves(seed)`, and `SPACE_ROUTE_02.playfield`.
- Produces: a focused test command that proves initial top-only positions, visible pre-Lari gate members, release on clear, and functional `pulse-ring`.

- [ ] Write a test that spawns every archetype in an isolated free wave and asserts `spawnEdge === 'top'`, an in-bounds X, the full body above the upper playfield boundary, and no side/bottom ingress state.
- [ ] Write a test for an anchored patrol enemy that starts above the upper edge, enters the visible lane, and settles there without appearing from the bottom.
- [ ] Write a test that reaches the real second-to-last route wave, waits 3 seconds with hostile firing disabled, and asserts every gate enemy is fully visible while `cameraY` remains fixed.
- [ ] Write a test that clears that formation and asserts the gate opens and Lari spawns exactly once.
- [ ] Write a test that `spawnSpaceRouteEnemyPattern(..., 'pulse-ring')` returns 12 and adds 12 live projectiles.
- [ ] Add this branch to the Node workflow and run the focused regression before the full suite.

**Expected RED:** the tests expose side/bottom spawns, the offscreen gate members, and the `emit` temporal-dead-zone error.

### Task 2: Implement top-only enemy entrance and unblock the pre-Lari gate

**Files:**
- Modify: `src/space/space-route-02-engine.js`
- Test: `test-space-route-02-enemy-top-ingress-and-gate.mjs`

**Interfaces:**
- Consumes: Task 1's exact assertions.
- Produces: enemy objects with `spawnEdge: 'top'`, in-bounds `x`, top-outside `y`, and an `anchorEntryTargetScreenY` for free sentry/anchor patrols.

- [ ] Replace behavior-based side/bottom edge selection with a top-only spawn profile; clamp formation-start offsets so each body is entirely above the top boundary.
- [ ] Remove the enemy's cubic horizontal `ingressEdge` interpolation; preserve ordinary strafe/serpentine movement after entry.
- [ ] For non-cohesive sentry/anchor patrols, advance them down from above the screen at camera scroll speed plus a bounded 220-unit/s approach until they reach their assigned visible hover line, then hold.
- [ ] Keep cohesive formation entry at 112 units/s for 2.1 seconds even while the pre-Lari camera gate is active; after that, hold the formation at those visible positions until cleared.
- [ ] Move the local `emit` function declaration above its first use in `addEnemyShot()`, preserving all existing projectile counts and pattern behavior.
- [ ] Run the focused regression and the existing `test-space-route-02-preboss-gate.mjs`, `test-space-route-02-corrections.mjs`, and asteroid tests.

**Expected GREEN:** top-only spawn tests pass; every gate enemy fits inside the playfield before hold; `pulse-ring` produces 12 projectiles; clearing the gate starts one boss.

### Task 3: CI, preview, and verification

**Files:**
- Modify: `.github/workflows/node-tests.yml`
- Modify: `.github/workflows/pages.yml`
- Create: `RELATORIO_ROUTE02_GATE_TOP_ENTRY_2026-12-28.md`

- [ ] Add `fix/route02-final-gate-top-entry` to Pages publishing without changing the official `main` deployment.
- [ ] Run Node 22 syntax checks, the focused regressions, the existing gate/pattern tests, all space-route tests, and the complete native Node suite.
- [ ] Review the final diff and confirm `src/space/space-route-02-hazards.js` is unchanged.
- [ ] Confirm GitHub Pages deploys this exact commit to `/preview/space-route-02.html`.
- [ ] Report any remaining unrelated full-suite failure honestly; do not merge the PR or change `main`.

**Expected:** focused and route-specific tests pass; the preview commit matches the branch head; the asteroid module is unchanged; manual browser playtest remains an explicit acceptance check.

