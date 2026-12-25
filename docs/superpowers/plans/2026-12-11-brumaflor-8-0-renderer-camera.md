# Brumaflor 8.0 — Tilemaps multicamada e câmera 2.5D Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adicionar profundidade declarativa por camadas/tilemaps e zoom de câmera sem alterar a apresentação 7.1 quando o zoom está em 1.0 e nenhuma layer nova foi configurada.

**Architecture:** Helpers matemáticos puros de câmera são adicionados sem remover as funções antigas. Um renderizador de layers independente desenha tilemaps de apresentação em canvas e mantém colisões fora da camada visual. O renderer atual consome as layers somente quando o estágio fornece configuração.

**Tech Stack:** JavaScript ES modules, Canvas 2D nativo e testes Node standalone.

**Spec:** `docs/superpowers/specs/2026-12-11-brumaflor-8-0-design.md`

## Global Constraints

- Canvas 2D permanece como backend inicial.
- `cameraTarget`, `snapCamera` e `easeCamera` mantêm compatibilidade.
- Zoom padrão é exatamente `1.0`.
- Background e foreground decorativos não recebem colisão implícita.
- HUD continua em coordenadas de tela.
- Mouse/mira/projéteis usam a mesma transformação mundo/tela.
- Não carregar assets de todos os estágios de uma vez.

## Review Focus

- Zoom mínimo/máximo com câmera perto das bordas do mundo não revela espaço negativo nem sai dos limites.
- Coordenadas CSS com canvas redimensionado e zoom não deslocam o alvo do mouse.
- Tilemap vazio, mapa irregular ou ID de atlas ausente não trava o renderer.
- Opacidade, clipping e composição são restaurados após erro no desenho de uma layer.
- Uma layer decorativa não muda a resposta de colisão de `World.solids()`.

---

### Task 1: Matemática de câmera e zoom

**Files:**
- Modify: `src/camera.js`
- Test: `test-camera-zoom-transform.mjs`

**Interfaces:**
- Produces: `createCameraState(options)`, `cameraTransform(camera, view)`, `worldToScreen(point,camera,view)`, `screenToWorld(point,camera,view)`, `clampCamera(camera,world,view)`.
- As funções antigas continuam exportadas e com a mesma semântica.

- [x] Escrever teste com zoom 1 provando equivalência exata às coordenadas antigas.
- [x] Testar ida e volta world→screen→world em zooms 0.65, 1.0, 1.5 e 2.0.
- [x] Testar clamp nas bordas e limites com zooms 0.65, 1.0 e 2.0.
- [x] Rodar teste e observar RED.
- [x] Implementar estado de câmera e transformações puras.
- [x] Rodar teste e observar GREEN.
- [x] Executar testes de câmera existentes e suíte completa.
- [x] Commit `feat(camera): add reversible zoom transforms`.

### Task 2: Perfis e animação de câmera

**Files:**
- Modify: `src/camera.js`
- Create: `src/camera-profiles.js`
- Test: `test-camera-profiles.mjs`

**Interfaces:**
- Produces: perfis `follow`, `look-ahead`, `fixed`, `rail`, `arena`, `topdown`, `vehicle`, `space` e `cinematic`; função `updateCamera(camera, target, dt, config)`.

- [x] Escrever testes para interpolação, limite de zoom, foco e retorno ao zoom base.
- [x] Testar `dt` grande, `dt=0` e transição cancelada.
- [x] Rodar teste e observar RED.
- [x] Implementar perfil configurável sem amarrar efeitos à física.
- [x] Rodar teste e observar GREEN.
- [x] Executar suíte completa.
- [x] Commit `feat(camera): add configurable camera profiles`.

### Task 3: Esquema de layers e tilemaps

**Files:**
- Create: `src/render/layer-schema.js`
- Create: `src/render/tilemap.js`
- Test: `test-layered-tilemap.mjs`

**Interfaces:**
- Produces: `validateLayer`, `validateTilemap`, `visibleTileRange`, `drawTilemapLayer(context, layer, camera, assets)`.
- Camadas suportam role, ordem, parallax X/Y, profundidade, escala, opacidade, atlas, tile size, repetição, animação e visibility.

- [x] Escrever testes para definição válida/inválida, mapa irregular, tile ausente, viewport culling e offsets de parallax.
- [x] Confirmar RED (módulos ausentes antes da implementação).
- [x] Implementar validação e desenho com context injection para permitir testes sem DOM.
- [x] Confirmar GREEN, incluindo teste de parallax 0/0.5/1.
- [x] Executar suíte completa (119 arquivos aprovados).
- [x] Commit `feat(render): add configurable layered tilemaps`.

### Task 4: Cache de chunks e culling

**Files:**
- Modify: `src/render/tilemap.js`
- Create: `src/render/chunk-cache.js`
- Test: `test-tilemap-chunk-cache.mjs`

**Interfaces:**
- Produces: cache com chave por layer/chunk/atlas e invalidação explícita; não depende obrigatoriamente de `OffscreenCanvas`.

- [x] Testar chunks dentro/fora da câmera, invalidação por revisão/dimensões/atlas e fallback sem OffscreenCanvas.
- [x] Confirmar RED (módulo de cache ausente).
- [x] Implementar cache raster opcional por chunks, namespace de estágio, LRU e fallback para desenho direto.
- [x] Confirmar GREEN; testar culling por viewport e reaproveitamento entre frames.
- [x] Executar suíte completa (124 arquivos aprovados após as integrações seguintes).
- [x] Commit `perf(render): cull and cache tilemap chunks`.

### Task 5: Pipeline de renderização e oclusão

**Files:**
- Create: `src/render/layer-stack.js`
- Modify: `src/renderer.js` somente nos pontos de extensão.
- Test: `test-renderer-layer-stack.mjs`

**Interfaces:**
- Produces: `drawLayerStack(ctx,layers,assets,camera,frame)` ordenando background, midground, gameplay, interactives, foreground e occlusion.

- [x] Testar ordem de desenho, clipping, restauração de alpha/composite e comportamento sem layers.
- [x] Confirmar RED (layer stack ausente e pipeline legado ainda sem integração).
- [x] Implementar pipeline aditiva; não substituir os desenhos de salas antigas.
- [x] Integrar layers opcionais por `ui.depthLayers`, separando camadas atrás e à frente dos atores.
- [x] Confirmar GREEN, executar `test-renderer*.mjs`, `test-art*.mjs` e suíte completa.
- [x] Commit `feat(render): integrate optional depth layer stack`.

### Task 6: Integração de câmera, mouse, mira e HUD

**Files:**
- Modify: `src/main.js`, `src/player.js`, `src/renderer.js` apenas onde necessário.
- Test: `test-camera-zoom-main-integration.mjs`.

**Interfaces:**
- O renderer recebe transform de câmera opcional; Player recebe função de conversão ou ponto de mira no mundo sem mudar o comportamento legacy em zoom 1.

- [x] Escrever teste de transformação da mira mouse↔mundo e de HUD não escalado.
- [x] Confirmar RED (helper inverso de mira e integração do renderer ausentes).
- [x] Integrar zoom suavizado sem alterar parâmetros da física nem a posição da câmera legacy.
- [x] Passar estado da câmera pelo loop principal e usar a transformação inversa ao calcular mira do mouse.
- [x] Confirmar GREEN e reexecutar testes `test-mouse-*`, `test-camera-*`, `test-renderer*` e suíte completa.
- [x] Commit `feat(camera): integrate zoom with rendering and pointer aim`.

## Verificação final

- [x] Executar suíte oficial completa (146/146).
- [x] Executar `node --check` em todos os módulos e testes.
- [x] Confirmar equivalência estrutural do caminho zoom 1 sem layers; inspeção visual humana permanece pendente.
- [x] Não declarar playtest visual: Chromium headless travou na inicialização D-Bus/zygote.
