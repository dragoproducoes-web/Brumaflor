# Brumaflor 8.0 — Modalidades de gameplay e arquétipos Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Criar controladores funcionais e isolados para top-down, jetpack, veículos e naves; adicionar arquétipos combináveis e cenários de QA, sem criar níveis definitivos da campanha.

**Architecture:** Cada modo implementa o contrato do Stage Runtime com estado próprio, física própria e renderização Canvas. Arquétipos operam como controladores/objetivos anexados ao estágio, sem assumir a física de movimento.

**Tech Stack:** JavaScript ES modules, Canvas 2D, Node standalone tests.

**Spec:** `docs/superpowers/specs/2026-12-11-brumaflor-8-0-design.md`

## Global Constraints

- O modo plataforma legado permanece padrão e intacto.
- Cada modalidade possui física própria; não reutilizar `Player.update()` para top-down/voo/veículo/nave.
- Cada modalidade precisa de controles contextuais remapeáveis, pausa, vitória/derrota, serialização e retorno.
- Os estágios de QA não entram no mapa oficial nem substituem biomas.
- Os protótipos não devem ser apresentados como níveis definitivos.

## Review Focus

> Os entregáveis das Tasks 2–8 foram agrupados no commit `d027948` para manter o conjunto de modalidades e o laboratório QA coerentes.

- Entrada diagonal não deve ser mais rápida que entrada axial em top-down e naves.
- Voo com fuel zero e colisão em teto/chão deve resultar em estado previsível.
- Veículo em baixa velocidade não pode girar no próprio eixo como se estivesse em velocidade máxima.
- Tiros rápidos devem usar colisão varrida ou substeps e não atravessar obstáculos.
- Pausa/transição de modo deve suspender todos os atores e projéteis do modo anterior.

---

### Task 1: Contratos e contexto de modalidade

**Files:**
- Create: `src/modes/mode-context.js`
- Test: `test-mode-context.mjs`

**Interfaces:**
- Produces: contexto limitado com `input`, `camera`, `renderer`, `audio`, `campaign`, `dt`, `stage` e `events`; sem expor referências internas desnecessárias de outros modos.

- [x] Testar contexto mínimo, serviços opcionais e read-only boundaries.
- [x] Confirmar RED, implementar, confirmar GREEN.
- [x] Executar a suíte original e adicionar contexto de modo limitado.

### Task 2: Top-down a pé

**Files:**
- Create: `src/modes/topdown-mode.js`
- Create: `src/physics/topdown-physics.js`
- Test: `test-topdown-mode.mjs`

**Interfaces:**
- Produces: fábrica `createTopdownMode(config)` com `prepare/enter/update/render/pause/resume/serialize/restore/exit/dispose`.

- [x] Testar input axial/diagonal normalizado, aceleração/fricção, limites e colisão com obstáculos.
- [x] Confirmar RED.
- [x] Implementar física e mira independentes.
- [x] Confirmar GREEN e suíte completa.
- [x] Commit `feat(modes): add topdown exploration and combat`.

### Task 3: Jetpack

**Files:**
- Create: `src/modes/jetpack-mode.js`
- Create: `src/physics/jetpack-physics.js`
- Test: `test-jetpack-mode.mjs`

**Interfaces:**
- Estado inclui posição, velocidade, combustível/energia, thrust, gravidade, teto/chão e flags de pouso/decolagem.

- [x] Testar thrust, consumo, recarga, fuel zero, queda, teto e pouso.
- [x] Confirmar RED.
- [x] Implementar controladora com inércia e limites.
- [x] Confirmar GREEN e suíte completa.
- [x] Commit `feat(modes): add jetpack flight mode`.

### Task 4: Veículos top-down e laterais

**Files:**
- Create: `src/modes/vehicle-topdown-mode.js`
- Create: `src/modes/vehicle-side-mode.js`
- Create: `src/physics/vehicle-topdown-physics.js`
- Create: `src/physics/vehicle-side-physics.js`
- Tests: `test-vehicle-topdown-mode.mjs`, `test-vehicle-side-mode.mjs`

**Interfaces:**
- Estados independentes para aceleração, velocidade, direção, tração, derrapagem, integridade e armamento.

- [x] Testar aceleração/frenagem/ré/direção/tração/colisão top-down.
- [x] Testar gravidade/rampa/impulso/apoio/colisão lateral.
- [x] Confirmar RED.
- [x] Implementar físicas separadas e controladores específicos.
- [x] Confirmar GREEN e suíte completa.
- [x] Commit `feat(modes): add topdown and side vehicle handling`.

### Task 5: Naves laterais e verticais

**Files:**
- Create: `src/modes/ship-side-mode.js`
- Create: `src/modes/ship-topdown-mode.js`
- Create: `src/physics/spacecraft-physics.js`
- Test: `test-spacecraft-modes.mjs`

**Interfaces:**
- Compartilhar apenas cálculo de aceleração/limites e dados de disparo se apropriado; manter câmera, rolagem, formação e progressão de inimigos específicas.

- [x] Testar limites, rolagem, movimento em oito direções, disparos e colisões em ambos os modos.
- [x] Confirmar RED.
- [x] Implementar dois controladores distintos.
- [x] Confirmar GREEN e suíte completa.
- [x] Commit `feat(modes): add side and vertical spacecraft modes`.

### Task 6: Arquétipos de estágio

**Files:**
- Create: `src/stages/archetypes/boss-arena.js`
- Create: `src/stages/archetypes/escape.js`
- Create: `src/stages/archetypes/time-trial.js`
- Create: `src/stages/archetypes/precision.js`
- Create: `src/stages/archetypes/short-action.js`
- Create: `src/stages/archetypes/exploration.js`
- Create: `src/stages/archetypes/survival.js`
- Create: `src/stages/archetypes/chase.js`
- Create: `src/stages/archetypes/wave-combat.js`
- Create: `src/stages/archetypes/puzzle-chamber.js`
- Create: `src/stages/archetypes/registry.js`
- Test: `test-stage-archetypes.mjs`

**Interfaces:**
- Produces: `StageArchetypeRegistry.register/get/create/list` and registered IDs `boss-arena`, `escape`, `time-trial`, `precision`, `short-action`, `puzzle-chamber`, `exploration`, `survival`, `chase` e `wave-combat`.
- Arquétipos consomem stage/mode context e fornecem objetivos, fases, triggers, hazards e condições de vitória/derrota sem assumir a física.

- [x] Testar boss multipartes/weak points/fases, fuga por distância/velocidade/obstáculos, temporizador, precisão, duração curta, descoberta/objetivos, sobrevivência, perseguição, ondas e puzzle multiestado.
- [x] Confirmar RED.
- [x] Implementar controladores orientados a dados e registry; evitar um arquivo por arquétipo se uma definição declarativa cobrir mais de um sem condicionais especiais.
- [x] Confirmar GREEN e suíte completa.
- [x] Commit `feat(stages): add reusable stage archetypes`.

### Task 7: Stage Lab de QA

**Files:**
- Create: `src/stages/qa-stage-definitions.js`
- Create: `src/stages/stage-lab.js`
- Test: `test-stage-lab.mjs`

**Interfaces:**
- Um catálogo privado de cenários de QA exercita cada modo e arquétipo. Não é incorporado como conteúdo oficial ou fast-travel da campanha.

- [x] Testar que todos os modos têm definição QA e podem ser iniciados, pausados, snapshot/restaurados e encerrados.
- [x] Confirmar RED.
- [x] Implementar stage lab com geometria de teste marcada como tal.
- [x] Confirmar GREEN e suíte completa.
- [x] Commit `test(modes): add isolated stage lab for gameplay validation`.

### Task 8: Bridge de resultado e retorno ao runtime

**Files:**
- Modify: `src/stages/stage-runtime.js` somente para emitir resultado final normalizado, se ainda não estiver coberto pelo contrato.
- Test: `test-stage-result-bridge.mjs`

**Interfaces:**
- Produces: resultado terminal serializável `{ stageId, status, rewards, returnTarget, snapshot }`, sem persistir diretamente no save global.
- Consumes: contrato do `StageRuntime` e dos arquétipos; a persistência e a aplicação de recompensas ficam reservadas ao plano de integração.

- [x] Testar resultados terminais, recompensas idempotentes, snapshot serializável e destino de retorno.
- [x] Confirmar RED.
- [x] Implementar normalização de resultado sem duplicar a lógica da campanha.
- [x] Confirmar GREEN e suíte completa.
- [x] Commit `feat(stages): normalize multimodal stage results`.

## Verificação final

- [x] Executar todos os testes de modo e arquétipo.
- [x] Executar `./TESTAR_BRUMAFLOR.sh` (146/146).
- [x] Executar `node --check` em todos os módulos e testes.
- [x] Validar pausa, transição entre modos e snapshots/restauração das sete modalidades; migração de save/progresso possui suíte própria.
- [x] Não alegar teste visual; Chromium headless travou na inicialização e o teste humano permanece pendente.
