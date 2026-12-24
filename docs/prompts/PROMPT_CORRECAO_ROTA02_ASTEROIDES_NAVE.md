# Prompt de implementação — correção cirúrgica da Travessia Vetorial (Rota 02)

Você está trabalhando no repositório `dragoproducoes-web/Brumaflor`, na branch experimental `fix/space-route-02-asteroid-entry-ship-visibility`, derivada de `feat/space-route-02-tuning`.

## Objetivo

Corrigir exclusivamente dois defeitos observados na segunda fase espacial:

1. Asteroides aparecem já dentro do campo visível, em vez de cruzarem a tela a partir de uma das extremidades.
2. A nave desaparece/é levada para fora do viewport durante a região final da rota, especialmente durante a Ruptura Vetorial quando o alvo está perto da borda inferior.

## Diagnóstico que deve orientar a correção

- O renderer de asteroides usa `size = radius * depthScale` e também aplica `ctx.scale(depthScale, depthScale)`. Portanto, a extensão do corpo renderizado é `radius * depthScale²`, não apenas `radius` nem `radius * depthScale`.
- Asteroides colossais/secretos recebem ainda um halo radial de 1,6× a extensão do corpo.
- O asteroide secreto de índice 85 tem raio e escala sobrescritos depois da criação. A posição de entrada precisa ser recalculada depois desse override.
- A seleção anterior da Ruptura Vetorial verificava principalmente a coordenada superior do inimigo, mas a animação leva a nave ao centro do alvo. Um alvo cujo topo ainda esteja na tela pode ter um centro tão baixo que o corpo da nave ultrapasse a borda inferior.
- A câmera continua avançando durante a sequência da Ruptura; por isso a posição de tela precisa continuar limitada e sincronizada com `player.y = state.cameraY + player.screenY`.

## Requisitos para asteroides

- Manter geração determinística, quantidade, classes de massa, loot, segredos, velocidades, rotação, colisões e trajetórias existentes.
- Cada asteroide deve começar inteiramente fora da tela, no lado indicado por sua velocidade horizontal.
- Calcular a extensão real usada pelo renderer, incluindo halo para asteroides colossais/secretos, e manter uma margem mínima de 48 unidades lógicas além da borda.
- Recalcular a posição inicial após qualquer override de raio/escala; em especial, o asteroide secreto de índice 85.
- O filtro de remoção/culling precisa considerar a mesma extensão visual; não pode apagar um asteroide grande enquanto ele ainda está atravessando a margem de entrada. Só remover depois que corpo e halo saírem integralmente do campo mais a margem. O asteroide só deve ficar visível depois de cruzar fisicamente a extremidade. Não criar pop-in, teleporte, respawn ou reposicionamento no meio da trajetória.
- Não alterar o tamanho visual atual dos asteroides para esconder o problema.

## Requisitos para a nave

- Ruptura Vetorial só pode selecionar um alvo se o ponto de interceptação permitir que o retângulo inteiro da nave permaneça dentro do playfield 960×540.
- Aplicar a mesma regra aos inimigos comuns, aos dois braços de Lari e ao núcleo.
- Alvos próximos demais das bordas devem ser ignorados; isso não pode consumir Energia Vetorial.
- Preservar custo, cooldown, invulnerabilidade, duração, seleção dos alvos válidos, dano, regras de vulnerabilidade de Lari, rastro e retorno à posição original.
- Durante cada interpolação da Ruptura, limitar a posição da nave ao campo jogável e atualizar as coordenadas de mundo e tela em conjunto.
- A nave deve continuar visível em coordenadas lógicas estáveis durante a aproximação final; não desenhar uma segunda nave falsa para mascarar o problema.

## Restrições

- Não modificar a primeira fase, o renderer geral, o zoom/parallax, a arte, a spritesheet, os controles, a física geral, o dash, o arsenal, os valores de dano, a progressão, as recompensas ou o comportamento de Lari, exceto a filtragem de alvos que provoquem saída do viewport.
- Não refatorar a missão inteira.
- Não enfraquecer ou remover testes existentes.
- Não mesclar a branch na versão pública principal sem aprovação explícita.
- Publicar apenas o preview experimental da Rota 02.

## Testes obrigatórios

1. Criar teste de regressão antes de alterar a implementação e confirmar RED.
2. Testar entrada esquerda/direita com múltiplas seeds e classes de profundidade.
3. Testar o asteroide colossal secreto de índice 85 depois do override de escala/raio.
4. Testar um alvo final perto da borda que seria capaz de levar a nave para fora; a Ruptura deve recusá-lo sem consumir energia.
5. Testar um alvo final alcançável; a Ruptura deve continuar funcionando e manter a nave dentro do viewport durante toda a sequência e retorno.
6. Executar todos os arquivos `test-*.mjs` via Node 22.
7. Executar `node --check` nos arquivos JavaScript alterados e `git diff --check`.
8. Fazer revisão do diff para confirmar que apenas o escopo autorizado foi alterado.
9. Confirmar o deploy do GitHub Pages no caminho `/preview/`. Teste visual humano em navegador/iPhone deve ser declarado separadamente; não fingir que foi executado.

## Entrega

- Código corrigido e testes de regressão.
- Changelog e relatório técnico com causa, arquivos, verificações e limitações.
- Este prompt versionado no repositório.
- Preview publicado sem alterar `main`.
