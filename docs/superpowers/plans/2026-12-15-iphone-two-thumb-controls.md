# Brumaflor two-thumb touch controls — Implementation Plan

> **For agentic workers:** Execute this plan task-by-task with test-first changes. Steps use checkbox syntax for tracking.

**Goal:** Implementar os controles de dois polegares da campanha principal conforme a especificação aprovada.
**Architecture:** O joystick esquerdo fornece movimento analógico e, durante o fogo, mira contínua em qualquer ângulo; a zona direita mantém um contato persistente para down-drag/hold, pulo por swipe up e dash por swipe lateral sem interromper o tiro. Botões de utilidade ficam separados no topo direito.
**Tech Stack:** JavaScript ES modules, Pointer Events, CSS, Node.js 22, GitHub Actions.
**Spec:** docs/superpowers/specs/2026-12-16-independent-two-thumb-controls-design.md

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
**Files:** Modify src/input.js; test test-mobile-two-thumb-controls.mjs.
- [x] Atualizar testes para mira analógica contínua, tiro por down-drag/hold, pulo/dash durante o mesmo contato, multi-touch e cancelamento.
- [x] Acrescentar regressões para arrasto lento e toque parado.
- [x] Implementar estado independente do vetor analógico de mira, ponteiro de fogo e joystick.
- [x] Atualizar o vetor de mira continuamente ao deslizar, sem rebase ou novo toque.
- [x] Limpar estados em cancelamento, blur, visibilitychange e releaseAll.

### Task 2: Integração com Player
**Files:** Modify src/player.js; test test-mobile-independent-aim-vector.mjs.
- [x] Priorizar touchAimVector sobre o fallback de mira horizontal/vertical.
- [x] Garantir que movimento horizontal não contamine mira vertical/diagonal.

### Task 3: Interface mobile
**Files:** Modify index.html.
- [x] Trocar mira/auto-fire antigos pela zona direita de gestos encadeados.
- [x] Manter joystick flutuante à esquerda.
- [x] Exibir instrução curta para flick/tiro/pulo/dash.
- [x] Manter mapa/pausa e botões USAR, ARMA, GRANADA e EMP separados no topo direito.
- [x] Preservar joystick e controles touch legados nos perfis não-platformer.

### Task 4: Verificação e auditoria
- [x] Rodar node test-mobile-two-thumb-controls.mjs.
- [x] Rodar todos os test-*.mjs em Node 22.
- [x] Corrigir a precisão numérica dos vetores diagonais e repetir a suíte completa.
- [x] Auditar o diff para confirmar escopo e compatibilidade; revisão técnica interna registrada.
- [x] GitHub Actions passou: 174 testes/checks em Node 22 no commit abae87e.
- [x] Adicionar testes automatizados para gestos contínuos e bloqueio de seleção/callout no jogo.\n- [ ] Playtest humano no Safari do iPhone em landscape permanece pendente.
