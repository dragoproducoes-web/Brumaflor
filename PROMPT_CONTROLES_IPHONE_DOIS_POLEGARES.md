# PROMPT MESTRE — BRUMAFLOR / CONTROLES TOUCH DE DOIS POLEGARES

Implemente e audite a adaptação mobile da campanha principal no repositório dragoproducoes-web/Brumaflor, branch feat/iphone-two-thumb-controls. Não altere main diretamente.

## Objetivo
No iPhone em landscape, permitir deslocamento, mira e combate com dois polegares independentes. O jogador pode andar para a direita e mirar/disparar para cima, esquerda ou diagonais. Reduzir botões persistentes sem remover habilidades do jogo.

## Arquitetura final (fonte de verdade)
- Esquerda: joystick flutuante para deslocamento em oito direções. Flick rápido e intencional seleciona temporariamente a mira em oito direções, sem deslocar o personagem. Reancorar o joystick no ponto final do flick para que o movimento continue independente.
- Direita: arrastar para baixo e manter inicia fogo contínuo; levantar interrompe imediatamente. Flick para cima gera um pulo único. Flick horizontal gera dash para o lado escolhido. Toque parado não dispara.
- A mira temporária do lado esquerdo é aplicada enquanto o jogador atira; ao terminar o fogo, retorna ao eixo horizontal do facing.
- Ações secundárias: bandeja sob demanda para USAR, trocar arma, granada e EMP. Mapa e pausa permanecem sempre fora da bandeja.
- O dash da campanha continua horizontal e sujeito à habilidade, energia e cooldown da engine. Não inventar dash vertical/diagonal.

## Pesquisa e ergonomia
- Apple Human Interface Guidelines — Game Controls: https://developer.apple.com/design/human-interface-guidelines/game-controls
- Apple Human Interface Guidelines — Designing for Games: https://developer.apple.com/design/human-interface-guidelines/designing-for-games/
- Seo & Hanf (2019), Journal of Usability Studies 14(4): https://oasis.library.unlv.edu/art_fac_articles/25/
- Teather, Roth & MacKenzie (2017), Entertainment Computing 21: https://doi.org/10.1016/j.entcom.2017.04.005
- GDC 2015, Controlling Carnage: https://www.gdcvault.com/play/1021884/Controlling-Carnage-Effective-Side-Scroller
- Alvos táteis devem ter pelo menos 44 px, espaçamento suficiente e safe-area respeitada. Gestos precisam de feedback e nunca devem depender de precisão fina.

## Restrições
- Modificar apenas input, integração mínima de mira do Player, interface touch, testes e documentação.
- Preservar física, gravidade, colisões, armas, projéteis, dano, energia, cooldowns, bosses, IA, progressão, saves, fases, arte, animações e renderização.
- Preservar teclado/mouse, remapeamento e controles dos perfis nave/top-down.
- Usar Pointer Events com IDs independentes para joystick e zona de gesto.
- Tratar pointerup, pointercancel, lostpointercapture, blur, visibilitychange, releaseAll, pausa e troca de contexto.
- Sem dependências novas, auto-fire permanente ou giroscópio obrigatório.

## TDD e auditoria
Execute node test-mobile-two-thumb-controls.mjs e toda a suíte:
for f in test-*.mjs; do node "$f" || exit 1; done
Cobrir aim 8-way, rebase sem movimento involuntário, movimento depois do rebase, tiro contínuo apenas por down-drag/hold, pulo/dash por flick, multi-touch, cancelamentos, arrasto lento, toque parado, bandeja e regressões de desktop/perfis especiais.
Auditar o diff para garantir que nenhuma mecânica fora dos controles touch foi alterada. Registrar separadamente CI, revisão técnica e playtest humano. Não afirmar que Safari iPhone foi validado sem testar no aparelho.

## Entrega
Commits na branch experimental, PR para main em draft. Não fazer merge antes do playtest humano no Safari do iPhone em landscape.
