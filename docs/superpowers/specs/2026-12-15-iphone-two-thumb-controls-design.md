# Brumaflor — controles táteis de dois polegares (iPhone)

**Data:** 2026-12-15  
**Base:** Brumaflor 8.5 / branch `main`  
**Branch de trabalho:** `feat/iphone-two-thumb-controls`

## Intenção

Tornar a campanha principal de Brumaflor jogável no iPhone usando confortavelmente dois polegares, sem reduzir a quantidade de mecânicas nem alterar a engine, física, combate, progressão, biomas, saves ou versão para teclado/mouse.

A build atual já tem joystick flutuante no lado esquerdo. O gargalo está no lado direito: mira em quatro botões direcionais e uma grade de oito ações. O novo sistema deve trocar a grade por uma superfície de mira por arrasto e agrupar ações menos frequentes em um menu contextual.

## Objetivos

- Polegar esquerdo: joystick analógico flutuante para movimento horizontal; gesto rápido para cima gera pulo; toque duplo na mesma direção gera dash quando a habilidade estiver desbloqueada.
- Polegar direito: arrastar em uma área ampla para mirar; com tiro automático ativado, manter o dedo nessa área também mantém o disparo.
- Ações de menor frequência (interagir, trocar arma, granada e EMP) acessíveis por um único botão secundário que abre um menu radial/contextual.
- Pausa e mapa permanecem fora da área de combate, no topo.
- Preferências mobile persistidas localmente: tiro automático ligado por padrão; opção para desligar; tamanho/posição dos controles e sensibilidade configuráveis se a arquitetura existente permitir sem reestruturar menus.
- Cancelamento de pointer, perda de foco, mudança de aba e abertura de menus devem liberar todos os estados pressionados.
- Preservar os controles de teclado/mouse e os perfis dos outros modos.

## Fora de escopo

- Não reescrever a engine nem substituir o joystick analógico existente sem necessidade.
- Não alterar dano, velocidade de projéteis, cooldowns, custo de energia, física de pulo ou duração/velocidade do dash.
- Não mudar a mira ou o disparo no teclado/mouse.
- Não adicionar dependências.
- Não criar uma versão separada da campanha para iPhone.
- Não forçar giroscópio.

## Abordagens consideradas

1. **Manter botões e apenas reduzir seu tamanho:** descartada. Reduz a área de toque e não resolve a necessidade de três ou mais ações simultâneas.
2. **Joystick esquerdo + mira direcional + botões contextuais menores:** descartada como solução principal. Continua exigindo alternância entre mira e tiro e ocupa grande parte da tela.
3. **Joystick esquerdo + gesto de pulo/dash + mira por arrasto à direita com disparo automático opcional + menu de ações secundárias:** escolhida. Reaproveita o joystick atual, libera a área direita e preserva acesso às mecânicas sem exigir três dedos.

## Regras de interação

- O joystick esquerdo continua flutuante e analógico. A leitura horizontal alimenta a movimentação existente.
- Um flick vertical curto para cima no joystick gera exatamente um evento de pulo por gesto; não deve gerar pulo ao apenas manter o joystick em posição neutra.
- Dois toques rápidos na mesma direção no joystick geram um evento de dash, com janela inicial de 280 ms, respeitando cooldown, energia e habilidade já existentes. A direção deve ser limitada ao que o modo atual suporta; não inventar dash vertical para o personagem da campanha se a física atual só suporta dash horizontal.
- A zona direita converte coordenadas de tela para o canvas lógico 960×540 e atualiza `pointerAim`. O disparo automático deve ser configurável e ativado por padrão apenas no modo plataforma/campanha.
- O menu secundário deve permitir selecionar `interact`, `switch`, `grenade` e `emp` por toque, sem disparar ações ao abrir/fechar ou ao cancelar o gesto.
- O sistema deve suportar multi-touch real: o ponteiro do joystick e o ponteiro da mira não podem cancelar um ao outro.
- Em telas de toque, ocultar os antigos `.aim-pad` e `.action-pad`; em dispositivos com mouse/teclado, manter a experiência atual.

## Restrições técnicas encontradas

- `index.html` contém o markup/CSS dos controles.
- `src/input.js` implementa o joystick flutuante, controles touch, pointer/mouse, remapeamento, cancelamento e estado de entrada.
- `src/player.js` consome `axisX()`, `held()` e `edge()`; a mira por ponteiro já existe, mas atualmente o ponteiro touch não a alimenta.
- `test-input-double-tap-dash.mjs`, `test-input-pointer.mjs`, `test-input-pointercancel-releases-buttons.mjs` e `test-contextual-controls.mjs` são testes de regressão relevantes.
- O projeto usa módulos JavaScript nativos e testes Node independentes; não há `package.json` na raiz.

## Critérios de aceitação

1. É possível mover, mirar e atirar usando apenas dois polegares, sem tocar em mira e tiro separadamente quando tiro automático estiver ligado.
2. O joystick suporta movimento simultâneo com a zona de mira em multi-touch.
3. Flick para cima gera um único pulo e toque duplo gera dash apenas quando elegível.
4. Menu secundário executa as quatro ações e não deixa botões presos.
5. Pointer cancel, blur, visibilitychange e pause limpam todos os estados mobile.
6. Preferências persistem após recarregar a PWA.
7. Mouse/teclado e demais perfis continuam funcionando.
8. Testes existentes e novos passam; validar manualmente em Safari iPhone na horizontal antes de publicar em `main`.
