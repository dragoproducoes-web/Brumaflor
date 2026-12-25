# Relatório de revisão — Brumaflor 8.0 / Rota 02

## Base
Pacote recebido: `BRUMAFLOR_8_0_ROTA_02_HUD_ARTE.zip`.
O ZIP foi validado (`unzip -t`) e extraído em cópia de trabalho isolada. A campanha principal e os sistemas não relacionados à Rota 02 foram preservados.

## Problemas identificados no código
- Os ambientes eram selecionados por uma condição exclusiva do segmento atual; a troca era abrupta na fronteira.
- Asteroides e destroços usavam uma banda aleatória dependente de `floor(progress / intervalo)`, fazendo objetos mudarem de posição/conjunto de forma descontínua.
- A camada de singularidade continuava desenhada com força atrás de Lari durante a luta, competindo com a arte do chefe.
- O HUD mostrava o nome abreviado da arma e munição, mas não comunicava claramente o arsenal desbloqueado nem a prontidão da Ruptura.
- A progressão dependia de drops aleatórios/segredos para o jogador encontrar armas secundárias. A troca só percorre armas desbloqueadas; no começo, há apenas o Canhão Vetorial, portanto pressionar a tecla não produz mudança perceptível.

## Alterações
1. Ambientes passam a ser desenhados com pesos de transição por distância, com 920 unidades de sobreposição.
2. O bioma seguinte começa a aparecer antes da fronteira e o anterior continua visível enquanto se afasta.
3. Asteroides e destroços usam parâmetros determinísticos estáveis e movimento contínuo, sem re-sortear toda a população em bandas curtas.
4. O panorama distante e as estrelas continuam com velocidades independentes; camadas de ambiente usam a progressão da câmera como referência.
5. Durante a luta de Lari, a singularidade de fundo é reduzida para não cobrir a silhueta e os detalhes do chefe.
6. O chefe informa se está preparando um ataque ou se uma parte está exposta; a parte/núcleo vulnerável recebe destaque adicional.
7. O HUD mostra nome completo da arma, munição, posição no arsenal e comando `L` para trocar.
8. O indicador de energia passa a dizer `RUPTURA [B]` quando a energia atinge 100%; a barra continua mostrando a carga.
9. A rota agora oferece caches determinísticos: Matriz Dispersora antes do cinturão, Lança de Fase no data center e Míssil Guiado no cemitério de destroços. Cada cache dá munição, desbloqueia e equipa a arma ao coletar.
10. A troca de arma gera evento de feedback visual.
11. Foram adicionados testes para o cache, desbloqueio, munição, autoequipamento, troca e crossfade.

## Validação
- Suíte integral: **155/155 arquivos de teste aprovados**.
- `node --check` passou para os módulos da missão alterados.
- `unzip -t` do pacote de origem passou.
- A inspeção visual em navegador e o playtest humano não foram realizados nesta sessão; portanto não declaro aprovação visual final.

## Limitações mantidas
- A nave continua desenhada proceduralmente; `ship-spritesheet.svg` ainda não está integrada ao renderer.
- Os atlases conceituais não são backgrounds finais separados por bioma.
- A transição ambiental agora é gradual, mas a próxima etapa ideal é trocar gradualmente para artes pintadas individuais e camadas de profundidade dedicadas.
- A Ruptura Vetorial já tem ativação/encadeamento lógico e efeitos; ainda falta uma linha gráfica ligando visualmente cada alvo na sequência.
- Upgrades de nível das armas foram deixados de fora para não alterar o balanceamento sem playtest.

## Arquivos principais alterados
- `src/space/space-route-02-renderer.js`
- `src/space/space-route-02-engine.js`
- `test-space-route-02-renderer.mjs`
- `test-space-route-02-weapon-caches.mjs` (novo)
- `MELHORIAS_30_ROTA_02.md`

## Próximo gate recomendado
Abrir a missão em navegador e testar, nesta ordem: transição Terra/cinturão, aproximação do data center, coleta e troca das três armas, prontidão/ativação da Ruptura, entrada de Lari e legibilidade das partes vulneráveis.
