# Brumaflor — Changelog Etapa 5.0

## Correções pontuais desta etapa
- Removida completamente a moldura fixa de viewport: não há camada frontal screen-space de chão, teto, laterais ou cantos.
- Mira analógica de 360° via mouse, com compensação de posição da câmera; clique esquerdo dispara. Mantido o esquema de oito direções no teclado e as combinações de touch.
- Interceptação de projéteis alterada de colisão pontual para teste de distância entre segmentos varridos durante o frame, cobrindo projéteis que se cruzam em alta velocidade. Tiros já interceptados ou que colidem com paredes são descartados antes da checagem de dano ao jogador no mesmo frame.
- Texto do míssil especial normalizado para “MÍSSIL GUIADO”.
- Corrigido o seletor CSS da tela de Game Over: agora usa o mesmo overlay em tela cheia dos menus inicial e de vitória, e também possui regra explícita de estado `hidden`.
- Renderizador agora realmente utiliza a arte opcional `root_support.png` que já era carregada, além de usar tiles completos de superfície e corpo sem recortar metade da textura.
- Preparados loaders opcionais por bioma para chão e teto de mundo. Eles não são moldura fixa; permanecem em coordenadas do mundo.

## Recursos preservados e auditados
- 28 portas, layout e ligações preservados; portais não entram na lista de colisão. O desenho procedural foi aprofundado: parede contínua de rocha/raízes, abertura arquitetônica recuada, ombreiras e raízes ancoradas no chão, soleira sobreposta ao piso e pequeno sigilo esculpido no contraforte. Não há oval luminoso nem plaqueta flutuante. Arquivos PNG específicos por bioma ficam como slots futuros.
- 10 puzzles, um por bioma, cada qual com quatro estações distribuídas; consoles são visuais/interativos e não criam hitboxes. Apoios de acesso continuam sendo plataformas unidirecionais.
- Cinco vidas; Game Over ao esgotar vidas e continues; cada chefe deixa exatamente um continue; saves antigos recebem continues ausentes sem duplicação; vida extra depois de 11 inimigos derrotados sem dano efetivo.
- Seis armas, incluindo Espinhos, Arco de Fase e Míssil Guiado, com munição finita e fallback seguro. A resolução de morte de chefe é idempotente: múltiplos impactos no mesmo frame não duplicam o continue.
- Portas de entrada na Câmara do Núcleo e selo final exigem Salto Triplo + Dash.
- Menu inicial, dificuldade, Nova Partida, Continuar, controles remapeáveis, Computaflor única por bioma, progressão, duração e mundo da versão 4.0 preservados.

## Preparação artística (nenhuma imagem gerada nesta etapa)
- Criados 95 slots de arquivo com caminhos já procurados pelo renderer: 40 plataformas, 20 texturas de chão/teto, 10 portas, 10 consoles de puzzle, 12 inimigos e 3 chefes.
- `assets/art_v5/manifest.json` e `MANIFESTO_ASSETS_V5.csv` registram dimensão, alfa, função, runtime e estado `awaiting_art`.
- Fallbacks procedurais/anteriores permanecem ativos até que os PNGs RGBA sejam gerados e instalados.

## Arquivos alterados
`src/input.js`, `src/player.js`, `src/main.js`, `src/combat.js`, `src/renderer.js`, `src/world.js`, `index.html`, `LEIA-ME.txt`, `LEIA-ME-INICIAR.txt`, testes e documentação.
