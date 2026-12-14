# Nave sempre visível e dash direcional — Implementation Plan

> **For agentic workers:** execução inline com Superpowers executing-plans; seguir TDD por tarefa.

**Goal:** manter a nave sempre visível e acrescentar dash por duplo toque nos quatro direcionais.

**Architecture:** separar a nave da camada de mundo transformada e recortada; manter fallback procedural. A entrada detecta duplo toque e transmite a direção cardinal ao motor, que aplica o dash existente com limites e custo atuais.

**Tech Stack:** JavaScript ES modules, Canvas 2D, Node.js tests (`node test-*.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-11-nave-visivel-dash-direcional-design.md`.

## Global Constraints
- Preservar a campanha e a rota existentes.
- Não remover Shift como alternativa ao dash.
- Duplo toque deve ocorrer em até 280 ms.
- Dash custa 18 de energia, cooldown de 0,82 s e distância de 112 unidades.
- A nave não pode desaparecer nem durante o dash.

## Review Focus
- Sprite atlas ainda não carregado ou com dimensões inválidas.
- Estado gráfico herdado com alpha/composição diferente do padrão.
- Duplo toque vertical e reset do estado entre frames.
- Dash junto ao limite superior/inferior/lateral do playfield.
- Shift pressionado continuamente e compatibilidade do dash no modo plataforma.

---

### Task 1: Nave ancorada à tela e fallback

**Files:**
- Modify: `src/space/space-route-02-renderer.js`
- Test: `test-space-route-02-ship-visibility-and-directional-dash.mjs`

**Interfaces:**
- Consumes: `renderSpaceRoute02(ctx, state, options)` e `drawShip(ctx, player, time, state, reducedFlashes)` existentes.
- Produces: nave desenhada fora da transformação/clip do mundo, antes do HUD.

- [x] Escrever teste de regressão que exige a nave após a restauração da camada de mundo e fallback procedural.
- [x] Executar teste e observar falha antes da implementação.
- [x] Mover desenho da nave para coordenadas de tela; reiniciar alpha/composição; validar dimensões do atlas; preservar fallback procedural.
- [x] Executar teste de regressão.

### Task 2: Dash cardinal por duplo toque

**Files:**
- Modify: `src/input.js`
- Modify: `src/space/space-route-02.js`
- Modify: `src/space/space-route-02-engine.js`
- Test: `test-space-route-02-ship-visibility-and-directional-dash.mjs`

**Interfaces:**
- Consumes: `Input.edge()`, `Input.held()`, `inputFrame()` e `updateSpaceRoute02(state, input, dt)` existentes.
- Produces: `boostDirection` com um dos valores `left`, `right`, `up`, `down`; o motor mantém o contrato antigo de `boost`.

- [x] Escrever testes para duplo toque nos quatro direcionais e movimento real do motor.
- [x] Executar testes e observar falha de contrato antes da implementação.
- [x] Detectar duplo toque por direção em até 280 ms; manter compatibilidade com Shift e dash antigo.
- [x] Aplicar deslocamento cardinal uniforme, limites do playfield e efeitos visuais atrás da nave.
- [x] Executar teste de regressão e suíte completa.

### Task 3: Verificação e pacote

**Files:**
- Create: `PROMPT_BRUMAFLOR_8_5_NAVE_VISIVEL_DASH_DIRECIONAL.md`
- Create: `CHANGELOG_BRUMAFLOR_8_5.md`
- Create: `RELATORIO_BRUMAFLOR_8_5.md`

- [x] Verificar sintaxe de todos os arquivos JavaScript.
- [x] Executar toda a suíte `test-*.mjs` e registrar contagem.
- [x] Auditar diff contra 8.4, preservar arquivos originais e gerar ZIP íntegro.
