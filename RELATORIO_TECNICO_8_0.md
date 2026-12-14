# Relatório técnico — Brumaflor 8.0

## 1. Escopo

A versão foi construída sobre o pacote integral BRUMAFLOR 7.1, em cópia/branch independente. A intenção é preservar a campanha plataforma como entrada padrão e entregar infraestrutura reutilizável para estágios com câmeras, físicas e objetivos diferentes.

A ROM de *Mischief Makers (USA) (Rev 1)* foi usada apenas como referência conceitual para o padrão de interação agarrar–sacudir–arremessar. Nenhum código executável, sprite, arte, cenário, música ou personagem da ROM foi incorporado.

## 2. Baseline 7.1 conferido

- 350 arquivos no pacote recebido.
- 20 módulos JavaScript originais.
- 110 arquivos de teste.
- 121 assets no inventário de base.
- Resolução lógica de 960 × 540.
- Save schema 11.
- `./TESTAR_BRUMAFLOR.sh`: 110/110 arquivos de teste aprovados.
- `node --check` nos módulos JavaScript originais: aprovado.

A 7.1 já possuía câmera lateral, backgrounds/parallax e foregrounds específicos. Não possuía o novo esquema declarativo de tilemaps multicamadas, o registry/runtime multimodal, zoom cinematográfico, nem controladores de física independentes para os novos tipos de estágio.

A tentativa registrada no relatório da 7.1 de inicializar Chromium headless já havia falhado no ambiente por problema de inicialização. Não foi alegado playtest visual humano.

## 3. Arquitetura adicionada

### 3.1. Runtime de estágios

Em `src/stages/`:

- `stage-schema.js`: valida modalidade, arquétipo, limites, câmera, zoom events, layers, tilemaps e objetos interativos.
- `stage-registry.js`: registry explícito de fábricas de modalidade.
- `stage-runtime.js`: ciclo de vida único, transições, pause/resume, snapshots JSON-safe e tentativa de rollback em falha de inicialização.
- `platformer-adapter.js`: adaptador que delega para hooks da plataforma legada; não recria Player, World ou Renderer.
- `register-builtin-modes.js`: registra as sete modalidades suportadas.
- `stage-result.js`: normalização de resultados, progresso por estágio e recompensas de primeira conclusão idempotentes.
- `stage-lab.js`: laboratório QA isolado da campanha e do save global.
- `stage-camera.js`: perfil de câmera de estágio, eventos nomeados de zoom, retorno ao zoom-base e snapshot.
- `stage-rendering.js`: separa renderização QA de renderização de produção e encaminha a cena de produção pelo renderer de camadas.

### 3.2. Renderização e câmera

Em `src/render/`:

- `layer-schema.js`: esquema de papéis e tilemaps declarativos.
- `tilemap.js`: desenho por tiles, atlas, parallax e culling de viewport.
- `layer-stack.js`: ordenação e separação de layers atrás/diante dos atores.
- `chunk-cache.js`: cache LRU limitado por quantidade/pixels e fallback para desenho direto.

O `Renderer` oferece `drawStageLayers()` e `drawStageScene()`. O segundo desenha layers de fundo, executa o callback de conteúdo do estágio sob a transformação da câmera e desenha layers de foreground/oclusão depois. Os modos usam `renderStageContent()` para que stages de produção chamem o renderer específico sem serem interceptados pelo renderer geométrico QA. O callback de produção recebe o contexto Canvas 2D já transformado. O schema rejeita profiles de câmera desconhecidos, câmeras fixas/trilhos incompletos, layers inválidas e IDs duplicados.

Layers visuais não geram colisões. A colisão continua sendo definida pelos dados físicos da modalidade/estágio.

A câmera adiciona perfis (`follow`, `look-ahead`, `fixed`, `rail`, `arena`, `topdown`, `vehicle`, `space`, `cinematic`), zoom suavizado e conversão tela/mundo. Na campanha antiga, o zoom permanece em 1.0 quando não há configuração especial. A mira por mouse utiliza transformação inversa.

Para usar atlas tilemap em um estágio de produção, `getStageAssets(stageId)` deve fornecer um objeto indexado por `atlasId`, em que cada atlas tem `{ image, tiles }`; `tiles` associa IDs a retângulos-fonte `{ x, y, width, height }`. As imagens não devem ser gravadas no schema serializável do estágio.

### 3.3. Interação com objetos

Em `src/interactions/`:

- `object-schema.js`: capacidades e propriedades declaradas.
- `object-manipulation.js`: captura, posse, energia de shake, lançamento, colisão varrida, mecanismos e snapshot.
- `interaction-actions.js`: conecta ações abstratas ao input contextual.

A capacidade é por objeto. Inimigos só podem ser agarrados quando explicitamente configurados como manipuláveis e vulneráveis; chefes não são manipuláveis por padrão. O sistema persiste estados estáveis e não tenta salvar callbacks, objetos de runtime ou referências circulares.

A sequência está efetivamente conectada ao controlador top-down e ao cenário QA `qa-topdown-navigation`. O serviço é independente e reutilizável, mas a mecânica ainda não foi acoplada à personagem/plataforma na campanha principal.

### 3.4. Modalidades e físicas

Em `src/modes/` e `src/physics/`:

- `platformer`: adaptador de compatibilidade com a implementação antiga.
- `topdown`: movimentação superior, mira independente e interação com objetos.
- `jetpack`: gravidade, thrust, combustível, pouso e disparo.
- `vehicle-topdown`: aceleração, freio/ré, direção, tração/derrapagem e armamento.
- `vehicle-side`: gravidade, rampas, apoio/suspensão simulada, colisão e armamento.
- `ship-side`: deslocamento e rolagem espacial lateral.
- `ship-topdown`: deslocamento e avanço/rolagem vertical.

As físicas não são unificadas artificialmente. O shared runtime gerencia o ciclo de vida; cada modalidade controla sua física e estado.

### 3.5. Arquétipos

Dez arquétipos estão registrados: arena de chefe, fuga, time trial, precisão, ação curta, câmara de puzzle, exploração, sobrevivência, perseguição e combate em ondas.

Os controladores possuem testes de unidade. O Stage Lab recebe `archetypeContext` do caller, mas os protótipos de QA ainda não derivam automaticamente todos os objetivos do estado de cada modalidade. A integração semântica de cada objetivo será especificada junto com o level design real.

## 4. Save e progressão

O save foi migrado de schema 11 para 12 de forma aditiva, adicionando `stageProgress`. Vida, blindagem, arsenal, inventário, portais, checkpoints, puzzles, circuitos e demais propriedades antigas continuam serializadas pelos campos existentes.

`applyStageResult()` está exportado pela camada de progressão e atualiza tentativas, conclusões, melhor tempo, pontuação e recompensa de primeira conclusão. Recompensas aceitas são whitelisted.

Os novos estágios ainda não foram conectados a nós do mapa/portais/Computaflor da campanha principal, porque nenhum estágio definitivo foi desenhado. O Stage Lab rejeita stages que não sejam `qaOnly` e não recebe serviço de mutação de campanha nem persistência global.

## 5. Teste visual e limites

- A página QA está separada (`qa-stage-lab.html`) e ligada ao menu principal por um link discreto.
- Ela usa geometria técnica e não substitui a arte aprovada.
- Os testes automatizados validam schemas, contratos, física, ciclo de vida, snapshots, camadas, transforms, controles e migração.
- Não foi executado playtest humano visual nesta sessão. A página deve ser aberta no navegador local antes de aprovar visualmente a experiência e o comportamento dos novos estágios.
- Os renderers de produção específicos de cada modalidade serão fornecidos pelos callbacks `renderMode`; a engine desenha tilemaps, estabelece a transformação da câmera e garante ordem das layers. Não foram criadas artes finais nem níveis futuros.

## 6. Como estender

Consulte `docs/BRUMAFLOR_8_0_STAGE_AUTHORING.md`. A adição de cada fase deve começar por configuração e assets do estágio, depois renderização específica, objetivos e testes. Não inserir lógica de fase no loop principal.
