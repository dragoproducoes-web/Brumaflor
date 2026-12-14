# BRUMAFLOR — ADENDO AO PROMPT-MESTRE 6.2
## Continuidade de implementação, validação e playtest

Use este adendo junto do ZIP completo `BRUMAFLOR_ETAPA_6_2.zip`. Esta versão parte da Etapa 6.1 e já inclui as alterações descritas em `CHANGELOG_V6_2.md`.

## 1. Regras de preservação

1. Não remover ou substituir o conteúdo já implementado na 6.2 sem motivo demonstrado por teste.
2. Preservar os dez biomas públicos, a arena oculta `sanctum`, o conteúdo autoral, o manifesto de assets, os fundos e os sistemas de save.
3. Não apagar nem deslocar as três vidas extras sem uma justificativa explícita de progressão.
4. Não reduzir o corpo lógico ou o HP dos chefes sem avaliar a curva de dificuldade.
5. Não reintroduzir a caixa azul de arma, o HUD de missões sobre o cenário ou carpetes de dano em zonas de entrada.
6. Não transformar o mapa em um conjunto de plataformas decorativas sem correspondência na geometria de colisão.

## 2. Critérios obrigatórios de regressão

### Personagem e armas
- O braço e a arma articulados devem permanecer presos ao ponto de empunhadura.
- O cano e o ponto de geração dos projéteis precisam coincidir nos oito ângulos de teclado e nos 360 graus de mouse.
- Cada uma das seis armas deve continuar identificável por nome no HUD e manter a munição correta.
- O disparo por teclado deve retomar a mira por teclado; mover ou clicar com o mouse deve reativar a mira livre.
- O dash sempre segue a direção da movimentação, não a mira.

### Portas
- Entrada com aproximação, animação, escala, luz e fade; uma única troca de sala por interação.
- Abertura livre e transparente; porta desenhada como arquitetura do bioma.
- Nenhum hazard pode intersectar a área de aproximação configurada em `approachSafeWidth`.
- Portas não podem criar hitboxes invisíveis no vão de passagem.

### IA
- Inimigos terrestres respeitam bordas, paredes destrutíveis, portões e barreiras.
- Atiradores respeitam linha de visão e antecipam a movimentação real do jogador.
- A memória da última posição vista dura no máximo 1,9 s; inimigos não podem saber a posição atual do jogador através de paredes.
- Encontros devem continuar distribuídos em largura e altura por todos os dez biomas públicos.
- Não aumentar a dificuldade apenas acumulando projéteis ou inimigos no mesmo ponto.

### Chefes e progressão
- Três chefes, corpos lógicos de 220×230 px, HP normal 150/180/300 e escala por dificuldade.
- O último chefe permanece em `sanctum`, numa arena separada.
- A plataforma final `vault-final-door-ledge` precisa exigir `tripleJump` e `dash`, sem plataforma comum sobreposta que permita ignorar o gate.
- O portal final no Vault deve permanecer no patamar elevado e conduzir à arena final.
- Exatamente três pickups fixos do tipo `life` com prefixo `life-secret-`: dois atrás de paredes destrutíveis e um após alcançar a rota final elevada.

### HUD
- Exibir HP, energia, vidas, continues, arma selecionada e munição.
- Objetivos, pistas longas e tabelas detalhadas permanecem no menu de pausa.
- Notificações temporárias não podem tapar a área de ação por longos períodos.

## 3. Próxima validação recomendada

1. Abrir o jogo no Chromium/Firefox em resolução desktop e no Safari/iPhone.
2. Realizar playtest manual da arma em oito direções, alternando mouse e teclado sem reiniciar a partida.
3. Entrar e sair de cada porta, inclusive nas zonas de cisternas, forja e reator, confirmando ausência de dano antes/depois da transição.
4. Testar inimigos perseguindo o jogador e perdendo sua linha de visão atrás de paredes.
5. Percorrer a plataforma de lançamento no Vault, validar o alcance com salto triplo + dash e confirmar que o último patamar não é acessível por rota comum.
6. Confirmar a aquisição das três vidas secretas e a persistência de pickups/continues após salvar e carregar.
7. Capturar screenshots de cada chefe, da arena final, do HUD e de cada porta para revisão visual.
8. Executar `./TESTAR_BRUMAFLOR.sh` e comparar o resultado com os 43 testes aprovados da 6.2.

## 4. Fundamentos de design usados nesta revisão

- **Níveis de plataforma 2D:** distinguir superfície, obstáculos, meios de movimento e áreas de desafio ajuda a compor níveis cuja arte representa a função real do espaço (Smith, Cha & Whitehead, 2008).
- **IA de perseguição:** busca pela última posição conhecida após perda de linha de visão evita tanto o conhecimento injusto da posição atual do jogador quanto o esquecimento instantâneo (Al Enezi & Verbrugge, 2021).
- **Legibilidade dos chefes:** antecipação, telegraphing, gestos previsíveis e objetivos claros dão ao jogador oportunidade de responder (Keren, GDC 2018; Cooper, *Game Anim*).
- **Gate por habilidade:** uma passagem que fica inacessível até a aquisição da habilidade correspondente deve demonstrar visual e espacialmente a nova possibilidade, e depois recompensar sua combinação (artigo de 2026 sobre affordances e progressão Metroidvania).
- **HUD e fundo:** os estudos de Caroux et al. (2022/2023) associam a complexidade do fundo e a relevância semântica do HUD ao desempenho e à experiência; a interface deve priorizar informação útil no momento da ação.

Esses trabalhos orientam a decisão, mas não substituem testes com jogadores nem demonstram que uma configuração única seja ideal para todo o público.

## 5. Fontes para consulta

- Smith, G., Cha, M. & Whitehead, J. (2008). *A Framework for Analysis of 2D Platformer Levels*. https://doi.org/10.1145/1401843.1401858
- Al Enezi, W. & Verbrugge, C. (2021). *Skeleton-based Multi-Agent Opponent Search*. IEEE Conference on Games / COG 2021. https://ieee-cog.org/2021/assets/papers/paper_85.pdf
- Caroux, L. et al. (2022). *Influence of visual background complexity and task difficulty on action video game players’ performance*. https://doi.org/10.1016/j.entcom.2021.100471
- Caroux, L. et al. (2023). *Head-up displays in action video games: the effects of physical and semantic characteristics on player performance and experience*. https://doi.org/10.1080/0144929X.2022.2081609
- Keren, I. (2018). *Boss Up*. GDC. https://media.gdcvault.com/gdc2018/presentations/Keren_Itay_BossUp.pdf
- Cooper, J. *Game Anim: Video Game Animation Explained*, capítulo sobre anticipation e telegraphing. https://uat-preview85.sspbloomsbury.co.uk/app/downloadpdf?cachepagetype=%24cachepagetype&chapterPdfId=9781315105871.ch-003.pdf
- *Behavior Analysis and Game Design: The Contingencies of Video Game Genres* (2026), seção sobre Metroidvania, affordances e ability-gating. https://doi.org/10.1007/s40614-026-00528-x

## 6. Saída esperada da próxima etapa

Qualquer etapa posterior deve entregar um ZIP completo e executável, documentação de alterações, relatório de regressão, testes automatizados e screenshots/playtest quando realizados. Diferenciar claramente testes de código, smoke test HTTP, renderização automatizada e playtest humano; não alegar uma validação que não foi executada.
