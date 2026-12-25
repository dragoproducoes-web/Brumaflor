# Brumaflor 8.0 — Manipulação física de objetos Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar interação contextual do tipo agarrar → manipular/sacudir → arremessar, usando capacidades declarativas e física própria, sem copiar implementação ou assets de Mischief Makers.

**Architecture:** Um `ObjectManipulationSystem` mantém entidades interativas, estados, capacidades, energia acumulada, física e eventos. A modalidade ativa fornece as regras de movimento e o sistema publica eventos para render/áudio/progressão.

**Tech Stack:** JavaScript ES modules, funções determinísticas, Node standalone tests.

**Spec:** `docs/superpowers/specs/2026-12-11-brumaflor-8-0-design.md`

## Global Constraints

- Ações são contextuais e remapeáveis; as teclas 7.1 não mudam.
- Objetos declaram capacidades; não presumir que todos podem ser agarrados ou arremessados.
- Física e colisão não dependem do sprite ou layer visual.
- O sistema não modifica diretamente o loop legado de plataforma.
- Estado persistente contém apenas dados serializáveis.

## Review Focus

- Alvo atrás de parede sólida não pode ser agarrado sem regra explícita de exceção.
- O jogador morre ou muda de estágio enquanto segura objeto: o objeto deve ser liberado/retornado de modo determinístico.
- `shake` recebe delta time muito alto ou eventos rápidos: energia não pode exceder limite configurado nem gerar recompensa repetida.
- Objeto pesado não pode receber velocidade infinita/instantânea como objeto leve.
- Colisão com inimigo, parede ou limite do mundo não pode duplicar eventos de impacto/dano.

---

### Task 1: Modelo de objeto interativo e capacidades

**Files:**
- Create: `src/interactions/object-schema.js`
- Test: `test-interactive-object-schema.mjs`

**Interfaces:**
- Produces: `INTERACTIVE_OBJECT_STATES`, `validateInteractiveObject(definition)`.
- Capacidades incluem `grabbable`, `shakeable`, `throwable`, `activatable`, `breakable`, `usableAsTool`, `usableAsWeapon` e `movementAid`.
- Alvos podem ser objetos ou inimigos explicitamente vulneráveis; chefes não recebem manipulação genérica.

- [x] Testar definição válida, capacidade conflitante, massa negativa, tamanho inválido, ID ausente e capabilities opcionais.
- [x] Confirmar RED.
- [x] Implementar validação pura.
- [x] Confirmar GREEN e executar suíte original.
- [x] Commit `feat(interaction): define interactive object capabilities`.

### Task 2: Máquina de estados e agarrar/soltar

**Files:**
- Create: `src/interactions/object-manipulation.js`
- Test: `test-object-grab-release.mjs`

**Interfaces:**
- Produces: `ObjectManipulationSystem.register`, `.findTarget`, `.grab`, `.release`, `.update` e `.serialize`.

- [x] Testar alcance, alvo bloqueado, prioridade, objeto já carregado, limite de uma captura e liberação por saída/morte.
- [x] Testar captura de inimigo apenas quando `manipulable`/estado vulnerável estiver habilitado; rejeitar inimigo invulnerável e chefe sem regra específica.
- [x] Confirmar RED.
- [x] Implementar estados `idle`, `available`, `grabbed`, `held`, `shaking`, `charged`, `thrown`, `bouncing`, `damaged`, `broken`, `activated`, `consumed`, `anchored`.
- [x] Confirmar GREEN.
- [x] Executar suíte original.
- [x] Commit `feat(interaction): add grab and release state machine`.

### Task 3: Sacudir e acúmulo de energia

**Files:**
- Modify: `src/interactions/object-manipulation.js`
- Test: `test-object-shake-energy.mjs`

**Interfaces:**
- Produces: `shake(objectId, impulse, dt)` com limites `energy`, `chargeThreshold`, `decay`, `maxEnergy` e eventos determinísticos.

- [x] Testar energia progressiva, perda por tempo, threshold, clamp e recompensa/evento exatamente uma vez.
- [x] Confirmar RED.
- [x] Implementar energia normalizada e transições por capacidade.
- [x] Confirmar GREEN e suíte original.
- [x] Commit `feat(interaction): add configurable shake energy`.

### Task 4: Arremesso e colisões

**Files:**
- Modify: `src/interactions/object-manipulation.js`
- Test: `test-object-throw-physics.mjs`

**Interfaces:**
- Produces: `throwObject(objectId, direction, strength)` e atualização de impulso/gravidade/atrito/rotação/rebote.

- [x] Testar vetor normalizado, força limitada por massa, colisão, rebote, hit único e impacto com mecanismo.
- [x] Confirmar RED.
- [x] Implementar trajetória e eventos de colisão sem acoplar renderização.
- [x] Confirmar GREEN e executar testes de física/projétil existentes e suíte.
- [x] Commit `feat(interaction): add object throwing physics`.

### Task 5: Integração com input contextual e eventos

**Files:**
- Modify: `src/stages/control-profiles.js` (após Task 5 do plano runtime), `src/interactions/object-manipulation.js`.
- Create: `src/interactions/interaction-actions.js`.
- Test: `test-object-interaction-controls.mjs`.

**Interfaces:**
- Ações `grab`, `shake`, `throw`, `interact`; eventos para feedback de áudio/visual.

- [x] Testar remapeamento, ações simultâneas, conflito com pause, troca de modalidade e liberação de objeto.
- [x] Confirmar RED.
- [x] Implementar o controlador de ações no contexto da modalidade.
- [x] Confirmar GREEN e suíte original.
- [x] Commit `feat(interaction): bind object actions to contextual input`.

### Task 6: Persistência e teste de QA

**Files:**
- Modify: `src/save.js` apenas se houver progresso de estágio persistente real.
- Create: `test-object-manipulation-persistence.mjs`.

**Interfaces:**
- Snapshot contém IDs/estados/dados serializáveis; nunca guarda instâncias, funções ou referências de render.

- [x] Testar save/load de objeto de puzzle e descarte de estado transitório inválido.
- [x] Confirmar RED.
- [x] Implementar migração opcional para schema 12 somente se necessária.
- [x] Confirmar GREEN e suíte original.
- [x] Commit `feat(interaction): persist authored object puzzle state`.

## Verificação final

- [x] Executar todos os testes do plano e a suíte completa (146/146; inclui os 110 testes 7.1).
- [x] Verificar limite de massa/energia/velocidade, colisão varrida e idempotência de eventos.
- [x] Confirmar que a plataforma antiga mantém seus comandos/loop sem ativação implícita da manipulação.
