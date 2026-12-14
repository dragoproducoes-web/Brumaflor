# BRUMAFLOR — RELATÓRIO TÉCNICO DA ETAPA 6.2

## Estado

**Build:** Brumaflor 6.2  
**Base:** pacote completo da Etapa 6.1  
**Testes automatizados:** 43 arquivos aprovados  
**Save schema:** versão 7  
**Playtest visual humano:** pendente

## Resumo do que mudou

A 6.2 corrige a representação da arma e melhora a transição de portas, além de refinar progressão, HUD e comportamento de inimigos.

### Arma e personagem

O placeholder azul foi removido do desenho do protagonista. O renderer agora desenha um braço articulado e uma arma composta por peças gráficas distintas, com variação de silhueta por arma. A arma acompanha o ângulo de mira e mantém o ponto de saída do projétil alinhado à boca do cano.

### Entrada e segurança das portas

A transição passou a durar 1,18 s. Durante a entrada, o personagem se move até a passagem, reduz sua escala e opacidade; a porta recebe um efeito luminoso transitório e partículas convergentes. A troca de sala permanece idempotente. A construção do mundo divide os hazards quando eles cruzam a faixa de segurança de qualquer porta, evitando que o jogador seja ferido ao entrar ou sair.

### HUD

O HUD contém HP, energia, vidas, continues, arma atual e quantidade de munição. Objetivos e pistas maiores continuam no menu de pausa.

### Relés

Os quatro dispositivos de cada bioma permanecem distribuídos pela extensão horizontal do nível e agora ocupam alturas variadas, com prateleiras seguras onde não há suporte estrutural compatível.

### Inteligência dos inimigos

O código conserva patrulha limitada às plataformas, movimentação de flanqueamento, disparo preditivo e linha de visão. A nova memória de perseguição armazena a última posição visível e permite uma busca de até 1,9 s quando o jogador se oculta. Isso não equivale a navegação completa por grafos nem a um sistema de squad multiagente; é uma heurística tática local compatível com o motor atual.

### Chefes e desafio final

Os três chefes possuem corpo lógico de 220×230 px (5× a dimensão comum 44×46) e HP base 150, 180 e 300 no modo normal. O último chefe permanece numa arena escondida separada. No Vault, o patamar final fica em x=4640/y=180, com um vão e desnível a partir da plataforma de lançamento em x=4400/y=420; colisão e porta exigem dash e salto triplo. A geometria foi ajustada para eliminar a antiga sobreposição com a plataforma comum.

### Vidas extras

Há três vidas extras fixas: Hub atrás de parede destrutível, Canopy atrás de parede destrutível e Vault na rota final elevada. Foram removidas as vidas aleatórias de sequência de mortes para manter a contagem e a distribuição autoral exatamente em três.

## Inventário técnico das alterações

| Arquivo | Alteração |
|---|---|
| `index.html` | Título atualizado para 6.2 |
| `src/renderer.js` | Arma articulada, perfis visuais por arma, melhor entrada de porta e efeito de energia na passagem |
| `src/door-transition.js` | Duração de transição ampliada para 1,18 s |
| `src/main.js` | Identificação da porta ativa para o efeito visual durante a entrada |
| `src/world.js` | Plataforma final redesenhada, portal final deslocado, terceira vida ajustada |
| `src/combat.js` | Memória de última posição visível por até 1,9 s e busca local |
| `src/save.js` | Save schema avançado para 7 |
| `test-bosses-final-access.mjs` | Testa a geometria real do salto/dash e ausência de sobreposição de plataformas comuns |
| `test-door-integration.mjs` | Atualizado para assinatura de renderer com progresso de entrada |
| `test-door-transition-fade.mjs` | Mantém teste da transição com nova duração |
| `test-enemy-ai-distribution.mjs` | Verifica dispersão horizontal e vertical |
| `test-door-entry-animation.mjs` | Novo teste da animação e do efeito de portal |
| `test-door-hazard-clearance.mjs` | Novo teste de zona segura em todas as portas |
| `test-weapon-articulation.mjs` | Novo teste da arma articulada e alinhamento do cano |

## Resultado da suíte

Executado `./TESTAR_BRUMAFLOR.sh`:

**RESULTADO: 43 arquivos de teste aprovados.**

Cobertura inclui renderização programática das dez biomas e arena secreta, controles, mira, troca de input mouse/teclado, dash, arma, colisão, IA, portas, hazards, relés, pickups, save/load, vidas, continues, chefes e progressão.

## Limites desta validação

- Não foi realizado playtest humano nesta sessão.
- A tentativa de captura Chromium headless excedeu o limite de execução e não gerou uma imagem confiável; por isso não declaro inspeção visual manual concluída.
- O teste HTTP local respondeu 200 para o índice do jogo, mas isso é apenas smoke test de servidor/arquivos, não valida a experiência completa.
- O renderer da arma é procedural em Canvas, não uma nova spritesheet raster. O resultado deve ser avaliado visualmente dentro do jogo, em especial com o personagem virado para a esquerda e apontando para cima/baixo.
- Não foram criadas novas artes ambientais nem alterado o manifesto de slots; os assets herdados da 6.1 foram preservados.

## Fundamentação de design

1. A separação entre plataformas, obstáculos e componentes de movimento segue o vocabulário de análise de níveis 2D de Smith, Cha e Whitehead (2008), o que ajuda a impedir que a representação visual prometa uma colisão inexistente.
2. A perseguição pela última posição visível segue uma abordagem conhecida de AI search em jogos, evitando que agentes mantenham conhecimento perfeito do jogador mesmo após perder linha de visão (Al Enezi & Verbrugge, 2021).
3. A plataforma final usa ability-gating e combinação de repertórios motores, uma estrutura central a progressão Metroidvania: uma habilidade antes ausente abre uma rota e dá novo sentido a uma área (artigo de 2026 sobre affordances e progressão Metroidvania).
4. O efeito de antecipação dos ataques dos chefes e feedback visual da porta respeitam a importância de telegraphing e legibilidade, conforme discutido por Keren (GDC 2018) e Cooper (Game Anim).
5. A organização do HUD e o controle da complexidade visual decorrem de estudos que relacionam conteúdo semântico da interface e complexidade de fundo ao desempenho e à experiência em jogos de ação (Caroux et al., 2022/2023).

## Referências

- Smith, G., Cha, M. & Whitehead, J. (2008). *A Framework for Analysis of 2D Platformer Levels*. https://doi.org/10.1145/1401843.1401858
- Al Enezi, W. & Verbrugge, C. (2021). *Skeleton-based Multi-Agent Opponent Search*. https://ieee-cog.org/2021/assets/papers/paper_85.pdf
- Caroux, L. et al. (2022). *Influence of visual background complexity and task difficulty on action video game players’ performance*. https://doi.org/10.1016/j.entcom.2021.100471
- Caroux, L. et al. (2023). *Head-up displays in action video games*. https://doi.org/10.1080/0144929X.2022.2081609
- Keren, I. (2018). *Boss Up*. https://media.gdcvault.com/gdc2018/presentations/Keren_Itay_BossUp.pdf
- Cooper, J. *Game Anim: Video Game Animation Explained*. https://uat-preview85.sspbloomsbury.co.uk/app/downloadpdf?cachepagetype=%24cachepagetype&chapterPdfId=9781315105871.ch-003.pdf
- *Behavior Analysis and Game Design: The Contingencies of Video Game Genres* (2026). https://doi.org/10.1007/s40614-026-00528-x
