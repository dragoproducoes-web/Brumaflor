# Brumaflor two-thumb mobile controls — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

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
- [ ] Ampliar o teste para tiro manual, persistência, cancelamentos e ações secundárias.

### Task 2: Entrada de dois polegares

**Files:**
- Modify: `src/input.js`
- Test: `test-mobile-two-thumb-controls.mjs`

**Interfaces:**
- `Input.mobileAutoFire`: boolean.
- `Input.setMobileAutoFire(enabled)`: persiste a preferência.
- `Input.mobileAimPointerId/mobileAimActive`: ponteiro touch da mira.
- `Input.pointerAim/pointerActive`: mantém o contrato atual com Player.

- [ ] Implementar mira touch com conversão 960×540.
- [ ] Implementar auto-fire default ON, toggle persistido e botão de tiro manual quando OFF.
- [ ] Implementar flick vertical curto para `jump` e double-flick horizontal mesmo sentido para `dash`.
- [ ] Testar cancelamento e multi-touch.
- [ ] Rodar testes existentes de mouse, remapeamento, dash, perfis e suite completa.

### Task 3: Interface mobile

**Files:**
- Modify: `index.html`
- Test: `test-mobile-two-thumb-controls.mjs` (acrescentar assertions de markup).

- [ ] Remover do mobile a grade de mira e a grade de oito botões.
- [ ] Manter joystick à esquerda.
- [ ] Criar zona direita ampla de mira/tiro.
- [ ] Criar toggle auto-fire, tiro manual quando necessário e bandeja com INTERAGIR/TROCAR ARMA/GRANADA/EMP.
- [ ] Alvos >=44px, espaçamento, safe-area, estados visuais.
- [ ] Confirmar que o CSS touch não esconde nem altera desktop.

### Task 4: Auditoria e entrega

- [ ] Executar `for f in test-*.mjs; do node "$f" || exit 1; done`.
- [ ] Conferir diff e confirmar ausência de mudanças fora do escopo.
- [ ] Fazer code review independente se houver subagente; se não houver, registrar revisão interna como tal.
- [ ] Abrir PR para `main`; não fazer merge automático.
- [ ] Relatar separadamente CI, revisão e playtest real no Safari iPhone landscape.
