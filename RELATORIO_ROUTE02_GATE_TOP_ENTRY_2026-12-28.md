# Relatório — Travessia Vetorial: entrada superior e portão de 88%

**Data:** 28 de dezembro de 2026  
**Branch:** `fix/route02-final-gate-top-entry`  
**Base:** `fix/route02-ship-sprite-reliability`

## Resultado

Correção aplicada em escopo isolado no motor da Travessia Vetorial. Todos os inimigos comuns e patrulhas passam a nascer acima da borda superior, com X limitado à área jogável. A movimentação lateral de arquétipos como strafe, serpentine e swoop continua depois da entrada; foi removido o ingresso horizontal acelerado que fazia esses inimigos atravessarem a tela pelos lados.

O bloqueio de 88% foi corrigido: a câmera continua parada no portão, mas a formação final avança para dentro da área de combate durante os 2,1 segundos de entrada. Depois, os inimigos ficam em suas posições visíveis até serem destruídos. A eliminação da formação libera o portão e inicia Lari uma única vez.

O disparo `pulse-ring` da Âncora do Enxame também voltou a funcionar. A função `emit` era chamada antes de sua inicialização, provocando `ReferenceError` e interrompendo a atualização do jogo. A chamada prematura foi removida e os padrões voltaram a emitir suas contagens previstas; o anel gera 12 projéteis.

## Alterações de código

- `src/space/space-route-02-engine.js`: todos os arquétipos recebem `spawnEdge: 'top'`; X inicial dentro dos limites; removidos o ingresso cúbico lateral e o nascimento por baixo das unidades sentry/anchor.
- Patrulhas sentry/anchor descem do topo com aproximação limitada até sua faixa visível.
- Formações coesas avançam a 112 unidades/s durante 2,1 segundos mesmo com o portão pré-Lari segurando a câmera; depois ficam visíveis e estáveis até a limpeza.
- `addEnemyShot()`: emissor declarado antes do uso e chamada antecipada que causava erro removida.

## Preservação dos asteroides

Nenhuma alteração em `src/space/space-route-02-hazards.js`, em `spawnRouteAsteroids()`, na trajetória, colisão, culling, geometria, sementes ou recompensas dos asteroides. O SHA do módulo permaneceu `cebedf5db85ac84f0876e97ddb22a35f9c2a5ef9`, idêntico ao da branch-base. Uma expectativa antiga de teste foi atualizada para reconhecer o padrão já existente de entrada dos asteroides pelas quatro bordas; o jogo não foi alterado.

## Verificação

- Regressão focada dos inimigos: 13 arquétipos iniciam totalmente acima da borda superior, com X dentro do playfield e sem estado de ingresso lateral.
- Patrulha ancorada: entrada superior completa e chegada à faixa visível.
- Portão pré-Lari: formação inteira entra na tela, permanece visível enquanto a câmera está parada e libera Lari após ser destruída.
- `pulse-ring`: 12 projéteis sem exceção.
- Integração pré-Lari repetida em dez seeds.
- Simulação completa da rota em dez seeds: aprovada.
- GitHub Actions Node 22: **244 mensagens PASS, zero falhas**, no commit `df74112c2986320aa87de0a885b1c0eb22f4cc34`.
- JavaScript syntax checks e `git diff --check`: aprovados.
- GitHub Pages: deploy concluído com sucesso para o mesmo SHA.

## Limites

A publicação experimental foi verificada pelo GitHub Actions. Ainda falta o teste visual humano em navegador/Safari no aparelho real, especialmente para avaliar a sensação de entrada dos inimigos e a chegada a Lari. A PR fica em rascunho; não houve merge nem alteração em `main`.
