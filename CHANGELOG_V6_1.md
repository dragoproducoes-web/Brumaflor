# Brumaflor — Changelog 6.1

## Controles e combate
- A mira do mouse passa a ser um modo de entrada dinâmico: mover/clicar com mouse ativa; mirar ou atirar pelo teclado desativa.
- Direção de movimento/facing e direção da arma foram separadas.
- O dash usa a direção de movimento atual ou a última direção de movimento registrada, sem herdar a direção da mira.
- O renderer desenha um overlay de arma/antebraço orientado pelo ângulo de disparo, preservando o corpo voltado para a direção de movimento.

## Portas e exploração
- Todas as portas do bioma atual são desenhadas o tempo todo; deixam de surgir apenas quando o jogador se aproxima.
- Interagir com a porta conduz o personagem até o vão com a animação de corrida existente e uma transição de sala mais gradual.
- O Hub ganhou duas barreiras visuais de raiz que bloqueiam inimigos terrestres sem bloquear o jogador.
- O Hub ganhou um item de vida extra oculto por camada de cenário, revelado pela aproximação do jogador.
- Raízes em primeiro plano funcionam como oclusores visuais sem criar colisão ou falsas plataformas.

## Interface
- HUD reduzido a status essenciais (HP, energia, vidas e munição).
- Missão, pista do puzzle e instruções de exploração são apresentadas no overlay de pausa.
- Botão de teclas no topo aparece durante a pausa; dicas fixas não ocupam a área de jogo.

## Limites desta entrega
- A arte ambiental 6.1 de Hub ainda não tem os oito arquivos finais dos slots do manifesto. Os 80 slots permanecem `awaiting_art`; nenhum bioma foi liberado para produção em massa.
- Foram criados spritesheets de referência para mira e entrada em porta, mas eles não substituem automaticamente o visual canônico do protagonista. A mira visual in-game é feita por overlay sobre as poses existentes.
- As pranchas conceituais são referências, não assets de runtime.
- Os fundos originais e demais imagens ambientais não foram substituídos.
