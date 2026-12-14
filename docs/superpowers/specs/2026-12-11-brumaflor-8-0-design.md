# Brumaflor 8.0 — Design de expansão multimodal

**Estado:** escopo autorizado pelo pedido do usuário e pelo prompt mestre anexado.  
**Base imutável:** Brumaflor 7.1.  
**Objetivo:** ampliar a engine própria sem substituir o jogo já aprovado, permitindo criar novos estágios com perspectiva, física, câmera e mecânicas distintas dentro da mesma campanha.

## Intenção

Brumaflor 8.0 deve ser uma expansão de infraestrutura, não uma nova campanha pronta. O resultado deve continuar abrindo no navegador e iniciar no modo plataforma lateral atual. Novos estágios serão descritos e construídos depois, usando um runtime de modalidades, tilemaps visuais em camadas, câmera com zoom e módulos de mecânicas independentes.

A principal inspiração de design retirada de *Mischief Makers* é a interação expressiva com objetos — agarrar, manipular/sacudir, transformar o estado e arremessar — não seus assets, personagens ou implementação. Os novos elementos devem adotar a identidade pictórica e atmosférica de Brumaflor.

## Estado atual verificado

A 7.1 usa JavaScript ES modules sem framework ou bundler, Canvas 2D, resolução lógica de 960×540, salas principais de 4800×900 e tiles de referência de 48 px. Há 20 módulos em `src/`, 121 arquivos de assets e 110 scripts de teste.

A suíte oficial `./TESTAR_BRUMAFLOR.sh` passou com 110/110 arquivos; `node --test test-*.mjs` também passou com 110/110; todos os 20 módulos passaram em `node --check`. A base mantém dez biomas principais e a arena final oculta.

A câmera atual é essencialmente translacional. O renderizador já tem backgrounds, parallax, silhuetas e foreground, mas não possui um sistema genérico de tilemaps multicamada com chunks e ordenação de profundidade declarativa. `main.js` atualiza diretamente um único `Player` e um único `World`; `Player.update()` implementa física de plataforma lateral. `Input` tem bindings globais remapeáveis, sem perfis de modalidade. O save atual usa versão 11.

## Objetivos

1. Registrar e executar modalidades de estágio por contratos explícitos de ciclo de vida.
2. Preservar o modo plataforma por meio de um adaptador de compatibilidade; a ausência de configuração multimodal mantém o caminho legado.
3. Separar modalidade, arquétipo de estágio e mecânicas combináveis.
4. Criar camadas visuais de profundidade e tilemaps independentes de colisão.
5. Introduzir câmera configurável com zoom, transformação de coordenadas reversível e HUD não escalado.
6. Criar interação configurável com objetos (agarrar, segurar, sacudir/carregar energia, soltar/arremessar, colisão e efeitos).
7. Preparar modalidades top-down, jetpack, veículos top-down/laterais e naves laterais/verticais, cada uma com física própria.
8. Preparar arquétipos combináveis: arenas colossais, fuga/alta velocidade, desafios curtos, exploração e puzzles complexos.
9. Integrar transições, controles contextuais, save e progressão sem criar campanhas desconectadas.
10. Manter os testes da 7.1 e adicionar regressão para os sistemas novos.

## Não objetivos da 8.0

- Não criar os níveis definitivos que o usuário ainda vai conceber.
- Não substituir os dez biomas nem reorganizar a campanha atual.
- Não converter o projeto para 3D convencional.
- Não migrar para WebGL/Three.js sem prova de insuficiência do Canvas 2D.
- Não copiar código, arte, música, sprites, mapas ou layouts de *Mischief Makers* ou outros jogos citados.
- Não reconstruir os módulos existentes para encaixar uma abstração teórica.

## Antiobjetivos

- Regressão do modo plataforma, armas, inimigos, chefes, puzzles, mapa, Computaflor, saves ou controles.
- Física genérica compartilhada por modalidades incompatíveis.
- Um único `main.js` ou `renderer.js` ainda maior com condicionais por modalidade.
- Camadas visuais gerando colisões implicitamente.
- Zoom dessincronizando mira, mouse, projéteis, interação ou HUD.
- Modalidades que existam apenas como nomes registrados ou telas estáticas.
- Protótipos de QA apresentados como estágios definitivos.
- Alegar playtest visual sem navegador efetivamente inspecionado.

## Abordagens consideradas

### A. Evoluir a engine Canvas 2D atual por módulos aditivos — escolhida

Criar módulos novos para registro/runtime de estágios, camadas/tilemaps, transformações de câmera, manipulação de objetos e controladores de modalidade. Adaptar o loop principal na menor superfície possível e manter o modo plataforma no caminho legado.

**Vantagens:** máxima compatibilidade com a 7.1; não adiciona dependências; preserva a execução web; permite testar e integrar gradualmente; aproveita colisões, assets, áudio, progressão e save existentes.

**Custo:** efeitos visuais 2.5D devem ser simulados em Canvas 2D; algumas cenas colossais podem exigir otimização e uma estrutura de render pass mais explícita.

### B. Migrar o renderizador para WebGL/Three.js

**Vantagens:** profundidade geométrica e efeitos 3D nativos mais flexíveis.

**Desvantagens:** mudança de renderização, assets, câmera e compatibilidade; risco elevado para as dez regiões aprovadas; novas dependências e novo conjunto de testes. Rejeitada nesta etapa porque o requisito é 2.5D e não há prova de que Canvas 2D seja insuficiente.

### C. Criar engines independentes por modalidade

**Vantagens:** isolação local das físicas.

**Desvantagens:** duplicação de transições, câmera, input, save, recursos e integração com a campanha; risco de virar um conjunto de minijogos desconectados. Rejeitada.

## Arquitetura escolhida

### Camada de campanha

Continua proprietária de progresso global, mapa, biomas, relays/núcleos, inventário persistente, Computaflor, checkpoints, recompensas e save.

### Stage Registry / Stage Runtime

Um registro valida e resolve definições de estágio. Um runtime controla `prepare → enter → update → render → pause/resume → serialize/restore → exit/dispose`, garantindo que apenas um modo esteja ativo. A troca deve ser transacional e recuperável. O caminho tradicional é mantido por um adaptador que delega ao sistema legado em vez de reimplementar sua física.

### Modalidades

Cada modalidade tem física, movimentação, colisão e câmera apropriadas. Serviços compartilhados podem incluir input, áudio, assets, efeitos, HUD base, save e progressão; as físicas não devem ser artificialmente unificadas.

Modalidades planejadas: `platformer`, `topdown`, `jetpack`, `vehicle-topdown`, `vehicle-side`, `ship-side`, `ship-topdown`.

### Arquétipos

Arquétipos são regras de estágio combináveis com modalidades: `boss-arena`, `escape`, `time-trial`, `precision`, `short-action`, `puzzle-chamber`, `exploration`, `survival`, `chase` e `wave-combat`.

### Camada visual

Tilemaps e layers são apresentação; colisão permanece em perfis/canais físicos independentes. Camadas podem ter atlas, dimensão, origem, parallax, profundidade, opacidade, repetição, animação, culling, chunking e oclusão. O renderer atual é preservado e ganha uma pipeline aditiva.

### Câmera

Manter a semântica antiga de posição/top-left quando `zoom=1`. Adicionar estado de zoom, perfis, limites, transições e helpers `worldToScreen`/`screenToWorld`. O HUD permanece em espaço de tela. Input de mouse deve ser convertido pela mesma transformação usada para renderizar.

### Interação

Um sistema por capacidades e estados gerencia objetos: agarrar, segurar, sacudir, carregar energia, soltar/arremessar, colisões, rebotes e consequências configuráveis. Nem todo objeto/inimigo suporta todas as ações.

### Save

Manter a leitura de saves antigos (schema 11). Novos campos são opcionais e passam por migração explícita. Persistir somente dados serializáveis de progresso/estágio; não gravar referências de runtime, contextos, canvases ou classes.

## Decisões técnicas do implementador

- Sem dependências novas por padrão.
- Usar JavaScript ES modules e o estilo de testes standalone da 7.1.
- Criar cenários de QA isolados; não inserir níveis novos na campanha enquanto o design desses níveis não existir.
- Usar renderer/procedural test geometry somente nos cenários de QA, identificados como tais.
- Dividir o trabalho em subprojetos: runtime e compatibilidade; renderização/câmera; interação; modalidades e arquétipos; integração e entrega.
- Cada subprojeto deve terminar com ciclo RED→GREEN, suíte antiga e verificação de sintaxe.

## Questões deixadas ao implementador

- Escolher assinaturas internas simples que se ajustem às APIs observadas.
- Definir caches/chunks apenas onde os testes ou medições demonstrem benefício.
- Definir limites físicos e perfis padrão conservadores para os protótipos de QA.
- Só avançar o schema do save se os novos dados persistentes exigirem isso; preservar schema 11 como entrada de migração.
