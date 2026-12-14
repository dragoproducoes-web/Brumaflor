# PROMPT MESTRE — BRUMAFLOR 8.5
## Nave sempre visível, dash cardinal por duplo toque e auditoria Superpowers

Você é o engenheiro responsável por corrigir a Travessia Vetorial de Brumaflor. Trabalhe sobre **BRUMAFLOR 8.4 — NAVE E LARI CORRIGIDOS**, sem reconstruir sistemas que já funcionam.

### 1. Processo obrigatório: Superpowers

Use o framework **Superpowers** durante todo o trabalho:
- `systematic-debugging`: investigue a causa antes de alterar código. Reproduza o sintoma, siga o fluxo de dados e compare os estados normais com a chegada dos seres negros de Lari e com a aproximação do chefe final.
- `brainstorming`: trate esta solicitação como especificação fechada; não redesenhe a experiência nem abra escopo novo.
- `writing-plans`: registre arquivos, interfaces, testes e etapas antes de mudanças adicionais.
- `test-driven-development`: escreva o teste primeiro, rode e confirme a falha esperada, implemente o mínimo, rode novamente.
- `requesting-code-review`: faça uma auditoria técnica independente ou, se não houver agente revisor disponível, uma revisão separada e documentada.
- `verification-before-completion`: não declare correção sem rodar os testes e conferir os resultados reais.

Não finja que um agente ou ferramenta externa foi executado. Se o ambiente não oferecer subagentes, faça a revisão inline e declare essa limitação.

### 2. Sintomas que precisam desaparecer

1. Quando os seres negros de Lari entram na tela, a nave do jogador desaparece. Tiros, especiais e demais funções continuam funcionando.
2. A nave volta a desaparecer pouco antes do chefe final.
3. A nave também não pode desaparecer durante o dash.
4. O dash atual não oferece a resposta direcional desejada.

Investigue os limites entre `src/space/space-route-02.js`, `src/space/space-route-02-engine.js`, `src/space/space-route-02-renderer.js`, `src/input.js` e `src/stages/control-profiles.js`. Não assuma que o problema é somente a spritesheet: examine contexto Canvas, alpha, composição, clip, transformações, zoom, coordenadas de tela, estado da nave e efeitos por segmento.

### 3. Requisitos de renderização da nave

- A nave deve permanecer visível em todos os segmentos da Travessia Vetorial, inclusive durante a chegada dos seres negros de Lari, todas as transições, a aproximação do chefe final e a batalha.
- A nave deve ser renderizada como elemento ancorado às coordenadas lógicas da tela, depois de restaurar a camada de mundo que usa zoom/clip/parallax e antes do HUD.
- Não deixar a visibilidade depender do alpha, blend mode, filtro, clip ou transform herdado de efeitos, inimigos ou cenários.
- No início do desenho da nave, estabelecer explicitamente `globalAlpha = 1` e `globalCompositeOperation = 'source-over'`.
- Usar a spritesheet somente quando ela estiver carregada e tiver dimensões válidas. Se estiver indisponível, incompleta ou inválida, desenhar a nave com fallback procedural; nunca deixar um espaço vazio.
- Validar os índices de frame usados. Poses de dash, dano, ruptura ou destruição não podem substituir a silhueta principal por uma célula de efeito.
- A nave deve manter tamanho, posição e legibilidade consistentes durante zoom de câmera, transições e efeitos de tela.
- Efeitos de dash, invulnerabilidade e ruptura devem ser desenhados atrás ou ao redor da nave, sem reduzir a opacidade do corpo principal a zero ou removê-lo.

### 4. Dash direcional por duplo toque

Implementar duplo toque no mesmo direcional, com intervalo máximo de **280 ms**:
- `A` duas vezes: dash para esquerda.
- `D` duas vezes: dash para direita.
- `W` duas vezes: dash para cima.
- `S` duas vezes: dash para baixo.

Regras:
- O segundo toque define a direção do dash, mesmo se a nave ainda estiver desacelerando de um movimento anterior.
- Os quatro sentidos são cardinais, não diagonais.
- O duplo toque dispara uma única ativação, sem repetir enquanto a tecla permanece pressionada.
- `Shift` continua sendo uma alternativa válida para dash, preservando o comportamento configurado existente.
- Não quebrar o dash do modo plataforma ou outros perfis de controle que já usam duplo toque.
- Limpar a direção transitória após o frame em que foi consumida, sem perder a borda de ativação.
- Se o usuário tocar duas vezes em direções diferentes, cada direção deve manter seu próprio relógio; não misturar os tempos.

### 5. Regras de movimento e combate

- Preservar custo atual de **18 pontos de Energia Vetorial**.
- Preservar cooldown de **0,82 segundo** e invulnerabilidade de dash existente.
- Usar deslocamento de **112 unidades** para cada sentido cardinal.
- Respeitar os limites do `SPACE_ROUTE_02.playfield`; nunca deixar a nave sair da área jogável.
- Atualizar `player.y` junto com `player.screenY` para manter a coerência entre coordenadas de mundo e tela.
- Preservar o cálculo de varredura (`sweep`) do dash, colisões, dano em inimigos, dano nos braços de Lari e dano no núcleo conforme a fase atual do chefe.
- Não permitir que o dash contorne as regras de vulnerabilidade de Lari.
- Manter tiro, troca de arma, bombas/EMP, Ruptura Vetorial, foco, HUD, áudio e progressão funcionando.
- O rastro visual deve indicar claramente a direção do dash e ficar atrás da nave. O corpo da nave deve continuar desenhado durante todo o efeito.

### 6. Testes obrigatórios

Criar teste de regressão automatizado para:
1. Nave desenhada depois de restaurar a camada de mundo transformada/recortada.
2. Nave desenhada com alpha/composição normal.
3. Fallback procedural quando a spritesheet não estiver pronta ou não tiver dimensões válidas.
4. Duplo toque A, D, W e S — cada um gera um dash e informa a direção correta.
5. Um toque simples não gera dash.
6. Segundo toque fora da janela não gera dash.
7. O dash em cada direção move a nave no sentido correto e consome energia uma vez.
8. Limites do playfield em todas as bordas.
9. Cooldown impede reativação imediata.
10. Dash não remove a nave visualmente.
11. Shift ainda ativa o dash.
12. Compatibilidade do dash do modo plataforma.
13. A batalha de Lari continua com braços, núcleo e fases intactos.

Executar:
- O teste novo isoladamente, primeiro em RED e depois em GREEN.
- Todos os `test-*.mjs`.
- `node --check` em todos os arquivos `.js` de `src`.
- Auditoria dos arquivos alterados contra a versão de entrada.

### 7. Restrições

- Não redesenhar nave, chefe, inimigos, HUD, cenários ou a rota.
- Não alterar arte, áudio, economia, armas ou progressão sem necessidade demonstrada pela causa raiz.
- Não remover testes existentes nem enfraquecer asserções para obter aprovação.
- Não usar timers arbitrários para esconder o defeito.
- Não resolver o desaparecimento desenhando uma segunda nave falsa, duplicada ou fora da posição real.
- Não declarar teste visual de navegador se não foi executado com sucesso.

### 8. Entrega

Entregar:
- ZIP completo da versão atualizada, mantendo todos os arquivos originais não relacionados.
- Este prompt dentro do pacote.
- Changelog com arquivos e comportamentos alterados.
- Relatório com causa identificada, evidências, testes executados, contagem de aprovações/falhas e limitações conhecidas.
- Resumo de auditoria Superpowers: skills utilizadas, revisão independente ou aut revisão, pontos encontrados e decisões tomadas.

**Critério de aceite:** a nave permanece visível durante toda a rota e durante qualquer dash; duplo toque A/D/W/S executa dash cardinal no sentido correto; Shift continua funcionando; os testes existentes continuam verdes.
