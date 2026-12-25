# Rota 02: arte confiável, asteroides laterais e Lari — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** Corrigir a temporização/leitura de sprites, garantir ingresso lateral visível de todos os asteroides e elevar a dificuldade de Lari sem alterar a arquitetura aprovada.

**Architecture:** Padronizar estado de carregamento/decodificação no renderer do jogo terrestre, remover a leitura de pixels do atlas da nave e usar fallbacks procedurais no renderer espacial. Restringir o spawner da Rota 02 a entradas laterais e recalcular a extensão visual real. Rebalancear as quatro etapas atuais de Lari e melhorar a máscara procedural da cabeça final.

**Tech Stack:** JavaScript ES modules, Canvas 2D, Node.js 22, GitHub Actions e GitHub Pages.

**Spec:** docs/superpowers/specs/2026-12-25-route02-assets-asteroid-lari-design.md

## Global Constraints
- Base: integrate/space-route-02-asteroid-ship-fix no commit fc14c1af6649a20833f1996442597a46d2611ec9.
- Não alterar main, não mesclar PR #6, preservar branches existentes e produzir preview isolado.
- Preservar sprites, atlases, assets, física, movimento, combate, armas, controles, escorts, checkpoints e progressão da Rota 02.
- Todos os asteroides de campanha entram pela esquerda ou direita, com o corpo e o halo totalmente fora da área visível no primeiro frame.
- Lari continua com quatro etapas; rosto é o ponto vulnerável final, não uma vitória automática.
- Testes automatizados não substituem inspeção visual humana ou playtest Safari/iPhone.

## Review Focus
- Imagem com complete=true, dimensões válidas e decodificação ainda pendente não pode provocar draw prematuro nem cache negativo.
- Imagem quebrada, sem dimensão, ou bloqueada em decode() deve cair para fallback sem interromper o frame.
- O idle fallback deve ser escolhido quando a pose de movimento ainda não estiver pronta.
- Asteroide secreto 85 deve continuar fora da tela depois do override de raio/escala e usar a mesma regra de halo.
- Culling deve manter a rocha viva até a borda real do halo cruzar o limite e removê-la após a saída.
- O rosto final só recebe dano na etapa 4 e sua reserva de HP precisa ser maior que a etapa do núcleo.
- A dificuldade mais alta não pode remover o telegraph necessário para o jogador reagir.

---

### Task 1: Regressões de carregamento e leitura de sprites

**Files:**
- Create: test-player-sprite-readiness.mjs
- Create: test-space-route-02-assets-ingress-lari.mjs
- Modify: .github/workflows/node-tests.yml

- [ ] Testar pose de movimento pendente com idle pronto: desenhar idle, nunca a caixa vermelha.
- [ ] Testar todas as poses pendentes: fallback procedural não pode desenhar placeholder vermelho nem lançar exceção.
- [ ] Testar promoção de imagem pendente para ready após dimensões/decodificação.
- [ ] Testar a seleção de source rects exclusivamente para frames 0, 1 e 3.
- [ ] Testar que o renderer espacial não usa getImageData para aprovar frames.
- [ ] Testar que os cinco candidatos de campanha usam apenas entrada lateral esquerda/direita.
- [ ] Testar extensão real do halo, margem de spawn/culling e asteroide secreto 85.
- [ ] Testar reserva de vida, portas das quatro fases e rosto final de Lari.
- [ ] Incluir a branch fix/route02-assets-asteroid-lari no gatilho de Node tests.
- [ ] Commitar os testes primeiro e confirmar as regressões antes de implementar o código.

**Expected:** os novos testes detectam os sintomas atuais, com mensagens de falha específicas (não erro de sintaxe/import).

### Task 2: Ciclo coordenado de arte e fallbacks

**Files:**
- Modify: src/renderer.js
- Modify: src/space/space-route-02-renderer.js

- [ ] Registrar estado de carregamento/decodificação, incluindo falha de rede e imagem inválida.
- [ ] Preservar o lazy-loading; carregar a vista ativa e antecipar as vistas dos destinos diretos de seus portais, sem baixar todos os biomas no boot.
- [ ] Corrigir seleção da pose do jogador: usar pose solicitada pronta, depois idle pronta, depois fallback procedural.
- [ ] Eliminar o retângulo vermelho de placeholder.
- [ ] Remover leitura de pixels da nave e selecionar frames por metadata/retângulos da grade.
- [ ] Validar imagens antes de desenhar e proteger draw calls de falha, mantendo fallback espacial/ambiental.
- [ ] Testar transição pendente → ready e fallback em caso de erro.

**Expected:** nenhum sprite terrestre ou espacial usa leitura de pixels para decidir se o asset está utilizável; nenhum frame de imagem inválida interrompe o loop.

### Task 3: Ingresso lateral e extensão visual de asteroides

**Files:**
- Modify: src/space/space-route-02-hazards.js
- Modify: src/space/space-route-02-engine.js
- Modify: src/space/space-route-02-renderer.js

- [ ] Calcular o maior raio entre corpo transformado e halo usado pelo renderer.
- [ ] Forçar todos os cinco candidatos do spawner de campanha para esquerda/direita alternadas.
- [ ] Manter spawn inteiramente fora da tela e ajustar também o ponto de controle parabólico.
- [ ] Fazer culling horizontal e desenho usarem a extensão visual comum.
- [ ] Preservar ID 85, loot, seeds, trajetória, física e janela vertical.
- [ ] Testar determinismo, ambos os lados, segredo 85, margem do halo e desaparecimento após sair.

**Expected:** todo asteroide de campanha surge lateralmente fora do viewport, entra em trajetória contínua e nunca nasce dentro da imagem.

### Task 4: Dificuldade e rosto final de Lari

**Files:**
- Modify: src/space/space-route-02-engine.js
- Modify: src/space/space-route-02-renderer.js

- [ ] Criar perfil de combate explícito para as quatro etapas atuais.
- [ ] Definir braços 260 HP cada, núcleo 720 HP e cabeça final 820 HP.
- [ ] Encurtar vulnerabilidade, telegraph e cooldown conforme a especificação; acelerar padrões sem retirar os sinais de aviso.
- [ ] Manter as portas de fase: ambos os braços → núcleo → núcleo instável → rosto.
- [ ] Desenhar uma máscara final Anunnaki-inspirada com coroa, flares laterais, geometria simétrica e olhos luminosos.
- [ ] Testar reserva total 2.060 HP, gates, dano e vitória somente ao destruir a cabeça.

**Expected:** a luta exige sobreviver a ciclos de ataques mais frequentes e danificar quatro etapas; a cabeça é a etapa final mais resistente.

### Task 5: Verificação, preview e revisão

**Files:**
- Modify: .github/workflows/node-tests.yml
- Modify: .github/workflows/pages.yml
- Modify: CHANGELOG_SPACE_ROUTE_02.md
- Create: RELATORIO_ROUTE02_ASSETS_ASTEROIDS_LARI_2026-12-25.md

- [ ] Rodar suíte completa com Node 22 por GitHub Actions.
- [ ] Rodar node --check em todos os módulos JavaScript alterados e git diff --check.
- [ ] Confirmar que o PR head recebe CI verde e Pages publicado.
- [ ] Revisar diferenças e histórico da branch antes de abrir PR draft.
- [ ] Gerar preview isolado; não mesclar PR #6 ou alterar main.
- [ ] Declarar explicitamente que inspeção visual humana e Safari/iPhone ainda precisam ser feitos.

**Expected:** CI verde, Pages publicado na pasta /preview/, PR draft apontando para integrate/space-route-02-asteroid-ship-fix, sem merge.

## Commit Strategy
1. Testes de regressão + gatilho Node CI (RED observado).
2. Correção do ciclo de assets + teste GREEN.
3. Asteroides + teste GREEN.
4. Lari + teste GREEN.
5. Relatório/changelog/workflows/preview; suíte completa e revisão final.
