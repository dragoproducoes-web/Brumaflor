# PROMPT DE IMPLEMENTAÇÃO — BRUMAFLOR 8.5 / CONTROLES IPHONE DE DOIS POLEGARES

Você é o agente implementador trabalhando no repositório dragoproducoes-web/Brumaflor.

## Obrigatório antes de editar
1. Use Superpowers: `using-superpowers`, `brainstorming`, `writing-plans`, `test-driven-development`, `executing-plans`, `verification-before-completion` e `requesting-code-review`.
2. Trabalhe na branch `feat/iphone-two-thumb-controls`, nunca em `main`.
3. Leia integralmente:
   - `docs/superpowers/specs/2026-12-15-iphone-two-thumb-controls-design.md`
   - `docs/superpowers/plans/2026-12-15-iphone-two-thumb-controls.md`
   - `src/input.js`, `src/player.js`, `index.html`
   - testes `test-input-double-tap-dash.mjs`, `test-input-pointer.mjs`, `test-input-pointercancel-releases-buttons.mjs`, `test-contextual-controls.mjs`.
4. Faça baseline dos testes antes de editar. Não presuma que o estado do repositório é igual ao contexto desta tarefa.
5. Execute TDD estrito: escreva cada teste primeiro, rode e observe a falha esperada, só então implemente o mínimo.

## Objetivo
Tornar a campanha principal confortável no iPhone com dois polegares. Não reduzir as mecânicas nem criar outro jogo. A build 8.5 já tem joystick virtual flutuante à esquerda; o problema é a quantidade de botões separados à direita.

## Experiência desejada
- ESQUERDA: joystick analógico flutuante. Movimento horizontal continua alimentando o player atual. Flick curto para cima gera um único pulo. Toque duplo na mesma direção gera dash, respeitando os limites e regras do modo atual.
- DIREITA: uma área ampla de mira por arrasto que alimenta `pointerAim` no canvas lógico 960×540. Com auto-fire ligado, manter o dedo nessa área mira e dispara simultaneamente. Auto-fire inicia ligado e pode ser desligado.
- AÇÕES SECUNDÁRIAS: um único acionador abre menu radial/contextual com INTERAGIR, TROCAR ARMA, GRANADA e EMP. Selecionar executa uma ação uma vez; cancelar/fechar não executa nada.
- TOPO: manter PAUSA e MAPA fora da área de combate.
- Esconder a antiga grade `.aim-pad` + `.action-pad` apenas em dispositivos touch. Preservar teclado/mouse.

## Restrições invioláveis
- Não reescrever a engine.
- Não alterar física, velocidade, gravidade, pulo, dano, armas, cooldowns, custo de energia, duração do dash, inimigos, chefes, fases, progressão, saves ou arte.
- Não remover nem quebrar remapeamento de teclado/mouse.
- Não mudar o comportamento de outros perfis/modos. Auto-fire mobile deve ficar restrito ao modo plataforma/campanha.
- Não adicionar bibliotecas/dependências.
- Não usar giroscópio como controle principal.
- Não inventar dash vertical para o player da campanha se a implementação atual só aceita dash horizontal.
- Preservar a compatibilidade com Safari iOS/PWA e Pointer Events.

## Detalhes de implementação
- Reaproveitar o joystick existente; não criar dois sistemas de movimento.
- Separar IDs de ponteiro do joystick e da mira para suportar multi-touch.
- Tratar `pointerup`, `pointercancel`, `lostpointercapture`, `blur`, `visibilitychange`, pausa e fechamento de menus.
- Nunca deixar `fire`, `grenade`, `emp`, `jump`, `dash` ou `interact` presos.
- A mira touch deve atualizar `pointerAim` e `pointerActive` sem interferir na mira do mouse.
- Flick e double-tap precisam de limiares documentados e testes de borda; não gerar eventos duplicados.
- O menu radial deve ser acessível por toque, ter alvos grandes, respeitar safe-area e não cobrir o personagem/centro da ação mais do que o necessário.
- Preferências persistem em localStorage com fallback seguro quando storage falhar.

## Testes mínimos
1. Mira touch mapeia coordenadas corretamente para 960×540.
2. Multi-touch: joystick e mira podem ficar ativos simultaneamente.
3. Auto-fire ligado: arrastar na zona direita mantém `fire`; soltar libera.
4. Auto-fire desligado: arrastar mira sem disparar.
5. Flick para cima gera exatamente um `jump`.
6. Double-tap mesma direção gera um `dash`; direções opostas não.
7. Menu radial executa cada ação secundária uma única vez.
8. Cancelamento/blur/visibilitychange limpa todos os estados.
9. Testes existentes de pointer, dash, controles contextuais e remapeamento continuam passando.
10. Suíte completa: `for f in test-*.mjs; do node "$f" || exit 1; done`.

## Entrega
- Implementação na branch de feature.
- Testes novos e existentes verdes, com saída real dos comandos.
- Relatório com arquivos alterados, comportamento implementado, testes executados e limitações.
- PR para `main`, sem merge automático.
- Não declarar concluído se testes não forem executados ou se o playtest no Safari iPhone não tiver sido feito. Distinguir claramente validação automatizada e validação humana.
