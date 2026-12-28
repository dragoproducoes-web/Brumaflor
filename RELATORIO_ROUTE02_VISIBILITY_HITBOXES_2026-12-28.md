# Relatório — visibilidade da nave/HUD e hitboxes de Lari

**Data:** 28 de dezembro de 2026  
**Repositório:** `dragoproducoes-web/Brumaflor`  
**Branch:** `fix/route02-screen-space-visibility-hitboxes`  
**Base auditada:** `821277f14eeb2252fecf4b5d65a47f90a409f86b`

## Causas confirmadas

### Hitboxes de Lari

As caixas de colisão eram placeholders menores e deslocados em relação à arte:
- Braços: 57 px à direita e aproximadamente 12 px abaixo, com caixa 86×92 para polígonos visíveis de 88×94.
- Núcleo: caixa 88×88, 5 px à direita/abaixo do anel de 98 px de diâmetro.
- Cabeça: caixa iniciava 51 px abaixo da ponta da coroa e não cobria toda a extensão inferior do rosto.

O pivô de desenho da cabeça também dependia do centro da hitbox. A correção separa esse pivô da área de colisão, mantendo a cabeça no mesmo lugar ao ampliar a hitbox para cobrir a coroa e o rosto.

### Nave e HUD

O renderer desenhava cenário/parallax e objetos de combate antes de desenhar os elementos fixos de tela, mas não restabelecia explicitamente a transformação e o estado de pintura do Canvas 2D antes da camada final. A correção restabelece a transformação identidade no canvas lógico 960×540, opacidade 1, composição source-over, filtro/sombra neutros e linha contínua antes de desenhar nave, escoltas e HUD.

## Arquivos alterados

- `src/space/space-route-02-engine.js`: sincronização de caixas de colisão da cabeça, núcleo e braços com a geometria renderizada e a oscilação temporal dos braços.
- `src/space/space-route-02-renderer.js`: pivô artístico da cabeça desacoplado da hitbox e restauração do estado screen-space antes da nave/HUD.
- `test-space-route-02-boss-arms-and-ship.mjs`: regressões geométricas e do pivô da cabeça.
- `test-space-route-02-final-screen-layer-visibility.mjs`: renderizações em 10 posições entre a primeira forma, corredor de nano-losangos, portão final, entrada de Lari e aproximação de Fäng.
- `.github/workflows/node-tests.yml` e `.github/workflows/pages.yml`: execução focada no CI e deploy isolado do preview.

## Limite de validação

O CI automatizado pode provar que as chamadas de desenho, a transformação e o estado Canvas estão preservados nos pontos de teste. Isso não substitui o playtest visual no Safari/iPhone. A confirmação final da aparência no aparelho continua sendo necessária.
