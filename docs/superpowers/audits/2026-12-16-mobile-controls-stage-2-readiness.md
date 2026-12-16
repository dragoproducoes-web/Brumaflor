# Auditoria de prontidão — Brumaflor / controles mobile Etapa 2

**Data:** 16/12/2026  
**Branch auditada:** `feat/iphone-two-thumb-controls`  
**PR:** #2 (draft; não mesclado)  
**Commit auditado:** `787398acc1004efddbd7fdf938e3244363e0fb28`

## Escopo e método

Revisão estática dos arquivos `index.html`, `src/input.js`, `src/player.js`, da especificação anterior e do plano de implementação. A auditoria usa revisão orientada a critérios, separação entre input/engine/UI e preservação de regressões. O plugin Superpowers solicitado não está disponível nesta sessão; portanto, este registro não afirma que uma execução do plugin ocorreu.

## Achados confirmados

### P0 — Bloqueadores para a nova experiência

1. **Pulo duplo no mesmo contato ainda não é reconhecido.** `src/input.js` usa `mobileGestureJumped` como booleano e permite somente um evento `jump` por contato. A engine em `src/player.js` já aceita até dois saltos quando `tripleJump` está desabilitado e até três quando habilitado; o gargalo está no reconhecimento do gesto, não na física do jogador.
2. **Troca de arma por toque duplo não existe na zona direita.** A troca ainda é um botão/ação separado (`switch`) e não há reconhecedor de double-tap na zona de combate.
3. **Interação continua dependente de botão.** `interact` é tratado como ação touch discreta; não há arbitragem contextual do joystick para cima entre interagir e mirar.
4. **Orientação portrait usa rotação CSS.** `@media(orientation:portrait)` transforma `#shell` em 90 graus; não há tela de orientação, suspensão de input/simulação nem rotina robusta de redimensionamento após `resize`/mudança de viewport.
5. **Proteção de seleção é local.** Os listeners `selectstart`, `contextmenu` e `dragstart` são ligados somente a `#touch`; menus e demais camadas não estão cobertos por uma regra global consistente.

### P1 — Ergonomia e acabamento

6. **Joystick ainda é visual.** `#virtual-joystick-base` e `#virtual-joystick-knob` são desenhados durante o contato. A zona lógica pode continuar ativa sem exibir esses elementos.
7. **Sensibilidade do analógico é conservadora.** A implementação atual usa raio de 48 CSS px e dead zone de 0,12. A curva de resposta pode ser refinada, com teste para evitar drift próximo ao centro.
8. **Bandeja/ações secundárias ocupam a região do HUD.** A folha de estilos posiciona controles superiores e a zona direita de forma independente, sem teste geométrico contra o HUD; precisa ser reorganizada com safe-area e alvos táteis.
9. **Caixa/realce da zona direita não foi isolado.** A zona usa classes `active` e `firing`; falta auditoria visual dos estados `:active`, foco, highlight do Safari e pseudo-elementos para identificar a origem exata da caixa relatada.

## O que está correto e deve ser preservado

- A engine já aceita pulo duplo (e triplo quando habilidade desbloqueada).
- O disparo é derivado do contato persistente e é liberado em pointerup/cancel.
- Pulo e dash já podem ser emitidos durante o mesmo contato de fogo, mas o pulo é limitado a um por contato.
- O joystick analógico e o vetor de mira contínuo são canais separados.
- O dash continua sujeito a habilidade, energia e cooldown na engine.
- A branch é isolada e o PR #2 está em draft; não há autorização para merge.

## Plano de correção recomendado

1. Substituir o booleano de pulo por contador/estado de gesto que permita dois swipes ascendentes distintos no mesmo pointer, com retorno à zona neutra entre eles; manter o fogo ativo.
2. Adicionar double-tap com janela temporal curta, cancelamento seguro e prioridade clara sobre down-drag/swipe; trocar arma via ação `switch` já existente.
3. Encaminhar joystick para cima a `interact` apenas quando houver alvo interativo válido no alcance; caso contrário manter movimento/mira normal. Remover o botão apenas depois de cobrir portas e mecanismos nos testes.
4. Aumentar resposta do analógico via curva configurável e zona morta menor, com histerese para evitar tremor.
5. Ocultar somente a camada visual do joystick, mantendo a captura e o vetor analógico.
6. Reposicionar utilitários em uma área compacta inferior/lateral próxima ao polegar, sem invadir HUD, safe areas ou centro de combate; remover o botão de troca.
7. Remover fundos, bordas, outline e tap-highlight da zona de gesto, mantendo Pointer Events.
8. Aplicar proteção de seleção/callout à raiz do app, menus e overlays, preservando inputs editáveis.
9. Trocar rotação CSS por gate de orientação portrait; suspender jogo/input e recalcular canvas/HUD/controles em `resize`, `orientationchange` e eventos de viewport.
10. Adicionar testes unitários de gestos e testes de integração para interações, viewport, seleção e regressão de teclado/mouse.

## Matriz de aceitação

| Requisito | Estado na branch auditada |
|---|---|
| Pulo simples mantendo fogo | Parcialmente implementado |
| Pulo duplo mantendo o mesmo contato | **Falha confirmada** |
| Dash mantendo fogo | Implementado; requer playtest |
| Troca de arma por toque duplo | **Ausente** |
| Interagir com joystick para cima | **Ausente** |
| Analógico mais sensível | **Pendente** |
| Joystick invisível | **Falha confirmada** |
| Botões especiais sem sobreposição | **Não comprovado; precisa ajuste/teste visual** |
| Caixa translúcida removida | **Não comprovado; origem ainda precisa ser isolada** |
| Seleção bloqueada em menus | **Falha confirmada** |
| Landscape sem rotação CSS/erro de viewport | **Falha confirmada** |
| CI automatizado anterior | 174 checks aprovados no commit anterior |
| Playtest físico no iPhone | Pendente |

## Limites desta auditoria

Esta é uma auditoria estática do código remoto. Não foi executado Safari em dispositivo físico, não foi feita captura de tela dos estados touch e não foi executada uma nova suíte após mudanças, pois nenhuma mudança funcional foi aplicada neste registro. Não declarar a Etapa 2 implementada nem publicada com base neste documento.

## Segurança de entrega

- Não alterar `main`.
- Manter PR #2 em draft.
- Não mesclar sem playtest humano no iPhone e aprovação explícita.
- Publicar nova prévia somente depois de implementação, CI aprovado e confirmação de deploy.
