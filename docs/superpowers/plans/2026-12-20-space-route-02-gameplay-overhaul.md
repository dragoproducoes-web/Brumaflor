# Implementation Plan — Rota 02 Gameplay Overhaul

> Executar pelo fluxo Superpowers e TDD. O branch atual é `fix/space-route-02-iphone-density`; PR #4 continua draft. Nunca alterar ou mesclar `main`.

## Baseline
- [x] Auditar branch, PR, engine, renderer, dados, controles, escoltas, hazards, tests e pipeline.
- [x] Identificar raiz/hipóteses: especial atual desloca a nave; tiro aliado não intercepta tiros hostis; escoltas iniciam vazias; regeneração vetorial 3/s; cenário está em placas com transição de alfa.
- [ ] Rodar baseline completo no SHA atual pelo GitHub Actions e registrar resultado.
- [ ] Criar teste RED para cada nova capacidade.

## Etapa A — contratos e proteção
- [ ] Escudo 2s / 50 energia / bloqueio de dano e tiro hostil.
- [ ] K duplo como especial sem retirar foco por K segurado.
- [ ] Swipe-left do polegar direito como especial sem quebrar double-tap de arma.
- [ ] Duas escoltas orbitais já ativas na entrada da missão.
- [ ] Regeneração de energia vetorial 6/s.
- [ ] Regressão: especial nunca move/teleporta a nave; coordenadas continuam dentro do campo.

## Etapa B — arsenal e combate
- [ ] Seleção direta 1–5 pela ordem adquirida.
- [ ] Toast de arma com nome correto.
- [ ] Projéteis aliados interceptam projéteis inimigos por swept collision.
- [ ] Dobrar objetos de rota por spawns intercalados, preservando índice 85 e segredos.
- [ ] Formações V/coluna/losango/corrente; ataque chain-three telegráfico.
- [ ] Progressão moderada da velocidade inimiga por setor.

## Etapa C — parallax e identidade
- [ ] Criar panorama SVG 1672×16720 a partir de recortes do atlas original.
- [ ] Renderizar a imagem longa em crop de viewport com alfa ambiental = 1, sem fade-in/fade-out.
- [ ] Aumentar parallax do início (158) ao corredor/Lari (~280).
- [ ] Após Lari, recuperar gradualmente para ~200 rumo a Fäng.
- [ ] Trocar strings de interface “Sangue Frio” por “Fäng”, sem mexer nos IDs internos.

## Etapa D — segurança e publicação
- [ ] Atualizar cache PWA se o novo asset exigir.
- [ ] Rodar testes específicos e suíte Node 22 completa.
- [ ] Revisar diff com foco em ship visibility, Canvas state, mobile controls, collisions e saves.
- [ ] Verificar SHA servido pela prévia, node CI e Pages deploy.
- [ ] Entregar URL de prévia e changelog.
- [ ] Teste manual em Safari/iPhone landscape antes de qualquer merge.

## Invariantes
- Física global e dash preservados.
- Lari, hitboxes e três fases preservadas.
- Checkpoints, progresso, recompensas, IDs e secrets preservados.
- Nenhuma escrita em `main`; PR #4 permanece aberto/draft até aprovação.
