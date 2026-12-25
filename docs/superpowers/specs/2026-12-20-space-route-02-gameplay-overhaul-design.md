# Design Spec — Rota 02 Gameplay Overhaul (20 Dec 2026)

## Decision
Keep the current Canvas 2D engine and introduce a route-level visual speed profile plus a defensive Vector Shield. Reuse the original production atlas to compose a continuous vertical route backdrop. Keep stable internal sector IDs and progression contracts.

## Runtime contracts
- Route scroll: pure profile `getSpaceRouteScrollSpeed(progress, postBossBlend=0)`; base 158, smooth ramp toward ~280 near Lari, then smooth recovery toward ~200 after the boss.
- Shield: player fields `vectorShieldTimer`, `vectorShieldCost=50`; activation only when energy >= 50; duration 2 seconds; blocks all incoming damage sources through the existing damage authority and consumes hostile shots intersecting the shield.
- Permanent escorts: optional state factory setting `startWithGuardians`; game starts with two active units, legacy default factory still supports empty slots for existing unit tests.
- Projectile interception: swept collision between player projectile previous/current rectangle and enemy projectiles; each hostile projectile is destroyed only on actual collision.
- Arsenal: `selectSpaceRouteWeapon(state, acquiredSlot)` indexes `player.unlockedWeapons`, not static catalogue.
- Input: two KeyK down edges in a narrow window trigger shield; a single K held remains focus. Number-row key edges feed acquired weapon slot. Right-thumb swipe-left triggers shield; right-thumb double tap remains weapon cycle.
- Formations: stable formation ID, shape, slot/count and deterministic offsets. At least one chain shape uses staggered telegraphed `chain-three` bursts.
- Visual strings use Fäng; internal IDs remain `blood-cold-approach` and `space-route-02-earth-to-blood-cold`.

## Art direction
Vertical atlas composition is 1672×16720 (10:1). Each vertical band crops an existing approved environment plate from `production-art-atlas.png`; order is the 13 route sectors. Use no alpha-based environmental reveal. Scroll the image through the viewport using route progress. Existing dynamic stars, object hazards and near-field debris remain separate parallax layers and keep their own rates.

## Safety/performance
- Keep seeded spawns and stable reward IDs. Do not change secret asteroid 85's world coordinate.
- Double object population through staggered additions between existing asteroid IDs, not by changing the old ID schedule.
- Bound visible entities and use off-screen cleanup.
- Clamp player screen position and clear Canvas state at renderer boundaries.
- Preserve the legacy Vector Rupture helper for compatibility, but do not wire it to the new shield input path.
- Shield timer is independent of escort integrity and dash invulnerability.

## Verification
Pure profile/unit tests, engine integration tests, touch/key tests, renderer/background aspect/fade guardrails, existing full Node 22 suite, GitHub Pages deploy. Physical iPhone Safari playtest remains a human gate.
