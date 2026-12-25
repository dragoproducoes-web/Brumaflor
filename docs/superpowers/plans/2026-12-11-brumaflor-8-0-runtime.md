# Brumaflor 8.0 — Runtime multimodal e compatibilidade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Criar o registro e ciclo de vida de estágios sem mudar o comportamento padrão de Brumaflor 7.1.

**Architecture:** Um schema simples valida configurações; um registry resolve fábricas; um runtime controla lifecycle e transições transacionais. O modo plataforma permanece legado por adaptador e nenhuma nova modalidade é ativada por padrão.

**Tech Stack:** JavaScript ES modules, Canvas 2D atual, Node.js built-in test runner e `assert`.

**Spec:** `docs/superpowers/specs/2026-12-11-brumaflor-8-0-design.md`

## Global Constraints

- Base obrigatória BRUMAFLOR 7.1; não usar versões anteriores.
- Preservar o modo plataforma tradicional como modo padrão.
- Não adicionar dependências sem necessidade comprovada.
- Uma transição falha deve recuperar o estágio anterior ou retornar a estado seguro.
- Não atualizar dois estágios simultaneamente.
- Não quebrar save, mapa, Computaflor, inventário, HUD ou controles existentes.
- Todos os 110 testes originais devem continuar passando.

## Review Focus

- Fábrica de estágio lança erro durante `enter`: o runtime deve limpar recursos parciais e não deixar dois modos ativos.
- Estágio tenta ser registrado duas vezes com o mesmo ID: o registry deve rejeitar sem substituir o original.
- `pause`, `resume` e `dispose` são chamados repetidamente: operações devem ser idempotentes ou rejeitadas de forma previsível.
- Configuração omite campos opcionais ou contém valores numéricos não finitos: validação deve rejeitar sem crash tardio.
- Um estágio multimodal não possui save próprio: o save legado deve continuar funcionando e carregar dados antigos.

---

### Task 1: Schema e validação de estágio

**Files:**
- Create: `src/stages/stage-schema.js`
- Test: `test-stage-schema.mjs`

**Interfaces:**
- Produces: `STAGE_MODES`, `STAGE_ARCHETYPES`, `validateStageDefinition(definition)`.
- `validateStageDefinition` retorna `{ valid: boolean, errors: string[] }` sem mutar a entrada.

- [x] Escrever testes para modalidade válida, ID vazio, modalidade desconhecida, arquétipo desconhecido, zoom não finito e campos opcionais omitidos.
- [x] Executar `node test-stage-schema.mjs` e confirmar falhas por export inexistente.
- [x] Implementar constantes e validação mínima determinística.
- [x] Executar `node test-stage-schema.mjs` e confirmar PASS.
- [x] Executar `./TESTAR_BRUMAFLOR.sh`.
- [x] Commit `feat(stages): validate stage definitions`.

### Task 2: Registro de fábricas de modalidade

**Files:**
- Create: `src/stages/stage-registry.js`
- Test: `test-stage-registry.mjs`

**Interfaces:**
- Consumes: `validateStageDefinition`.
- Produces: `StageRegistry.register(modeId, factory)`, `.has(modeId)`, `.create(modeId, definition, services)` e `.list()`.

- [x] Escrever teste para registrar, consultar e criar uma modalidade.
- [x] Testar ID duplicado, modalidade sem fábrica e fábrica que não é função.
- [x] Executar o teste e observar RED.
- [x] Implementar o registro sem estado global mutável.
- [x] Executar o teste e observar GREEN.
- [x] Executar a suíte original.
- [x] Commit `feat(stages): add modality registry`.

### Task 3: Runtime e lifecycle transacional

**Files:**
- Create: `src/stages/stage-runtime.js`
- Test: `test-stage-runtime.mjs`

**Interfaces:**
- Consumes: `StageRegistry`.
- Produces: `StageRuntime.enter(definition, services)`, `.update(dt,input)`, `.render(renderer)`, `.pause()`, `.resume()`, `.serialize()`, `.restore(snapshot)`, `.exit()` e getter `.activeModeId`.

- [x] Escrever testes para lifecycle completo, update/render somente quando ativo, pause/resume e serialize/restore.
- [x] Escrever testes para falha em `prepare` ou `enter`, garantindo rollback e dispose de recursos parciais.
- [x] Rodar teste para verificar RED.
- [x] Implementar estados `idle`, `preparing`, `active`, `paused`, `transitioning` e `error` com transições explícitas.
- [x] Rodar teste para GREEN.
- [x] Executar a suíte original.
- [x] Commit `feat(stages): add transactional runtime lifecycle`.

### Task 4: Adaptador do modo plataforma legado

**Files:**
- Create: `src/stages/platformer-adapter.js`
- Test: `test-platformer-stage-adapter.mjs`
- Modify: somente os pontos mínimos de integração em `src/main.js`, após o adaptador estar coberto.

**Interfaces:**
- Produces: `createPlatformerAdapter(legacyHooks)` com callbacks `prepare`, `enter`, `update`, `render`, `serialize`, `restore`, `pause`, `resume`, `exit` e `dispose`.

- [x] Escrever testes que provem que callbacks são delegados na ordem correta e que nenhum callback ausente é exigido.
- [x] Executar teste e observar RED.
- [x] Implementar adaptador sem duplicar `Player.update`, `World.update` ou `Renderer.draw`.
- [x] Confirmar que o adaptador delega o caminho legado sem reimplementar a lógica; o ponto de seleção no `main.js` será feito junto do Stage Lab, para manter a ativação opt-in.
- [x] Executar `test-camera-main-integration.mjs`, `test-renderer.mjs`, `test-systems.mjs` e suíte completa.
- [x] Commit `refactor(stages): bridge legacy platformer runtime`.

### Task 5: Contexto de controles por modalidade

**Files:**
- Modify: `src/input.js`
- Create: `src/stages/control-profiles.js`
- Test: `test-contextual-controls.mjs`

**Interfaces:**
- Produces: `CONTROL_PROFILES`, `Input.setContext(modeId)`, `Input.getContextBindings(modeId)`.
- Ações antigas continuam resolvidas pelo perfil `platformer` e `Input.bindings` permanece compatível com os controles persistidos atuais.

- [x] Escrever testes provando que `platformer` preserva A/D, W/S, K, J, S+J, Shift, G, B, L, H, M, I e ESC.
- [x] Testar que uma tecla pode mapear ações diferentes entre modalidades, mas não duplicar ação no mesmo perfil.
- [x] Testar mudança de contexto com tecla pressionada, blur e pause para evitar input preso.
- [x] Rodar testes e observar RED.
- [x] Implementar perfis contextuais em armazenamento separado ou estrutura compatível, sem migrar/destruir `brumaflor-controls-v3`.
- [x] Executar teste contextual e os testes `test-controls*.mjs`, `test-input-*.mjs`.
- [x] Executar suíte completa.
- [x] Commit `feat(input): add remappable modality profiles`.

### Task 6: Integração com transições e registro de estágios de QA

**Files:**
- Create: `src/stages/qa-stage-definitions.js`
- Test: `test-stage-activation-boundary.mjs`

**Interfaces:**
- Produces: catálogo de definições QA para cada modalidade, com IDs `qa-*`, cópias independentes e nenhuma mutação do mundo/campanha.
- A ativação executável fica no Stage Lab do plano de modalidades, depois que os factories reais estiverem registrados; o boot normal do `main.js` permanece intocado até esse ponto.

- [x] Escrever teste que prova cobertura de todas as modalidades e validação de cada definição.
- [x] Escrever teste que prova que o catálogo não altera a lista de biomas, portais ou puzzles da campanha.
- [x] Rodar teste e observar RED.
- [x] Implementar catálogo de dados QA isolado, sem inserir protótipos no mapa real.
- [x] Executar teste de boundary e todos os testes antigos.
- [x] Commit `feat(stages): add isolated QA stage definitions`.

## Verificação final

- [x] Executar `./TESTAR_BRUMAFLOR.sh` (146/146).
- [x] Executar `node --check` em todos os `.js` de `src/` e testes `.mjs`.
- [x] Revisar `git diff --check` e o diff completo.
- [x] Confirmar que nenhum teste antigo ou asset original foi removido/substituído sem autorização.
