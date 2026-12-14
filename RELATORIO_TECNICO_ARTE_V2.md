# Brumaflor — relatório técnico de implementação artística v2

**Base:** Brumaflor — Ecos da Última Cidade, Etapa 3.1  
**Viewport confirmado:** 960 × 540 unidades lógicas  
**Sala confirmada:** 4.800 × 900 unidades lógicas  
**Motor:** JavaScript + Canvas 2D

## 1. Resumo executivo

A implementação integra seis pinturas novas como planos de vista atmosférica não repetidos, mantendo quatro biomas com seus fundos originais. Também substitui o marcador procedural de checkpoint por uma Computaflor isolada com canal alfa real, sem mudar a quantidade, a posição lógica, o gatilho ou o sistema de salvamento dos checkpoints.

A implementação é deliberadamente conservadora: não redesenha colisões, não cria novas plataformas, não altera o protagonista, não recorta personagens das pranchas conceituais e não transforma as pinturas completas em tiles ou spritesheets.

## 2. Auditoria e preservação

A auditoria confirmou no código recebido:

- `VIEW = 960 × 540` e `ROOM = 4800 × 900`, com grade de 48 unidades;
- dez salas reais identificadas em `src/config.js`;
- fundo distante e fundo principal repetidos horizontalmente no renderer original;
- imagens de protagonista em `assets/player/clean/` já vinculadas aos estados de desenho;
- inimigos e chefes desenhados proceduralmente no renderer;
- checkpoints com posições em `world.js`, renderizados separadamente da lógica de ativação;
- seis testes automatizados originais cobrindo assets, jogador, renderer, salvamento, sistemas e mundo.

Os testes originais passaram antes da edição. Os módulos de configuração, mundo, jogador, combate, entrada, main loop e salvamento não foram alterados. As alterações de código concentram-se em `src/renderer.js`, `src/art.js` e no estilo CSS do canvas.

## 3. Estratégia de composição

### 3.1 Vistas de ambiente

Cada vista de runtime foi preparada em 1286 × 724 px, proporção praticamente 16:9 e próxima de 1,34 × a largura do viewport lógico. O renderer usa `drawImage(image, x, y)` na dimensão nativa, evitando uma operação de redimensionamento por quadro para esses novos assets.

O deslocamento horizontal é limitado ao espaço excedente da imagem e interpolado ao longo do percurso da câmera:

`progress = clamp(cameraX / (ROOM.w - VIEW.w), 0, 1)`  
`offsetX = -(imageWidth - VIEW.w) × progress`

Com 1286 px de largura, o deslocamento total fica em 326 px ao longo dos 3.840 px de deslocamento disponível da câmera, ou aproximadamente 0,085 da velocidade da câmera. O plano vertical usa 0,035 da câmera vertical. Isso produz uma vista única que se desloca lentamente, sem repetição horizontal evidente; não pretende fingir que uma pintura 16:9 cobre cinco telas independentes.

Quando a imagem de arte está pronta, o fundo distante legado é desenhado com alpha 0,30, a vista conceitual com alpha 0,88–0,90 e o fundo principal legado com alpha 0,14. Se a imagem nova não carregar, `hasArt` é falso e o renderer volta às opacidades originais (0,62 e 0,76), preservando a aparência e o funcionamento anteriores.

### 3.2 Carregamento

As vistas são carregadas sob demanda: sala atual e destinos de portas conectadas. O `Image` recebe `decoding = 'async'`; após definir `src`, o renderer tenta `decode()` e registra estado de carregamento/erro. A Computaflor é um asset compartilhado de pequeno porte e é carregada no construtor.

Não foi introduzido `OffscreenCanvas`, `ImageBitmap` ou worker. A etapa adiciona um desenho de imagem pré-calculada por camada ativa, não uma cadeia de filtros ou geometria complexa recalculada. Uma transferência de canvas/worker não seria justificada sem medição que mostre gargalo real.

### 3.3 Computaflor

O asset mestre foi gerado isoladamente e convertido em três representações:

- `source/computaflor_master_rgba.png`: arquivo de origem em 1122 × 1402 RGBA;
- `checkpoints/computaflor.webp`: master de trabalho em 640 × 799 RGBA;
- `runtime/computaflor_98x123.webp`: derivado de runtime em 98 × 123 RGBA.

O canal alfa foi inspecionado diretamente; os cantos têm alpha 0 e o canal apresenta valores de 0 a 255. O derivado de runtime é desenhado em tamanho nativo, ancorado no centro inferior da estrutura, com base em y=820 (topo do terreno contínuo). O checkpoint lógico continua usando os dados existentes em `world.checkpoints`; não foram acrescentados nem movidos checkpoints.

## 4. Pesquisa técnica e decisões

### Canvas e imagens

- A documentação MDN de `HTMLImageElement.decode()` explica que a promessa se resolve depois do download e decodificação e que definir `src` inicia o carregamento. A implementação define `src`, solicita `decode()` e mantém a imagem original como fallback. Isso reduz a chance de o primeiro quadro pagar o custo de decodificação sem bloquear o jogo.
- A documentação MDN de otimização de Canvas recomenda pré-renderizar trabalho repetido, evitar redimensionamento contínuo em `drawImage`, preferir coordenadas inteiras e agrupar operações quando adequado. Por isso, os novos fundos foram pré-dimensionados para 1286 × 724 e a chamada usa a dimensão nativa; x/y são arredondados.
- `OffscreenCanvas` pode transferir trabalho de renderização para um worker, mas é uma arquitetura mais ampla. O custo novo aqui é um desenho de bitmap já preparado por cena, de modo que a implementação não adiciona worker nem ciclo de vida de `ImageBitmap` sem evidência de necessidade.
- `imageSmoothingEnabled` controla o suavizamento das imagens ampliadas no Canvas. Para pinturas digitais e assets pintados, o contexto agora explicita `true`, e o CSS do canvas passou de `image-rendering: pixelated` para `auto`. Isso se alinha à direção artística aprovada de pintura atmosférica; não se trata de uma certificação visual para todos os monitores.
- WebP foi escolhido para as imagens derivadas por oferecer compressão com e sem perdas, transparência e suporte amplo nos navegadores atuais. O fallback de carregamento é o fundo legado e o marcador procedural; a compatibilidade em navegadores específicos ainda precisa ser testada no playtest final.

### Legibilidade e acessibilidade visual

A WCAG 2.2, critério 1.4.11, define contraste mínimo de 3:1 para informação gráfica necessária à compreensão e componentes de interface. As diretrizes de acessibilidade para jogos também recomendam separar HUD/texto do fundo por bases opacas, contornos ou sombras. O jogo já usa painéis escuros para HUD e mensagens; as novas vistas continuam atrás de entidades e interface. O relatório não declara conformidade WCAG: a razão de contraste em contexto, os efeitos de oclusão e a legibilidade do combate ainda precisam ser medidos em navegador e monitor real.

## 4.1 Revisão de eficácia do prompt v1.2

A v1.2 foi eficaz em preservar escopo, hierarquia de fontes e separação entre conceito e asset final. A principal lacuna operacional era pedir cobertura de cinco telas sem definir um intermediário seguro para pinturas 16:9 que não cobriam a sala. Também faltavam dimensões fechadas de runtime, estratégia explícita de fallback, política de carregamento/decodificação e uma taxonomia que separasse teste automatizado de navegador e playtest. A versão 2.0 fecha essas lacunas sem abandonar os limites originais. A análise detalhada está em `REVISAO_EFICACIA_PROMPT_v1_2.md`.

## 5. Estratégia de teste

Executar no diretório `Brumaflor_Ecos/`:

```bash
for t in test-*.mjs; do node "$t" || exit 1; done
```

Ambiente dos testes: Node.js v22.16.0; Python 3.13.5. O `run_game.py` passou por compilação (`py_compile`) e um smoke test HTTP local respondeu 200 para `index.html`, `src/main.js`, uma vista WebP e a Computaflor runtime.

Resultados desta entrega:

- `test-assets.mjs` — PASS;
- `test-player.mjs` — PASS;
- `test-renderer.mjs` — PASS;
- `test-save.mjs` — PASS;
- `test-systems.mjs` — PASS;
- `test-world.mjs` — PASS;
- `test-art-v2.mjs` — PASS.

O novo teste confirma que as seis vistas são carregadas sob demanda, que os quatro biomas sem associação continuam sem arte nova, que as vistas e a Computaflor são desenhadas em dimensão nativa e que a Computaflor é chamada nos checkpoints existentes. O teste de renderer original percorre as dez salas.

## 6. Limitações e pendências reais

1. A captura automatizada em Chromium headless não concluiu neste ambiente; houve timeout durante a inicialização. O smoke test HTTP confirma que o servidor entrega os módulos e os novos WebPs, mas isso não substitui a execução/inspeção visual no navegador. Portanto, não há captura real de navegador nesta entrega.
2. Os testes de renderer são testes simulados com `Image` e contexto Canvas substituídos; comprovam fluxo de chamada e ausência de exceções, não fidelidade rasterizada, FPS ou performance real.
3. As seis pinturas são vistas de profundidade, não cinco painéis contínuos para cobrir 4.800 unidades. A produção de painéis contínuos e camadas verdadeiramente independentes continua pendente.
4. Não foram produzidos tilesets modulares com cantos/transições, spritesheets dedicados para 13 inimigos/3 chefes, novas poses do protagonista ou efeitos animados com alfa.
5. A Computaflor está integrada visualmente, mas requer playtest para avaliar sua escala, legibilidade e se não oculta entidades ou pistas.
6. É necessário percorrer início/meio/fim das dez salas em Firefox/Chromium desktop e Safari/iPhone, avaliando paralaxe, HUD, combate, portas, plataformas, projéteis e inimigos.
7. Não foram medidos FPS, memória gráfica ou latência de troca de sala em hardware de usuário.

## 7. Critério de conclusão honesto

A integração seletiva dos assets, a Computaflor, a organização e os testes automatizados estão implementados. A etapa **não** deve ser marcada como arte final de produção até que a validação em navegador e o playtest sejam feitos, e até que se decida produzir os painéis contínuos e os tilesets/entidades ausentes.

## 8. Referências consultadas

- MDN — [HTMLImageElement.decode()](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/decode)
- MDN — [Otimizando Canvas (pt-BR)](https://developer.mozilla.org/pt-BR/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)
- MDN — [CanvasRenderingContext2D.drawImage()](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/drawImage)
- MDN — [CanvasRenderingContext2D.imageSmoothingEnabled](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled)
- MDN — [OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas)
- MDN — [Formatos de imagem para a Web](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types)
- W3C — [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- Game Accessibility Guidelines — [Provide high contrast between text/UI and background](https://gameaccessibilityguidelines.com/provide-high-contrast-between-text-ui-and-background/)
