# Brumaflor 8.0 — Ordem de implementação

A implementação é executada em sequência, com testes antigos preservados em todos os checkpoints.

1. **Runtime multimodal** — `plans/2026-12-11-brumaflor-8-0-runtime.md`. Primeiro porque define registry, lifecycle, adapter legado e perfis contextuais de input.
2. **Tilemaps e câmera** — `plans/2026-12-11-brumaflor-8-0-renderer-camera.md`. Pode ser validado independentemente, mas deve concluir antes do Stage Lab multimodal para que cada modo use as mesmas conversões de coordenadas e camadas declarativas.
3. **Interação com objetos** — `plans/2026-12-11-brumaflor-8-0-interaction.md`. Depende dos perfis contextuais do runtime; depois se conecta aos controladores de modalidade por eventos/context.
4. **Modalidades e arquétipos** — `plans/2026-12-11-brumaflor-8-0-modes.md`. Depende de runtime e perfis contextuais; usa os serviços de câmera/renderização e interação.
5. **Integração, save e entrega** — `plans/2026-12-11-brumaflor-8-0-integration.md`. Executada após os contratos anteriores estarem estáveis.

## Regras de dependência

- `stage-schema` → `stage-registry` → `stage-runtime` → adaptador legado / Stage Lab.
- `control-profiles` é produzido pelo plano runtime e consumido pelos planos de interação e modalidades.
- `cameraTransform` e layer stack são produzidos pelo plano renderer-camera e consumidos pelos modos que usam zoom/profundidade.
- `ObjectManipulationSystem` é serviço opcional de modalidade; o runtime não deve importar sua implementação.
- Modalidades podem depender do runtime e dos contratos de serviço, mas uma modalidade não deve importar outra modalidade.
- Arquétipos não controlam física; os modos não definem progresso global.
- Save recebe snapshots serializáveis por IDs; não persiste instâncias ou canvases.

## Critério de avanço

Um plano não é considerado integrado apenas porque seus módulos existem. Cada plano precisa fechar seu ciclo RED→GREEN, executar a suíte original e documentar suas dependências antes de iniciar o próximo plano.
