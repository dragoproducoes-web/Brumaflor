# Brumaflor 7.1

## Movimentação e colisão
- Adicionada descida contextual de plataformas com mirar para baixo + tiro (S + J por padrão).
- Plataformas horizontais de sustentação permitem passagem ascendente e não bloqueiam o jogador por baixo ou pelas laterais.
- Preservada a colisão superior para pouso e mantidos canais independentes de colisão de paredes, inimigos e projéteis.
- O identificador da plataforma de apoio agora é preservado durante a detecção da combinação de descida; sem isso, a ação não poderia ser acionada.

## HUD e controles
- HP e armadura exibidos com quadrados vetoriais em vez de corações.
- Restaurada barra vetorial de energia ligada a `player.energy`.
- Reduzidas dimensões dos painéis e textos do HUD.
- Minimapa menor e translúcido; tecla H alterna sua visibilidade sem alterar a tecla M do mapa global.
- Tecla H incluída nos controles remapeáveis e nas instruções.

## Puzzles
- Pulso dos Jardins recebe arcos luminosos com estados distintos, pétalas que se abrem na janela válida e pulso móvel entre os quatro nós.
- Renderização e validação consultam a mesma função de fase/janela temporal.
- Os três circuitos A/B/C recebem padrões binários válidos e distintos por nova campanha, evitando repetir o padrão anterior daquele puzzle.
- Pistas dinâmicas acompanham os alvos sorteados.
- Padrões e estados são persistidos no save.

## Computaflor
- Adicionado painel contextual de interação.
- Viagem rápida fica limitada aos biomas visitados.
- A viagem não altera automaticamente o ponto de retorno.
- Jogador pode escolher uma Computaflor visitada como ponto de retorno preferencial.
- A escolha manual persiste após save/load e não é sobrescrita pela ativação automática de checkpoints posteriores.
- Viagem é bloqueada durante proximidade de confronto com chefe.

## Menu de pausa
- Mantida a navegação vertical por seções e os conteúdos existentes.
- Removido o botão duplicado “PAUSA INICIAL”; páginas internas usam uma única ação contextual “VOLTAR”.
- Instrução S+J usa as teclas atualmente configuradas.

## Compatibilidade
- Save schema atualizado para a versão 11.
- Saves anteriores continuam carregáveis; ausência dos novos campos assume padrões seguros.
- Preservada a pasta de assets original e não sobrescrita a versão 7.0.
