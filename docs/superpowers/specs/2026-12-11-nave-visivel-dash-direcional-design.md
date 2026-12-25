# Design — Nave sempre visível e dash direcional (8.5)

## Intenção
Manter a nave do jogador visível durante toda a Travessia Vetorial, inclusive na chegada dos seres negros de Lari, nas transições imediatamente anteriores ao chefe final e durante qualquer dash. Acrescentar dash acionado por dois toques rápidos no mesmo direcional, para esquerda, direita, cima ou baixo.

## Objetivos
- Renderizar a nave como elemento ancorado à tela, independente de zoom, recorte, parallax e efeitos do mundo.
- Restaurar uma representação procedural se a spritesheet ainda não estiver pronta ou não for utilizável.
- Preservar opacidade e composição normais no início do desenho da nave.
- Manter a nave visível durante o dash; o efeito de velocidade deve ser desenhado atrás dela.
- Detectar duplo toque em A/D/W/S dentro de 280 ms, produzir um dash no sentido do segundo toque e manter Shift como alternativa.
- Respeitar os limites da área de jogo, custo de energia, cooldown, invulnerabilidade e dano por varredura já existentes.

## Não objetivos
- Não redesenhar a nave, os inimigos, Lari ou os ambientes.
- Não alterar balanceamento de armas, energia máxima, custo do dash ou dano do dash, exceto o deslocamento para tornar a distância uniforme nos quatro sentidos.
- Não alterar a navegação, progressão ou estrutura da campanha.

## Abordagens consideradas
1. **Apenas reforçar a opacidade na camada atual:** mudança pequena, mas mantém a nave sujeita ao zoom, ao recorte e ao estado gráfico herdado da camada do mundo.
2. **Desenhar a nave depois da camada do mundo, em coordenadas de tela, com fallback:** escolhida. Isola o jogador das transformações e efeitos dos ambientes e mantém a escala visual estável.
3. **Trocar a spritesheet ou reconstruir toda a renderização da nave:** custo alto e desnecessário; a arte existente tem poses intactas utilizáveis.

## Decisões
- A nave é desenhada depois de restaurar o contexto transformado/recortado do mundo e antes do HUD.
- O desenho começa com `globalAlpha = 1` e `globalCompositeOperation = 'source-over'`.
- O atlas só é usado quando carregado e com dimensões mínimas de 512×384; caso contrário, usa-se o desenho procedural existente.
- O duplo toque é independente por direção, até 280 ms; `Shift` continua funcionando.
- O dash direcional percorre 112 unidades, limitado ao playfield, consome 18 de energia e mantém cooldown de 0,82 s e invulnerabilidade já definida.
