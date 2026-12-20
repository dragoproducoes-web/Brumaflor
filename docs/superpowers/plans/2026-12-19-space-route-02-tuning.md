# Brumaflor — Space Route 02 Tuning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the existing space mission with elemental escorts, physical asteroid gameplay, persistent checkpoints, richer encounters, layered Earth-to-Titan scenery and a more expressive accessible menu.

**Architecture:** Keep the existing route engine and renderer; move independent responsibilities into small modules and integrate them through narrow calls in the current update/damage/render flow. Store checkpoint snapshots as versioned, validated local data; anchor planetary transitions to normalized route progress.

**Tech Stack:** Existing browser JavaScript ES modules, Canvas 2D, localStorage, Node 22 native `test-*.mjs` scripts, GitHub Actions and GitHub Pages. No new runtime dependency is planned.

**Spec:** `docs/superpowers/specs/2026-12-19-space-route-02-tuning-design.md`

## Implementation status — 19 Dec 2026

- Completed: branch isolation, workflow wiring, elemental escorts, physical asteroid impulses, seeded patrols, secret asteroid reward, one-time route shortcut, versioned checkpoints, pause/menu identity redesign, procedural Terra → Titã transition and multi-rate parallax.
- Verified: complete Node 22 test suite green on commit `c0a4e1ca72e0b1052db048f6cce7fc4305817ae9` (Actions run `50528980501`).
- Pending: current Pages deployment confirmation, importing the generated 720×1280 plate as a repository asset (the image generation completed but file transfer from the image workspace is unavailable in this session), render/performance measurement on a physical iPhone, and human Safari landscape playtest.
- Invariant check: no diffs in `src/physics/spacecraft-physics.js`, `src/space/spacecraft-touch-controls.js`, or first-phase controls. The dash and existing two-thumb gestures remain unchanged.

## Global Constraints

- Work only on `feat/space-route-02-tuning`, based on the touch-control feature head `f8c78d62cc0fe1d8ff0ca0f3e12ee564c1274e41`.
- Never edit `main`, merge PR #2, or publish to production.
- Do not change ship dash behavior, touch gesture recognition, first-phase controls, `src/physics/spacecraft-physics.js`, or `src/space/spacecraft-touch-controls.js`.
- Preserve current enemies, weapons, secrets, caches, boss phases, damage rules and saves.
- Use TDD for new gameplay behavior: write a failing test, run it, then implement.
- Use deterministic route seeds and bounded entity counts; retain escape lanes and readable projectile contrast.
- Keep the logical viewport at 960×540 and preserve iPhone Safari landscape support.
- Full test suite means every root `test-*.mjs` under Node 22.
- Each publishable stage needs a Pages preview and human Safari iPhone landscape playtest before merge.

## Review Focus

- A hit near two active escorts must consume one escort integrity point only, not ship armor/casco; Task 2 tests.
- Neutral, destroyed, invulnerable or offscreen targets must not be selected by escort autofire; Task 2 tests.
- Asteroid knockback near playfield edges must not trap the ship or throw it outside legal bounds; Task 3 tests.
- Checkpoint restore must not duplicate pickups, respawn cleared waves, award score twice or bypass final boss gate; Task 4 tests.
- Missing/corrupt art must fall back to procedural rendering without throwing; Task 6 tests.

---

### Task 1: Branch-safe automation and baseline guardrails

**Files:**
- Modify: `.github/workflows/node-tests.yml`
- Modify: `.github/workflows/pages.yml`
- Test: all root `test-*.mjs`

**Interfaces:**
- CI must run on pushes to `feat/space-route-02-tuning` and PRs targeting `feat/iphone-two-thumb-controls`.
- Pages keeps official main at root and packages this experimental branch under `/preview/`.

- [ ] **Step 1: Verify baseline and automation definitions.** Confirm branch base, Node 22 test loop and current Pages source.
- [x] **Step 2: Add the new branch to CI push and PR-base filters without removing existing triggers.**
- [x] **Step 3: Point Pages preview checkout at this branch and add its push trigger; preserve official-main checkout.**
- [ ] **Step 4: Run every root test under Node 22 through Actions; record every failure by file.**
- [ ] **Step 5: Commit workflow changes separately.**

### Task 2: Elemental escort system

**Files:**
- Create: `src/space/space-route-02-escorts.js`
- Create: `test-space-route-02-escorts.mjs`
- Modify: `src/space/space-route-02-engine.js`
- Modify: `src/space/space-route-02-renderer.js`
- Modify: `src/space/space-route-02.js`
- Modify: `space-route-02.html` (HUD/menu descriptions only as needed)

**Interfaces:**
- `createSpaceEscortState() -> EscortState`: two empty slots.
- `collectSpaceElemental(escortState, sourceId) -> CollectResult`: activates first/second unit once; excess converts to vector energy.
- `interceptSpaceEscortDamage(escortState) -> { absorbed, escortId, integrity }`: consumes one point from first living unit.
- `updateSpaceEscorts(escortState, player, enemies, dt, fire) -> void`: smoothed orbit and bounded projectile callback against nearest eligible visible hostile.
- `getSpaceEscortStatus(escortState)`: immutable HUD/menu summary.

- [x] **Step 1: Write tests for collection, duplicate prevention, overflow, two hit points per escort, four total absorbed impacts, no regeneration and one absorption per hit.**
- [x] **Step 2: Run `node test-space-route-02-escorts.mjs`; verify expected RED failure.**
- [x] **Step 3: Implement the isolated escort-state module.**
- [x] **Step 4: Run escort unit tests; verify GREEN.**
- [x] **Step 5: Integrate pickup collection, damage interception before armor/casco and escort projectiles through the existing collision pipeline.**
- [x] **Step 6: Add integration tests for pickup collection, collision routing and autofire target eligibility.**
- [ ] **Step 7: Render orbital units, damage state and compact HUD; expose escort status in pause menu.**
- [ ] **Step 8: Run escort, damage, weapons/projectile, renderer, full-route and progression tests.**
- [x] **Step 9: Commit the escort subsystem.**

### Task 3: Physical asteroids and exploration rewards

**Files:**
- Create: `src/space/space-route-02-hazards.js`
- Create: `test-space-route-02-hazards.mjs`
- Modify: `src/space/space-route-02-engine.js`
- Modify: `src/space/space-route-02-data.js`
- Modify: `src/space/space-route-02-renderer.js`

**Interfaces:**
- `getAsteroidImpactImpulse(asteroid, playerRect, playerVelocity) -> { x, y }`: bounded impulse by mass and relative velocity.
- `applyAsteroidImpactImpulse(player, impulse, playfield) -> void`: velocity changes remain within safe limits.
- `createRouteAsteroid(seed, index, worldY) -> Asteroid`: deterministic variant and loot metadata.
- Existing `damageSpaceRoutePlayer` remains the damage authority.

- [x] **Step 1: Test light/medium/heavy impact scaling, direction, caps, edge clamp, contact cooldown and deterministic generation.**
- [x] **Step 2: Run `node test-space-route-02-hazards.mjs`; verify RED.**
- [x] **Step 3: Implement isolated hazard helpers without changing global physics or dash.**
- [x] **Step 4: Integrate impulse into asteroid/debris collision; preserve single damage per contact.**
- [x] **Step 5: Add curated asteroid formations and special elemental/mineral/reward carriers.**
- [x] **Step 6: Implement optional shortcuts that cannot bypass boss gates or essential progress.**
- [x] **Step 7: Test shortcut restrictions and loot de-duplication.**
- [x] **Step 8: Run asteroids, boss gate, secrets, pickups, weapons and full-route regressions.**
- [x] **Step 9: Commit hazards and exploration.**

### Task 4: Safe persistent checkpoints

**Files:**
- Create: `src/space/space-route-02-checkpoints.js`
- Create: `test-space-route-02-checkpoints.mjs`
- Modify: `src/space/space-route-02-engine.js`
- Modify: `src/space/space-route-02-progression.js`
- Modify: `src/space/space-route-02.js`
- Modify: `space-route-02.html`

**Interfaces:**
- `createSpaceRouteCheckpoint(state) -> CheckpointRecord`
- `validateSpaceRouteCheckpoint(record) -> boolean`
- `restoreSpaceRouteCheckpoint(seed, record) -> RouteState`
- `readSpaceRouteCheckpoint(storage) -> CheckpointRecord | null`
- `writeSpaceRouteCheckpoint(storage, state) -> boolean`

- [x] **Step 1: Test save/restore, invalid version, malformed JSON, missing storage, preserved inventory/secrets/escorts and de-duplication.**
- [x] **Step 2: Run `node test-space-route-02-checkpoints.mjs`; verify RED.**
- [x] **Step 3: Implement versioned serialization and schema validation.**
- [x] **Step 4: Integrate safe sector checkpoints; defer until the encounter resolves and prohibit final boss-gate saves.**
- [x] **Step 5: Add resume/restart UI with the checkpoint sector clearly identified.**
- [x] **Step 6: Run progression, save migration, full-route and boss-gate tests.**
- [x] **Step 7: Commit checkpoints.**

### Task 5: Enemy density and encounter choreography

**Files:**
- Modify: `src/space/space-route-02-data.js`
- Modify: `src/space/space-route-02-engine.js`
- Create: `test-space-route-02-encounter-density.mjs`

- [x] **Step 1: Test sector coverage, seed repeatability, maximum simultaneous enemies and safe exit corridors.**
- [x] **Step 2: Verify RED before changing wave data.**
- [x] **Step 3: Add curated formations, popcorn-enemy intervals and distinct rhythms with safe gaps.**
- [ ] **Step 4: Run full-route smoke and test telemetry; compare maximum enemies/projectiles/render time to baseline.**
- [x] **Step 5: Commit density tuning.**

### Task 6: Layered Earth-to-Titan transition

**Files:**
- Add validated assets under: `assets/space-route-02/`
- Create: `src/space/space-route-02-environment.js`
- Create: `test-space-route-02-environment.mjs`
- Modify: `src/space/space-route-02-renderer.js`

**Interfaces:**
- `getSpaceRoutePlanetTransition(progress) -> { earthY, titanY, opacity, scale }`
- `getSpaceRouteParallaxOffsets(progress, width, height) -> LayerOffsets`
- Procedural fallback remains mandatory.

- [ ] **Step 1: Validate generated art and define a layer manifest; document flattened areas/masks.**
- [x] **Step 2: Test start/mid/end planet states, bounds, monotonic transition and distinct parallax rates.**
- [x] **Step 3: Verify RED with `node test-space-route-02-environment.mjs`.**
- [x] **Step 4: Implement route-progress-driven layer transforms and drawing.**
- [x] **Step 5: Test missing/failed image fallback and Canvas state restoration.**
- [ ] **Step 6: Run render smoke and mobile performance checks.**
- [ ] **Step 7: Commit environment artwork and parallax.**

### Task 7: Interactive menus, ship character art and motion

**Files:**
- Modify: `space-route-02.html`
- Modify: `src/space/space-route-02.js`
- Add original assets under: `assets/space-route-02/ui/`

- [x] **Step 1: Add DOM tests for required menus, semantics, keyboard focus and current command IDs.**
- [x] **Step 2: Redesign intro, pause and end panels with shared components/styles.**
- [x] **Step 3: Add original ship/pilot figure artwork, menu microanimations and responsive layout.**
- [x] **Step 4: Validate keyboard, touch targets, reduced motion/flashes, layout and canvas interaction.**
- [ ] **Step 5: Commit menu redesign.**

### Task 8: Full integration, review and preview

- [x] **Step 1: Run every root `test-*.mjs` under Node 22.**
- [x] **Step 2: Run syntax, asset-path, DOM-ID and forbidden-file-change checks.**
- [x] **Step 3: Review diff against its feature-branch base; prove no main changes or accidental deletions.**
- [ ] **Step 4: Confirm GitHub Actions test and Pages preview deployments succeed.**
- [ ] **Step 5: Complete human visual QA and Safari iPhone landscape playtest.**
- [ ] **Step 6: Open/refresh a draft PR targeting `feat/iphone-two-thumb-controls`, never `main`; do not merge.**
- [ ] **Step 7: Report commit, CI, preview, test count, remaining risks and required human feedback.**


## Etapa corretiva iPhone — 19 Dec 2026

- [x] Diagnóstico do pipeline: Pages preview estava com checkout fixo em feat/space-route-02-tuning; branch de correção agora é escolhida por github.ref_name.
- [x] Cache PWA incrementado de brumaflor-8-5-pwa-v2 para v3.
- [x] Pause panel deslocado para a área abaixo da HUD superior e com rolagem interna em telas baixas.
- [x] Viewport com 100dvh, safe areas e bloqueio de gestos multi-touch de zoom; canvas recalcula após visualViewport resize.
- [x] Zoom cinematográfico interno removido; escala do mundo permanece 1:1.
- [x] Limiar de gesto direito ajustado levemente: disparo 28→31 px, foco 32→35 px; double-tap preservado.
- [x] Dificuldade do hub transmitida por query param e consumida pela engine; waves/patrols escalonadas para easy/normal/hard.
- [x] Densidade de asteroides aumentada por objetos intercalados sem deslocar o índice 85 do núcleo secreto.
- [x] Teste dedicado de guardrails iPhone e regressões de zoom/dificuldade atualizadas.
- [x] Suíte completa Node 22 passou no run 50531969105, commit 0f56d03326abd5fae553d520dc7dbc75a43159bc.
- [ ] Pages deploy do mesmo SHA ainda aguardando confirmação.
- [ ] Arte vertical Terra→Titã não foi recuperada da biblioteca do gerador; integração permanece pendente e não deve ser declarada.
- [ ] Playtest físico Safari iPhone landscape pendente.

**Branch:** fix/space-route-02-iphone-density  
**PR draft:** https://github.com/dragoproducoes-web/Brumaflor/pull/4  
**Regra:** não mesclar até teste humano e aprovação expressa.
