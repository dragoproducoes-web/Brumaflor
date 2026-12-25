# Travessia Vetorial 8.2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Corrigir o custo visual da singularidade e ampliar os desafios/recompensas da rota espacial sem alterar a base visual aprovada.

**Architecture:** Mudanças localizadas em dados de rota, engine espacial, renderer e perfil contextual de controles. A engine mantém objetos determinísticos em coordenadas de mundo; o renderer apenas desenha os estados já calculados.

**Tech Stack:** JavaScript ES modules, Canvas 2D, Node.js test scripts.

**Spec:** `docs/superpowers/specs/2026-12-11-travessia-vetorial-8-2-design.md`

## Global Constraints

- Preservar comprimento 96.000, 13 setores e artes aprovadas.
- Não alterar Hub, menus gerais, controles globais ou schema de save.
- Manter comportamento determinístico por seed.
- Não introduzir dependências.

## Review Focus

- Cluster de três relés deve continuar concluível mesmo com ondas mais cheias: `test-space-route-02-corrections.mjs`.
- A colisão de asteroide sem loot deve danificar: `test-space-route-02-gameplay-8-2.mjs`.
- Blocos não podem duplicar loot ao receber múltiplos projéteis: `test-space-route-02-gameplay-8-2.mjs`.
- Continue deve ser idempotente e consumido uma única vez: `test-space-route-02-gameplay-8-2.mjs`.
- A densidade nova não pode criar picos de inimigos sem limite: `test-space-route-02-full-route-smoke.mjs`.

---

### Task 1: Singularidade e orientação da nave

**Files:**
- Modify: `src/space/space-route-02-renderer.js`
- Test: `test-space-route-02-gameplay-8-2.mjs`

- [x] Consolidar singularidade em uma única passagem e retirar o gradiente rosa de grande área.
- [x] Reduzir polígonos de partículas da formação e hoist da geometria estática.
- [x] Selecionar quadro neutro para movimento vertical e quadros de bank somente para movimento lateral.
- [x] Testar ausência de gradiente radial na singularidade e limite de caminhos geométricos.

### Task 2: Controles e densidade de inimigos

**Files:**
- Modify: `src/stages/control-profiles.js`
- Modify: `src/space/space-route-02-data.js`
- Modify: `space-route-02.html`
- Modify: `LEIA-ME_ROTA_02.md`, `MANUAL_CONTROLES_ROTA_02.md`
- Test: `test-contextual-controls.mjs`, `test-space-route-02-data.mjs`

- [x] Definir foco padrão `KeyK`.
- [x] Atualizar instruções visíveis e manuais.
- [x] Adensar ondas e adicionar composição mista de cinco inimigos no gate final.
- [x] Preservar os três relés do segredo do data center.

### Task 3: Asteroides, blocos destrutíveis, segredo e continue

**Files:**
- Modify: `src/space/space-route-02-engine.js`
- Modify: `src/space/space-route-02-renderer.js`
- Modify: `src/space/space-route-02-data.js`
- Test: `test-space-route-02-asteroids.mjs`, `test-space-route-02-gameplay-8-2.mjs`

- [x] Criar três janelas determinísticas de asteroides; tornar todos perigos físicos.
- [x] Criar clusters de três módulos destrutíveis com loot individual.
- [x] Revelar segredo de vida extra ao destruir o cluster completo.
- [x] Criar cápsula pós-Lari e regra de consumo de continue ao esgotar vidas.
- [x] Testar colisão, destruição, loot, segredo, coleta e consumo do continue.

### Task 4: Verificação e empacotamento

**Files:**
- Create: `RELATORIO_AUDITORIA_TRAVESSIA_VETORIAL_8_2.md`
- Create: `CHANGELOG_TRAVESSIA_VETORIAL_8_2.md`
- Create: `PROMPT_MESTRE_TRAVESSIA_VETORIAL_8_2.md`

- [x] Executar todos os 164 testes e verificações de sintaxe.
- [x] Verificar smoke HTTP; ZIP será validado no empacotamento.
- [x] Registrar limitações do teste visual headless.
