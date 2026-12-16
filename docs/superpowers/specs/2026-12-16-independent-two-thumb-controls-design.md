# Brumaflor — design: controles táteis independentes com dois polegares

**Data:** 16 de dezembro de 2026  
**Branch:** `feat/iphone-two-thumb-controls`

## Intenção
Tornar o combate da campanha principal utilizável no iPhone em landscape sem sobrecarregar a tela com botões, mantendo movimento e mira independentes. O jogador pode avançar para a direita e orientar/disparar para a esquerda, para cima ou em diagonais.

## Abordagens consideradas
1. **Joystick + grade fixa de botões:** explícita, mas exige precisão e ocupa a área de combate; rejeitada pela dificuldade ergonômica já observada.
2. **Mira por arrasto contínuo à direita com auto-fire:** fácil de descobrir, mas prende a mira à posição do dedo e pode disparar involuntariamente; rejeitada.
3. **Joystick esquerdo com flick independente de orientação + gestos explícitos à direita:** mantém deslocamento e mira como canais separados, deixa o centro livre e reduz os botões persistentes. Escolhida.

## Experiência aprovada
- **Polegar esquerdo:** joystick flutuante para deslocamento em oito direções. Um flick rápido e intencional seleciona temporariamente a mira em oito direções. O gesto é reconhecido sem deslocar o personagem; a origem do joystick é reancorada no fim do flick para que o movimento possa continuar independentemente.
- **Polegar direito:** arrastar para baixo e manter inicia fogo contínuo; levantar interrompe o fogo imediatamente. Flick para cima executa um único pulo. Flick horizontal executa dash para o lado escolhido. Um toque parado não dispara.
- A mira temporária do polegar esquerdo é usada enquanto o jogador atira. Ao terminar o disparo, a mira retorna ao eixo horizontal do facing. Cancelamento de ponteiro libera o tiro e não aciona pulo/dash.
- **Ações secundárias:** bandeja compacta sob demanda para USAR, trocar arma, granada e EMP. Pausa e mapa permanecem fora dela.
- Gestos não criam dash vertical/diagonal: a engine continua responsável por validar habilidade, energia e cooldown; o dash de campanha é horizontal.

## Limites e preservação
- Alterações permitidas: `src/input.js`, `src/player.js`, `index.html`, testes e documentação desta funcionalidade.
- Preservar física, colisões, dano, armas, projéteis, energia, cooldowns, IA, bosses, progressão, saves, fases, arte e animações.
- Preservar mouse/teclado, remapeamento e perfis de nave/top-down. Os controles touch legados desses perfis continuam separados.
- Sem dependências novas, sem giroscópio obrigatório, sem auto-fire permanente.

## Detalhes de implementação
- Pointer Events e IDs independentes para joystick e zona de gesto.
- Flick esquerdo: limiar mínimo de 32 CSS px, janela máxima de 240 ms, quantização para oito direções e rebase do joystick no endpoint.
- Gesto direito: pulo/dash em até 320 ms; down-drag de pelo menos 28 px com predominância vertical inicia fogo contínuo.
- Tratar pointerup, pointercancel, lostpointercapture, blur, visibilitychange, releaseAll, pausa e troca de contexto.
- Botões secundários com área tátil de pelo menos 44 px e respeito à safe area.

## Critérios de aceitação
1. Movimento e mira podem apontar para direções diferentes simultaneamente.
2. Flick de mira não gera movimento involuntário; o joystick volta a responder após rebase.
3. O tiro depende do gesto para baixo e termina no pointerup/cancel.
4. Pulo e dash são disparados uma única vez por flick intencional.
5. Nenhum ponteiro cancela o outro; todos os estados são limpos em perda de foco/cancelamento.
6. Teclado, mouse e outros perfis mantêm seu comportamento.
7. Suíte Node completa passa; Safari real em iPhone landscape ainda exige playtest humano.
