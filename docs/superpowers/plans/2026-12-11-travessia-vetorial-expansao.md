# Travessia Vetorial — expansão e encontro pré-Lari

> Plano aplicado na branch `fix/travessia-expansao-pre-lari`, a partir da extração limpa do pacote aprovado BRUMAFLOR 8.0.

**Goal:** ampliar a rota pré-Lari para cerca de três vezes a distância original, corrigir a direção do parallax, prolongar o zoom fotográfico até Sangue Frio e impedir que o chefe seja introduzido antes da conclusão da formação preta.

**Architecture:** preservar os módulos e os assets existentes. A geometria da rota e das waves continua declarativa em `space-route-02-data.js`; o gate do encontro fica no motor; funções puras de câmera/parallax e a apresentação dos setores ficam no renderer.

**Tech Stack:** JavaScript ES modules, Canvas 2D, Node.js test scripts já existentes. Sem novas dependências.

**Spec:** `PROMPT_MESTRE_BRUMAFLOR_TRAVESSIA_EXPANSAO_PRE_LARI.md` (mantido fora do pacote para evitar dependência externa; requisitos incorporados neste plano).

## Global Constraints

- Base exclusiva: `BRUMAFLOR_8_0_ROTA_02_FRAGMENTO_LARI_HUB.zip`.
- Preservar `assets/space-route-02/earth-orbit-panorama.png` sem alteração.
- Não importar arte externa nem usar o patch `BRUMAFLOR_TRAVESSIA_VETORIAL_PATCH.zip`.
- Preservar campanha terrestre, Hub Central, menus, controles e save schema 12.
- Não adicionar dependências de runtime.

## Review Focus

- Wave pré-chefe com frame delta grande ou seed extrema.
- Pausa/retomada no gate pré-Lari.
- Jogador sem munição ao chegar à formação preta.
- Reentrada na rota após derrota/restart.
- Chegada a Sangue Frio com câmera em limite exato de setor.

## Tasks

### Task 1 — dados de rota e setores

**Files:** `src/space/space-route-02-data.js`, `test-space-route-02-data.mjs`, `test-space-route-02-expansion.mjs`.

- Expandir para 96.000 unidades, 12 setores antes de Lari e 1 setor de chegada.
- Manter IDs dos setores antigos usados pelos segredos; acrescentar setores intermediários estáveis.
- Adicionar uma wave de preparação em 80.000, reposicionar a formação preta em 83.920–84.080 e Lari em 84.420–84.840.
- Verificar continuidade de limites e determinismo para 10 seeds.

### Task 2 — gate explícito do encontro

**Files:** `src/space/space-route-02-engine.js`, `test-space-route-02-preboss-gate.mjs`, `test-space-route-02-full-route-smoke.mjs`.

- Criar estados `APPROACH`, `LAST_PRE_BOSS_WAVE`, `CLEAR_PRE_BOSS_WAVE`, `BOSS_INTRO`, `BOSS_ACTIVE`, `BOSS_DEFEATED`, `BLOOD_COLD_APPROACH`, `VICTORY`.
- Segurar a câmera na entrada do boss enquanto a formação pré-Lari permanece ativa.
- Manter a formação dentro da faixa de combate enquanto o gate estiver ativo.
- Criar o chefe uma única vez depois da limpeza da formação.
- Validar 10 seeds e a chegada final.

### Task 3 — câmera, parallax e chegada

**Files:** `src/space/space-route-02-renderer.js`, `test-space-route-02-renderer.mjs`, `test-space-route-02-visual-contracts.mjs`.

- Interpolar o zoom da imagem fotográfica pela distância total da rota.
- Corrigir o sinal do deslocamento de data centers e destroços para fluxo descendente.
- Fazer a baleia cruzar o quadro no mesmo sentido.
- Introduzir streaks sutis de velocidade sem cobrir projéteis.
- Animar Sangue Frio entrando pelo limite e crescendo até o último keyframe.
- Reduzir alocações por hexágono na renderização do enxame.

### Task 4 — asteroides, caches e documentação

**Files:** `src/space/space-route-02-engine.js`, testes de asteroides/caches, README e relatórios.

- Reposicionar o cinturão de asteroides para os novos setores e manter loot determinístico.
- Redistribuir caches de armas pelo novo percurso.
- Atualizar documentação, matriz de setores, relatório e changelog.

### Task 5 — release QA

- Executar todos os testes `test-*.mjs`.
- Rodar `node --check` em todos os `.js`/`.mjs`.
- Rodar `git diff --check` e smoke HTTP.
- Conferir integridade do ZIP e SHA-256.
- Distinguir simulação automatizada de playtest visual humano.
