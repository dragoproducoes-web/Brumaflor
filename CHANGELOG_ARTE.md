# Changelog — integração artística Brumaflor v2

## Escopo

Integração artística sobre uma cópia da `Brumaflor_Etapa_3_1.zip`. A cópia original e os diretórios de arte originais não foram sobrescritos. Física, colisões, IA, armas, progressão, portas, puzzles, checkpoints, dados de mundo e salvamento foram mantidos.

## Alterações implementadas

### Código

- `src/art.js` — novo manifesto de apresentação, com seis associações de vista distante e parâmetros de renderização da Computaflor.
- `src/renderer.js` — carregamento assíncrono/decode de imagens; carregamento sob demanda das vistas da sala atual e de salas conectadas; renderização das vistas sem repetição, usando dimensão nativa e coordenadas inteiras; fallback para os fundos originais; sprite da Computaflor nas posições existentes; fallback procedural se o sprite não carregar; `imageSmoothingEnabled = true`.
- `index.html` — `image-rendering: auto` em vez de `pixelated`, coerente com a direção de pintura digital atmosférica. O viewport lógico permanece 960 × 540.
- `test-art-v2.mjs` — teste de existência, carregamento sob demanda, desenho em resolução nativa, preservação dos quatro biomas não associados e aplicação da Computaflor.

### Arte

- Oito pinturas conceituais foram convertidas para WebP RGB para arquivo de referência leve.
- Seis derivados de runtime de 1286 × 724 foram preparados para `hub`, `canopy`, `cistern`, `reactor`, `spire` e `vault`.
- Foi criado um asset isolado da Computaflor. O master e o PNG de origem foram preservados; o canal alfa foi conferido e o derivado de runtime foi preparado em 98 × 123 px.
- Os quatro fundos dos biomas sem associação convincente permanecem como estavam: `metro`, `foundry`, `archive` e `nest`.
- Os fundos, as texturas, as poses do protagonista e demais assets originais não foram apagados nem substituídos.

### Documentação

- `MAPA_DE_ASSOCIACAO_ARTE_BIOMAS.md`
- `MANIFESTO_ASSETS_v2.csv`
- `assets/art_v2/manifest.json`
- `RELATORIO_TECNICO_ARTE_V2.md`
- `REVISAO_EFICACIA_PROMPT_v1_2.md`
- `BRUMAFLOR_PROMPT_MESTRE_IMPLEMENTACAO_ARTE_v2_0.md`
- `PREVIA_ARTE_V2/`

## Integridade do gameplay

Não foram editados `src/config.js`, `src/world.js`, `src/player.js`, `src/combat.js`, `src/main.js` ou `src/save.js`. Os dados dos dez biomas, plataformas, portas, puzzles, inimigos, itens e checkpoints permanecem sob os módulos originais. O renderer acrescenta somente apresentação visual e carregamento de assets.

## Estado

A integração visual seletiva está coberta por testes automatizados de renderer simulado. A validação em navegador real, playtest completo, avaliação de legibilidade durante combate e produção de panoramas contínuos de cinco telas ainda são pendentes; portanto, esta entrega não declara a arte final de todos os biomas concluída.

## Etapa 3.3 — direção de arte, exploração e combate (2026-12-05)

- Integrado atlas ilustrado RGBA de plataformas, raízes, paredes e molduras frontais em `assets/art_v2/platforms_foreground_atlas.png`; o atlas fornece superfície visual, nunca colisão.
- Substituída a aparência predominantemente metálica por materiais orgânico-tecnológicos (pedra, raízes, musgo, mineral e circuitos discretos), mantendo as dimensões e colisões do mundo.
- Implementada camada frontal em coordenadas de tela, com molduras laterais, raízes superiores e sobreposições seletivas que podem ocultar parcialmente o protagonista, sem encobrir o HUD.
- Criados sprites SVG distintos para 12 arquétipos de inimigos e três variantes de chefes; desenho procedural permanece como fallback.
- Criado objeto SVG para dispositivos de puzzles.
- Refeito o sistema de entrada: A/D movimentam; W/S e setas direcionais miram; Espaço pula; J/Z atira; o pulo deixou de compartilhar tecla com a mira.
- Implementada mira de 360 graus, com vetor de disparo e posição de saída do projétil orientados pelo ângulo; corrigida a inversão/dobra de direção anterior.
- Teclado numérico: 0 interage, 1–3 selecionam armas básicas, 4 dash, 5 mapa, 6 alterna armas, 7–8 selecionam armas secretas.
- Implementado salto triplo desbloqueável, duas armas secretas (Lançador de Espinhos e Arco de Fase), munição própria e persistência no salvamento.
- Inimigos comuns podem deixar loot probabilístico de vida, energia ou munição.
- Dash causa dano uma vez por inimigo em cada ativação, sem dano contínuo por quadro.
- Projéteis do jogador e dos inimigos agora respeitam a geometria das plataformas; projéteis do jogador ainda podem atingir paredes destrutíveis antes de destruí-las.
- Reduzidos os checkpoints para exatamente uma Computaflor por bioma; posição mantida em local de chão fora das zonas de perigo verificadas no mapa de hazards.
- Acrescentadas conexões secundárias entre biomas e identificadores de pares de portas para transição correta; o mapa mostra o grafo de conexões, inclusive sinais de salas ainda não visitadas.
- Ampliado o conjunto para seis puzzles: três puzzles principais e três opcionais com sequências e circuitos.
- Atualizado manifesto e suíte de testes.

### Invariantes preservados

- `src/config.js` e a geometria/posicionamento das plataformas de `src/world.js` permanecem responsáveis pela física; a arte não cria hitboxes.
- Não foram alterados valores de gravidade, velocidade, força de salto, dash, dano-base, IA ou hitboxes dos inimigos.
- O código de salvamento foi ampliado apenas para persistir salto triplo, armas desbloqueadas e arma selecionada.

- Drops de loot gerados em combate passaram a ser persistidos no salvamento; kill triggers salvam imediatamente o estado para evitar perda de recompensa ao recarregar.
- Checkpoints reposicionados por bioma para evitar sobreposição com inimigos e hazards; validação automatizada confirma a zona segura.
- Acrescentada uma terceira família de puzzle: sincronização temporal com janela de fase, sequência de nós e feedback de erro; puzzles agora cobrem sequência, circuito e timing.
