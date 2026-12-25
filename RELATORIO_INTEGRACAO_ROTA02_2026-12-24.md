# Relatório de integração — correção da Rota 02

**Data:** 24 de dezembro de 2026
**Branch:** `integrate/space-route-02-asteroid-ship-fix`
**Base:** `fix/space-route-02-iphone-density` (`c41eb210c538be1f7486aa431f5f72fea99094c8`)

## Objetivo
Integrar as correções de entrada dos asteroides e visibilidade da nave na linha de desenvolvimento mais completa, sem substituir suas trajetórias parabólicas, padrões, colisões, densidade ou conteúdo de Lari.

## Adaptação técnica
- A fábrica calcula a extensão visual como raio × escala², incluindo halo 1,6× para colossais/secretos.
- Nas entradas laterais, o ponto inicial da curva quadrática é deslocado para fora do campo e o ponto de controle acompanha o deslocamento, preservando o formato relativo da trajetória.
- O índice 85 recalcula a origem da curva depois dos overrides.
- O culling horizontal usa a mesma extensão visual e margem de 48; a janela vertical original permanece idêntica.
- A Ruptura Vetorial só aceita centros de alvos que comportem a nave inteira. A regra inclui inimigos, braços, núcleo e cabeça de Lari.
- A nave é limitada ao playfield durante as interpolações e os valores de mundo/tela são sincronizados.

## Preservação
Entradas top/bottom/spiral, física parabólica, colisões entre asteroides, formações, loot, checkpoints, ambiente, menus, arsenal, controles e dash foram mantidos.

## Verificação
- Teste de regressão adicionado para entradas esquerda/direita, margem de culling, índice 85 e Ruptura Vetorial.
- GitHub Actions no commit `b5dd8cfb46f73b4e945de36c7337ad45c117536b`: **192 arquivos `test-*.mjs` executados, 197 mensagens PASS e zero marcadores de falha**.
- `node --check` em `src/space/space-route-02-hazards.js` e `src/space/space-route-02-engine.js`: sucesso.
- `git diff --check HEAD^ HEAD`: sucesso no push e no evento de PR.
- PR check: sucesso ([run 51700743697](https://github.com/dragoproducoes-web/Brumaflor/actions/runs/51700743697)); push check: sucesso ([run 51700738429](https://github.com/dragoproducoes-web/Brumaflor/actions/runs/51700738429)).
- GitHub Pages: deploy sucesso ([run 51700738371](https://github.com/dragoproducoes-web/Brumaflor/actions/runs/51700738371)).
- Teste visual humano e Safari/iPhone: não executados; permanecem obrigatórios antes de qualquer merge final.

## Integração
PR aberta: [#6](https://github.com/dragoproducoes-web/Brumaflor/pull/6), em rascunho, contra `fix/space-route-02-iphone-density`. Nenhuma alteração em `main` ou nas branches de origem.
