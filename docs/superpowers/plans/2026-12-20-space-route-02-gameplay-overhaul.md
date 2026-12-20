# Implementation Plan — Rota 02 Gameplay Overhaul

> Executar pelo fluxo Superpowers e TDD. O branch atual é `fix/space-route-02-iphone-density`; PR #4 continua draft. Nunca alterar ou mesclar `main`.

## Baseline
- [x] Auditar branch, PR, engine, renderer, dados, controles, escoltas, hazards, tests e pipeline.
- [x] Identificar raiz/hipóteses: especial atual desloca a nave; tiro aliado não intercepta tiros hostis; escoltas iniciam vazias; regeneração vetorial 3/s; cenário está em placas com transição de alfa.
- [x] Rodar baseline anterior pelo GitHub Actions; a suíte de base estava verde antes da mudança.
- [x] Criar testes RED para escudo, toque, armas, colisões, parallax e guardrails; confirmar falha antes da implementação.

## Etapa A — contratos e proteção
- [x] Escudo 2s / 50 energia / bloqueio de dano e tiro hostil.
- [x] K duplo como especial sem retirar foco por K segurado.
- [x] Swipe-left do polegar direito como especial sem quebrar double-tap de arma.
- [x] Duas escoltas orbitais já ativas na entrada da missão.
- [x] Regeneração de energia vetorial 6/s.
- [x] Regressão: especial nunca move/teleporta a nave; coordenadas continuam dentro do campo.

## Etapa B — arsenal e combate
- [x] Seleção direta 1–5 pela ordem adquirida.
- [x] Toast de arma com nome correto.
- [x] Projéteis aliados interceptam projéteis inimigos por swept collision.
- [x] Dobrar a cadência de asteroides por spawns intercalados, preservando IDs antigos, índice 85 e segredos.
- [x] Formações V/coluna/losango/corrente; ataque chain-three telegráfico.
- [x] Progressão moderada da velocidade inimiga por setor.

## Etapa C — parallax e identidade
- [x] Criar panorama SVG 1672×16720 a partir de recortes do atlas original.
- [x] Renderizar a imagem longa em crop de viewport com alfa ambiental = 1, sem fade-in/fade-out.
- [x] Aumentar parallax do início (158) ao corredor/Lari (~280).
- [x] Após Lari, recuperar gradualmente para ~200 rumo a Fäng.
- [x] Trocar strings de interface “Sangue Frio” por “Fäng”, sem mexer nos IDs internos.

## Etapa D — segurança e publicação
- [x] Atualizar cache PWA e precache do panorama.
- [x] Rodar testes específicos e suíte Node 22 completa; execução final verde no SHA `16153688063e62859cd74cf0afcd8f6620197827`.
- [x] Revisar diff com foco em visibilidade da nave, Canvas, controles mobile, colisões e integridade dos IDs/saves.
- [x] Verificar que Node CI e Pages deploy terminaram com sucesso no mesmo SHA; URL de prévia inclui o identificador do build.
- [x] Entregar URL de prévia e changelog no relatório de validação.
- [ ] Teste manual em Safari/iPhone landscape antes de qualquer merge.

## Invariantes
- Física global e dash preservados.
- Lari, hitboxes e três fases preservadas.
- Checkpoints, progresso, recompensas, IDs e secrets preservados.
- Nenhuma escrita em `main`; PR #4 permanece aberto/draft até aprovação.
