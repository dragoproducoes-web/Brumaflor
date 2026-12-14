# Brumaflor — relatório técnico da implementação 3.3

## Resumo

A partir do ZIP v2.0, a etapa 3.3 implementa arte de plataformas e primeiro plano, sprites SVG de inimigos e chefes, controles de duas mãos com mira multidirecional, salto triplo desbloqueável, duas armas secretas, loot, dano por dash, colisão simétrica de projéteis, uma Computaflor por bioma, conexões secundárias e puzzles opcionais.

## Auditoria do v2.0

- A entrada original associava `ArrowUp` e `KeyW` ao salto e à mira, impedindo separar intenção vertical e pulo.
- O cálculo de tiro somava orientação do personagem e ângulo de mira, podendo inverter/duplicar o ângulo.
- O muzzle era sempre horizontal, mesmo com mira vertical.
- Projéteis do jogador ignoravam plataformas e paredes; projéteis inimigos também ignoravam plataformas.
- O mapa mostrava uma progressão essencialmente linear, com poucas conexões secundárias.
- Havia múltiplos checkpoints por bioma, incluindo pontos próximos de chefes, em vez de uma única Computaflor por bioma.
- As plataformas tinham acabamento procedural com forte predominância metálica; inimigos eram desenhados apenas com formas procedurais.
- O conjunto de puzzles continha três puzzles e apenas duas famílias de lógica.

## Implementado

### Arte
- Atlas RGBA `assets/art_v2/platforms_foreground_atlas.png` para superfícies e elementos orgânicos.
- Camada frontal em coordenadas de tela com molduras laterais, raízes superiores e oclusão parcial.
- Materiais reequilibrados para pedra, raízes, musgo, minerais e circuitos discretos.
- 12 sprites SVG de inimigos, três variações de chefes e um dispositivo SVG de puzzle. O renderer mantém fallback procedural.

### Controles e combate
- WASD/Space separados: A/D movimentam, W/S miram verticalmente, setas miram horizontalmente, Espaço pula.
- J/Z dispara. Numpad 0 interage, 1–3 seleciona armas básicas, 4 dash, 5 mapa, 6 alterna armas, 7–8 seleciona armas secretas.
- Mira em 360° por oito direções e diagonais; muzzle e vetor de projétil seguem o ângulo.
- Dash causa 3 pontos de dano uma vez por inimigo por ativação.
- Projéteis do jogador e inimigos colidem com plataformas; paredes destrutíveis ainda podem ser danificadas pelo jogador.
- Loot comum probabilístico: energia, saúde e munição, com persistência de drops em save/load.
- Salto triplo e armas secretas: Lançador de Espinhos e Arco de Fase.

### Mundo e puzzles
- 28 portas em 14 ligações, incluindo conexões secundárias. Identificador `linkId` garante retorno pela porta correspondente.
- Mapa desenha grafo real, com salas não visitadas em estado discreto.
- Exatamente 10 checkpoints: um por bioma.
- Seis puzzles: três principais e três opcionais, com três famílias mecânicas — sequência, circuito e sincronização temporal.
- Armas, habilidades e progresso adicionais são persistidos.

## Testes automatizados

Executados com Node.js no pacote extraído:

- `test-player.mjs` — aprovado.
- `test-world.mjs` — aprovado: 10 biomas conectados, 28 portas, 183 inimigos, 114 itens, 260 plataformas, seis puzzles e três chefes.
- `test-renderer.mjs` — aprovado: desenho simulado nas dez salas.
- `test-systems.mjs` — aprovado: portas, mira, dash, projéteis, salto triplo, armas e puzzles.
- `test-assets.mjs` — aprovado.
- `test-art-v2.mjs` — aprovado.
- `test-art-v3.mjs` — aprovado: atlas, 15 SVGs de inimigos/chefes e arte de puzzle.
- `test-controls.mjs` — aprovado: mapeamento de duas mãos e numpad.
- `test-projectiles.mjs` — aprovado: colisão simétrica com plataformas.
- `test-save.mjs` — aprovado.
- `test-dash-loot.mjs` — aprovado: dano do dash não se repete por frame.

**Resultado:** 11/11 testes automatizados aprovados.

## Validação ainda não concluída

A captura Chromium headless foi tentada, mas o processo excedeu o limite de execução do ambiente. Portanto:
- não há captura real de navegador nesta entrega;
- não há inspeção visual de runtime confirmada;
- não há playtest humano registrado;
- alcance real dos pickups secretos e sensação dos novos controles precisam de teste jogado.

Os testes de renderer usam Canvas simulado e não equivalem a uma sessão real de navegador. O smoke test HTTP retornou 200 para `index.html`, um sprite SVG e o atlas PNG. A tentativa de captura Chromium headless excedeu o limite de execução do ambiente.

## Riscos e pendências

1. Verificar a leitura dos SVGs e atlas em navegador e em diferentes escalas.
2. Inspecionar se a camada frontal não obscurece excessivamente inimigos, projéteis, portas ou o protagonista.
3. Playtestar a mira de 360° e as teclas do numpad em teclado físico.
4. Confirmar a acessibilidade dos caches de salto triplo e armas secretas em execução real.
5. Ajustar equilíbrio das probabilidades de loot após playtest.
6. Expandir puzzles para pressão, orientação e manipulação ambiental em etapa futura.
7. Avaliar performance e decodificação das SVGs/atlas em navegador real.

## Pesquisa utilizada

- SMITH, Gillian; CHA, Mee; WHITEHEAD, Jim. A Framework for Analysis of 2D Platformer Levels. Sandbox '08, ACM SIGGRAPH Symposium on Video Games, 2008, p. 75–80. DOI: https://doi.org/10.1145/1401843.1401858
- PEDERSEN, Chris; TOGELIUS, Julian; YANNAKAKIS, Georgios N. Modeling Player Experience in Super Mario Bros. IEEE Symposium on Computational Intelligence and Games, 2009. DOI: https://doi.org/10.1109/CIG.2009.5286482. Estudo com 480 sessões, relacionando parâmetros de fase e relatos de desafio, frustração e diversão.
- SMITH, Gillian; TREANOR, Mike; WHITEHEAD, Jim; MATEAS, Michael. Rhythm-Based Level Generation for 2D Platformers. FDG 2009, p. 175–182. DOI: https://doi.org/10.1145/1536513.1536548.
- MELCER, Edward F.; CUERDO, Marjorie Ann M. Death and Rebirth in Platformer Games. In: Game User Experience and Player-Centered Design. Springer, 2020, p. 265–293. DOI: https://doi.org/10.1007/978-3-030-37643-7_12
- HOLLEMAN, Patrick. Reverse Design: Super Mario World. CRC Press, 2019. ISBN 978-1-138-32325-4.
- WILLIAMS, Andrew. History of Digital Games: Developments in Art, Design and Interaction. Routledge, 2017. Cap. 7, p. 141–164.
- NINTENDO. Iwata Asks — Designing Levels Together. Entrevista com Shigeru Miyamoto e Takashi Tezuka.
- CONDIS, Megan; MORRISSETTE, Jess. Rad Dudes, Rude ‘Tude, and the Family, Too: How Nintendo and Sega Advertisements Shaped the Image of Gaming in the 1990s. ACM Games: Research and Practice, 2026. DOI: https://doi.org/10.1145/3793255.
