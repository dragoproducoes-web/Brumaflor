# Relatório técnico — Brumaflor 8.5

## Escopo
Correção do desaparecimento da nave na Travessia Vetorial e inclusão de dash cardinal por duplo toque nos quatro direcionais.

## Investigação e causa técnica
Na versão 8.4, `drawShip()` era chamado dentro da camada que aplica `clip()` e transformação de zoom à cena inteira. Isso acoplava a representação do jogador às mesmas condições gráficas usadas para cenários, partículas, inimigos e efeitos de transição. Além disso, o caminho procedural de fallback não redefinia explicitamente alpha e composição do contexto. O sintoma relatado ocorria em pontos específicos da rota, quando a nave e o restante da simulação continuavam ativos.

A correção remove essa dependência: a nave é desenhada após a restauração da camada transformada, em coordenadas lógicas fixas de tela, antes do HUD. O desenho começa com alpha 1 e composição `source-over`; o atlas só é usado se estiver realmente carregado e tiver dimensões válidas. Caso contrário, o desenho procedural é mantido. Essa mudança elimina o acoplamento da nave ao recorte/zoom do mundo. A causa exata do estado transitório que acionava o desaparecimento em cada encontro não foi reproduzida visualmente em navegador neste ambiente; por isso o relatório distingue a vulnerabilidade de renderização encontrada da reprodução visual original.

## Dash implementado
- Duplo toque em A/D/W/S dentro de 280 ms.
- Dash cardinal no sentido do segundo toque.
- Shift preservado.
- Distância 112 unidades; custo 18 de energia; cooldown 0,82 s; invulnerabilidade e varredura de colisão preservadas.
- Limites laterais e verticais do playfield respeitados.
- Rastro separado atrás da nave; corpo não é ocultado durante o dash.

## Arquivos modificados
- `src/input.js`
- `src/space/space-route-02.js`
- `src/space/space-route-02-engine.js`
- `src/space/space-route-02-renderer.js`

## Arquivos adicionados
- `test-space-route-02-ship-visibility-and-directional-dash.mjs`
- `PROMPT_BRUMAFLOR_8_5_NAVE_VISIVEL_DASH_DIRECIONAL.md`
- `CHANGELOG_BRUMAFLOR_8_5.md`
- `RELATORIO_BRUMAFLOR_8_5.md`
- `docs/superpowers/specs/2026-12-11-nave-visivel-dash-direcional-design.md`
- `docs/superpowers/plans/2026-12-11-spacecraft-persistent-visibility-directional-dash.md`

## Auditoria Superpowers
Skills usadas: systematic-debugging, brainstorming (escopo fechado pelo pedido), writing-plans, test-driven-development, executing-plans, requesting-code-review (autorrevisão por ausência de ferramenta de subagente) e verification-before-completion.

O teste de regressão foi executado antes da implementação e falhou no contrato de renderização esperado. Após a implementação, o mesmo teste passou. A auditoria foi feita no mesmo contexto, sem revisor independente; isso é uma limitação explícita, não uma revisão externa.

## Limitações
- Não foi possível concluir um teste visual automatizado de navegador nesta execução. A versão anterior também tinha limitação de browser headless no ambiente. A validação final da aparência e do desaparecimento nos dois pontos relatados ainda requer teste humano no navegador.
- A suíte automatizada valida o contrato de renderização e o movimento/direção do dash, mas não substitui a inspeção visual da sequência completa.

## Verificação final (11/12/2026)
- `node --check` em 73 arquivos JavaScript de `src`: concluído sem erros.
- 167 arquivos `test-*.mjs` executados: 172 linhas de aprovação, zero falhas.
- Teste novo cobre a classe `Input` real com eventos sintéticos, os quatro sentidos, toque simples, segundo toque fora da janela, consumo de energia, cooldown, limites e contratos de renderização.
- Comparação com a base 8.4: quatro arquivos de código-fonte modificados; os demais arquivos originais foram preservados.
- Revisão manual separada dos quatro diffs de produção: sem alterações em arte, armas, progressão ou regras de Lari. Nenhum subagente revisor estava disponível.
