# Brumaflor — Expansão da Travessia Vetorial (Fase 02)

**Data:** 19 de dezembro de 2026  
**Base da expansão:** `feat/iphone-two-thumb-controls` em `f8c78d62cc0fe1d8ff0ca0f3e12ee564c1274e41`  
**Branch de trabalho:** `feat/space-route-02-tuning`

## Intenção

Transformar a Travessia Vetorial em uma fase espacial mais viva, perigosa, explorável e recompensadora, com progressão dentro da própria missão. A nave deve ganhar capacidades ao recuperar elementais; asteroides devem ser obstáculos físicos com consequências e oportunidades; checkpoints devem reduzir a repetição frustrante; a rota deve ganhar ritmo de combate em ondas legíveis; e a apresentação deve comunicar escala, profundidade e personalidade.

A expansão é incremental. A fase atual já possui ondas, 13 setores, asteroides, destroços destrutíveis, caches, itens, segredos, armas e batalha de chefe. Esses sistemas serão aprofundados, não descartados.

## Objetivos

1. **Escoltas elementais:** permitir capturar elementais espaciais ao longo da rota. Cada elemental recuperado ativa uma unidade-escolta que orbita a nave principal e dispara automaticamente contra inimigos válidos. Cada escolta possui dois pontos de integridade; cada impacto absorvido remove um ponto. Duas escoltas completas podem absorver quatro impactos no total. As escoltas destruídas não reaparecem por regeneração gratuita durante a tentativa.
2. **Asteroides com presença física:** variar massas, tamanhos, velocidades, órbitas e trajetórias. Colisões devem empurrar a nave de forma perceptível e controlada, além de causar dano apenas pelas regras de invulnerabilidade existentes. Asteroides podem ser evitados ou destruídos. Alguns ocultam recursos, armas, vidas, elementais, chaves de atalho e segredos.
3. **Rota e combate mais ricos:** aumentar variedade e frequência de encontros com composição deliberada por setor. Usar inimigos de preenchimento entre grandes ondas, sem cobrir o campo com projéteis indistinguíveis. Preservar janelas de leitura, rotas de fuga e telegraph dos ataques.
4. **Checkpoints:** estabelecer marcos após setores ou encontros importantes. Ao perder uma tentativa, oferecer continuação no último checkpoint alcançado, preservando inventário e progresso seguro do trecho, sem conceder recompensas duplicadas nem contornar o chefe.
5. **Ambiente em camadas:** compor a travessia Terra → Titã (nome de trabalho para Sangue Frio) com planos de fundo, planos intermediários, objetos de primeiro plano e partículas independentes. A composição vertical deve permitir interpolação contínua: a Terra desaparece pelo limite inferior e Titã entra pelo limite superior. O progresso do cenário será ancorado à posição normalizada da rota, não ao relógio absoluto, para não avançar quando o jogador estiver bloqueado em uma arena.
6. **Interface e menus:** redesenhar o menu de entrada, pausa e encerramento; criar hierarquia visual clara, botões com estados táteis e animações curtas; introduzir ilustração/skin da nave e uma figura/personagem visual coerente com o universo. Em telas mobile, preservar legibilidade e áreas de toque.
7. **Acessibilidade e desempenho:** respeitar redução de flashes, oferecer redução de movimento quando pertinente, manter contraste alto entre projéteis e fundo, evitar animações pesadas em telas móveis e limitar entidades ativas.

## Decisões de design

### Escoltas

- As duas unidades devem parecer entidades energéticas/elementais, não pequenas cópias sólidas da nave; isso evita que o jogador espere colisão física entre elas e o cenário.
- Órbita responsiva em formação ao redor da nave, com suavização suficiente para evitar tremulação em alta velocidade.
- Cada escolta tem `maxIntegrity = 2` e `integrity = 2`; qualquer ataque que normalmente danificaria a nave é interceptado primeiro por uma escolta viva. Um impacto consome exatamente um ponto de integridade.
- O disparo automático tem cadência limitada e procura o alvo hostil mais próximo dentro da área visível. Não dispara contra entidades neutras ou chefes invulneráveis.
- Elementais podem ser capturados por colisão/raio de coleta no jogo. A primeira e a segunda captura ativam escolta 1 e 2. Capturas adicionais convertem-se em uma recompensa de energia/recarga, não em terceira escolta.
- A HUD mostra duas unidades e os dois pontos de integridade de cada uma; menus explicam onde foram recuperadas e o estado atual.

### Asteroides, segredos e atalhos

- Introduzir classes de massa (fragmento, médio, pesado e mineral) com força de empurrão escalonada pela massa e pela velocidade relativa.
- Empurrão aplica impulso ao movimento da nave com limite e amortecimento; não muda a física global, aceleração base, colisões gerais nem dash.
- Colisão tem feedback visual e sonoro próprio. Dano continua passando por `damageSpaceRoutePlayer`, respeitando invulnerabilidade.
- Asteroides especiais podem guardar itens, e uma pequena parcela guarda conteúdo secreto. O brilho/mineralogia, telegraph e comportamento devem sugerir que vale investigar.
- Atalhos são desvios opcionais de uma seção, abertos por mecanismo/fragmentos; eles podem encurtar um trecho intermediário, mas nunca ignorar uma arena de chefe, o encontro final ou gatilhos essenciais de progressão.
- Criar oportunidades de esquiva: evitar não pode ser pior que destruir; o jogador deve conseguir passar por corredores legíveis.

### Checkpoints

- Checkpoints são salvos localmente com chave versionada e validados antes de restaurar.
- Salvar apenas em marcos seguros: transição entre setores após a resolução do encontro local, ou após uma arena/objetivo explicitamente finalizado.
- O snapshot conserva estado do jogador, inventário, armas, recursos, score, segredos completados, caches coletados e marcadores de geração de conteúdo. Efeitos transitórios, projéteis, partículas e ameaças vencidas não devem reaparecer ao restaurar.
- A restauração limpa estados transitórios e retoma no início do próximo trecho seguro. Não deve conceder vidas, armas ou pontos extras por recarregar.
- Save antigo, JSON corrompido, versão desconhecida e armazenamento indisponível devem cair para início normal sem sobrescrever saves inválidos.

### Ritmo da rota

- O desenho de encontros deve alternar apresentação de ameaça, prática, variação, clímax e respiro; a densidade maior não significa spawning aleatório ilimitado.
- Distribuir pequenas formações e inimigos de preenchimento entre os encontros de elite, escalando o desafio pelos setores.
- Testar em telemetria quantidade máxima de inimigos, projéteis, asteroides, partículas e tempo de renderização.
- Não alterar os padrões, hitboxes ou fases de Lari como parte da primeira etapa de densidade.

### Arte e movimento

- A imagem vertical gerada serve como plate de composição, não como cenário único que se repete.
- Separar em pelo menos quatro planos: estrelas/nebula distante; poeira e estruturas intermediárias; massa planetária (Terra/Titã); fragmentos e silhuetas próximas. Se o material gerado vier achatado, usar máscaras/recortes e elementos procedurais próprios em vez de fingir que há parallax verdadeiro.
- Interpolar a transformação Terra → Titã sobre o progresso da rota, com easing suave e overscan suficiente para não revelar bordas. Cada plano usa uma velocidade diferente e deslocamento determinístico.
- Titã deve ser representado com atmosfera principal alaranjada e névoa superior azulada, conforme imagens de cor natural e registros da missão Cassini da NASA.
- O percurso não depende de imagem generativa para funcionar: sempre haverá fallback procedural para carregamento ausente ou lento.

### Menus

- Intro: imagem da nave em silhueta/figura visual, resumo curto do objetivo, botão principal de iniciar e acesso secundário ao hub.
- Pausa: navegação por seções com cartões/ícones e estado de missão, mapa, arsenal, escoltas, controles e ajustes.
- Fim de missão: resultado legível, recompensas, checkpoint atual e ação clara de repetir/retornar.
- Animações devem reforçar a ação, não atrasar o acesso: transições curtas, foco visível, respeitar `prefers-reduced-motion` e configuração de flashes reduzidos.
- O desenho pode ser sofisticado; os comandos continuam intuitivos e sem esconder o campo de jogo.

## Limites e preservação

- **Não alterar o dash da nave.** Preservar algoritmo, direção, cooldown, custo de energia, distância, invulnerabilidade e mapeamento touch atual.
- Não modificar `src/physics/spacecraft-physics.js`, o motor de dash nem `src/space/spacecraft-touch-controls.js`, salvo correção estritamente necessária e isolada demonstrada por teste — não prevista no escopo.
- Não alterar os controles da primeira fase.
- Não substituir a arquitetura de renderização nem reescrever a engine.
- Não alterar a estrutura, fases, hitboxes ou balanceamento de dano do chefe Lari nesta expansão.
- Não mudar `main`, não mesclar PR #2, não publicar em produção sem gate de validação.
- Não remover armas, inimigos, segredos, sistemas ou opções que já existem.
- Não introduzir dependências externas sem justificativa técnica e análise de compatibilidade com Safari iOS.
- Respeitar 960×540 como coordenadas lógicas da fase e o esquema atual de controles por dois polegares.
- Toda nova mecânica deve ter testes determinísticos e ser executada pela suíte completa `test-*.mjs`.

## Abordagens consideradas

1. **Reescrever a fase inteira:** rejeitada. Risco alto de quebrar sistemas estáveis, controles, chefes, saves e compatibilidade mobile.
2. **Encaixar toda lógica dentro de um único arquivo de engine:** rejeitada. Facilita o primeiro commit, mas cria acoplamento e torna mais arriscado evoluir mecânicas independentes.
3. **Expansão modular com pontos de integração estreitos:** escolhida. Novas responsabilidades — escoltas, checkpoints e composição ambiental — ficam em módulos próprios com interfaces pequenas, testes isolados e chamadas nos pontos necessários da engine já existente. A sequência de fases permite testar e publicar pedaços coerentes.

## Fases de entrega

1. **Fundação e segurança:** branch, invariantes, documentação, baseline e métricas.
2. **Escoltas elementais:** coleta, formação orbital, disparo automático, absorção de quatro impactos e HUD.
3. **Asteroides físicos e exploração:** impulso, variantes, destruição, saques especiais, segredos e atalhos opcionais.
4. **Checkpoints persistentes:** marcos seguros, snapshot versionado, restauro sem duplicação e testes de save corrompido.
5. **Ritmo e densidade:** novas formações, encontros intermediários, ameaças e espaços de respiro em cada bioma espacial.
6. **Arte e parallax Terra → Titã:** integração de imagem, camadas, interpolação e fallback.
7. **Menus e identidade visual:** intro, pausa, configurações e encerramento, figuras/skins e animações.
8. **Balanceamento e validação final:** suite completa, telemetria, Safari iPhone landscape, prévia Pages e revisão visual.

## Referências e fundamentação

- A pesquisa de Johanson, Piller, Gutwin e Mandryk (2023) encontrou que checkpoints ajudam jogadores a progredir sem repetir os trechos anteriores e não reduziram desempenho na tarefa de transferência: [If at First You Don’t Succeed: Helping Players Make Progress in Games with Breaks and Checkpoints](https://doi.org/10.1145/3611033). A mecânica será usada para reduzir repetição, não para remover o desafio.
- O artigo de design de SHMUP de Attilio Carotenuto recomenda que ondas sejam construídas como sequências reconhecíveis, com introdução, variação e escalada, em vez de despejo aleatório de inimigos: [Designing smart, meaningful SHMUPs](https://www.gamedeveloper.com/design/designing-smart-meaningful-shmups).
- A pesquisa de Araujo e Feijó (SBGames 2013) discute adaptação dinâmica de dificuldade em shoot’em ups e a necessidade de equilibrar desafio e habilidade para sustentar motivação: [Evaluating dynamic difficulty adaptivity in shoot’em up games](https://www.sbgames.org/sbgames2013/proceedings/comp/26-full-paper.pdf).
- Entrevista com desenvolvedores de Gradius documenta iteração do sistema Option, decisões visuais para não sugerir colisão inexistente e testes de formações de escolta: [Gradius Portable Guide – Interview Collection](https://shmuplations.com/gpg-gradius/).
- A documentação da Godot descreve o princípio do parallax: camadas distantes se deslocam mais lentamente que camadas próximas, reforçando a percepção de profundidade: [2D Parallax](https://docs.godotengine.org/en/stable/tutorials/2d/2d_parallax.html).
- Imagens e descrições da NASA mostram Titã como globo alaranjado com névoa superior azulada: [Cassini’s View of Titan](https://science.nasa.gov/photojournal/cassinis-view-of-titan-natural-color-composite/) e [Highlighting Titan’s Hazes](https://science.nasa.gov/resource/highlighting-titans-hazes/).

## Critérios de aceite

- Nenhuma alteração no dash/touch existente ou nas físicas globais.
- Duas escoltas obtidas por coleções, cada uma absorvendo exatamente dois danos; auto-fire funcional e determinístico.
- Asteroides causam impulso perceptível, são destrutíveis ou evitáveis e podem revelar recompensas sem colisões inevitáveis.
- Checkpoint persiste e restaura sem duplicar itens ou permitir pular a batalha final.
- Densidade maior com telegraphs e corredores seguros; sem rajadas ilegíveis ou limite de entidades ultrapassado.
- Terra sai pela parte inferior e Titã entra pela superior através de camadas com taxas distintas.
- Menus atualizados, acessíveis, responsivos e compatíveis com mobile landscape.
- Todos os testes existentes e novos passam; deploy de prévia confirmado; playtest humano no Safari do iPhone concluído antes de qualquer merge.
