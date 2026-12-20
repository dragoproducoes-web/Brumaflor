# Implementation Plan — Rota 02 Completion Pass / Revision 2

Branch `fix/space-route-02-iphone-density` · PR #4 open/draft · `main` untouched.

## Auditoria / causa-raiz
- [x] Relatório anterior marcado como INCOMPLETA.
- [x] Confirmado que escoltas apareciam grátis, K×2 não tinha listener real, EMP não tinha FX persistente, asteroides não tinham padrões multidirecionais/forma rica, formações eram metadados e offsets.
- [x] Pesquisados princípios de Star Fox: controlar aceleração/frenagem, coreografar meteoros/corredores, ler inimigos e alternar desafio/respiro/recompensa.

## Task 1 — RED / testes
- [x] RED para escoltas bloqueadas e entrada dos pickups pelas laterais.
- [x] RED para EMP com estado, animação, centro, expansão e limpeza.
- [x] RED para K×2 e ignorar key-repeat.
- [x] RED para cinco entradas de asteroides, geometrias detalhadas, formações e faixas seguras.
- [x] RED para coesão e tiro preditivo inimigo.
- [x] Guardrails do app real, renderer, cache, posição do segredo 85 e budget de 36 asteroides simultâneos.

## Task 2 — Escoltas
- [x] A partida inicia com `[null,null]`.
- [x] Primeiro elemental traz a nave pela esquerda; segundo pela direita.
- [x] Entrada cubic-eased dura 1,05 s, começa fora do canvas e é desenhada com trilha.
- [x] Sem tiro/interceptação durante a chegada.
- [x] Duas integridades, pickups idempotentes, overflow em energia e reaquisição após destruição.

## Task 3 — EMP e K×2
- [x] K único continua foco; segundo keydown distinto em 330 ms aciona a mesma bolha.
- [x] `event.repeat` não ativa a bolha.
- [x] B continua sendo atalho direto da bolha.
- [x] G/botão EMP permanecem separados; efeito expansivo persistente por 1,14 s, anéis, raios e cleanup.
- [x] EMP fica ancorada ao centro da nave em coordenadas de tela durante o scroll.
- [x] Redução de flashes e limite de quatro efeitos simultâneos.

## Task 4 — Asteroides
- [x] Silhuetas determinísticas com 12–16 vértices, facetas, crateras, veios/núcleo e trail.
- [x] Entradas left/right/top/bottom/spiral; bottom compensa o scroll para realmente subir.
- [x] Gates, arcos, diagonais, pinças e espirais com safe lane.
- [x] Seis streams por índice original (3× as duas faixas antigas), cap 36 simultâneos e cleanup.
- [x] IDs antigos e posição vertical do segredo 85 preservados; escolha lateral original baseada no seed restaurada.
- [x] Colisão com a nave, dano por tiros, destruição, partículas, loot único e desbloqueio de atalho cobertos pela suíte.
- [x] Teste não mede apenas o tamanho de um array: verifica cinco modalidades, geometria, densidade materializada e limite simultâneo.

## Task 5 — IA e ritmo
- [x] Formações V/coluna/losango/corrente/pinça/flanco com líder, slots, fase e movimento coeso.
- [x] Ataques encadeados em rajadas escalonadas; flancos e mergulhadores liberam após a fase de formação.
- [x] Mira preditiva limitada pela velocidade da nave.
- [x] Telegraph >=0,44 s; gate pré-Lari permanece travado até a limpeza da formação.
- [x] Movimento inimigo/hazards usa progressão de velocidade da rota.

## Task 6 — Cena e velocidade
- [x] Curva 176 no início, ~316 no corredor/Lari e 222 após Lari.
- [x] Parallax usa a mesma curva.
- [x] Panorama 10:1 anterior preservado e enriquecido com constelações, glifos de navegação e anéis orbitais em planos independentes.
- [x] Asteroides, trilhas e efeitos se movimentam com o scroll; sem fade ambiental.
- [x] Arte original da Terra/órbita/ruínas/jardim/Lari/Fäng permanece em uso.

## Task 7 — QA / publicação
- [x] Testes de aceitação específicos executados em RED antes da implementação; causas identificadas e corrigidas.
- [x] Self-review do diff: gate pré-Lari, ID 85, cache, K/B/G, chegada das escoltas, FX e limites.
- [~] Caps automatizados cobrem 36 asteroides e 4 FX; profiling de frame-time real e stress gráfico em iPhone ainda não realizado.
- [x] Suíte completa Node 22 passou no SHA `cd2f747e9c38d330eed745004423914ed86af58b` (ver relatório).
- [x] Pages publicou o SHA `cd2f747e9c38d330eed745004423914ed86af58b`; cache atualizado para v6 nesta revisão.
- [x] Relatório e changelog atualizados com evidências dos Actions e limitações de teste em hardware.
- [ ] Playtest em Safari/iPhone físico: FPS, leitura das rotas, gesto do polegar, escoltas e EMP — pendente.
- [ ] Aprovação do jogador antes de retirar o estado draft. Não mesclar PR #4 nesta execução.

## Sistemas protegidos
Canvas 2D, renderização/visibilidade da nave, movimento e dash, armas, Lari/hitboxes/fases, checkpoints, saves, IDs de setor, segredos, recompensas, PWA, orientação horizontal e bloqueio de zoom.
