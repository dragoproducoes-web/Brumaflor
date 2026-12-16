# Auditoria Superpowers — Brumaflor two-thumb touch controls

**Data:** 16/12/2026  
**Branch:** feat/iphone-two-thumb-controls

## Diagnóstico inicial
- O PR continha testes para o conceito novo, mas a implementação ainda mantinha auto-fire, mira contínua à direita e gestos antigos.
- O CI inicial falhava em test-mobile-independent-aim-vector.mjs: a mira vertical herdava a direção horizontal do movimento.
- A implementação anterior e a especificação mais recente estavam divergentes; a especificação de 16/12 foi adotada como fonte de verdade.

## Auditoria do diff
- src/input.js: canais independentes de joystick/flick de mira à esquerda e fogo/pulo/dash à direita; cancelamentos e perda de foco limpam os estados.
- src/player.js: consome touchAimVector sem contaminar a direção de mira com o movimento.
- index.html: remove auto-fire e botões de pulo/tiro antigos; mantém zona de gestos, instruções, pausa, mapa, interação e bandeja secundária.
- Perfis especiais continuam com joystick e seus controles touch legados; teclado/mouse permanecem no fluxo anterior.
- Não foram alterados física, dano, armas, IA, bosses, progressão, saves, arte ou animações.

## TDD e verificação
- RED confirmado antes da correção: falha de mira vertical independente.
- GREEN após correção do vetor de mira e normalização determinística dos vetores diagonais.
- GitHub Actions Node 22: 174 testes/checks passaram no commit b01460df112644ca6f35320494614e008a492691.
- O teste mobile cobre aim em oito direções, movimento após rebase, fogo por down-drag/hold, pulo/dash por flick, multi-touch, cancelamento, arrasto lento, toque parado, bandeja e releaseAll.

## Limitações e riscos restantes
1. Falso reconhecimento de flick em movimentos rápidos do joystick ainda precisa ser avaliado por uso real.
2. Safari iOS pode variar comportamento de captura e safe-area; playtest físico é obrigatório.
3. Revisão independente por subagente não está disponível neste ambiente; esta é uma auditoria técnica interna, não uma revisão independente.
4. Playtest humano em iPhone Safari landscape ainda não foi realizado.

## Conclusão
A suíte automatizada está verde e o diff está dentro do escopo aprovado. Não declarar ergonomia validada nem fazer merge até o teste humano no iPhone.

## Publicação de preview
- A tentativa de executar GitHub Pages a partir do push da branch experimental falhou antes de qualquer step do job; a API não disponibilizou logs para diagnosticar a causa.
- O workflow oficial na branch main já monta /preview/ a partir da branch experimental, mas só é disparado por push em main ou workflow_dispatch.
- A configuração experimental de trigger foi revertida para não manter uma mudança de deploy sem validação.
- O workflow_dispatch precisa ser acionado na interface do GitHub pelo proprietário; não há ação de dispatch disponível nesta sessão.
