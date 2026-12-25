# Relatório — Rota 02: arte, asteroides e Lari
**Data:** 25 de dezembro de 2026
**Branch:** `fix/route02-assets-asteroid-lari`
**Base:** `integrate/space-route-02-asteroid-ship-fix`
## Causas identificadas
- O jogador terrestre tentava desenhar uma pose ainda não disponível e mostrava um retângulo vermelho. O fallback antigo também apontava para uma chave inexistente (`pose00`) em vez da pose idle real (`pose4`).
- As vistas do atlas runtime só eram solicitadas quando o jogador chegava ao ambiente/portal.
- O renderer da nave aprovava frames lendo pixels em canvas. Uma exceção de leitura era armazenada como frame invisível, mesmo quando a causa podia ser temporária ou relacionada ao contexto de canvas.
- O spawner da Rota 02 mantinha cinco tipos de entrada, incluindo topo, fundo e espiral, além de usar uma extensão visual menor que o halo efetivamente desenhado.
- Lari tinha 1.160 HP distribuídos em braços de 190 cada, núcleo 520 e cabeça 260.
## Alterações
- Carregamento terrestre agora exige decode completo e dimensões válidas. A pose é escolhida nesta ordem: pose pedida, idle pronto, silhueta procedural. As vistas de bioma mantêm lazy-loading: a sala ativa e seus destinos diretos são solicitados antecipadamente, sem download geral no boot. As draw calls são protegidas.
- O atlas da nave usa exclusivamente retângulos de frame fixos para as células de corpo 0, 1 e 3. A leitura de pixels foi removida; uma nave procedural segura permanece disponível para qualquer falha.
- Os cinco candidatos do cinturão entram pelas laterais em alternância esquerda/direita. O primeiro ponto e a curva parabólica mantêm o objeto e o halo fora do campo. O culling horizontal e vertical usa a extensão visual real.
- Lari mantém as quatro fases atuais, agora com 2.060 HP totais. Exposições e ciclos de ataque foram encurtados, a velocidade dos projéteis aumenta progressivamente e o telegraph nunca fica abaixo de 0,42 s. O rosto final tem 820 HP e arte procedural Anunnaki-inspirada.
- Armas, física, movimento, controles, escorts, loot, seeds, checkpoints, 13 segmentos e a composição de campanha foram preservados.
## Limites de validação
- A suíte Node 22 do GitHub Actions verifica regressões e sintaxe.
- A publicação experimental será em `/preview/space-route-02.html`, sem merge para `main`.
- CI não valida a aparência do spritesheet real em iPhone. O teste visual humano em Safari/iPhone ainda é obrigatório antes de integração.
