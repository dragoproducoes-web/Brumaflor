# PROMPT MESTRE — BRUMAFLOR / CONTROLES TOUCH CONTÍNUOS (iPHONE)

Implemente e audite a revisão mobile da campanha principal na branch `feat/iphone-two-thumb-controls`. Não altere `main`.

## Objetivo de experiência
Criar combate fluido com dois polegares, sem interromper ações para trocar de gesto.

### Polegar esquerdo — movimento e mira analógica
- Joystick flutuante com movimento analógico em 360°.
- Enquanto o jogador mantém fogo, deslizar o mesmo dedo atualiza a mira continuamente em qualquer ângulo, sem quantização em oito direções e sem exigir novo toque.
- A mira touch tem prioridade durante o disparo; fora dele, movimento e facing continuam com a lógica normal da engine.
- Manter ponteiro e estado independentes do polegar direito.

### Polegar direito — combate por contato persistente
- Tocar e arrastar para baixo inicia fogo contínuo; manter o contato mantém os disparos.
- Durante o mesmo contato, deslizar para cima aciona um pulo e deslizar para a esquerda/direita aciona dash no sentido correspondente.
- Pulo e dash são reconhecidos durante `pointermove`, não apenas ao levantar o dedo.
- Acionar pulo/dash não pode liberar o fogo nem cancelar o ponteiro de combate.
- Levantar o dedo, cancelar o ponteiro ou perder captura interrompe o fogo imediatamente.
- Um toque parado não dispara. Cada gesto de pulo/dash deve ser disparado no máximo uma vez por contato.

### Descer plataformas
- Reconhecer o comando simultâneo para baixo nos dois polegares: joystick esquerdo inclinado para baixo + arrasto/hold descendente no lado direito (que inicia fogo).
- Atravessar apenas plataformas unidirecionais/one-way. Não atravessar chão sólido.
- Preservar a combinação existente de teclado para descer plataformas.

## Interface e ergonomia
- Bloquear seleção de texto, callout/menu contextual e drag nativo do Safari dentro da interface do jogo: `user-select:none`, `-webkit-user-select:none`, `-webkit-touch-callout:none`, `touch-action:none`, prevenção de `selectstart`, `contextmenu` e `dragstart`.
- Botões independentes e sempre visíveis no alto à direita para USAR, ARMA, GRANADA e EMP. Não esconder ações essenciais em menu expansível.
- Mapa e pausa permanecem acessíveis. Respeitar safe-area, alvos táteis de pelo menos 44 px e espaçamento entre botões.
- Botões de utilidade não podem roubar/cancelar o ponteiro de movimento ou combate.
- Dar feedback visual discreto de contato, disparo, pulo e dash sem cobrir inimigos.

## Restrições técnicas
- Usar Pointer Events e IDs independentes para joystick, combate e botões.
- Tratar `pointerup`, `pointercancel`, `lostpointercapture`, `blur`, `visibilitychange`, `releaseAll`, pausa e troca de contexto.
- Preservar teclado/mouse, remapeamento e perfis nave/top-down.
- Preservar física, gravidade, colisões, armas, projéteis, dano, energia, cooldowns, bosses, IA, progressão, saves, fases, arte, animações e renderização.
- Não adicionar dependências, auto-fire permanente, giroscópio ou habilidades novas. Dash continua sujeito a desbloqueio, energia e cooldown da engine.

## Testes obrigatórios
Cobrir:
1. Seleção/callout nativo bloqueado na área de jogo.
2. Mira analógica contínua enquanto desliza, em qualquer ângulo, sem novo toque e sem snap de oito direções.
3. Movimento e mira independentes com dois dedos.
4. Down-drag + hold dispara; pointerup/cancel interrompe imediatamente.
5. Pulo para cima e dash lateral durante o mesmo contato de fogo, sem interromper disparos.
6. Comando simultâneo para baixo atravessa plataforma one-way e não atravessa chão sólido.
7. Multi-touch, cancelamentos, perda de captura, blur, visibilitychange e releaseAll sem ações presas.
8. Botões USAR, ARMA, GRANADA e EMP separados no topo direito.
9. Regressões de teclado/mouse e perfis especiais.

Executar `node test-mobile-two-thumb-controls.mjs` e todos os `test-*.mjs` com Node 22. Auditar o diff e registrar separadamente testes automatizados, CI e playtest humano. Não alegar validação no Safari sem teste físico no iPhone.

## Entrega
Commitar somente na branch experimental, atualizar PR #2 em draft e publicar a prévia em `/preview/` pelo workflow Pages existente. Não mesclar o PR antes do playtest humano no Safari do iPhone em landscape e aprovação explícita do responsável pelo projeto.
