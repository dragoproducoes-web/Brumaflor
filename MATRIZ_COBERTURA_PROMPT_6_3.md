# Brumaflor 6.3 — matriz de cobertura do prompt-mestre

Esta matriz separa o que foi implementado e tem teste automatizado do que permanece parcial ou depende de validação visual/manual.

| Seção do prompt | Estado na revisão | Evidência/limite |
|---|---|---|
| 1. Preservação | Implementado | Motor Canvas, assets V2/V4, salas, biomas e sistemas existentes preservados; mudanças numéricas registradas; histórico e changelog incluídos.
| 2. Auditoria da 6.2 | Implementado | `RELATORIO_TECNICO_6_3_REVISADO.md`; arquivos reais listados; divergência dos 43 vs 64 testes do relatório legado documentada.
| 3. Mapa e segredos | Implementado e testado | 14 segredos estáveis; estados de sala/porta separados; selo verdadeiro; ícones ◆/✦/◇; save schema 10.
| 4. Pausa e dicas | Implementado e testado | Submenus, ESC hierárquico, congelamento do gameplay, informações centralizadas, dicas graduais após eliminar inimigos da sala/bioma ativo.
| 5. Colisões e IA | Implementado parcialmente e testado por unidade/integração | Classes sólida, plataforma sólida, unidirecional, semissólida, decorativa, bloqueadora de projétil e coluna atravessável; grafo físico e seis arquétipos. Não há escada/rampa/dash inimigo na geometria/capacidades existentes; navegação limitada à sala atual.
| 6. Spritesheets/debug | Implementado parcialmente | Quatro spritesheets raster V4 (4 frames) usados; demais inimigos usam SVGs; debug F3 desligado por padrão. Os 95 slots V5 não contêm artes novas; renderer não faz requisições para slots ainda vazios. Inspeção visual continua pendente.
| 7. Remapeamento | Implementado e testado | 25 ações, teclado completo, mouse 0–4, conflitos, persistência, cancelar captura, ESC de emergência, foco perdido, limpeza de edges pendentes, pointercancel e repetição automática de mapa/pausa. Teste em dispositivos reais pendente.
| 8. Balanceamento | Implementado e auditado | Seis armas em perfis compartilhados pelo runtime e DPS; somente seeker 4→6; eficácia real em playtest pendente.
| 9. EMP | Implementado e testado | 2 iniciais/4 máximo; alvos snapshot da mesma sala/viewport; comuns eliminados; chefe normal 50%; final 30% com floor 1; uma aplicação/alvo; invulnerabilidade geral e `empImmunePhases`.
| 10. Granadas | Implementado e testado | Recurso independente; estoque 0/5; parábola, gravidade, fusível, quique, raio, falloff, LOS, colisão, sem dano próprio; SVG próprio adicionado. Inspeção visual/sonora em navegador pendente.
| 11. Progressão | Parcialmente implementado | Pickup inicial de granada em situação segura do Hub, duas cargas EMP desde o início e recargas posteriores; inventário e mapa registram recursos/segredos. Não existe tutorial roteirizado obrigatório.
| 12. Testes de aceitação | Automatizado parcialmente/forte | 99 arquivos executados e aprovados; 64 testes do ZIP-base aprovados; critérios visuais/controle real ainda exigem sessão humana.
| 13. Teste visual/jogável | Não concluído | Chromium headless excedeu 120 s sem captura e Playwright foi bloqueado; não se afirma playtest. Roteiro está no relatório técnico.
| 14. Ordem A–F | Executada com ressalva | A auditoria, mapa/dados, UX/controles, física/IA, combate e integração foram trabalhados nessa ordem aproximada. Limites por seção registrados.
| 15. Entregáveis | Incluídos | ZIP completo, código, assets, relatório, changelog, adendo, controles, balanceamento, log de testes e instruções.
| 16. Transparência | Implementado | Status separados entre testado automaticamente, não validado visualmente, parcial e não implementado.

## Testes adicionais relevantes

- `test-map-room-visibility-real.mjs`, `test-map-unknown-room-rendering.mjs`, `test-map-progression-icons.mjs`
- `test-secret-reveal-persistence.mjs`, `test-secrets-progress.mjs`, `test-save-door-state-v10.mjs`
- `test-pause-menu-model.mjs`, `test-puzzle-hint-unlock.mjs`, `test-pause-expedition-briefing.mjs`
- `test-collision-profiles.mjs`, `test-semi-solid-platform-behavior.mjs`, `test-platform-collision-classes.mjs`
- `test-navigation-ballistics-real.mjs`, `test-navigation-parabola-obstacle.mjs`, `test-navigation-cache-survives-frames.mjs`, `test-navigation-cache-separates-agent-dimensions.mjs`, `test-navigation-prefers-lower-risk.mjs`
- `test-enemy-archetypes-states.mjs`, `test-ai-role-behaviors.mjs`, `test-combat-stun-is-real.mjs`, `test-enemy-jump-execution.mjs`
- `test-input-mouse-remap.mjs`, `test-input-emergency-pause.mjs`, `test-input-remapped-pause-repeat-once.mjs`, `test-input-focus-loss-preserves-pause-page.mjs`, `test-input-focus-loss-clears-stale-edges.mjs`, `test-input-map-repeat-once.mjs`, `test-input-pointercancel-releases-buttons.mjs`
- `test-emp-pulse.mjs`, `test-emp-boss-phases.mjs`, `test-grenade-physics.mjs`, `test-grenade-solid-platform-underside.mjs`, `test-explosives-integration.mjs`
