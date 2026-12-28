# Travessia Vetorial: desbloqueio da formação pré-Lari e entrada superior de inimigos

**Data:** 28 de dezembro de 2026  
**Base:** `fix/route02-ship-sprite-reliability`

## Intent
Make the Travessia Vetorial continue past the displayed 88% gate, make every ordinary enemy enter the combat viewport from the upper edge only, and prevent the pre-Lari clear condition from waiting on enemies that remain outside the visible playfield. Keep the newly corrected asteroid movement unchanged.

## Root cause evidence
- The route length is 96,000 world units. The mandatory pre-Lari gate is attached to the second-to-last wave at approximately 83,920 units (87.4%, shown as 88%).
- While the gate is active, the camera stops until every enemy in that wave is destroyed.
- `createEnemy()` sends `strafe`, `sway`, `serpentine`, `swoop`, and `flank` entries in from the left/right; anchored enemies start below the viewport.
- `updateEnemy()` extends `formationHolding` indefinitely while the pre-boss gate is active and freezes vertical entry. The last formation therefore can remain partly beyond the top/bottom edges while the gate waits for every member.
- The `pulse-ring`/radial/fragment/hex projectile helper calls `emit()` before its `const emit` declaration, producing a temporal-dead-zone `ReferenceError`. The final wave includes a `flock-anchor` that uses `pulse-ring`.

## Goals
- Every ordinary enemy has a spawn point fully above the playfield, with its horizontal position already inside the playfield.
- Remove the special left/right cubic ingress and bottom-edge spawn for enemies.
- Preserve authored formations and each enemy's lateral attack movement after entering; only the *spawn direction* becomes top-only.
- Let the final pre-Lari formation complete its normal 2.1-second descent into the visible combat lane while the camera is locked, then hold its members in that visible lane until the player clears them.
- Make sentry/anchor enemies from free patrols enter from above and settle at their intended hover position.
- Initialize the projectile emitter before any use so `pulse-ring` and other radial patterns do not stop the game loop.
- Keep the post-gate boss spawn and one-time intro behavior intact.

## Non-goals and anti-goals
- Do not modify asteroid creation, trajectories, collision, culling, visuals, seeds, or loot.
- Do not alter weapons, enemy health/damage, player movement, combat cadence, route length, the Lari encounter, ship sprite rendering, or the official `main` branch.
- Do not allow the player to bypass the pre-Lari clear gate.

## Approaches considered
1. **Remove side/bottom spawns only.** Rejected: the pre-boss gate would still freeze enemies at their top-of-screen spawn positions, so the 88% deadlock could remain.
2. **Disable the gate's enemy hold entirely.** Rejected: the camera could scroll past the final formation and undermine the mandatory encounter.
3. **Top-only spawn plus bounded formation entry and visible hold.** Chosen: every enemy begins above the top edge; non-anchored enemies use existing vertical motion; sentries/anchors use a bounded top entry; the pre-boss formation advances into view for its existing 2.1-second formation phase and is then held visibly until cleared. This retains the gate while making it playable.

## Acceptance checks
- Every archetype and patrol enemy initially appears above the upper edge, with an in-bounds X coordinate and no left/right/bottom ingress state.
- The final pre-Lari formation is fully inside the playfield after its entry phase and remains stable while the camera is paused.
- Destroying the final formation releases the gate and spawns Lari once.
- The `pulse-ring` pattern produces 12 projectiles without throwing.
- Existing asteroid regressions remain unchanged and passing.
