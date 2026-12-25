# Changelog — Brumaflor v4.0

## Ciclo de partida
- Menu inicial com Nova Partida, Continuar, seleção de dificuldade e configuração de controles.
- Nova partida limpa o save anterior e recria World, Player, Combat, projéteis, câmera, temporizadores e estado de vitória.
- Vitória oferece reinício verdadeiro e exploração livre; continuar uma campanha concluída volta ao menu de vitória, não a um mundo inconsistente.
- A dificuldade é persistida e influencia tanto a população quanto a resistência dos inimigos.

## Checkpoints e mundo
- Normalizados para exatamente uma Computaflor por cada um dos dez biomas, com IDs estáveis por bioma.
- Checkpoint de Foundry reposicionado para não ficar junto de perigo/inimigo.
- Ativação é local: ativar uma Computaflor não desativa as outras já registradas.
- Uma barreira física por bioma força o uso da rota de plataformas superior; projéteis e linha de visão também consideram barreiras.
- A maior parte das plataformas é renderizada como estrutura enraizada/rocha conectada; apenas cinco pontes são suspensas e três elevadores móveis são exceções móveis.

## Arte e renderização
- Moldura de teto, chão e laterais/cantos desenhada em coordenadas fixas da viewport, depois de restaurada a transformação da câmera. Não usa imagens repetidas, parallax, tempo ou posição do jogador; portanto não acompanha o scroll.
- Refeito o desenho das plataformas para superfícies minerais/orgânicas, suportes de raízes, bordas irregulares e veios discretos, em vez de repetir blocos industriais.
- Quatro spritesheets de inimigos em runtime, cada qual com quatro frames, recortados do master já existente e com alfa real verificado.
- O restante dos arquétipos usa SVGs próprios e rig articulado de pernas/asas, antenas, placas respiratórias e núcleo pulsante. Chefes mantêm três skins com telegraph visual.
- Fallback procedural mantido quando um asset não carrega.

## Controles
- WASD e setas não compartilham mais o botão de pulo; Espaço é exclusivamente pulo.
- Mira vertical/horizontal, tiro, movimento e ações secundárias são independentes.
- Menu de remapeamento com 18 ações em três grupos, detecção de conflitos e persistência local.
- Controles touch agrupados em Mover, Mira e Ações; grade de ações 2 × 3.
- Corrigido o consumo da ação de mapa no loop principal: a tecla configurada abre e fecha a cartografia.
- A simulação fica congelada enquanto o diálogo de remapeamento está aberto.

## Regressões cobertas
- Restart/new-run após completar o chefe final.
- Uma Computaflor e uma barreira por bioma.
- Plataformas superiores sobre barreiras.
- Teclas customizadas, conflito de mapeamento e toggle do mapa.
- Quadros de spritesheets avançam com a fase de animação; rig continua ativo para assets carregados.
- Moldura de viewport não desenha atlas e não recebe offsets da câmera.
