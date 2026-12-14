# Brumaflor 8.0 — Integração, save e entrega Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implementar este plano task-by-task.

**Goal:** Integrar os subprojetos em uma campanha compatível com 7.1, documentar a criação de novos estágios e entregar pacote completo.

**Architecture:** A camada de campanha mantém autoridade sobre o progresso persistente; o runtime de estágio fornece snapshots versionados; os adapters fazem a ponte entre estágio e campanha. A integração deve ser pequena, reversível e coberta por testes de contrato.

**Tech Stack:** JavaScript ES modules, Canvas 2D, Node.js built-in test runner, shell scripts já existentes.

**Spec:** `docs/superpowers/specs/2026-12-11-brumaflor-8-0-design.md`

## Global Constraints

- ZIP 7.1 e extração de auditoria permanecem intactos.
- A versão 8.0 é diretório/pacote independente.
- Save schema 11 é aceito e migrado sem perda.
- A campanha atual mantém suas áreas, conexões, itens, puzzles, chefes e retorno.
- Nenhum nível definitivo novo entra na campanha nesta etapa.
- Entregar código integral, testes, documentação e SHA-256 do ZIP final.

## Review Focus

> Escopo deliberadamente reservado para a autoria dos níveis: política de recursos permanentes/temporários por modalidade; nós reais do mapa/portais/Computaflor; cancelamento por token para transições assíncronas longas. O runtime atual já oferece transição assíncrona com preparação/rollback, mas esses contratos de campanha dependem das fases que serão desenhadas depois.

- Save antigo corrompido/parcial não apaga nem substitui silenciosamente dados válidos.
- Entrar e sair de estágio repetidamente não duplica recompensas ou progresso.
- Reiniciar uma modalidade não reseta indevidamente os recursos globais.
- Falha de inicialização retorna ao estágio/campanha anterior sem perda de save.
- Testes independentes por arquivo e suíte Node agregada devem produzir contagens consistentes.

---

### Task 1: Migração de save aditiva

**Files:**
- Modify: `src/save.js`
- Tests: `test-save-stage-migration.mjs`, `test-save.mjs` e `test-save-circuit-return-state.mjs`

**Interfaces:**
- Consumes: snapshots JSON-safe produzidos por `StageRuntime.serialize()` e pelos modos; nenhum objeto de runtime é persistido.
- Produces: migração schema 11 → schema 12 (somente se os campos multimodais persistentes forem realmente necessários), `migrateSave(data)` idempotente e campos `stageProgress` versionados e opcionais.

- [x] Criar testes para entrada schema 11, campo multimodal ausente, campo novo inválido e round-trip.
- [x] Confirmar RED.
- [x] Implementar migração aditiva schema 11 → 12 sem remover campos antigos.
- [x] Confirmar GREEN; rodar todos os testes `test-save*.mjs` e a suíte completa.
- [x] Commit de implementação da migração de save (histórico do branch).

### Task 2: Integração de retorno e recompensas

**Files:**
- Modify: `src/progression.js`, `src/computaflor.js` somente se necessário.
- Test: `test-stage-return-progression.mjs`

**Interfaces:**
- Consumes: `stageId`, resultado terminal, recompensas declaradas e snapshot serializável do runtime.
- Produces: API de conclusão idempotente (ex.: `completeStageResult(result, campaignState)`), atualizando apenas progresso global explicitamente autorizado; recursos temporários do veículo/nave não são copiados para o inventário global.

- [x] Testar recompensa idempotente e destino de retorno preservado.
- [ ] Definir política de recursos permanentes/temporários por modalidade quando os níveis forem desenhados.
- [x] Confirmar RED.
- [x] Implementar `applyStageResult()` e exportá-lo pela camada de progressão.
- [ ] Conectar resultados a nós reais do mapa, portais e Computaflor após a autoria/aprovação dos novos estágios.
- [x] Confirmar GREEN, testes de recompensa, persistência e Computaflor legado.
- [x] Commit de implementação da ponte de resultado/progresso (histórico do branch).

### Task 3: Transições e recuperação de falha

**Files:**
- Modify: `src/stages/stage-runtime.js`, `src/main.js`.
- Test: `test-stage-transition-rollback.mjs`

**Interfaces:**
- Consumes: `StageRuntime.enter/exit`, `StageRegistry.create`, snapshots de estado e hook do adaptador de plataforma.
- Produces: uma transição serializada que prepara o destino antes de liberar o estágio ativo; em falha, restaura o estágio anterior ou mantém um estado seguro recuperável. Nunca deixa dois loops de modalidade ativos.

- [x] Testar prepare/enter, falha durante inicialização, rollback, pause/resume e um único modo ativo.
- [ ] Adicionar cancelamento explícito por token para transições longas/carregamento assíncrono se os próximos níveis exigirem.
- [x] Confirmar RED.
- [x] Implementar lifecycle e tentativa de rollback no `StageRuntime`.
- [x] Confirmar GREEN e suíte completa (146/146).
- [x] Commit do runtime transacional no histórico do branch.

### Task 4: Documentação de criação de níveis

**Files:**
- Create: `docs/BRUMAFLOR_8_0_ARCHITECTURE.md`
- Create: `docs/BRUMAFLOR_8_0_STAGE_AUTHORING.md`
- Create: `docs/BRUMAFLOR_8_0_CONTROLS.md`
- Create: `docs/BRUMAFLOR_8_0_TESTING.md`

**Interfaces:**
- Consumes: exports reais de runtime, modos, arquétipos, câmera, tilemaps, interação e save; documentos não podem inventar API ainda inexistente.
- Produces: guia reproduzível de criação e QA de estágios, com exemplos QA-only e marcação clara de capacidades não implementadas.

- [x] Documentar contracts, schemas, modos, arquétipos, camera profiles, layer/tilemap schema, interação, controles, save e QA.
- [x] Conferir todos os nomes exportados diretamente no código.
- [x] Marcar explicitamente o que é QA-only e o que está integrado à campanha.
- [x] Documentação técnica, autoria, controles, README e changelog criados.

### Task 5: Changelog, relatório e empacotamento

**Files:**
- Create: `CHANGELOG_V8_0.md`
- Create: `RELATORIO_TECNICO_8_0.md`
- Create: `RELATORIO_TESTES_8_0.md`
- Create: `BRUMAFLOR_8_0.zip` fora da worktree.

**Interfaces:**
- Consumes: código e testes dos quatro planos anteriores, baseline 7.1 e documentação de authoring.
- Produces: pacote autocontido 8.0, relatório baseado em comandos realmente executados, SHA-256 e verificação de extração; o ZIP exclui `.git`, worktrees, caches e arquivos temporários.

- [x] Executar a suíte oficial completa: 146/146.
- [x] Executar `node --check` em módulos e testes.
- [x] Executar `git diff --check` e inspecionar `git status`/`git diff --stat`.
- [x] Verificar que nenhum asset original foi removido/trocado sem autorização.
- [x] Tentar Chromium headless; processo travou na inicialização D-Bus/zygote. A limitação foi registrada; nenhum playtest visual foi alegado.
- [x] Gerar e validar ZIP integral da versão 8.0.
- [x] Calcular SHA-256 do ZIP e testar extração numa pasta temporária; a pasta limpa executou 146/146 testes.
- [x] Commit de release após validação do pacote extraído (commit documental de fechamento do checklist).
