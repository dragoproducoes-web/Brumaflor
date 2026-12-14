// Stage 3.2 visual layer manifest. These are presentation-only assets.
// Geometry, collisions, checkpoints and gameplay state remain owned by world.js.
export const ART_V2 = Object.freeze({
  rooms: Object.freeze({
    hub: Object.freeze({
      src: 'assets/art_v2/runtime/hub_vista.webp',
      alpha: 0.90, verticalParallax: 0.035,
      role: 'distant-vista'
    }),
    canopy: Object.freeze({
      src: 'assets/art_v2/runtime/canopy_vista.webp',
      alpha: 0.90, verticalParallax: 0.035,
      role: 'distant-vista'
    }),
    reactor: Object.freeze({
      src: 'assets/art_v2/runtime/reactor_vista.webp',
      alpha: 0.90, verticalParallax: 0.035,
      role: 'distant-vista'
    }),
    cistern: Object.freeze({
      src: 'assets/art_v2/runtime/cistern_vista.webp',
      alpha: 0.90, verticalParallax: 0.035,
      role: 'distant-vista'
    }),
    spire: Object.freeze({
      src: 'assets/art_v2/runtime/spire_vista.webp',
      alpha: 0.88, verticalParallax: 0.035,
      role: 'distant-vista'
    }),
    vault: Object.freeze({
      src: 'assets/art_v2/runtime/vault_vista.webp',
      alpha: 0.90, verticalParallax: 0.035,
      role: 'distant-vista'
    })
  }),
  computaflor: Object.freeze({
    src: 'assets/art_v2/runtime/computaflor_98x123.webp',
    width: 98, height: 123,
    groundY: 820,
    role: 'checkpoint-visual'
  })
});
