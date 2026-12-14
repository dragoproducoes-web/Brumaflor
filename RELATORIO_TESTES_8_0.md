# Relatório de testes — Brumaflor 8.0

## Resultado da versão-base

- 7.1: 110 arquivos de teste aprovados, 0 falhas.
- 20 módulos JavaScript originais passaram em `node --check`.

## Resultado final da versão 8.0

- `./TESTAR_BRUMAFLOR.sh`: **146/146 arquivos de teste aprovados**, exit code 0.
- Os 110 arquivos de teste existentes na 7.1 permanecem presentes.
- 36 novos arquivos de teste foram adicionados.
- Nenhum teste foi removido.
- Três grupos de expectativas existentes foram atualizados por mudanças justificadas: versão do save schema para 12 e catálogo de QA expandido para modalidades/arquétipos. As verificações funcionais anteriores foram preservadas.
- `node --check` em todos os arquivos `.js` de `src/` e em todos os `test-*.mjs`: aprovado.
- `git diff --check`: aprovado.
- Verificação HTML: 38 IDs na página principal e 13 na página QA; nenhum ID duplicado.
- Smoke test HTTP local: página principal, página QA e três módulos centrais responderam HTTP 200.
- Inventário de alterações: nenhum arquivo em `assets/` foi alterado.
- SHA-256 do ZIP original 7.1 permaneceu `67d74cc870606e8c457fbf08a1d049120c868524df95b79939b96b39484abc1f` durante a execução.

### Cobertura adicionada

- Schema e registry de modalidades.
- Lifecycle, pause/resume, rollback, transição entre modalidades e snapshots/restauração das sete modalidades no Stage Lab.
- Controles contextuais e preservação dos bindings legados.
- Perfis de câmera, zoom e transform inverso.
- Layer schema, tilemaps, parallax, culling, cache, renderização de cena e integração do callback de render de produção.
- Manipulação de objetos, energia, arremesso, colisão varrida e integração no top-down.
- Física top-down, jetpack, veículos e naves.
- Arquétipos, Stage Lab, isolamento de QA e resultados de estágio.
- Save schema 12, migração 11→12 e recompensas idempotentes.

## Verificação visual

Foi tentada uma captura headless com Chromium após iniciar um servidor HTTP local. O processo travou durante a inicialização do Chromium/zygote e registrou erros de D-Bus; nenhuma captura visual confiável foi gerada. Portanto:

- Não foi realizado playtest humano visual.
- Não se declara aprovado visualmente o Stage Lab.
- A inspeção visual e o teste manual de jogar devem ser feitos no navegador local antes da aprovação final de arte, composição, legibilidade, sensação de controle e desempenho.

A suíte automatizada comprova os contratos e regras exercitados pelos testes; não substitui o teste humano dos controles e da experiência.

## Revisão final

Foi feita uma revisão técnica local dos módulos de runtime, schema, renderização, input, save, modalidades, laboratório QA e documentação, seguida da suíte integral. Não havia ferramenta de subagente/revisor independente disponível nesta sessão; portanto, esta revisão é do próprio implementador e é menos independente do que uma revisão por outro agente. A branch permanece isolada para revisão/comparação posterior com Codex.
