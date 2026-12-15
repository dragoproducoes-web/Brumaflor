# Controles táteis de dois polegares — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adaptar os controles da campanha Brumaflor para o iPhone com dois polegares, sem alterar a engine ou a jogabilidade aprovada.

**Architecture:** Reaproveitar o joystick flutuante existente em `src/input.js`; acrescentar leitura touch da mira por arrasto e gestos para pulo/dash; substituir a grade de botões do lado direito por uma superfície de mira e um acionador de ações secundárias. Manter os estados de input compatíveis com `Player.update()` e os demais modos.

**Tech Stack:** JavaScript ES modules, DOM Pointer Events, CSS, testes Node nativos.

**Spec:** `docs/superpowers/specs/2026-12-15-iphone-two-thumb-controls-design.md`

## Global Constraints

- Base obrigatória: Brumaflor 8.5 na branch `main`.
- Não alterar engine, física, combate, campanha, biomas, progressão, saves ou controles remapeáveis.
- Não adicionar dependências nem criar um jogo/versão paralela.
- Não alterar comportamento de teclado/mouse nem os demais perfis de controle.
- A mira por toque deve usar o canvas lógico 960×540.
- O tiro automático mobile inicia ligado, mas pode ser desligado.
- Dash da campanha continua respeitando habilidade, energia e cooldown existentes.

## Review Focus

- Multi-touch com joystick e mira ativos ao mesmo tempo.
- Pointer cancel/lostpointercapture durante o gesto e mudança de orientação.
- Flick para cima perto do limiar de dead zone não deve gerar pulo falso.
- Toque duplo rápido com direções opostas não deve gerar dash.
- Abrir/fechar o menu radial enquanto se segura a mira não pode deixar tiro ou ação presos.

---

### Task 1: Cobrir o novo contrato de entrada mobile

**Files:**
- Create: `test-mobile-two-thumb-controls.mjs`
- Modify: `test-input-pointercancel-releases-buttons.mjs` somente se uma regressão existente exigir cobertura adicional.

**Interfaces:**
- Consome: `Input`, `touchAxes`, `pointerAim`, `pointerActive`, `held()`, `edge()`, `releaseAll()`.
- Produz: testes comportamentais do novo contrato touch antes da implementação.

- [ ] **Step 1: Escrever testes falhando** para: pointer touch atualiza mira lógica; tiro automático segura `fire`; desligar auto-fire não dispara; joystick e mira mantêm ponteiros independentes; flick gera um pulo; double-tap gera dash; cancel limpa os estados.
- [ ] **Step 2: Rodar o teste novo** com `node test-mobile-two-thumb-controls.mjs`.
- [ ] **Step 3: Confirmar RED** por falha de comportamento ausente, não por erro de fixture.
- [ ] **Step 4: Commit dos testes RED** com mensagem `test: define two-thumb mobile input contract`.

### Task 2: Implementar entrada mobile sem alterar a física

**Files:**
- Modify: `src/input.js`
- Create: `src/mobile-controls.js` apenas se a separação reduzir acoplamento e seguir o padrão de módulos existente.
- Test: `test-mobile-two-thumb-controls.mjs`

**Interfaces:**
- Consome: os testes da Task 1 e os estados existentes de Input.
- Produz: ponteiro touch independente para mira, disparo automático configurável, gesto de pulo e dash por toque duplo.

- [ ] **Step 1: Implementar o mínimo** para a mira touch atualizar `pointerAim` em coordenadas 960×540.
- [ ] **Step 2: Rodar o teste da mira** e confirmar GREEN.
- [ ] **Step 3: Implementar auto-fire** com preferência persistida e default true, limitada ao modo plataforma.
- [ ] **Step 4: Rodar os testes de disparo** e confirmar GREEN.
- [ ] **Step 5: Implementar flick de pulo e double-tap dash** no joystick existente, sem mudar a física ou a direção suportada pelo player.
- [ ] **Step 6: Rodar testes de gestos** e confirmar GREEN.
- [ ] **Step 7: Verificar regressões** com `node test-input-double-tap-dash.mjs`, `node test-input-pointer.mjs`, `node test-input-pointercancel-releases-buttons.mjs` e `node test-contextual-controls.mjs`.
- [ ] **Step 8: Commit** com mensagem `feat: add two-thumb mobile input gestures`.

### Task 3: Simplificar a interface tátil

**Files:**
- Modify: `index.html`
- Modify: `src/input.js` ou `src/mobile-controls.js` conforme a implementação da Task 2.
- Create/Modify: `test-mobile-touch-layout.mjs`

**Interfaces:**
- Consome: API mobile da Task 2.
- Produz: interface com joystick esquerdo, zona de mira/disparo à direita, um único botão de ações secundárias, e botões superiores de pausa/mapa.

- [ ] **Step 1: Escrever teste de layout** verificando que controles antigos não ficam visíveis em touch e que os controles desktop permanecem.
- [ ] **Step 2: Rodar teste e confirmar RED**.
- [ ] **Step 3: Trocar `.aim-pad` e `.action-pad` por zona de mira e acionador de menu secundário**, com áreas seguras para iPhone e `touch-action:none`.
- [ ] **Step 4: Implementar menu radial/contextual** para `interact`, `switch`, `grenade` e `emp`; fechar ao selecionar, cancelar ou pausar.
- [ ] **Step 5: Rodar teste e confirmar GREEN**.
- [ ] **Step 6: Commit** com mensagem `feat: simplify iphone touch controls`.

### Task 4: Preferências, regressão e validação final

**Files:**
- Modify: `src/input.js` / `src/mobile-controls.js` / `index.html` conforme necessário.
- Create/Modify: testes específicos de persistência e cancelamento.

**Interfaces:**
- Consome: os controles e preferências das Tasks 2 e 3.
- Produz: controles mobile persistentes, cancelamento robusto e compatibilidade preservada.

- [ ] **Step 1: Testar persistência** de auto-fire, sensibilidade e layout (somente opções que forem realmente implementadas).
- [ ] **Step 2: Testar blur, visibilitychange, pointercancel, lostpointercapture, pause e troca de orientação**; todos devem liberar os estados.
- [ ] **Step 3: Rodar a suíte completa:** `for f in test-*.mjs; do node "$f" || exit 1; done`.
- [ ] **Step 4: Inspecionar diff e verificar que player physics, weapon balance, campaign, save schema e desktop bindings não mudaram**.
- [ ] **Step 5: Criar relatório de validação** distinguindo testes automatizados de playtest humano no iPhone.
- [ ] **Step 6: Commit** com mensagem `test: verify iphone two-thumb controls`.

## Integração

- Não publicar diretamente em `main`.
- Abrir PR de `feat/iphone-two-thumb-controls` para `main`.
- Aguardar suíte automatizada e playtest manual em Safari iPhone na horizontal antes do merge.
