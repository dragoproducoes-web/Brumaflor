> **STATUS: INCOMPLETA — NÃO ACEITAR COMO VALIDAÇÃO DE GAMEPLAY.** O usuário informou que o resultado não correspondeu ao pedido. A suíte automatizada passou, mas os testes não provaram as mecânicas/experiência exigidas. A revisão seguinte está descrita em docs/superpowers/plans/2026-12-20-space-route-02-completion.md. Este relatório é histórico e não deve ser usado como aceite de produto.

# Historical Validation Report — Brumaflor Space Route 02 (INCOMPLETE)

**Date:** 2026-12-20  
**Branch:** `fix/space-route-02-iphone-density`  
**PR:** [#4 — preview branch](https://github.com/dragoproducoes-web/Brumaflor/pull/4)  
**Validated code SHA:** `16153688063e62859cd74cf0afcd8f6620197827`

## Delivered

- Continuous vertical 10:1 route backdrop, 1672×16720, composited from the original `production-art-atlas.png` scene panels. Retains Earth, orbit, derelict structures, asteroid regions, data core, vacuum garden, Lari, and the outer-planet approach, with additional star/nebula/rock details.
- The renderer scrolls the long backdrop according to route progress; environment plates are drawn at full alpha with no alpha-based environmental reveal.
- Route scroll profile starts at 158, accelerates toward approximately 280 near the diamond corridor/Lari, then eases toward 202 after boss defeat. Parallax layers use the same speed factor.
- Asteroid spawn candidates per route step were increased from two to four while retaining the existing IDs and world coordinates.
- Enemy movement speed scales gradually with route progress. Geometric wave formations (V, column, diamond, chain) carry formation metadata; chain waves use staggered three-shot attacks.
- Vector Shield: 2 seconds, 50 vector energy, blocks hull damage and hostile projectiles, and does not move/teleport the player. Legacy Vector Rupture remains exported for compatibility but is not wired to the new special input.
- Two escort ships are active at mission start; elemental pickups beyond those two convert to vector energy.
- Player projectiles can intercept hostile projectiles through swept-rectangle collision checks.
- Desktop: double K activates shield while a held K remains focus; number row 1–5 selects unlocked weapons in acquisition order.
- iPhone: right-thumb swipe-left activates the shield; right-thumb double-tap still cycles weapons.
- Weapon switch notices display the selected weapon's name. Visible destination labels use “Fäng”; persistent sector IDs remain unchanged.
- The service-worker cache was bumped and the new backdrop was added to the route's offline shell.

## Verification evidence

- New tests were first run RED before the engine implementation.
- Full Node 22 workflow passed on code SHA `16153688063e62859cd74cf0afcd8f6620197827`: [Actions run](https://github.com/dragoproducoes-web/Brumaflor/actions/runs/50586666551).
- Duplicate PR-triggered Node 22 run also passed on the same SHA: [Actions run](https://github.com/dragoproducoes-web/Brumaflor/actions/runs/50586671158).
- GitHub Pages deployment succeeded on the same SHA: [Deploy run](https://github.com/dragoproducoes-web/Brumaflor/actions/runs/50586666574).
- Preview: https://dragoproducoes-web.github.io/Brumaflor/preview/space-route-02.html?build=1615368

## Asset-generation limitation

The image-generation connector reported insufficient balance: Z-Image Turbo required 2 credits and the available balance was 0. No AI-generated image file was produced. The prompt draft was saved in Studio: [Open image prompt draft](https://megascenes.com/studio?draft=dr_17a994c6b08af1b3aff8c4bd&utm_source=chatgpt-app-image&utm_medium=chatgpt&from=chatgpt-app-image). The committed vertical background is a derived composition using the existing art atlas, not a newly generated painting.

## Still open — manual acceptance

- Open the preview in Safari on the actual iPhone in landscape, trigger the Home Screen web app, and confirm the SVG background loads without memory pressure or blank regions.
- Play through the diamond corridor while firing, dashing, switching weapons, and activating the Vector Shield repeatedly. Confirm the ship stays visible at all times.
- Tune perceived difficulty and thumb sensitivity based on the actual device feel.

No physical iPhone playtest was performed in this workflow. The preview PR remains open and draft; `main` was not changed or merged.
