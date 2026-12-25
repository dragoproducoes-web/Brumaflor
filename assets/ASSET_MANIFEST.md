# Manifesto de arte — Brumaflor Etapa 3

## Fundos panorâmicos
`assets/environment/biomes/<bioma>.jpg` contém dez cenários panorâmicos originais: hub, metro, cistern, canopy, foundry, archive, spire, nest, reactor e vault. O renderer os aplica em repetição horizontal com deslocamento parallax. `*_far.jpg` contém versões suavizadas para composição e futuras camadas.

## Texturas
`assets/environment/tiles/<bioma>_texture.jpg` contém placas derivadas de cada ambiente. O renderer aplica essas imagens em baixa opacidade, recortadas pela geometria dos pisos e plataformas, sobre os materiais de base.

## Personagem
`assets/player/clean/pose_00.png` a `pose_11.png` mantêm a compatibilidade com os estados atuais do personagem.

## Inimigos
Os 13 arquétipos são desenhados e animados proceduralmente em `Renderer.drawEnemy()`: crawler, drone, spitter, stalker, burrower, turret, brute, moth, skitter, sentinel, lantern, burster e warden. A animação usa oscilação de asas, pernas, corpo, pulsação e antecipação de ataque; não são spritesheets externos.

## Direção de arte
A inspiração está na legibilidade de silhuetas, profundidade atmosférica, contraste de planos e coerência de biomas encontrada em metroidvanias 2D. Não foram usados sprites, personagens, mapas ou imagens extraídos de jogos comerciais.

## Arte v2 — vistas e Computaflor

A integração artística v2 está em `assets/art_v2/` e é descrita em `assets/art_v2/manifest.json` e `MANIFESTO_ASSETS_v2.csv`.

- `concepts/`: oito conversões WebP das pinturas individuais do pacote de referência; são referências, não assets de runtime.
- `runtime/`: seis vistas não repetidas em 1286 × 724 px (hub, canopy, cistern, reactor, spire e vault) e a Computaflor em 98 × 123 px. As vistas são pré-dimensionadas para o renderer desenhá-las em tamanho nativo.
- `checkpoints/computaflor.webp`: master de trabalho da Computaflor, com alfa real.
- `source/computaflor_master_rgba.png`: arquivo de origem RGBA da Computaflor, preservado para rederivações.

As vistas de ambiente são RGB opacas; a Computaflor é RGBA com canal alfa verificado. A Computaflor substitui somente o desenho visual do marcador, não a posição, quantidade, gatilho ou salvamento dos checkpoints. Quatro biomas continuam com seus fundos originais.

## Etapa 3.3 — arte integrada

- `art_v2/platforms_foreground_atlas.png`: atlas RGBA 1536×1024; superfícies de plataformas, raízes, rochas e elementos de moldura frontal. O atlas é visual; a colisão continua definida por `world.js`.
- `art_v2/enemies/*.svg`: doze arquétipos com sprites vetoriais próprios.
- `art_v2/enemies/warden_{forge,storm,core}.svg`: três variantes visuais de chefes.
- `art_v2/puzzles/resonance_node.svg`: arte vetorial dos dispositivos de puzzle.
- `art_v2/runtime/computaflor_98x123.webp`: arte de checkpoint, uma ocorrência por bioma.

A lista completa, incluindo dimensões, transparência e estado de validação, está em `MANIFESTO_ASSETS_v3.csv`.
