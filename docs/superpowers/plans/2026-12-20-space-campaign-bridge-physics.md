# Brumaflor Space Campaign Bridge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Conectar a fase 1 à rota espacial 02 como campanha contínua, tornar asteroides determinísticos e legíveis, corrigir a visibilidade da nave, aprimorar Lari e unificar a linguagem dos menus.

**Architecture:** Preservar o save de campanha existente como fonte de verdade. A fase 1 libera uma nave embarcável; o perfil espacial lê e atualiza o mesmo save. A física de asteroides fica em helpers puros testáveis, enquanto o engine só agenda spawns, avança trajetórias e resolve colisões.

**Tech Stack:** JavaScript ES modules, Canvas 2D, Node 22, GitHub Actions, GitHub Pages.

**Spec:** docs/superpowers/specs/2026-12-20-space-campaign-bridge-physics-design.md

## Global Constraints
- Continuar na branch `fix/space-route-02-iphone-density`; PR #4 continua aberto; `main` não é alterada nem mesclada.
- Preservar mecânicas aprovadas; mudanças devem ser incrementais e cobertas por regressões.
- Manter asteroide secreto 85, Data Center Esquecido, shortcuts, checkpoints, armas e controles atuais.
- Não tratar testes Node como playtest físico de iPhone.
- Não integrar assets Canva se a geração/transferência falhar; registrar o bloqueio.

## Review Focus
- Save antigo com chefe morto, mas sem campo `campaignShip`: nave precisa aparecer e o jogo não pode encerrar.
- Colisão em sobreposição profunda ou com corpos afastando-se: não aplicar impulso repetido.
- Asteroides fora do viewport ou no limite da faixa: limpeza sem perder segredo/recompensa.
- Perfil espacial incompleto/corrompido: defaults seguros sem zerar vidas/continues salvos.
- Corredor de losangos e telas curtas/landscape: nave e menus continuam legíveis.

---

## Task 1 — Contratos e regressões (RED)
- [ ] Adicionar `test-space-campaign-bridge-physics.mjs` com testes para arco de entrada, inércia, transferência de momento, cadência, Lari fase 4, embarque, persistência, camadas e visibilidade.
- [ ] Executar a suite Node 22 e confirmar falhas pelas funcionalidades ausentes, sem erros de sintaxe do próprio teste.

## Task 2 — Física determinística
- [ ] Em `src/space/space-route-02-hazards.js`, adicionar massa proporcional a raio², velocidade baseada no tamanho, `advanceAsteroidTrajectory` e `resolveAsteroidCollision`.
- [ ] Em `src/space/space-route-02-engine.js`, trocar órbita contínua por curva de entrada finita + inércia e colisão par a par; reduzir spawn cadence e cap simultâneo mantendo segredo 85.
- [ ] Atualizar testes existentes de densidade sem enfraquecer testes de segredo, drop, impacto e limites.

## Task 3 — Nave e cenário
- [ ] Em `src/space/space-route-02-renderer.js`, forçar desenho procedural da nave no corredor nano-diamond; acrescentar planos de parallax sem deslocar ordem de renderização de nave/HUD.
- [ ] Exportar uma lista explícita de planos de fundo e sua contagem; alvo mínimo 14.
- [ ] Cobrir a contagem e a presença da nave no corredor por teste estático e render smoke test.

## Task 4 — Ponte diegética e meta-progresso
- [ ] Em `src/combat.js`, trocar o encerramento imediato do chefe final por liberação da nave em `world.campaignShip`.
- [ ] Em `src/main.js`, renderizar a nave no santuário; permitir embarque por INTERAGIR; animar embarque e só então navegar para `space-route-02.html`.
- [ ] Em `src/save.js`, persistir/restaurar a nave liberada e os totais de jornada; saves antigos com chefe morto migram para nave liberada, não vitória.
- [ ] Em `src/space/space-route-02-progression.js` e engine, herdar vidas, continues, score/totais, armas e munição; gravar resultados no mesmo save, inclusive em derrota.

## Task 5 — Lari e identidade de campanha
- [ ] Em `src/space/space-route-02-engine.js`, acrescentar cabeça final após braços, corpo e instabilidade; ataques próprios com telegraph e hitbox clara.
- [ ] Em `src/space/space-route-02-renderer.js`, desenhar cabeça final sem glow excessivo; atualizar labels.
- [ ] Atualizar testes de Lari/EMP/Ruptura para exigir os quatro estágios.
- [ ] Criar `assets/css/campaign-interface.css` e carregar em `index.html` e `space-route-02.html`; uniformizar tokens e proteger safe areas/altura máxima.

## Task 6 — Verificação e entrega
- [ ] Rodar todos os arquivos `test-*.mjs` no Node 22 via GitHub Actions; corrigir qualquer regressão.
- [ ] Verificar deploy Pages e abrir preview com SHA atualizado.
- [ ] Atualizar prompt, changelog e relatório; registrar contagem exata de planos.
- [ ] Manter PR #4 aberto e não mesclar `main`. Declarar limitações de teste real em hardware.
