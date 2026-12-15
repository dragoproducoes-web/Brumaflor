# Brumaflor two-thumb mobile controls — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Adaptar os controles touch da campanha Brumaflor 8.5 para dois polegares sem alterar física, combate ou controles desktop.

**Architecture:** Reutilizar o joystick flutuante em `src/input.js`; adicionar uma zona de mira touch independente, auto-fire opcional com tiro manual alternativo, gestos horizontais/verticais curtos e uma bandeja secundária explícita. `src/player.js` continua consumindo o mesmo contrato de input.

**Tech Stack:** JavaScript ES modules, Pointer Events, CSS, Node.js 22 e GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-15-iphone-two-thumb-controls-design.md`

## Global Constraints
- Base: Brumaflor 8.5.
- Não alterar `src/player.js`, física, armas, dano, energia, cooldown, IA, níveis, saves, arte ou renderização.
- Não alterar keyboard/mouse nem perfis de nave/topdown.
- Nenhuma dependência externa; nenhum gyro obrigatório.
- Mobile only; canvas lógico 960×540.

## Review Focus
- Dois ponteiros simultâneos e Pointer Capture independente.
- `pointercancel`, `lostpointercapture`, blur e visibilitychange liberam todos os estados.
- Swipe lento não vira dash; gesto vertical não aciona pulo repetido.
- Auto-fire desligado mantém mira e permite tiro manual.
- Bandeja não cobre zona de mira e cada ação secundária gera um edge único.

---

### Task 1: Contrato de input e CI

**Files:**
- Create: `test-mobile-two-thumb-controls.mjs`
- Create: `.github/workflows/node-tests.yml`

- [x] Escrever teste de comportamento mobile.
- [x] Adicionar CI para executar a suíte completa Node.
- [x] Observar RED: CI run #1 falhou no novo contrato porque `mobileAutoFire` ainda não existia; os testes anteriores listados antes dele passaram.
- [x] Ampliar teste para tiro manual, persistência, cancelamentos, ações secundárias, pausa e direção de dash.
- [x] Ampliar o teste para tiro manual, persistência, cancelamentos e ações secundárias.

### Task 2: Entrada de dois polegares

**Files:**
- Modify: `src/input.js`
- Test: `test-mobile-two-thumb-controls.mjs`

**Interfaces:**
- `Input.mobileAutoFire`: boolean.
- `Input.setMobileAutoFire(enabled)`: persiste a preferência.
- `Input.mobileAimPointerId/mobileAimActive`: ponteiro touch da mira.
- `Input.pointerAim/pointerActive`: mantém o contrato atual com Player.

- [x] Implementar mira touch com conversão 960×540.
- [x] Implementar auto-fire default ON, toggle persistido e botão de tiro manual quando OFF.
- [x] Implementar flick vertical curto para `jump` e double-flick horizontal mesmo sentido para `dash`; `axisX()` entrega a direção ao player no frame do dash.
- [x] Testar cancelamento e multi-touch.
- [x] Rodar testes existentes de mouse, remapeamento, dash, perfis e suite completa.

### Task 3: Interface mobile

**Files:**
- Modify: `index.html`
- Test: `test-mobile-two-thumb-controls.mjs` (acrescentar assertions de markup).

- [x] Remover do mobile a grade de mira e a grade de oito botões no modo platformer; preservar os controles táteis legados nos demais perfis.
- [x] Manter joystick à esquerda.
- [x] Criar zona direita ampla de mira/tiro.
- [x] Criar toggle auto-fire, tiro manual quando necessário e bandeja com INTERAGIR/TROCAR ARMA/GRANADA/EMP.
- [x] Alvos >=44px, espaçamento, safe-area, estados visuais.
- [x] Confirmar que o CSS touch não esconde nem altera desktop.

### Task 4: Auditoria e entrega

- [x] Executar a suíte integral no CI Node 22; commits `14ed761` e `34320e1` ficaram verdes com 173 testes. A validação do HEAD `5be274c`, que acrescenta DASH explícito à bandeja, está pendente.
- [x] Conferir diff e confirmar ausência de mudanças fora do escopo.
- [x] Fazer auditoria técnica interna Superpowers; revisão independente por subagente não estava disponível e não é alegada.
- [x] Abrir PR para `main`; não fazer merge automático.
- [ ] Fazer playtest humano no Safari do iPhone em landscape antes de merge.


## Estado real de validação

- CI GitHub Actions: commits `14ed761` e `34320e1` passaram com 173 testes; o HEAD `5be274c` está aguardando CI.
- O teste novo teve RED/GREEN observado para o cancelamento do gesto de pulo e para a direção de dash.
- Playtest em Safari iPhone real: pendente. Não declarar UX validada antes disso.
- O botão DASH explícito na bandeja foi incluído como alternativa ao double-flick, pois a sessão GDC 2026 relata dificuldade de jogadores com combinações direcionais.
- Revisão independente por subagente: não disponível neste ambiente; foi feita auditoria técnica interna e registrada em `docs/superpowers/reviews/2026-12-15-iphone-two-thumb-controls-review.md`.
