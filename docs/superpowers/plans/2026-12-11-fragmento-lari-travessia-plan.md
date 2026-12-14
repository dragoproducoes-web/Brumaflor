# Fragmento de Lari e Travessia Vetorial Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans (recommended) or superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Corrigir o chefe final e consolidar a Travessia Vetorial como uma fase navegável, visualmente coerente e testável, sem regressões na campanha terrestre.

**Architecture:** Reutilizar os módulos `src/space/space-route-02-engine.js`, `renderer.js`, `space-route-02.js`, `data.js`, `index.html` e `src/main.js`. A seleção das fases será um estado do menu existente. A engine continuará independente do DOM e a renderer só consumirá assets via Canvas 2D.

**Tech Stack:** JavaScript ES modules, Canvas 2D, HTML/CSS, Node.js test files (`node test-*.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-11-fragmento-lari-travessia-design.md`

## Global Constraints
- Preservar a jornada terrestre e os saves schema 12.
- Nenhuma dependência nova.
- Testes novos antes do código (RED → GREEN).
- Não declarar playtest visual humano se ele não for executado.

## File Structure
- Modify `src/space/space-route-02-engine.js`: chefe, Ruptura, Dash, asteroides e drops.
- Modify `src/space/space-route-02-renderer.js`: Terra/panorama, asteroides, Fragmento de Lari, spritesheet e efeitos de thrust.
- Modify `src/space/space-route-02-data.js`: balanceamento de munição e formação de inimigos.
- Modify `src/space/space-route-02.js` and `space-route-02.html`: menus, controles, pausa e retorno ao hub.
- Modify `index.html` and `src/main.js`: hub de fases com acesso temporário livre à fase espacial.
- Add `assets/space-route-02/ship-spritesheet-v2.png` and `ship-spritesheet-v2.json`.
- Add `test-space-route-02-lari-combat.mjs`, `test-space-route-02-asteroids.mjs`, and `test-phase-hub.mjs`.
- Update `MELHORIAS_30_ROTA_02.md`, changelog and report with verified status.

## Task 1 — Correct the Fragmento de Lari battle

**Files:** `src/space/space-route-02-engine.js`, `src/space/space-route-02-renderer.js`, `test-space-route-02-lari-combat.mjs`.

- [x] Add a regression test proving the full set of destructible parts can reduce boss health to zero.
- [x] Run the test and verify the current code fails because the serpent coil applies only 38% damage.
- [x] Align boss integrity with cumulative part damage; preserve four destructible parts.
- [x] Align each part's hitbox with its rendered silhouette and show the correct exposed part label/highlight.
- [x] Extend exposure windows and tune attack telegraphs for a readable but active fight.
- [x] Run focused boss tests and the whole space-route test set.

## Task 2 — Make Ruptura and Dash perform real attacks

**Files:** `src/space/space-route-02-engine.js`, `src/space/space-route-02-renderer.js`, `test-space-route-02-lari-combat.mjs`.

- [x] Add tests for Dash collision damage, rupture auto-travel, target destruction, return-to-origin and no self-refund.
- [x] Run tests to observe RED.
- [x] Implement swept Dash damage.
- [x] Implement a deterministic thrust sequence: origin → each eligible on-screen target → origin.
- [x] Suppress manual steering during the sequence; preserve neutral-wildlife and boss vulnerability rules.
- [x] Render a clear streak/afterimage and return feedback.
- [x] Run focused tests and suite.

## Task 3 — Stable moving asteroids and environmental transitions

**Files:** `src/space/space-route-02-engine.js`, `src/space/space-route-02-renderer.js`, `test-space-route-02-asteroids.mjs`.

- [ ] Test deterministic spawn, entry from screen edges, player collision, destruction and loot payout.
- [x] Run test to observe RED.
- [x] Add deterministic world-space asteroid events; some carry loot and use a darker near-depth treatment.
- [x] Add player damage on contact and projectile destruction with idempotent drops.
- [x] Replace modulo/re-roll environmental movement with fixed-seed positions or stable deterministic trajectories where practical.
- [x] Make data-center/wreck structures move into frame from boundaries instead of relying exclusively on opacity fades.
- [x] Run renderer and engine tests.

## Task 4 — Photo Earth pull-away, ship spritesheet, ammunition and enemies

**Files:** `src/space/space-route-02-renderer.js`, `src/space/space-route-02-data.js`, `assets/space-route-02/*`, tests.

- [x] Remove the vector-drawn Earth, retaining the photographic panorama Earth only.
- [x] Add one coherent camera zoom curve that starts with the planet cropped beyond screen edges and recedes smoothly into the full space panorama.
- [x] Integrate the transparent ship spritesheet with a documented atlas layout and procedural fallback.
- [x] Increase all secondary weapon cache and drop ammunition.
- [x] Improve enemy silhouette/attack cadence without removing telegraphs or making unavoidable bullet patterns.
- [x] Test renderer metadata, asset loading fallback, ammo grants and enemy pattern generation.

## Task 5 — Phase hub and common menus

**Files:** `index.html`, `src/main.js`, `space-route-02.html`, `src/space/space-route-02.js`, `test-phase-hub.mjs`.

- [x] Add a central phase-selection hub with Jornada Principal and Travessia Vetorial.
- [x] Keep both choices unlocked in this development build; isolate the future campaign-completion gate behind one configuration value.
- [x] Retain current pause, controls, audio and return navigation; add equivalent navigation, status/arsenal and route map summary for the space phase.
- [x] Add tests for hub navigation and development unlock behavior.

## Task 6 — Apply and audit the 30 researched improvements

**Files:** `MELHORIAS_30_ROTA_02.md`, `RELATORIO_REVISAO_ROTA_02_CAMADA_AMBIENTAL_ARSENAL.md`, tests and changelog.

- [x] Audit each improvement against code/tests and label it applied, partial or deferred with evidence.
- [x] Address remaining code-level items that belong to this scope (world/screen transform helper, parallax continuity, rupture target line, missile target acquisition, ammo and HUD feedback).
- [x] Run `bash TESTAR_BRUMAFLOR.sh`, `node --check` for changed JS, `git diff --check`, ZIP integrity and SHA-256.
- [ ] Record limitations: browser visual inspection / human playtest if unavailable.

## Review Focus
- Boss cannot become invulnerable while remaining HP is positive and all parts are destroyed.
- Rupture never hits protected whales or hidden/invulnerable boss parts.
- Rupture always returns the player to the same on-screen location even while camera scrolls.
- Dash collision uses a swept region and cannot damage the same enemy more than once per dash.
- Asteroid rewards are unique and cannot be duplicated by repeated projectile overlap.
- Asteroid motion and environmental layout are seed-stable and do not flicker frame-to-frame.
- Camera zoom affects render only, never collision or world coordinates.
- Campaign controls, menu and saves are unchanged outside the new phase-selection hub.


## Execution ledger

- Baseline branch tests: 155/155 passing.
- Task 1: complete — boss health budget corrected; phase transition test proves wings → coil → core and defeat.
- Task 2: complete — Dash swept damage and Ruptura automatic thrust/return tested, including neutral-target exclusion.
- Task 3: complete — deterministic edge-entry asteroids, loot/contact, data-center/wreck edge motion tested.
- Task 4: complete in code — single photo panorama zoom, ship atlas integration, ammunition, weapon levels and enemy silhouettes implemented.
- Task 5: complete in code — phase hub and five contextual pause pages added.
- Task 6: complete in code/tests — 30-item matrix updated and missile acquisition/target trail included.
- Final verification: 160/160 tests; complete JS syntax scan; `git diff --check`; HTTP 200 for hub and space route.
- Browser visual inspection / human playtest: NOT completed; headless Chromium stalled before producing a screenshot.
- Final review: self-review (no subagent tool available).
