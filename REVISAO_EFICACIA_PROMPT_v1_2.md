# Revisão de eficácia — Prompt-Mestre v1.2

## Síntese

A versão 1.2 é forte em preservação de escopo e hierarquia de fontes. Ela identifica corretamente o maior risco do trabalho: tratar imagens conceituais como assets de gameplay e, com isso, quebrar colisões, legibilidade ou identidade do jogo. O prompt também acerta ao exigir auditoria antes de substituição, manter o ZIP original recuperável e separar “confirmado”, “conceito”, “proposta” e “integrado e testado”.

O principal problema não era a direção artística, mas a distância entre intenção e especificação executável. O texto pedia continuidade de cinco telas e camadas 2.5D, mas as imagens entregues eram pinturas 16:9 isoladas; a versão 1.2 corretamente proibia esticá-las, porém não definia um produto intermediário seguro nem um procedimento verificável para lidar com esse descompasso. A implementação v2 resolve esse ponto com vistas atmosféricas não repetidas, e marca explicitamente que elas não são panoramas de cinco telas.

## Pontos fortes mantidos

1. **Hierarquia de fontes:** o código é fonte de verdade para salas, geometria, colisões e comportamento.
2. **Não regressão:** a arte não pode modificar física, hitboxes, checkpoints, IA ou progressão.
3. **Classificação epistemológica:** conceito não vira fato só por estar em uma prancha.
4. **Segurança de assets:** proibição de usar pranchas multielementos como spritesheets/atlases sem inspeção.
5. **Critério de qualidade:** qualidade visual não compensa quebra do jogo.

## Lacunas identificadas e corrigidas na v2.0

| Lacuna na v1.2 | Risco prático | Correção incorporada |
|---|---|---|
| “Cinco telas” descritas sem formato intermediário seguro para imagens 16:9 | Desenvolvedor esticar, repetir ou recortar de modo destrutivo | Definição explícita de vista atmosférica não repetida como integração intermediária; exigir painéis contínuos reais para conclusão final |
| Sem dimensões de runtime fechadas para os novos derivados | Redimensionamento e custo de renderização inconsistentes | Derivados de 1286 × 724, desenhados em tamanho nativo |
| Sem estratégia de carregamento e decodificação | Pop-in ou decodificação no primeiro quadro visível | `decoding = 'async'`, `decode()` após `src`, estado de erro e pré-carregamento da sala atual/adjacentes |
| Fallback não especificado com critério de opacidade | Fundo original poderia ficar apagado quando uma imagem nova falhasse | Restauração das opacidades originais se a vista não estiver carregada |
| “Validar visualmente” sem separar teste de código, captura e playtest | Relatório poderia chamar mock de inspeção visual | Estados separados: integrado, testado automaticamente, testado em navegador e playtested |
| Sem orçamento ou justificativa para worker/OffscreenCanvas | Complexidade prematura e memória gráfica extra | Regra de medir primeiro; evitar worker quando só há desenho de bitmap pré-calculado |
| Sem critério concreto de alfa | Fundo quadriculado poderia ser aceito como transparência | Exigir canal alfa real e inspeção de valores/cantos |
| Sem método de revisão de contraste das vistas | Arte poderia competir com player, projéteis, portas e HUD | Incluir WCAG 2.2 SC 1.4.11 como referência de avaliação gráfica, sem declarar certificação automática |
| Ausência de especificação para identidade da Computaflor | Checkpoint ficaria com marcador procedural ou recorte improvisado | Master isolado com RGBA, dimensões, pivô e âncora documentados; lógica preservada |

## Resultado da pesquisa técnica aplicada

- **Carregamento/decodificação:** MDN documenta que `decode()` resolve após o download e decodificação e que a atribuição de `src` inicia o carregamento. A v2 chama `src` e `decode()` sem bloquear o loop de jogo.
- **Canvas:** as recomendações MDN apontam pré-renderização de operações repetidas, coordenadas inteiras e evitar redimensionamento contínuo em `drawImage()`. Os novos fundos foram pré-dimensionados para a resolução de apresentação e desenhados sem escala por quadro.
- **WebP:** o formato suporta compressão com e sem perdas e transparência; é adequado para pinturas e para o sprite com alfa. O master de transparência continua preservado em PNG/RGBA.
- **OffscreenCanvas:** sua execução em worker é útil quando o trabalho de renderização é pesado. Não foi adicionada à implementação atual porque o número de operações novas não justifica o custo arquitetural sem medição.
- **Legibilidade:** a WCAG 2.2 SC 1.4.11 estabelece 3:1 para informação gráfica significativa e componentes de interface. Isso orienta o playtest, mas não substitui medição em navegador e monitor real.

## Conclusão

A v1.2 é um bom documento de direção e preservação. A v2.0 torna a intenção mais executável: determina os formatos intermediários, o comportamento de carregamento, as dimensões de apresentação, o fallback, os estados de validação e o que ainda impede declarar a etapa concluída. A aplicação de rigor de nível avançado está na rastreabilidade e na possibilidade de refutar cada afirmação por teste — não em adjetivos ou em alegar titulação.

## Referências

- MDN, `HTMLImageElement.decode()`: https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/decode
- MDN, otimização de Canvas: https://developer.mozilla.org/pt-BR/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas
- MDN, `drawImage()`: https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/drawImage
- MDN, formatos de imagem: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types
- RFC 9649, WebP Image Format: https://www.rfc-editor.org/rfc/rfc9649.html
- MDN, `OffscreenCanvas`: https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas
- W3C, WCAG 2.2: https://www.w3.org/TR/WCAG22/
- Game Accessibility Guidelines: https://gameaccessibilityguidelines.com/provide-high-contrast-between-text-ui-and-background/
