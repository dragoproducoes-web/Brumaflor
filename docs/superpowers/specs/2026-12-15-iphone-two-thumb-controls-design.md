# Brumaflor 8.5 — especificação dos controles touch de dois polegares

**Data:** 15 dez. 2026  
**Base:** `dragoproducoes-web/Brumaflor`, versão 8.5  
**Branch:** `feat/iphone-two-thumb-controls`

## Problema

A interface mobile anterior exigia joystick de movimento, quatro botões de mira e uma grade de oito ações. Com dois polegares, o jogador precisava alternar constantemente entre movimento, mira, tiro e comandos adicionais.

O objetivo é preservar a complexidade de Brumaflor e adaptar a camada de entrada, sem simplificar campanha, física ou combate.

## Evidência e decisões

- **Seo & Hanf (2019), Journal of Usability Studies 14(4), 201–223:** estudo com 81 participantes na fase principal; touch direto foi mais eficaz em tarefas de duas mãos, controle físico indireto em tarefas de uma mão. Não é uma vitória universal do touch.  
  https://oasis.library.unlv.edu/art_fac_articles/25/
- **Teather, Roth & MacKenzie (2017), Entertainment Computing 21, 33–43:** Touch+Touch teve melhor desempenho global; Tilt+Touch foi próximo em algumas medidas, mas tilt para orientação prejudicou navegação. Giroscópio não será obrigatório.  
  https://doi.org/10.1016/j.entcom.2017.04.005
- **Apple HIG — Game Controls:** recomenda joystick flutuante à esquerda, toque direto para câmera/mira à direita, áreas amplas de input, menus secundários no topo, feedback de pressionamento e alvos frequentes de 44×44 pt (28×28 pt para controles menos importantes).  
  https://developer.apple.com/design/human-interface-guidelines/game-controls
- **GDC 2015 — Kayla Kinnunen, Controlling Carnage:** gestos puros não deram a resposta 1:1 esperada; botões tradicionais causavam erros de toque.  
  https://www.gdcvault.com/play/1021884/Controlling-Carnage-Effective-Side-Scroller
- **GDC 2026 — Alexis Denance / Ubisoft Da Nang, UX Mobile Porting Challenges:** playtests identificaram combinações direcionais difíceis, fricção na interação e necessidade de iterar posição, tamanho e feedback. Remapeamento foi considerado útil.  
  https://schedule.gdconf.com/session/ux-mobile-porting-challenges-prince-of-persia-the-lost-crown-case-study/915038  
  https://media.gdcvault.com/gdc2026/Slides/GDC_POPTLC_UX%2BMOBILE%2BPORTING%2BCHALLENGES_PDFVERSION.pdf
- **r/gamedev:** discussão qualitativa de desenvolvedores sobre joystick flutuante e feedback visual; sinal informal, não evidência científica.  
  https://www.reddit.com/r/gamedev/comments/1gmlemv/

## Solução implementada

### Polegar esquerdo — movimento
- Reutilizar o joystick flutuante existente, sem mudar física ou zona.
- Flick vertical curto para cima confirma um único `jump` no `pointerup`; `pointercancel` descarta o gesto.
- Dois flicks horizontais rápidos na mesma direção geram `dash` como atalho. Cada flick: até 320 ms; intervalo entre flicks: até 280 ms. Direções opostas e arrastos lentos não contam.
- A direção do dash é preservada por `axisX()` no frame em que o Player consome o evento.
- O botão DASH explícito na bandeja AÇÕES é a alternativa ao gesto. A engine continua validando habilidade, energia e cooldown.

### Polegar direito — mira e tiro
- Zona ampla à direita substitui os quatro botões direcionais.
- Arrastar atualiza `pointerAim` no espaço lógico 960×540.
- Auto-fire começa ligado: manter o dedo na zona mira e dispara; soltar interrompe o tiro.
- Auto-fire pode ser desligado e a preferência persiste em localStorage. Quando desligado, aparece botão de tiro manual.
- Ponteiros do joystick e da mira são independentes.

### Ações e navegação
- Topbar mantém PAUSAR, MAPA, AUTO-FIRE, USAR e AÇÕES.
- **USAR fica sempre visível no topo** para portas/objetos próximos; não fica escondido atrás de outro menu, reduzindo fricção de interação.
- A bandeja AÇÕES contém DASH, TROCAR ARMA, GRANADA e EMP. Fecha ao selecionar, tocar fora ou abrir pausa.
- Alvos frequentes têm pelo menos 44 px CSS, com safe-area e espaçamento; validar em Safari iOS.

### Compatibilidade
- Novo sistema apenas no contexto platformer.
- Outros contextos mantêm os controles touch legados.
- Teclado, mouse e remapeamento permanecem inalterados.
- Sem mudanças em `src/player.js`, física, dano, armas, energia, cooldowns, IA, fases, saves, arte ou renderização.
- Sem dependências novas; sem giroscópio como controle padrão.

## Critérios de aceitação

1. Mover, mirar e disparar simultaneamente com dois polegares.
2. Auto-fire OFF mantém mira e permite tiro manual.
3. Joystick e mira não cancelam seus ponteiros.
4. Flick de pulo confirma somente no release; cancelamento não pula.
5. Double-flick gera dash; gesto lento/oposto não; botão DASH também funciona.
6. USAR é acessível sem abrir AÇÕES.
7. Cancelamento, blur, visibilitychange, pause e releaseAll liberam estados.
8. Outros contextos e desktop preservam controles.
9. Suíte Node completa verde.
10. Playtest humano no Safari do iPhone em landscape antes de merge.

## Métricas de playtest

Comparar controle antigo e novo em travessia, combate comum e chefe. Registrar erros de toque, tiros perdidos, tempo para pulo/dash/ações, reposicionamentos de polegar e conforto após 5–10 minutos. Não promover o layout a padrão definitivo sem observação em aparelho real.
