# Brumaflor — Estágio 02: Travessia Vetorial / Terra → Sangue Frio

## Intenção
Criar um estágio completo de nave em scrolling vertical, jogável e integrado à progressão de Brumaflor 8.0. A missão começa na órbita terrestre e termina na aproximação de Sangue Frio. O percurso é uma travessia espacial contínua, não uma exploração livre de planetas.

## O que o jogador experimenta
- Nave ágil em vista superior, com rolagem vertical automática do mundo e câmera que acompanha o deslocamento.
- Combate arcade rápido, formações inimigas com padrões distintos, projéteis legíveis, pickups, bombas, vidas, escudo, armas e chefe final em múltiplas partes/fases.
- Uma habilidade exclusiva, **Ruptura Vetorial**, que consome uma reserva própria de Energia Vetorial, carrega mais lentamente que o dash da campanha e executa um avanço temporal muito rápido que encadeia ataques em inimigos elegíveis da tela. A sequência deve ser curta, controlável, legível e não congelar o jogo.
- Destruição de componentes, ataques de precisão e rotas de risco revelam caches secretos. Drops e caches fornecem recursos equivalentes à progressão da campanha: fragmentos de relé, núcleo, vida, blindagem, munição, bombas e desbloqueios de armas.
- A campanha principal, os dez biomas e os controles da plataforma não mudam.

## Lore e percurso
1. **Órbita terrestre:** Terra recua no fundo; estação de lançamento e tráfego automatizado.
2. **Cinturão de asteroides:** rochas com velocidades/profundidades diferentes, campos de fragmentos e inimigos de interceptação.
3. **Data center esquecido:** estruturas de computação orbital abandonadas, torres, servidores, drones e relés ocultos.
4. **Cemitério de destroços:** cascos, satélites, cargueiros e campos de detritos com corredores de risco.
5. **Jardim de vácuo:** plantas biomecânicas e baleias espaciais ciborgues; algumas criaturas são hostis, outras são perigos ambientais ou entidades neutras.
6. **Primeira manifestação de Lari:** nano-hexágonos/losangos negros se agrupam em silhuetas inesperadas de répteis e aves, desfazem-se e reconstroem-se. A ameaça é sugerida, não explicada integralmente.
7. **Chefe final:** entidade composta de enxames geométricos, com partes destrutíveis e padrões telegrafados. A vitória abre a aproximação de Sangue Frio, não representa pouso ou exploração do planeta.

## Abordagens consideradas
- **A. Estender diretamente o protótipo `ship-topdown` para virar o jogo completo:** pouco código inicial, mas mistura simulação, conteúdo, desenho e UI no controlador genérico; cria regressões para futuras fases.
- **B. Criar uma engine de nave nova:** isolamento alto, porém duplica física, câmera, input, save e transições já oferecidos pela 8.0.
- **C. Recomendada — conteúdo e runtime especializados em `src/space/`, usando a modalidade `ship-topdown`, câmera/layers/registry/progressão da 8.0:** separa dados, simulação, renderização e interface; mantém o controlador genérico reutilizável e permite novas missões espaciais sem reescrever a modalidade.

## Decisão de arquitetura
Adotar C. A simulação usa coordenadas de mundo longas no eixo Y e coordenadas de tela derivadas de `cameraY`; a nave permanece em uma faixa segura da viewport enquanto o mundo avança verticalmente. A câmera não altera a física. O jogo será um módulo de missão dedicado, acessível por uma entrada especial no menu inicial, com resultado persistido por função aditiva no save schema 12. Nenhum sistema da campanha será substituído.

## Sistemas obrigatórios
- Loop de simulação com delta limitado, atualização determinística e pausa/retomada.
- Waves/eventos de estágio por distância/tempo, com spawns limitados e limpeza de entidades fora da área ativa.
- Inimigos: interceptadores leves, caças em formação, drones de data center, minas/torretas, serpentes-reptilianas de nanohexágonos, aves de enxame, flora orbital, baleias ciborgues e unidades pesadas.
- IA configurável: entrada em formação, curva, strafe, perseguição, disparo direcionado, barragem em leque, investida, proteção de outro inimigo e recuo.
- Armas: tiro vetorial base, dispersor, perfurante/raio, míssil guiado e arma de cadeia/relé; alternância contextual, cooldown e munição quando aplicável.
- Bomba/EMP com estoque limitado, invulnerabilidade curta pós-dano, vidas e blindagem.
- Energia Vetorial com geração lenta por tempo/combate preciso e custo maior que o dash. Ruptura Vetorial adquire alvos visíveis em sequência, respeita linha de visão/alcance, tem telemetria e janela de invulnerabilidade controlada; não concede dano infinito a chefes.
- Drops probabilísticos determinísticos por seed, coleta automática por proximidade, limites de estoque, magnetismo breve e telegraph visual.
- Segredos com critérios explícitos (destruir painéis/antenas, acertar pontos fracos, eliminar formação sem perder vidas, explorar corredor opcional); recompensas únicas por save.
- Chefe com fases, partes, pontos fracos, ataques telegrafados, transições e vulnerabilidade por janela.
- HUD: vida, blindagem azul, vidas, bombas, arma, nível de arma, energia vetorial, progresso da rota, pontuação, alertas de chefe e loot.
- Áudio com eventos nomeados e fallback silencioso caso um asset de áudio não exista.
- Renderização original Canvas 2D: campo de estrelas em múltiplas profundidades, planeta Terra recuando, estrela/sol, luas, anéis, asteroides em planos, megastruturas de data center, destroços, jardins bio-mecânicos, baleias e enxames geométricos. Parallax vertical e lateral com profundidade, bloom falso por camadas, partículas, trilhas, explosões, flashes e zoom de câmera em eventos cinematográficos.
- Legibilidade de gameplay: fundo não compete com nave, inimigos ou projéteis; projéteis têm silhueta/contraste e nunca dependem só de transparência; telegraph de ataques; hitbox de nave menor que sprite; opção de reduzir flashes/partículas.
- Resolução lógica 960×540, escala responsiva, sem dependências externas.
- Save: progresso, recordes, segredos únicos e recompensas idempotentes; migrar schema somente se necessário e nunca descartar campos antigos.

## Não objetivos
- Não copiar sprites, modelos, músicas, mapas, nomes de facções ou layouts de Acrobat Mission, Star Fox ou qualquer outro jogo.
- Não usar perspectiva rail shooter 3D real: referência de Star Fox é enquadramento, escala, dramaturgia e presença de chefes; o gameplay é vertical top-down 2D/2.5D.
- Não construir exploração livre de Terra ou Sangue Frio nesta fase.
- Não alterar a campanha plataforma, armas existentes ou controles globais.
- Não revelar completamente Lari nesta primeira aparição.

## Critérios de aceitação
- Missão pode ser iniciada pelo menu, concluída do início ao fim e reiniciada sem recarregar a campanha.
- O scrolling é vertical, contínuo e independente do deslocamento lateral da nave.
- Cada bioma espacial tem assinatura visual, padrão de inimigos e ritmo identificáveis.
- Armas, bombas, vidas, blindagem, vetorial, drops, segredos e chefe funcionam em gameplay real.
- Loot de relé e desbloqueios são persistidos uma única vez e refletidos na campanha.
- Testes automatizados cobrem física, ondas, colisões varridas, drops, energia, Ruptura Vetorial, boss phases, save/load e idempotência.
- Teste manual no navegador documenta controles, desempenho e legibilidade; não declarar playtest se não for executado.

## Refinamentos após pesquisa de shmups e auditoria de implementação

- Manter a apresentação 16:9 de 960×540, mas avaliar um corredor vertical central de combate (aprox. 440 px de largura como ponto de partida) com áreas laterais não letais para arte ambiental e telemetria. Isso responde à legibilidade espacial apontada pela comunidade de shmups sem exigir TATE/monitor girado. A medida final deve ser validada por teste e pode mudar se a navegação ficar apertada.
- As laterais não devem conter hitboxes, projéteis ou pickups confundíveis com gameplay. Todo conteúdo perigoso deve ficar recortado ao corredor.
- Waves devem ser tratadas como pequenos problemas de leitura: apresentar uma formação simples, ensinar o padrão, combinar padrões já conhecidos e preparar o chefe com um trecho de desaceleração/antecipação.
- Cada inimigo deve seguir fases de entrada, combate e saída; não atirar quando estiver fora do campo ou atrás do jogador. Usar telegraphs, dead zones e janelas de resposta quando necessários.
- Separar valor de luminância e cor de projéteis inimigos, tiros do jogador, pickups e cenário. Hit flashes, efeitos e explosões devem ser fortes, mas sem ocultar projéteis hostis.
- A Ruptura Vetorial pode desacelerar o combate, mas o mundo/scroll, inimigos, projéteis, temporizadores e input devem ter escalas temporais explícitas e retornar ao normal em tempo finito.
- A persistência deve usar a chave real do save (`brumaflor-stage3-save`), migração schema 12 e `applyStageResult`; sem save de campanha, não criar um perfil vazio.

## Implemented refinements and edge-case rulings

- The playfield is a 440×470 central corridor inside the 960×540 16:9 viewport; the 260px side columns are non-lethal scenery/telemetry. Projectiles and drops are clipped/filtered to the corridor; mouse fire outside it is ignored.
- The final Lari wave is intentionally delayed after the previous formation to create a short anticipation window before the boss, following shmup level-flow guidance.
- Neutral cyborg whales do not telegraph/fire, are ignored by Vector Rupture, bombs and homing missiles, and become hostile only if directly hit. Hitting one invalidates its protection secret.
- Vector Rupture may strike Lari only through the currently exposed, visible boss part; it cannot bypass invulnerability. Bombs obey the same exposed-part rule.
- Hostile projectiles render above boss art, explosions, particles and pickups; the ship remains on top. Enemy deaths and Lari part/boss destruction emit localized explosion effects rather than full-screen flashes.
- Presentation settings reuse the campaign's shared settings key for SFX volume and reduced flashes.
- Campaign save writes use an optimistic concurrency check; a save changed by another tab is not overwritten with a stale merge.
