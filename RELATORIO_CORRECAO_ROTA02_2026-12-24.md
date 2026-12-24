# Relatório técnico — correção da Travessia Vetorial (Rota 02)

**Data:** 24 de dezembro de 2026  
**Repositório:** `dragoproducoes-web/Brumaflor`  
**Branch:** `fix/space-route-02-asteroid-entry-ship-visibility`  
**Base:** `feat/space-route-02-tuning`  
**Commit verificado:** `7499206ed90251c4cb543e8373e1085d6b1caca2`

## 1. Escopo

Correção isolada dos dois defeitos relatados:
- asteroides entrando já parcialmente visíveis em vez de cruzarem uma extremidade;
- nave deslocada para fora do campo durante a Ruptura Vetorial na região final.

Nenhuma alteração foi feita em `main`. A publicação é somente no preview.

## 2. Causas técnicas identificadas

### Asteroides

O renderer multiplica o raio pela escala de profundidade e aplica a mesma escala novamente ao contexto de desenho. A extensão do corpo é, portanto, `radius × depthScale²`. Para corpos colossais/secretos há ainda um halo de 1,6×. O cálculo de origem antigo não considerava toda essa extensão. O asteroide secreto de índice 85 também recebe overrides de raio/escala depois da criação, o que tornava a posição inicial obsoleta.

Havia ainda um filtro de culling horizontal fixo (±180 px): ele podia descartar um asteroide grande antes que a margem de entrada calculada cruzasse a borda. O filtro agora usa a extensão visual real, arredondada para fora, mantendo a janela vertical antiga e preservando as regras de vida útil fora da alteração necessária.

### Nave

A Ruptura Vetorial verificava a posição superior do inimigo, mas movia a nave ao centro do alvo. Em alvos altos/próximos da borda inferior, o ponto de interceptação podia deixar parte do corpo da nave fora do viewport. A mesma condição existia na seleção dos braços e núcleo de Lari.

Agora, alvos só são elegíveis se o corpo inteiro da nave couber no playfield. Durante as interpolações, a posição da nave é limitada ao campo e as coordenadas de mundo/tela continuam sincronizadas.

**Limite da conclusão:** essa é a causa lógica identificada e coberta por regressão na trajetória da Ruptura. O relato visual original não foi reproduzido em navegador real nesta sessão; portanto, a confirmação visual completa no trecho final ainda exige playtest do preview, preferencialmente no iPhone em orientação horizontal.

## 3. Arquivos alterados

- `src/space/space-route-02-hazards.js` — cálculo da extensão visual e posicionamento inicial lateral.
- `src/space/space-route-02-engine.js` — reposicionamento após overrides, culling lateral compatível com o halo e limites da nave na Ruptura.
- `test-space-route-02-final-visibility-and-asteroid-entry.mjs` — testes de regressão.
- `CHANGELOG_SPACE_ROUTE_02.md` — registro da correção.
- `docs/prompts/PROMPT_CORRECAO_ROTA02_ASTEROIDES_NAVE.md` — prompt de implementação versionado.
- `docs/superpowers/plans/2026-12-24-space-route-02-asteroid-entry-ship-visibility.md` — plano de execução.

Os workflows foram atualizados apenas para incluir a branch de correção no CI e publicar o preview isolado.

## 4. Verificação automatizada

GitHub Actions no commit `7499206ed90251c4cb543e8373e1085d6b1caca2`:
- 179 arquivos `test-*.mjs`: sucesso.
- 184 mensagens de aprovação `PASS` nos logs.
- `node --check` dos dois módulos alterados: sucesso.
- `git diff --check`: sucesso.
- Deploy GitHub Pages: sucesso.

O teste novo valida:
- entradas pela esquerda e direita em múltiplas seeds;
- corpo e halo fora da tela antes da entrada;
- asteroide secreto colossal após o override;
- remoção apenas depois de cruzar a margem;
- recusa de alvos cuja interceptação tiraria a nave do viewport, sem consumir energia;
- continuidade da Ruptura para alvos alcançáveis, com a nave dentro da tela durante a sequência.

## 5. Revisão e limitações

- Revisão manual do diff feita; nenhuma ferramenta de revisor independente/subagente estava disponível nesta execução.
- Não houve playtest visual humano nem teste real no iPhone.
- O PR foi aberto contra `feat/space-route-02-tuning`, não contra `main`; não houve merge.

## 6. Publicação

Preview experimental: `/preview/space-route-02.html`  
Versão oficial em `main`: preservada.
