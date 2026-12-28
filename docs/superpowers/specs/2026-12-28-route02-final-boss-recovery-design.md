# Recuperação final da Travessia Vetorial

**Data:** 28 de dezembro de 2026  
**Base:** `fix/route02-final-gate-top-entry`  
**Branch de recuperação:** `fix/route02-final-boss-recovery`

## Problemas reproduzidos e causas

1. **Nave com desaparecimento intermitente.** O renderer e o spritesheet são idênticos aos da última branch em que a nave tinha sido considerada estável. O PNG atual contém os três frames de corpo válidos e `drawShip()` é chamado depois de fechar a transformação/clipping do mundo. A diferença crítica é o service worker: `sw.js` continua com o cache `brumaflor-8-5-pwa-v6-route02-revision2` e usa cache-first para JavaScript, imagens e HTML. Os commits posteriores não mudaram a versão do cache; um navegador que conserva a PWA pode continuar executando o renderer antigo depois da publicação nova.
2. **Linha de código/telemetria visível.** O atalho `MODO DE TESTE · ÚLTIMA FORMAÇÃO` ativa `testDiagnostics`; `updateTestDiagnostics()` escreve continuamente FPS, tempos, heap, contagens e estado numa faixa monoespaçada no rodapé. A telemetria foi deixada visualmente ativa no próprio modo usado para testar.
3. **Lari aparece sem aproximação.** `spawnBossIfNeeded()` cria Lari já no campo de visão e muda `bossEncounterState` para `BOSS_ACTIVE` no mesmo frame. `updateBoss()` passa a animar e atacar sem fase de entrada.
4. **Quadrado de hit ao acertar Lari.** `drawBoss()` desenha `fillRect(-boss.w/2, -boss.h/2, boss.w, boss.h)` com o brilho de hit, cobrindo o retângulo inteiro do chefe em vez de realçar a forma da criatura.
5. **Campo de asteroides pesado junto do chefe.** A última janela de asteroides começa em 84.500 e a onda de Lari surge por volta de 84.420. O spawner permite 24 asteroides ativos, continuando a criar formações durante a luta.

## Objetivo

Recuperar a estabilidade da etapa final e dar uma transição legível, contínua e sem sobrecarga: a nave permanece visível, o teste não escreve telemetria na tela, Lari entra de cima com uma aproximação animada antes de atacar, o feedback de dano respeita a silhueta do chefe e o campo de asteroides é limitado durante o encontro final.

## Contrato de comportamento

### Atualização confiável da PWA e nave
- Incrementar o nome do cache do service worker para uma versão nova e única.
- Usar network-first para recursos same-origin do jogo e atualizar o cache com respostas válidas; em falha de rede, servir a cópia armazenada. Navegação sem cache continua com fallback para `index.html`.
- Fazer o navegador verificar o script do service worker sem reutilizar uma cópia HTTP antiga (`updateViaCache: 'none'`).
- Manter intactos o spritesheet, os frames, o renderer já testado, o fallback procedural e a ordem de desenho da nave.
- Um erro transitório de desenho do atlas precisa continuar recorrendo ao fallback procedural no mesmo frame.

### Modo de teste sem linha de diagnóstico
- Remover o elemento visual `#test-diagnostics` e seu CSS.
- Manter as métricas de FPS, execução, renderização, heap e contagem de entidades em `state.testMetrics` para auditoria automatizada, sem escrever uma linha de telemetria sobre a tela.
- Preservar o botão de vida infinita do teste. O modo de teste continua sem gravar progresso ou recompensa da campanha.

### Aproximação de Lari
- Ao concluir a formação pré-chefe, criar Lari inteiramente acima da borda superior do playfield.
- Manter `cameraY` parada durante a aproximação.
- Animar a descida até a posição normal de combate ao longo de 2,8 segundos com easing suave.
- Durante a aproximação: `boss.state === 'APPROACH'`, `bossApproachActive === true`, `bossEncounterState === 'BOSS_INTRO'`, vulnerabilidade zero, sem telegraph e sem projéteis de ataque.
- Ao terminar: gerar um único evento `boss-approach-complete`, mudar para `BOSS_ACTIVE`/ `MANIFESTATION`, esperar pelo menos 1,25 s antes do primeiro telegraph e só então iniciar o ciclo de combate.
- Manter posições relativas do núcleo, braços e cabeça atualizadas durante a aproximação para que a primeira frame de combate não salte hitboxes.

### Feedback de hit
- Eliminar o retângulo global de brilho do chefe.
- Usar flash localizado na silhueta/pontos vulneráveis, sem quadrado, outline da hitbox, retângulo de colisão ou polígono de depuração visível.
- Preservar as colisões e hitboxes reais para o combate.

### Asteroides no encontro final
- A geração normal das cinco correntes e sua física permanecem iguais antes de Lari.
- A partir da criação de Lari, interromper novos spawns do cinturão.
- Reduzir os asteroides remanescentes a no máximo quatro durante aproximação/luta, priorizando os mais afastados da nave; após derrotar Lari, limpar os asteroides restantes para uma chegada calma a Fäng.
- Não alterar `src/space/space-route-02-hazards.js`, os movimentos, a colisão, o culling, as sementes ou as recompensas dos asteroides comuns.

## Não objetivos
- Não alterar as 13 áreas/biomas, o comprimento de 96.000 unidades, armas, dano, saúde da nave, controles touch, escudos, Ruptura, escorts, save/campaign progression, arte original, spritesheet da nave ou os quatro estágios de Lari.
- Não encerrar a rota automaticamente quando Lari for derrotada; a chegada a Fäng continua sendo jogável.
- Não fazer merge para `main` nem mesclar as PRs anteriores.
- Não declarar teste visual real em iPhone concluído sem o usuário fazer esse teste.

## Critérios de aceite
- Service worker v7 instala novo cache e serve os scripts/imagens da rede quando disponíveis; usa cache como fallback offline e remove caches Brumaflor anteriores.
- O modo de teste conserva as métricas mas não cria faixa monoespaçada visível.
- Para dez seeds, a formação limpa, Lari começa fora da tela, entra suavemente com a câmera parada, não ataca antes de chegar, e inicia um único ciclo depois de entrar.
- O render de hit de Lari não desenha um retângulo de `boss.w × boss.h`.
- Quando Lari existe, não nascem novos asteroides, há no máximo quatro remanescentes; ao derrotá-la, não restam asteroides.
- Os testes de sprite/fallback da nave continuam aprovados; a branch de recuperação força o navegador a buscar recursos novos.
- Simulação completa da rota e suíte Node 22 integral passam.
- GitHub Pages publica o mesmo SHA validado em `/preview/space-route-02.html`.
