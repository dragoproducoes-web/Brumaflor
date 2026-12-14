# BRUMAFLOR — PROMPT-MESTRE DE MANUTENÇÃO PONTUAL V5.0

## Objetivo
Manter e refinar `Brumaflor — Ecos da Última Cidade` sem descaracterizar o que já funciona. Esta versão parte do ZIP Etapa 4.0 e consolida somente correções solicitadas: segurança/interação de puzzles e portas, remoção definitiva da moldura de viewport, distribuição dos puzzles, física horizontal, mira de 360°, interceptação de projéteis, vidas/continues, munição especial e preparação dos caminhos de arte.

## Regra de escopo
1. Não reescrever motor, mapa, câmera, progressão, IA, HUD, dificuldade ou controles se não houver defeito reproduzido ou requisito explícito.
2. Preservar as 10 salas, a ordem e a disposição das 28 portas, o tempo total de exploração e as rotas de plataformas existentes.
3. Não apagar recursos que o usuário aprovou (menu inicial, dificuldade, salto triplo, dash, bloqueios, segredos, mapa conectado e checkpoints únicos).
4. Antes de modificar: fazer cópia de trabalho, ler arquivos/testes atuais, reproduzir o defeito e adicionar teste de regressão.
5. Distinguir `implementado`, `testado automaticamente`, `verificado em navegador` e `testado por pessoa`. Não chamar teste de unidade de playtest.
6. Nesta etapa não gerar imagens. Preparar slots e loaders opcionais para sessão futura de arte; manter fallback procedural/arte v4 até arquivos RGBA válidos serem colocados nos caminhos do manifesto.

## Fontes de verdade
- Código, dados e testes do ZIP Etapa 4.0 são a fonte de verdade do gameplay.
- `assets/art_v5/manifest.json` é a fonte de verdade dos caminhos e dimensões dos novos slots.
- Não tratar nomes, rascunhos ou imagens conceituais como assets de runtime.

## Requisitos de gameplay a preservar e verificar

### Portas e puzzles
- Manter as 28 portas e seus links. A porta é arquitetura integrada ao bioma: massa de parede, arco escavado, vão central profundo, ombreiras e raízes ancoradas ao chão e soleira sobreposta ao piso. Não usar oval luminoso, anel de UI ou plaqueta flutuante.
- Porta/portal comum não é sólido e não causa dano; a interação é por proximidade + comando. As fechaduras físicas específicas (`gate`, `barrier`) continuam sólidas somente quando representam bloqueio de rota intencional.
- Manter 10 puzzles, um por bioma, cada um com quatro estações espacialmente distribuídas por mais de 600 unidades. Variar sequência, circuito e sincronização.
- Dispositivos de puzzle são elementos visuais/interativos, não hitboxes sólidas, paredes ou hazards. A interação usa distância 2D curta; não ativar de longe apenas por proximidade horizontal.
- Cada estação precisa de suporte de plataforma seguro e alcançável. Suportes de acesso são unidirecionais, ficam fora de hazards e não substituem a geometria original do mundo.
- Preservar progressão de três relés obrigatórios e puzzles opcionais.

### Moldura e espaço visual
- Não desenhar moldura fixa em coordenadas de viewport: sem chão/teto/laterais/cantos de primeiro plano, vinheta ou máscara de borda.
- As extremidades da tela ficam abertas. O cenário, as plataformas, o chão e o teto que pertencem ao mundo usam coordenadas de mundo e acompanham a câmera naturalmente.
- Imagens futuras de `ground.png` e `ceiling.png` são texturas tileables de mundo por bioma, nunca overlays fixos da tela.

### Física e movimentação
- Preservar aceleração e velocidade principais. Reduzir apenas o arrasto exagerado que produz moonwalking.
- Sem comando horizontal, o atrito deve reduzir momentum de forma perceptível. Ao inverter direção, o personagem freia antes de virar; sprite nunca deve caminhar visualmente contra a velocidade por tempo prolongado.
- Mira em teclado: oito direções (cardinais e diagonais), tiros estritamente verticais quando só W/S estiver pressionado.
- Mira analógica por mouse: qualquer ângulo de 0–360°, compensando a câmera; clique esquerdo dispara. Teclado direcional substitui a mira do mouse enquanto pressionado.
- Touch mantém controles agrupados em duas mãos/áreas: movimento à esquerda; mira e conjunto de ações à direita. Tiro e pulo são adjacentes no conjunto de ações.

### Vidas, continues e loot
- Nova partida começa com cinco vidas e barra de integridade. Perder integridade até zero consome uma vida e respawna na Computaflor; perder a quinta sem continue gera Game Over.
- Cada chefe derrotado deixa exatamente um item de continue coletável, mesmo quando vários impactos ocorrem no mesmo frame. Saves legados com chefe já derrotado precisam migrar o item ausente, sem duplicar drops coletados. Ao consumir um continue após a última vida, restaurar cinco vidas.
- A sequência de mais de dez inimigos comuns derrotados sem sofrer dano efetivo produz uma vida extra coletável. Dano efetivo zera a sequência; hits ignorados por invulnerabilidade não contam como dano. Dano efetivo zera a sequência; hits ignorados por invulnerabilidade não contam como dano.
- Coletáveis de vida e continue persistem no save e não são duplicados ao recarregar.

### Armas e combate
- Armas especiais têm munição finita positiva no momento de desbloqueio, consomem munição corretamente e mostram quantidade no HUD.
- Armas atuais: rifle, dispersor, foguete, espinhos, arco de fase e míssil guiado. Munição vazia deve fazer fallback seguro para rifle, sem NaN ou disparo gratuito.
- Míssil guiado deve corrigir trajetória em direção a alvo válido, sem atravessar limites do mundo.
- Projéteis do jogador podem interceptar projéteis inimigos. A colisão deve testar a trajetória varrida dos dois projéteis no intervalo do frame, não apenas as posições finais, para não perder cruzamentos rápidos.
- Projéteis continuam respeitando terreno, paredes e barreiras relevantes.

### Bloqueios e acesso ao chefe final
- Preservar os bloqueios existentes e sua rota superior.
- Rotas de entrada na Câmara do Núcleo/arena final permanecem fechadas até o jogador possuir Salto Triplo e Dash.
- Verificar que o requisito se aplica a todos os links que entram no bioma final e ao selo dentro da sala.
- Não inventar novas salas, encurtar a fase nem alterar duração de exploração.

## Slots de arte para a próxima sessão (sem gerar imagens agora)
O renderer já procura os caminhos em `assets/art_v5/`. Colocar um asset válido deve apenas substituir o fallback visual; não pode alterar colisão ou gameplay.

- Plataformas por bioma: `surface.png` 512×128 RGBA, `body.png` 512×256 RGBA, `cap.png` 128×160 RGBA, `root_support.png` 128×768 RGBA.
- Chão e teto de mundo por bioma: `ground.png` 1024×256 RGBA tileable, `ceiling.png` 1024×128 RGBA tileable.
- Portas por bioma: `<bioma>_arch.png` 768×704 RGBA, arquitetura integrada e abertura central transparente.
- Puzzles por bioma: `<bioma>_console.png` 480×512 RGBA, arte visual sem geometria de colisão.
- Inimigos: 12 faixas horizontais 2048×256 RGBA, oito quadros de 256×256 por faixa.
- Chefes: três faixas horizontais 2048×256 RGBA, oito quadros de 256×256.
- Não pintar quadriculado como transparência. Validar alfa real, pivô, escala, continuidade entre quadros e bordas tileables.
- Não criar qualquer asset de moldura screen-space.

## Testes obrigatórios
1. Portas: 28 links, layout preservado, arte integrada, sem collider de portal; gates intencionais permanecem sólidos.
2. Puzzles: exatamente um por bioma, quatro estações espalhadas, sem hitbox/hazard, suporte acessível e interação em distância 2D.
3. Moldura: ausência completa de desenho screen-space de bordas; viewport aberta.
4. Atrito: soltar movimento reduz velocidade; inverter direção não causa moonwalking prolongado.
5. Mira: W/S, setas, diagonais, cima/baixo puro, troca de face, mouse em ângulos arbitrários e offset de câmera.
6. Armas: munição, consumo, padrões de tiro, fallback sem munição e míssil guiado.
7. Interceptação: colisão de projéteis em trajetórias que se cruzam entre frames.
8. Vidas: 5 vidas, Game Over, continue de chefe, vida extra na 11ª morte sem dano efetivo.
9. Salvamento: persistir vidas, continues, armas, munição, loot e posição canônica de Computaflor.
10. Bloqueios: rotas superiores e requisito de salto triplo + dash para a sala final.
11. Render: todas as 10 salas, inimigos, chefes, consoles, portas e fallbacks.
12. Rodar todos os testes Node, `node --check` em todos os módulos, auditoria de IDs HTML e smoke test HTTP. Tentar navegador real; registrar falha/timeout.

## Entregáveis
- ZIP inicializável.
- Relatório de causa-raiz e matriz de testes.
- Changelog e manual de controles.
- Manifesto CSV/JSON de assets atuais e slots pendentes.
- Script `TESTAR_BRUMAFLOR.sh` que executa toda a suíte.

## Regra final
Não ampliar o escopo por iniciativa própria. O sucesso desta etapa é corrigir os pontos nomeados, preservar o que já está bom e deixar os próximos assets prontos para entrar sem mudanças de física, colisão, posicionamento, progressão ou câmera.
