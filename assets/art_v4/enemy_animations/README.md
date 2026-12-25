# Enemy animation sheets — Brumaflor v4.0

These four runtime PNGs are derived from the previously generated master sheet in `assets/art_v4/source/enemy_sprite_sheet_master.png`. No new image generation was performed for v4.0.

- Canvas size per runtime sheet: 1536 × 256 px.
- Layout: four equal horizontal frames, each 384 × 256 px.
- Pixel format: RGBA; transparent alpha was inspected in the source and derivatives.
- Runtime: Canvas `drawImage(image, frame * 384, 0, 384, 256, ...)`.
- Frame selection: `floor((enemyPhase * 7.5) % 4)`.
- `crawler_4frame.png`: row 1 of the master sheet.
- `stalker_4frame.png`: row 2 of the master sheet.
- `skitter_4frame.png`: row 3 of the master sheet (crystal-backed quadruped).
- `burrower_4frame.png`: row 4 of the master sheet (heavy armored creature).

The other enemy archetypes retain their individual SVG illustrations and receive articulated appendage, wing, breathing-plate and core animation in `Renderer.drawEnemyRig`. Bosses retain their three authored SVG skins and the same rig/telegraph overlay. All sprite paths have a procedural fallback.

Do not treat this master sheet as a 4 × 4 single animation atlas: each row is a different creature. The runtime files are split per row to avoid incorrect frame selection across creature identities.
