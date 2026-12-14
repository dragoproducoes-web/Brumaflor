# Brumaflor 8.0 — Guia de criação de estágios

## 1. Conceito

Cada estágio é definido por três escolhas independentes:

- **Modalidade:** controla movimentação, física, câmera, colisões e comandos.
- **Arquétipo:** controla o objetivo e o ritmo (fuga, arena, puzzle, etc.).
- **Mecânicas adicionais:** objetos manipuláveis, mecanismos, armas, hazards ou veículos.

Não crie um arquivo de engine por fase. Defina dados no estágio e use os contratos fornecidos.

## 2. Registro de modalidades

Use `createBuiltinStageRegistry()` para obter o registry dos modos nativos. `StageRegistry.register(modeId, factory)` aceita uma fábrica para IDs declarados em `STAGE_MODES` e não permite sobrescrever silenciosamente um registro existente.

Modalidades atuais:

- `platformer`
- `topdown`
- `jetpack`
- `vehicle-topdown`
- `vehicle-side`
- `ship-side`
- `ship-topdown`

Cada implementação deve oferecer `prepare`, `enter`, `update`, `render`, `pause`, `resume`, `serialize`, `restore`, `exit` e `dispose` conforme aplicável.

## 3. Exemplo de definição

```js
const stage = {
  id: 'planet-resonance-01',
  name: 'Câmara de Ressonância',
  mode: 'topdown',
  archetype: 'puzzle-chamber',
  bounds: { width: 1800, height: 1200 },
  camera: {
    profile: 'topdown',
    zoom: 0.9,
    minZoom: 0.45,
    maxZoom: 1.4,
    zoomEvents: [
      { id: 'reveal-room', zoom: 0.65, holdSeconds: 1.2, smoothing: 6 },
      { id: 'focus-device', zoom: 1.15, holdSeconds: 0.8, smoothing: 9 }
    ]
  },
  layers: [
    {
      id: 'distant-architecture',
      role: 'far-background',
      parallaxX: 0.25,
      parallaxY: 0.18,
      opacity: 0.8,
      tilemap: {
        atlasId: 'resonance-atlas',
        tileWidth: 48,
        tileHeight: 48,
        tiles: [[0, 0, null], [1, 2, 2]]
      }
    },
    {
      id: 'foreground-arch',
      role: 'occlusion',
      parallaxX: 1,
      parallaxY: 1,
      tilemap: {
        atlasId: 'resonance-atlas',
        tileWidth: 48,
        tileHeight: 48,
        tiles: [[null, 12, null]]
      }
    }
  ],
  interactiveObjects: [
    {
      id: 'resonance-core-a',
      kind: 'resonance-core',
      x: 220, y: 360, w: 28, h: 28,
      mass: 2,
      throwDamage: 30,
      capabilities: { grabbable: true, shakeable: true, throwable: true },
      shake: { chargeRate: 80, chargeThreshold: 45, maxEnergy: 100, decay: 10 },
      persistent: true
    }
  ]
};
```

Valide antes de carregar com `validateStageDefinition(stage)`. O schema verifica modalidade, arquétipo, zoom, IDs e layers/tilemaps/objetos. Configurações inválidas devem falhar na inicialização do estágio, não em um frame posterior.

## 4. Tilemaps e atlas

Cada layer requer:

- `id` único.
- `role` válido: `far-background`, `background`, `midground`, `gameplay`, `interactives`, `foreground`, `occlusion` ou `effects`.
- `tilemap.atlasId`, `tileWidth`, `tileHeight` e uma matriz `tiles`.

Propriedades opcionais incluem `order`, `depth`, `parallaxX`, `parallaxY`, `scale`, `opacity`, `visible`, `composite`, `repeat` e `animation`.

A layer é visual. Colisões são configuradas separadamente nas estruturas físicas do estágio. Uma imagem de foreground não cria plataforma nem bloqueio.

Atlas em runtime é fornecido por `services.getStageAssets(stageId)`. O retorno deve conter `atlasId: { image, tiles }`; cada tile ID aponta para `{ x, y, width, height }` dentro da imagem-fonte. Não inclua `HTMLImageElement`, `Canvas`, funções ou referências de runtime na definição serializável.

## 5. Pipeline de renderização

Para estágios de produção, o modo chama `renderStageContent()`. A engine:

1. Desenha layers atrás dos atores.
2. Aplica o transform da câmera/zoom ao Canvas 2D.
3. Chama `services.renderMode(modeId, state, definition, context, cameraState)` para desenhar o conteúdo específico.
4. Restaura o contexto Canvas mesmo se o callback lançar erro.
5. Desenha foreground/occlusion depois dos atores.

O callback `renderMode` deve desenhar em coordenadas do mundo. O HUD deve ser desenhado fora desse callback/transform, em coordenadas de viewport.

Para QA, somente definições com `qaOnly: true` utilizam `drawStageMode()` e o renderer geométrico. Essa geometria não é uma opção de fallback para estágios finais.

## 6. Câmera e zoom

Perfis disponíveis: `follow`, `look-ahead`, `fixed`, `rail`, `arena`, `topdown`, `vehicle`, `space`, `cinematic`.

Os eventos têm ID único, zoom dentro dos limites, `holdSeconds`, `smoothing` e `returnToBase`. `createStageCameraController(config, worldBounds)` oferece `triggerZoom(id)`, `returnToBase()`, `update(target, dt, options)`, `serialize()` e `restore(snapshot)`.

Forneça o camera state ao modo por `services.getCameraState()`. O zoom afeta o desenho e a conversão de coordenadas; não deve ser aplicado à física. Em entrada de mouse, use `screenToWorld()` da câmera antes de calcular mira ou interação.

## 7. Manipulação de objetos

Use `validateInteractiveObject()` e `ObjectManipulationSystem`. Defina capacidades somente quando forem permitidas. Massa, alcance, `throwDamage`, limite de energia, dissipação e persistência são parâmetros do objeto.

Inimigos manipuláveis precisam ser marcados explicitamente e estar vulneráveis. Chefes exigem um sistema próprio de partes/pontos fracos; não habilite captura genérica.

O controlador `topdown` já liga `grab`, `shake`, `throw` e `release` ao sistema. Outras modalidades podem receber o mesmo serviço sem duplicar a física de objetos.

## 8. Arquétipos

Registry: `createBuiltinArchetypeRegistry()`.

IDs atuais: `boss-arena`, `escape`, `time-trial`, `precision`, `short-action`, `puzzle-chamber`, `exploration`, `survival`, `chase`, `wave-combat`.

Cada arquétipo mantém estado próprio, atualiza por `update(context, dt)`, pausa/retoma e serializa. `archetypeContext` deve ser construído pelo orquestrador com eventos e fatos da modalidade. Não assumir que um arquétipo conhece o estado interno do veículo/personagem.

## 9. Runtime, transição e save

- `StageRuntime` permite um modo ativo por vez.
- `enter()` valida, prepara, inicializa e tenta recuperar o modo anterior se a nova inicialização falhar.
- `serialize()` aceita somente dados JSON-safe; não salve instâncias, callbacks ou referências circulares.
- `exit()` termina e descarta recursos do modo ativo.
- `applyStageResult(player, result)` atualiza `player.stageProgress` e aplica recompensas aprovadas uma única vez na primeira vitória.

O save 8.0 usa schema 12 e migra dados 11 de forma aditiva. O Stage Lab não tem permissão para gravar save nem alterar a campanha. Novos estágios devem ser conectados ao mapa/portais/Computaflor quando os níveis definitivos forem desenhados e aprovados.

## 10. QA obrigatório para cada fase nova

Teste: schema, assets ausentes, camadas/ordem, limites, colisões separadas de visual, câmera/zoom, aim screen-to-world, controls/remap, pause/resume, win/defeat/abandon, snapshot/restore, save migration, transição com falha, desempenho e fallback. Não marque playtest visual sem abrir o navegador e inspecionar o estágio.
