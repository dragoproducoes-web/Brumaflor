// Audited weapon profiles based on Brumaflor 6.2. Seeker damage is the sole 6.3 rebalance; damage is per projectile.
export const WEAPON_PROFILES = Object.freeze({
  rifle: Object.freeze({ damage: 1, projectiles: 1, cooldown: 0.13, speed: 900, life: 1.25, angles: [0], ammoCost: 0 }),
  spread: Object.freeze({ damage: 1, projectiles: 5, cooldown: 0.38, speed: 690, life: 0.9, angles: [-0.34, -0.17, 0, 0.17, 0.34], ammoCost: 1 }),
  rocket: Object.freeze({ damage: 5, projectiles: 1, cooldown: 0.62, speed: 520, life: 2.2, angles: [0], ammoCost: 1 }),
  thorn: Object.freeze({ damage: 2, projectiles: 1, cooldown: 0.22, speed: 760, life: 1.35, angles: [0], ammoCost: 1 }),
  arc: Object.freeze({ damage: 2, projectiles: 3, cooldown: 0.48, speed: 620, life: 1.05, angles: [-0.24, 0, 0.24], ammoCost: 1 }),
  seeker: Object.freeze({ damage: 6, projectiles: 1, cooldown: 0.72, speed: 450, life: 3.4, angles: [0], ammoCost: 1, homing: true })
});

export function weaponDps(id) {
  const profile = WEAPON_PROFILES[id];
  return profile ? profile.damage * profile.projectiles / profile.cooldown : 0;
}
