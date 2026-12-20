# Brumaflor — plano de implementação da campanha integrada

**Estado:** código implementado; suite Node 22 passou no commit `234a46936851e75a377c395a1b6cbdc7953ab907`. O deploy Pages desse commit foi acionado e sua confirmação final é verificada após a atualização desta documentação.

**Objetivo:** unir fase 1 e rota espacial 02 como uma jornada persistente, tornar asteroides determinísticos, corrigir a nave invisível, ampliar o cenário, adicionar a quarta fase de Lari e uniformizar menus.

**Arquitetura:** save atual é a fonte da campanha; nave desbloqueável faz a transição diegética; helpers puros concentram trajetória/colisão; renderer declara seus planos; a fase espacial lê e grava o mesmo perfil.

**Restrições:** trabalhar somente em `fix/space-route-02-iphone-density`; PR #4 permanece aberta; `main` não foi alterada/mesclada. Preservar arsenal, movimentos, checkpoint, segredos, Data Center Esquecido e mecânicas aprovadas. Nenhum teste Node substitui playtest físico.

## Task 1 — contratos e regressões
- [x] Criar testes para arco, inércia, transferência de momento, embarque, persistência, Lari fase 4, camadas e visibilidade.
- [x] Confirmar RED inicial e fazer a suite Node 22 passar no commit indicado.

## Task 2 — física de asteroides
- [x] Massa proporcional a raio² e velocidade baseada no tamanho.
- [x] Curva parabólica determinística de entrada seguida por inércia.
- [x] Colisões par-a-par com restituição e transferência de momento; sem steering/orbit contínua.
- [x] Reduzir correntes de seis para cinco, cap simultâneo de 36 para 24; preservar segredo 85 e drops.

## Task 3 — nave e cenário
- [x] Forçar fallback vetorial no `nano-diamond-corridor`.
- [x] Acrescentar veios de nebulosa e poeira próxima, preservando composição aprovada.
- [x] Exportar e testar os 15 planos de cenário.

## Task 4 — ponte e meta-progresso
- [x] Chefe da fase 1 libera nave no Santuário sem encerrar a fase.
- [x] Interação, aproximação, animação de embarque e abertura da rota 02.
- [x] Persistir nave e totais; migrar saves antigos com chefe derrotado.
- [x] Transportar vidas, continues, armas, munição e score; gravar resultado da fase espacial em vitória/derrota; evitar duplicação de score em replay.

## Task 5 — Lari e menus
- [x] Fases de braços, corpo/núcleo, núcleo instável e cabeça humanoide.
- [x] Integrar hitbox da cabeça a tiros, EMP, dash e Ruptura; ataques próprios com telegraph.
- [x] Desenhar a cabeça sem glow radial de tela inteira.
- [x] Criar CSS compartilhado, safe areas, limites de viewport e painéis roláveis em ambas as fases.

## Task 6 — entrega e validação
- [x] Suite completa Node 22 aprovada no commit `234a469`; logs: https://github.com/dragoproducoes-web/Brumaflor/actions/runs/50599137360
- [ ] Confirmar o deploy Pages para o SHA final desta documentação e validar o link de preview.
- [x] Atualizar spec, prompt mestre, changelog e relatório.
- [x] Manter PR #4 aberta, sem merge em `main`.
- [ ] Fazer playtest físico em Safari/iPhone e medir FPS/legibilidade. Não foi executado pelo CI.

## Riscos restantes para o playtest
- Verificar a chegada física do jogador à nave no Santuário, incluindo o posicionamento no iPhone/desktop.
- Ajustar massas, velocidade e quantidade de asteroides conforme sensação real de jogo; os parâmetros atuais são determinísticos, não uma simulação gravitacional N-corpos.
- Validar contraste das 15 camadas em telas pequenas; novas texturas/imagens entram em etapa posterior.
