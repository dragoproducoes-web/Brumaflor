# Relatório técnico — Brumaflor 7.1

## Base e integridade

- Base: arquivo integral `BRUMAFLOR_7_0.zip`.
- SHA-256 da base 7.0 verificado antes da extração: `10b5bf121a4aec6126b5ff71377c2ea6bcab26368380197bf49424f08317174e`.
- Implementação realizada em nova cópia; o ZIP original 7.0 não foi sobrescrito.
- Assets e diretórios originais foram preservados.

## Decisões técnicas

### Plataformas
A descida usa a referência da plataforma de apoio do frame anterior, exige jogador grounded e a combinação de mira para baixo + tiro. A plataforma de origem é ignorada temporariamente apenas no canal de colisão do jogador. Superfícies horizontais continuam sustentando pousos por cima. Os canais de projéteis e inimigos não foram desativados.

### HUD
HP/armadura são mostrados em quadrados. O preenchimento da barra de energia é calculado diretamente a partir de `player.energy` e desenhado com Canvas gradients e formas vetoriais. Os painéis superiores foram reduzidos; o minimapa foi movido/compactado para o canto inferior direito e recebe controle dedicado H.

### Pulso dos Jardins
Foi extraída a função `getTimingDeviceState(puzzle, device)`, compartilhada pela validação de interação e pelo renderizador. Ela calcula fase normalizada, janela válida e progresso. O arco do nó, o marcador móvel e as pétalas utilizam esse mesmo estado. Um pulso complementar percorre visualmente os quatro nós.

### Circuitos A/B/C
`World.randomizeCircuitTargets()` usa padrões binários válidos, evita combinações degeneradas e impede repetição do padrão anterior por puzzle quando o armazenamento local está disponível. Também impede duplicação entre os três circuitos da mesma campanha. A pista é atualizada para refletir os terminais ativos/inativos. O alvo é salvo para que load não altere a solução.

### Computaflor
O novo módulo `src/computaflor.js` separa a consulta de destinos, a viagem e a seleção do retorno. Apenas salas visitadas são destinos válidos. A viagem não muda o spawn de retorno. A seleção manual grava a Computaflor escolhida e ativa uma trava contra substituição automática posterior. A migração de save mantém o comportamento anterior quando o jogador ainda não selecionou manualmente um retorno.

### Save
Schema 11 adiciona `target` aos registros de puzzles de circuito e `returnCheckpointLocked` ao estado do jogador. Saves anteriores são tolerados: alvo ausente mantém o padrão inicial compatível e trava ausente é tratada como `false`.

## Arquivos centrais alterados

- `src/player.js`
- `src/input.js`
- `src/world.js`
- `src/renderer.js`
- `src/computaflor.js` (novo)
- `src/save.js`
- `src/main.js`
- `index.html`

Foram adicionados testes para descida, H, randomização, timing do puzzle, viagem/retorno e persistência.

## Pesquisa aplicada

- A literatura de HUD não aponta uma disposição universalmente superior; a apresentação depende da informação e da tarefa. Isso orientou a separação em grupos compactos, sem retirar informações de vida, arma, munição ou navegação.
- Estudos de game feedback apoiam respostas perceptíveis e coerentes entre ação, estado e retorno visual; isso orientou o arco, as pétalas e o pulso do puzzle.
- Trabalhos sobre menus e Metroidvania orientaram a redução de redundância de navegação e o uso de pontos de viagem dentro da rede de biomas já visitados.

## Limitação conhecida

Foi tentada inspeção por Chromium headless para captura da tela inicial, mas o processo não concluiu a inicialização dentro do limite de execução e emitiu falhas de conexão D-Bus. Nenhuma captura visual válida foi produzida. Portanto, não se declara playtest visual ou humano concluído. O renderer foi coberto pelos testes de integração existentes, incluindo desenho nos dez biomas e na arena final.
