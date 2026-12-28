# Brumaflor final-route visibility and Lari hitbox correction — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep the player ship and HUD visible in the final route section, and align all of Lari's damage hitboxes to the art actually drawn.

**Architecture:** Keep route progression, camera, weapon damage and sprite assets unchanged. Re-establish the Canvas 2D screen-space transform and neutral compositing state after world rendering, before drawing the player ship and HUD. Synchronize Lari's core, head and arm collision rectangles to the rendered geometry, including the arms' existing vertical sway.

**Tech Stack:** JavaScript ES modules, Canvas 2D, Node.js 22, GitHub Actions, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-28-route02-final-boss-recovery-design.md` plus the user's final-route playtest report in this conversation.

## Global Constraints
- Base SHA: `556d9bbda9c870fa73bdf7dd40ce0ebdfd4ad3bc`.
- Work only on `fix/route02-screen-space-visibility-hitboxes`; do not merge or modify `main`.
- Keep the 960×540 logical canvas and existing player screen-space anchor.
- Preserve movement, camera scrolling, weapons, damage, the four Lari phases, sprite atlas and all 13 route segments.
- Do not change boss health, vulnerability windows, damage amounts, attack timing or campaign persistence.

## Review Focus
- Route positions immediately before, during and after the last Lari gate must retain the same screen-space ship and HUD.
- Final nano-enemy combinations and active Lari rendering must not alter Canvas transform, alpha or composite state for the player/HUD layers.
- Arm sway must use the same elapsed-time phase for artwork and collision geometry.
- Core and humanoid-head targets must include their visible outlines/crown while avoiding an arbitrary oversized box.
- Every renderer path must balance Canvas save/restore and restore the caller's context state.

---

### Task 1: Prove the final-route visibility and Lari hitbox defects

**Files:**
- Modify: `test-space-route-02-boss-arms-and-ship.mjs`
- Create: `test-space-route-02-final-screen-layer-visibility.mjs`
- Modify: `.github/workflows/node-tests.yml`

**Interfaces:**
- Consumes: `createSpaceRoute02()`, `updateSpaceRoute02()`, `renderSpaceRoute02(ctx,state)`, and the existing Lari entity shape.
- Produces: behavioral assertions for arm/core/head hitbox positions and screen-space drawing of ship/HUD at final-segment boundaries.

- [ ] Assert left/right arm hitboxes match visible 88×94 polygons and the same 4px sinusoidal sway as the renderer.
- [ ] Assert the core hitbox matches the 98×98 visible ring and the head box spans the crown tip through the lower face.
- [ ] Exercise rendering at 70,001; 76,999; 77,001; 83,919; 83,920; 84,419; 84,420; 84,999; 85,000; and 86,000 route units with the final enemy archetypes and Lari present where applicable.
- [ ] Require a neutral 960×540 transform, full opacity, source-over compositing, ship drawing, HUD drawing and balanced Canvas state.
- [ ] Add this isolated branch to the Node test workflow.
- **Expected RED:** the existing hitboxes fail the geometry assertions and the final renderer lacks an explicit screen-space reset before the critical ship/HUD layer.

### Task 2: Align collision geometry and protect the critical screen-space layer

**Files:**
- Modify: `src/space/space-route-02-engine.js`
- Modify: `src/space/space-route-02-renderer.js`

- [ ] Extend `syncBossParts(boss, time = 0)` to place arm boxes at x offsets -102/+182, y offset +13 plus the exact draw sway, dimensions 88×94; core at x+91/y+57 sized 98×98; head at x+86/y-39 sized 108×167.
- [ ] Pass the same `state.elapsed` used by `drawBoss` into `syncBossParts` at boss creation and every boss update.
- [ ] After world rendering closes its clip/transform layer, reset the canvas transform to identity (the canvas intrinsic size is 960×540), alpha to 1, composite to source-over, filter/shadow to neutral and line dash to empty before the fixed screen-space ship/HUD layer.
- [ ] Do not move camera, ship, HUD, hitboxes in the renderer, or change collision/damage rules.

### Task 3: Verify and publish the preview branch

**Files:**
- Modify: `.github/workflows/pages.yml`
- Create: `RELATORIO_ROUTE02_VISIBILITY_HITBOXES_2026-12-28.md`

- [ ] Run focused boss/hitbox/renderer regressions and the full Node 22 test suite.
- [ ] Check JavaScript syntax and `git diff --check`.
- [ ] Publish this branch to GitHub Pages only after CI passes.
- [ ] Verify the Pages workflow succeeded on the exact final SHA and the deployed preview URL responds.
- [ ] Keep the pull request in draft and leave `main` unchanged.
