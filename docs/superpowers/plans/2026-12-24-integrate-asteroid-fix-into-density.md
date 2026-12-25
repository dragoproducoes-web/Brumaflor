# Integração das correções de asteroides e visibilidade da nave na Rota 02

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Portar os dois defeitos corrigidos na branch de asteroides para a linha avançada de densidade sem perder trajetórias, formações, colisões, checkpoints, conteúdo de Lari ou controles já desenvolvidos.

**Architecture:** Adaptar a correção ao modelo atual de asteroides parabólicos. A entrada lateral deve começar fora da tela no ponto inicial da curva, preservando o destino e o desvio da curva; o asteroide 85 deve recalcular esse ponto após seus overrides. O culling horizontal usa a mesma extensão visual do renderer e mantém a janela vertical existente. A Ruptura Vetorial só seleciona centros de alvo que comportem a nave inteira e limita a nave durante as interpolações.

**Tech Stack:** JavaScript ES modules, Node.js 22, GitHub Actions, GitHub Pages.

**Spec:** Correção original em `docs/superpowers/plans/2026-12-24-space-route-02-asteroid-entry-ship-visibility.md` na branch de origem; esta integração adapta o escopo ao head `c41eb210c538be1f7486aa431f5f72fea99094c8`.

## Global Constraints

- Base: `fix/space-route-02-iphone-density` em `c41eb210c538be1f7486aa431f5f72fea99094c8`.
- Não alterar `main`, não reescrever branches existentes e não fazer merge sem aprovação explícita.
- Preservar entradas top/bottom/spiral, curvas parabólicas, colisões bilaterais, física, loot, seeds, densidade e demais sistemas da linha de densidade.
- Preservar os quatro alvos possíveis da Ruptura na versão atual: inimigos, braços, núcleo e cabeça de Lari.
- Preservar a janela vertical de vida útil dos asteroides.
- Não alegar playtest visual ou teste em iPhone sem execução humana real.

## Review Focus

- Entradas laterais devem iniciar com corpo e halo fora do campo, sem quebrar a curva quadrática.
- O asteroide secreto 85 deve recalcular o início da curva depois do override de raio, classe e escala.
- Culling não pode remover rochas grandes antes de atravessarem a margem; não pode prolongar a vida vertical além da janela anterior.
- A Ruptura deve rejeitar alvos de borda sem consumir energia e manter alvos alcançáveis.
- A regra de limites deve cobrir a cabeça de Lari da fase 4, além dos braços e núcleo.

---

### Task 1: Regressões compatíveis com a arquitetura de densidade

**Files:**
- Create: `test-space-route-02-final-visibility-and-asteroid-entry.mjs`

- [ ] Testar entradas laterais determinísticas à esquerda e à direita usando `entryMode` e verificar `entryStart` contra raio visual e margem de 48.
- [ ] Testar o asteroide 85 após o pipeline real de spawn e seus overrides.
- [ ] Testar os limites de culling horizontal imediatamente antes/depois da margem.
- [ ] Testar rejeição de alvo inferior sem consumo de energia e aceitação de alvo alcançável.
- [ ] Testar limites do corpo da nave durante toda a Ruptura, incluindo retorno.

### Task 2: Geometria visual e culling de asteroides

**Files:**
- Modify: `src/space/space-route-02-hazards.js`
- Modify: `src/space/space-route-02-engine.js`

- [ ] Adicionar cálculo da extensão visual `radius × depthScale²`, com halo 1,6× para colossais/secretos.
- [ ] Adicionar helper de posicionamento da entrada lateral que atualize `x`, `entryStart.x` e `entryControl.x`, preservando a curvatura relativa.
- [ ] Aplicar o helper na fábrica somente para entradas laterais.
- [ ] Reaplicar após o override do índice 85.
- [ ] Substituir apenas o culling horizontal fixo pelo teste da extensão visual e margem; manter a janela vertical inalterada.

### Task 3: Limites da Ruptura Vetorial

**Files:**
- Modify: `src/space/space-route-02-engine.js`

- [ ] Adicionar validação de que o centro do alvo permita acomodar o retângulo inteiro da nave.
- [ ] Aplicar a inimigos, braços, núcleo e cabeça de Lari.
- [ ] Limitar posição e sincronizar coordenadas de mundo/tela a cada interpolação e no ponto final de cada perna.
- [ ] Preservar custo, energia, invulnerabilidade, dano, duração, rastro e retorno.

### Task 4: Documentação e CI/preview

**Files:**
- Modify: `CHANGELOG_SPACE_ROUTE_02.md`
- Modify: `.github/workflows/node-tests.yml`
- Modify: `.github/workflows/pages.yml`
- Create: `RELATORIO_INTEGRACAO_ROTA02_2026-12-24.md`

- [ ] Registrar o port adaptado e os limites da verificação.
- [ ] Incluir a branch de integração no gatilho push de Node tests e Pages.
- [ ] Incluir a branch de densidade como base de PR no gatilho de pull_request.
- [ ] Manter Pages com `github.ref_name` para publicar exatamente a branch que recebeu o push, sem apontar para a branch antiga.

### Task 5: Verificação

- [ ] Rodar o novo teste e todos os `test-*.mjs` com Node 22.
- [ ] Rodar `node --check` nos módulos alterados e `git diff --check`.
- [ ] Revisar o diff para confirmar que somente o escopo autorizado mudou.
- [ ] Confirmar CI e deploy Pages por GitHub Actions.
- [ ] Declarar separadamente que Safari/iPhone precisa de playtest humano.

**Integração:** abrir PR da branch `integrate/space-route-02-asteroid-ship-fix` para `fix/space-route-02-iphone-density`; não mesclar automaticamente.
