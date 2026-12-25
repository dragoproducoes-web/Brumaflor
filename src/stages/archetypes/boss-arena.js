import { createArchetypeController } from './base.js';
export function createBossArena(config = {}) {
  return createArchetypeController('boss-arena', config, (state, context, _dt, settings) => {
    const boss = context.boss ?? settings.boss ?? {};
    const health = Number.isFinite(boss.health) ? Math.max(0, boss.health) : 0;
    const maxHealth = Number.isFinite(boss.maxHealth) && boss.maxHealth > 0 ? boss.maxHealth : Math.max(1, health);
    const fraction = health / maxHealth;
    const phases = Array.isArray(settings.phases) ? [...settings.phases].filter(n => Number.isFinite(n) && n > 0 && n < 1).sort((a, b) => b - a) : [0.66, 0.33];
    state.phase = phases.filter(threshold => fraction <= threshold).length;
    state.bossHealth = health; state.bossMaxHealth = maxHealth;
    state.vulnerableParts = (Array.isArray(boss.parts) ? boss.parts : []).filter(part => part?.weakPoint && part.vulnerable !== false && Number.isFinite(part.health) && part.health > 0).map(part => String(part.id));
    if (context.bossDefeated === true || health <= 0) state.status = 'victory';
    if (context.playerHealth !== undefined && context.playerHealth <= 0) state.status = 'defeat';
  });
}
