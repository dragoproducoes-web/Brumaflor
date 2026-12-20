# Implementation Plan — Rota 02 Completion Pass / Revision 2

Branch fix/space-route-02-iphone-density · PR #4 aberto/draft · main read-only.

## Auditoria
- [x] Ler relatório anterior, prompt, plano, spec, engine, renderer, hazards, input, escoltas e testes.
- [x] Marcar alteração anterior como INCOMPLETA.
- [x] Raízes: escoltas iniciadas grátis; K×2 ausente do event path; EMP sem FX persistente; asteroides só laterais + teste superficial; IA não preservava coesão.
- [x] Pesquisar princípios de Star Fox: aceleração/frenagem, corredores legíveis, timing de obstáculos e inimigos, animações/formações.
 
## Task 1 — RED tests
- [x] Testes RED para escoltas bloqueadas e entrada pelas laterais.
- [x] Teste RED para estado/tempo/expansão/cleanup do EMP.
- [x] Teste RED para K×2 determinístico e ignorar auto-repeat.
- [x] Teste RED para asteroides nas cinco direções, formas, safe lanes e geometria detalhada.
- [x] Teste RED para coesão de formação e tiro preditivo.
- [ ] Capturar resultados RED esperados no CI antes de produção.

## Task 2 — Escoltas
- [ ] Start com [null,null].
- [ ] Primeiro pickup traz pela esquerda; segundo pela direita, com easing/trilha.
- [ ] Bloquear fogo/interceptação durante chegada.
- [ ] Integridade, overflow e reaquisição cobertos.

## Task 3 — EMP e K×2
- [ ] Helper K×2; B permanece acionador e K single continua foco.
- [ ] specialEffects/EMP shockwave, arcos, impacto e cleanup.
- [ ] G e botão EMP permanecem distintos da bolha.
- [ ] reducedFlashes e limites de efeitos.

## Task 4 — Asteroides
- [ ] Silhueta facetada, crateras, veios, núcleo e trails.
- [ ] Entradas left/right/top/bottom/spiral.
- [ ] Gates/arcos/diagonais/espirais com safe lane.
- [ ] 3× quantidade visível com cap simultâneo e cleanup.
- [ ] IDs antigos e secreto 85 intactos; colisão, dano de tiros, destruição, FX e drop único.
- [ ] Guardrails de render real/visual e perfil de performance.

## Task 5 — IA e ritmo
- [ ] Movimento coeso por leader/slot/fase; release intencional após telegraph.
- [ ] Aim preditivo limitado pelo vetor de movimento.
- [ ] Correntes staggered, flancos e ataques coordenados.
- [ ] Telegraph ≥0,4s e corredor de fuga.
- [ ] Cadência dos hazards e inimigos acompanha scroll curve.

## Task 6 — Cena e velocidade
- [ ] Perfil 176 no início, 310–320 no corredor/Lari, 222 pós-Lari/Fäng.
- [ ] Ligar asteroides, inimigos, destroços e parallax ao mesmo perfil.
- [ ] Mais camadas independentes de estrelas, nebula, glyphs, constelações, estruturas, satélites e detritos.
- [ ] Sem fade ambiental; preservar arte original e legibilidade.

## Task 7 — QA e publicação
- [ ] RED→GREEN por feature e suíte Node 22 completa.
- [ ] Stress de limites de asteroides, inimigos, projéteis, partículas e FX.
- [ ] Self-review independente do diff.
- [ ] Atualizar changelog/relatório com limitações.
- [ ] Pages publicar o SHA exato de teste.
- [ ] Não mesclar PR #4; teste físico de iPhone permanece humano.

## Sistemas protegidos
Motor Canvas 2D, ship rendering/visibility, dash/movimento, armas, Lari/hitboxes, checkpoints, saves/progressão, setor IDs, recompensas/segredos, PWA, landscape e zoom lock.
