# BRUMAFLOR — PROMPT-MESTRE DE ENGENHARIA, ARTE E GAMEPLAY
## Versão 3.0 — integração orgânico-tecnológica, exploração sistêmica e validação

**Projeto:** Brumaflor — Ecos da Última Cidade  
**Base:** Etapa 3.1 + integração artística v2.0 + implementação 3.3  
**Regra de prioridade:** código e dados reais do projeto prevalecem sobre conceitos, referências e este documento.

---

## 1. Missão

Evoluir o jogo existente, sem reconstruí-lo, preservando sua identidade, duração, física, mundo e sensação de fluidez. O objetivo é elevar a qualidade da arte, leitura espacial, exploração, combate, puzzles e navegação entre biomas.

O jogo deve combinar três famílias de princípios sem imitar diretamente qualquer obra:

- **Mario:** leitura espacial, cadência de desafios, apresentação progressiva de mecânicas, rotas de descoberta e recompensa por domínio.
- **Sonic:** momentum, rotas alternativas, verticalidade, risco/recompensa e fluidez cinética.
- **Contra:** mira multidirecional, combate legível e controle de disparo independente do salto.

A identidade própria de Brumaflor é a fusão de natureza e tecnologia em uma cidade viva, arruinada e interconectada.

## 2. Fontes e hierarquia

1. Código-fonte atual e testes.
2. Dados reais de `world.js` e `config.js`.
3. Este prompt.
4. Manifestos e changelogs.
5. Pacotes de arte conceitual.
6. Pesquisa externa e referências de outros jogos.

Diferenciar sempre: confirmado, hipótese de design, proposta, implementado, automatizado/testado, validado visualmente e playtested.

## 3. Invariantes obrigatórios

- Não redesenhar a geometria física para acomodar a arte.
- Não mover, duplicar ou remover plataformas, paredes, perigos, portas ou checkpoints sem aprovação explícita.
- Arte frontal, fundo, textura, sombra e decoração nunca criam colisões.
- Não alterar gravidade, aceleração, velocidade máxima, duração de dash, dano, hitboxes ou IA para adaptar entidades à arte.
- Preservar fallback visual e salvamento legado.
- Uma Computaflor por bioma, no máximo; nunca sobre perigo, hitbox de dano ou passagem essencial.
- Não usar imagens conceituais completas como spritesheets nem fingir transparência.
- Não declarar teste visual ou playtest sem execução real.

## 4. Pesquisa de design e tradução para Brumaflor

A pesquisa deve usar análise de níveis específica do gênero, não listas genéricas de “boas práticas”. Decompor cada sala em células, portais, grupos rítmicos, desafio, descanso, risco, recompensa e caminhos alternativos.

Referências principais:
- Smith, Cha e Whitehead (2008), framework acadêmico para analisar níveis de plataforma e comparar diretamente Super Mario World, Sonic the Hedgehog e Donkey Kong Country 2.
- Pedersen, Togelius e Yannakakis (2009), estudo de 480 sessões de Super Mario Bros relacionando lacunas, mudanças de direção, comportamento, desafio, frustração e diversão.
- Smith, Treanor, Whitehead e Mateas (2009), modelo de geração de fases a partir do ritmo de ações percebido pelo jogador.
- Melcer e Cuerdo (2020), taxonomia de morte e renascimento em jogos de plataforma, baseada em 62 jogos, para orientar checkpoints, punição e retomada.
- Holleman (2019), Reverse Design: Super Mario World, sobre cadência, temas de habilidade e preservação de momentum.
- Williams (2017), História do design 2D japonês e contexto tecnológico/comercial de Mega Drive e Sonic.
- Entrevista Iwata Asks com Miyamoto e Tezuka, sobre antecipação do comportamento do jogador no posicionamento de terreno e inimigos.
- Condis e Morrissette (2026), estudo quantitativo de 2.875 anúncios de Nintendo e Sega; usar para contexto de marketing, não como explicação única do sucesso comercial.

Traduzir os princípios assim:
1. Apresentar cada mecânica em contexto seguro.
2. Recombinar a mecânica com inimigos, perigos e terreno em dificuldade crescente.
3. Criar rotas inferiores seguras, rotas superiores exigentes e rotas secretas de alto risco.
4. Usar o salto duplo/triplo e o momentum para recompensar exploração, sem tornar o caminho principal obrigatório mais difícil.
5. Avaliar lacunas, mudanças de direção, desafio e frustração em playtests; diversão não deve ser inferida apenas da dificuldade.
6. Tratar morte, checkpoint e retorno como parte do ritmo e da experiência, não só como teletransporte de posição.
7. Evitar desafios que dependam de informação fora da tela ou de reação impossível.
8. Criar pausas visuais e rítmicas entre encontros intensos.
9. Fazer cada sala possuir assinatura espacial, não apenas paleta diferente.

## 5. Arte de plataformas e materiais

Direção visual: pintura digital atmosférica com detalhe fotográfico tratado, integrando raízes, rocha, musgo, cristais, metal envelhecido, cabos e tecnologia bioluminescente.

O metal não deve dominar o piso. Usar metal como infraestrutura parcialmente tomada pela natureza, nunca como placas industriais uniformes em todos os biomas.

Tiles e atlas precisam conter superfícies superiores legíveis, bordas, cantos, transições, laterais, terminações, variações e elementos de desgaste. A arte deve respeitar o grid real. A colisão permanece em `world.js`.

## 6. Camada frontal e oclusão

Construir planos independentes:
- fundo distante;
- plano intermediário;
- plano jogável;
- primeiro plano/oclusão.

A camada frontal deve simular teto, chão, paredes e limites naturais da câmera. Pode ocultar parcialmente o protagonista quando ele passa atrás de raízes, rochas, arcos, folhagens ou estruturas. A oclusão deve ser previsível e localizada.

Nunca ocultar de forma injusta: projéteis perigosos, alertas de ataque, portas ativas, itens críticos, pistas de puzzle, HUD ou hitboxes visuais essenciais.

A moldura é adaptativa por bioma. Ambientes fechados usam rocha, raízes e estruturas; áreas abertas usam vegetação, galhos e horizonte; ambientes industriais usam cabos, vigas e vegetação invasora.

## 7. Inimigos e chefes

Cada arquétipo deve possuir silhueta, paleta, ponto focal, tamanho e animação próprios. A tabela de correspondência deve registrar `type`, sprite, dimensões, pivô, estados e fallback.

Preservar os 12 arquétipos e três chefes. Não alterar IA, dano, velocidade, hitbox ou padrões de ataque para acomodar o sprite.

O sprite não é evidência de que a animação está completa. Criar animações por estado apenas quando houver frames coerentes; enquanto isso, usar movimento procedural discreto sem deformar a silhueta.

## 8. Controles de duas mãos e mira de 360 graus

Layout padrão:
- A/D: movimento horizontal.
- W/S: mirar para cima/baixo.
- Setas esquerda/direita: orientar a mira horizontal; combinações com W/S produzem diagonais.
- Espaço: pulo independente da mira.
- J ou Z: disparar.
- Numpad 0/Enter: interagir.
- Numpad 1, 2, 3: selecionar rifle, dispersor e foguete.
- Numpad 4: dash.
- Numpad 5: mapa.
- Numpad 6: alternar armas desbloqueadas.
- Numpad 7 e 8: armas secretas.

O vetor de tiro e o ponto de saída do projétil devem seguir o ângulo de mira. Testar os oito setores, diagonais e mudança rápida de direção. Não associar a mira ao comando de salto.

## 9. Mobilidade e combate

- Salto duplo permanece padrão; salto triplo é habilidade desbloqueável.
- Dash pode causar dano uma vez por inimigo em cada ativação; não aplicar dano contínuo a cada frame.
- Dash não deve atravessar paredes sólidas nem alterar hitboxes.
- Projéteis do jogador e inimigos respeitam a mesma geometria de plataforma, salvo exceção de design documentada.
- Paredes destrutíveis devem receber dano dos projéteis do jogador antes da resolução de colisão genérica.
- Loot inimigo é probabilístico, limitado e legível: saúde, energia e munição. Evitar excesso de drops e farming trivial.
- Armas secretas devem ser obtidas em rotas opcionais que exijam observação, domínio de saltos e/ou destruição de bloqueios. Registrar acessibilidade com salto duplo e triplo.

## 10. Portas, mundo e mapa

Cada portal precisa ser parte visual do ambiente, integrado a rocha, raízes, paredes ou arquitetura. Não usar apenas um retângulo ou ícone luminoso flutuante.

Uma sala pode possuir múltiplas conexões. Cada par de portas deve ter identificador de ligação inequívoco; transições precisam localizar a porta recíproca do mesmo par.

O mapa deve desenhar o grafo real de conexões. Mostrar salas visitadas e sinais discretos para regiões ainda desconhecidas. Não criar linhas sem correspondência em `world.portals`.

## 11. Computaflor e puzzles

No máximo um checkpoint Computaflor por bioma. Validar a posição contra `hazards`, `gates`, `portals` e a zona de circulação.

Puzzles precisam variar em mecanismo e leitura: sequência, circuito, frequência, pressão, sincronização, orientação, memória ambiental ou interação com o terreno. Não multiplicar apenas o número de consoles com a mesma solução.

Caixas, nós e dispositivos de puzzle devem ter arte própria e legibilidade de estado: inativo, ativo, erro, resolvido. A arte não muda a lógica nem a hitbox.

## 12. Salvamento e compatibilidade

Salvar e carregar: habilidades, armas desbloqueadas, arma selecionada, munição, puzzles, inimigos derrotados, paredes destruídas, itens coletados, biomas visitados e checkpoint ativo.

Ao adicionar campos, usar defaults seguros para saves antigos. Testar migração de save v2 e persistência de save v3.

## 13. Plano de testes

### Automatizados
- todos os módulos passam `node --check`;
- grafo de salas conectado e pares de portas recíprocos;
- uma Computaflor por bioma;
- alcance de saltos e pickups secretos;
- mira de 360 graus e muzzle;
- controles sem conflito entre pulo e mira;
- dash não causa dano repetido por frame;
- projéteis de ambos os lados colidem com plataformas;
- paredes destrutíveis recebem dano;
- puzzles principais e opcionais resolvem;
- salvamento legado e atual;
- todos os assets referenciados existem.

### Navegador
- iniciar em servidor local;
- observar console, rede, fontes e imagens;
- testar todas as dez salas e cada portal;
- capturar início, meio e fim de cada sala;
- inspecionar oclusão, contraste, costuras e alinhamento.

### Playtest
- testar com teclado de duas mãos;
- testar um teclado sem numpad e documentar fallback;
- testar teclado numérico, mira diagonal, combate em 360° e interação;
- medir se a rota principal continua fluida e se as rotas secretas são alcançáveis;
- avaliar duração, frustração, leitura dos perigos e qualidade dos puzzles.

## 14. Critério de conclusão

Não declarar concluído até que os testes automatizados, a inspeção em navegador e o playtest sejam registrados separadamente. Falha de captura de navegador não pode ser substituída por um mock de Canvas.

## 15. Entregáveis

1. ZIP executável completo.
2. Prompt-mestre atualizado.
3. Changelog e manifesto de assets.
4. Mapa real de ligações.
5. Relatório de testes com status por camada.
6. Capturas reais de navegador, quando obtidas.
7. Lista de pendências e riscos.

**Regra final:** a arte deve esconder a artificialidade das bordas do jogo, nunca a informação necessária para jogar. O jogador deve sentir que atravessa um mundo contínuo, e não uma coleção de telas com plataformas sobrepostas.
