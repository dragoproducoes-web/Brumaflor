# Spacecraft Intuitive Touch Controls Implementation Plan

> **For agentic workers:** Execute task-by-task with TDD. Do not merge this branch.

**Goal:** Replace the space mission's crowded touch buttons with intuitive two-thumb gestures while preserving the existing dash implementation exactly.

**Architecture:** Add a pure, DOM-independent touch-state module for analog steering, directional double-flick dash recognition, right-thumb combat gestures and auxiliary action edges. Wire it only into `space-route-02.js` and `space-route-02.html`; leave the global `Input` class and spacecraft engine unchanged.

**Tech Stack:** Browser Pointer Events, vanilla JavaScript ES modules, Node 22 assertion tests, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-19-spacecraft-intuitive-touch-controls-design.md`

## Global Constraints
- Work only on `feat/iphone-two-thumb-controls`.
- Never edit `main`, merge the PR, or alter the engine's dash constants/algorithm.
- Preserve keyboard and mouse behavior.
- Left thumb alone owns analog steering and double-flick dash.
- Right thumb owns fire/focus/double-tap weapon swap.
- Bomb/EMP and Vector Rupture remain separate auxiliary buttons.
- No changes to combat balance, physics, damage, weapons, progression, saves, art or audio.

## Review Focus
- A flick in different directions must not combine into a dash.
- A third flick after a successful pair must not create repeated dash edges.
- Pointer cancellation/lost capture must release fire and focus.
- Two simultaneous pointers must not steal each other's state.
- Auxiliary buttons must not begin or terminate a right-thumb gesture.
- Touch gestures must not affect desktop keyboard/mouse input.

---

### Task 1: Pure touch gesture state machine

**Files:**
- Create: `src/space/spacecraft-touch-controls.js`
- Create: `test-spacecraft-touch-controls.mjs`

**Interfaces:**
- `createSpaceTouchState()` returns independent left/right pointer state, analog axes, dash edge/direction, fire/focus state, weapon-switch edge and auxiliary action edges.
- `beginLeftTouch(state, pointerId, x, y, now)`
- `moveLeftTouch(state, pointerId, x, y)`
- `endLeftTouch(state, pointerId, x, y, now, cancelled=false)`
- `beginRightTouch(state, pointerId, x, y, now)`
- `moveRightTouch(state, pointerId, x, y)`
- `endRightTouch(state, pointerId, x, y, now, cancelled=false)`
- `pressSpaceAuxAction(state, action)`
- `readSpaceTouchFrame(state)` returns current analog/held values and consumes one-frame edges.

- [ ] Write tests first for analog steering, four cardinal flick directions, matching-pair time window, mismatch rejection, single flick rejection, dash edge consumption, continuous fire, focus after fire without fire release, double-tap weapon switch, drag rejection, cancellation and auxiliary action isolation.
- [ ] Run the test and observe the expected missing-module failure.
- [ ] Implement the smallest pure state machine to satisfy those tests.
- [ ] Run the test until green.

### Task 2: Bind gestures to the spacecraft page

**Files:**
- Modify: `src/space/space-route-02.js`
- Modify: `space-route-02.html`

- [ ] Add left and right pointer zones plus two explicit auxiliary buttons.
- [ ] Add DOM adapter handlers using pointer capture; keep left/right pointer IDs independent.
- [ ] Merge touch frame values with existing `Input` keyboard/mouse values in `inputFrame()`, preserving keyboard priority and all existing engine input fields.
- [ ] Remove only the old six-button touch layout; do not alter desktop help, pause/settings or engine.
- [ ] Ensure pause, overlays, pagehide, pointercancel and lostpointercapture release touch state.

### Task 3: Verification and branch review

**Files:**
- Test: all `test-*.mjs` scripts via existing Node 22 workflow.

- [ ] Run the focused touch state tests.
- [ ] Run the complete Node test suite.
- [ ] Inspect the final diff and confirm `src/space/space-route-02-engine.js`, `src/input.js`, first-phase files and desktop bindings are unchanged.
- [ ] Verify GitHub Actions success.
- [ ] Verify the Pages preview deployment from this feature branch, if the workflow publishes successfully.
- [ ] Keep PR #2 draft and do not merge. A human iPhone Safari landscape playtest is still required.
