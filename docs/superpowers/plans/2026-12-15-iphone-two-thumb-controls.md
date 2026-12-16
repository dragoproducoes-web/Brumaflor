# Brumaflor two-thumb touch controls — Implementation Plan

> **For agentic workers:** Execute this plan task-by-task with test-first changes. Steps use checkbox syntax for tracking.

**Goal:** Implementar os controles de dois polegares da campanha principal conforme a especificação aprovada.
**Architecture:** O joystick esquerdo conserva o movimento e reconhece flicks de mira sem misturar vetores; a zona direita interpreta tiro por down-drag/hold, pulo por flick up e dash por flick horizontal. Player consome o vetor temporário de mira.
**Tech Stack:** JavaScript ES modules, Pointer Events, CSS, Node.js 22, GitHub Actions.
**Spec:** `docs/superpowers/specs/2026-12-16-independent-two-thumb-controls-design.md`

## Global Constraints
- Não modificar física, colisões, armas, dano, energia, cooldowns, IA, fases, bosses, saves, arte ou animações.
- Não adicionar dependências nem giroscópio.
- Preservar teclado/mouse e controles específicos de nave/top-down.
- Não publicar como validado no iPhone antes de playtest humano.

## Review Focus
- Flick de mira não pode provocar deslocamento involuntário.
- Movimento deve continuar após rebase do joystick.
- Down-drag precisa iniciar fogo e pointerup/cancel interromper imediatamente.
- Um ponteiro não pode cancelar o outro.
- Dash deve continuar sujeito às regras existentes de habilidade/energia/cooldown.

---

### Task 1: Input independente
**Files:** Modify `src/input.js`; test `test-mobile-two-thumb-controls.mjs`.
- [x] Usar testes existentes como contrato: aim 8-way, tiro por down-drag/hold, flick jump/dash, multi-touch e cancelamento.
- [x] Acrescentar regressões para arrasto lento e toque parado.
- [x] Implementar estado independente do vetor de mira, ponteiro de fogo e joystick.
- [x] Rebasear joystick após flick de orientação.
- [x] Limpar estados em cancelamento, blur, visibilitychange e releaseAll.

### Task 2: Integração com Player
**Files:** Modify `src/player.js`; test `test-mobile-independent-aim-vector.mjs`.
- [x] Priorizar `touchAimVector` sobre o fallback de mira horizontal/vertical.
- [x] Garantir que movimento horizontal não contamine mira vertical/diagonal.

### Task 3: Interface mobile
**Files:** Modify `index.html`.
- [x] Trocar mira/auto-fire antigos pela zona direita de gestos.
- [x] Manter joystick flutuante à esquerda.
- [x] Exibir instrução curta para flick/tiro/pulo/dash.
- [x] Manter mapa, pausa e interação contextual acessíveis; bandeja para ações secundárias.
- [x] Preservar os controles touch legados nos perfis não-platformer.

### Task 4: Verificação e auditoria
- [ ] Rodar `node test-mobile-two-thumb-controls.mjs`.
- [ ] Rodar todos os `test-*.mjs` em Node 22.
- [ ] Corrigir falhas e repetir a suíte completa.
- [ ] Auditar o diff para confirmar escopo e compatibilidade.
- [ ] Registrar CI, revisão e limitações; playtest Safari iPhone permanece manual.
