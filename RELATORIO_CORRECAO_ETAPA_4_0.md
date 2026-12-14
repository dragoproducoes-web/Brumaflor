# Brumaflor — Relatório de correção e consolidação v4.0

**Base auditada:** Brumaflor Etapa 3.3, no ZIP entregue anteriormente.  
**Objetivo:** corrigir o ciclo de partida, padronizar checkpoints, consolidar rotas de plataformas, corrigir controles e direção de tiro, estabilizar a moldura visual e tornar os inimigos visualmente animados.  
**Escopo desta revisão:** código, lógica, UI, renderização Canvas, integração dos assets já existentes, testes e documentação. Nenhuma imagem nova foi gerada nesta revisão.

## 1. Diagnóstico: por que a versão anterior não correspondia ao resultado esperado

A auditoria foi feita nos arquivos reais da 3.3, e não apenas na documentação da versão.

| Problema percebido | Causa técnica encontrada | Correção v4.0 |
|---|---|---|
| O jogo não iniciava uma partida realmente nova após a vitória | O estado `victory` não tinha um fluxo explícito que limpasse o save e reconstruísse todos os sistemas | `beginNewGame()` limpa o save e recria World, Player, Combat, projéteis, câmera, relógio e estado de vitória; há menu de vitória com reinício e exploração livre |
| Checkpoints repetidos/inconsistentes | O código de versão anterior não garantia uma única instância canônica por bioma; saves antigos podiam conservar coordenadas de checkpoint anteriores | `World` contém exatamente dez Computaflores, uma por bioma; `loadGame()` normaliza o ponto de respawn salvo para a Computaflor canônica do bioma correspondente |
| A tecla de mapa não abria/fechava a cartografia pelo teclado | O input marcava a ação `map`, mas o loop de atualização não consumia esse sinal para alternar o estado visual | `Input.consumeMapToggle()` é chamado pelo loop principal e possui teste de dois acionamentos reais da tecla configurada |
| Os controles pareciam misturados | A interface não apresentava uma hierarquia clara entre mover, mirar, pular, atirar e ações secundárias | O menu de remapeamento agrupa 18 ações em três categorias; painel touch tem áreas separadas de Mover, Mira e Ações; tiro e pulo ficam lado a lado |
| Tiros podiam sair em diagonal involuntária ou no sentido anterior | A mira exclusivamente vertical herdava o sentido horizontal da face; a mudança de face por movimento atualizava o ângulo do tiro no quadro seguinte | Mira vertical produz vetor puramente vertical; quando não há tecla de mira, o ângulo acompanha a nova direção no mesmo quadro |
| Inimigos com arte carregada pareciam estáticos | O caminho de desenho dos SVGs retornava antes de aplicar os apêndices articulados; os assets usados antes eram imagens individuais, não frames de animação | Quatro arquétipos usam spritesheets RGBA com quatro frames; todos os arquétipos com arte recebem rig articulado; o retorno antecipado foi removido do caminho de animação |
| Plataformas pareciam ilhas soltas | O desenho tratava genericamente as superfícies superiores, sem suportes conectando bordas à estrutura inferior | Plataformas comuns recebem raízes/contrafortes visuais que procuram o apoio inferior mais próximo; pontes suspensas são exceção explícita e minoritária; elevadores móveis permanecem especiais |
| Chão, teto e cantos acompanhavam a câmera ou tinham arte inadequada | A moldura anterior usava assets de cenário em contexto de primeiro plano | A moldura v4.0 é desenhada em coordenadas fixas da viewport após restaurar a transformação da câmera. Não usa atlas, paralaxe, posição do jogador ou tempo |

## 2. Ciclo de partida, menu e dificuldade

O menu inicial agora apresenta:

- Nova Partida;
- Continuar;
- dificuldade Explorador, Normal ou Sobrevivente;
- Configurar Controles.

A quantidade de inimigos comuns é dimensionada por dificuldade: 130 (Explorador), 180 (Normal) e 200 (Sobrevivente). A resistência dos inimigos comuns e chefes também é escalada: fator 0,78 / 1,00 / 1,45 para inimigos comuns e 0,80 / 1,00 / 1,45 para chefes. Os três chefes continuam presentes em todas as dificuldades.

Uma nova partida remove o save anterior e inicializa o estado do zero. A vitória oferece três opções: começar novamente, continuar explorando ou retornar ao menu. O progresso concluído continua identificável ao recarregar a página.

## 3. Computaflor e migração de saves

- Dez biomas, dez objetos de checkpoint, com ID estável `computaflor-<bioma>`.
- O carregamento de saves antigos não cria novos checkpoints.
- O ponto de respawn antigo é normalizado para as coordenadas da Computaflor canônica correspondente ao bioma, evitando respawn em uma posição que deixou de ser checkpoint.
- Ativar uma Computaflor em um bioma não desativa os pontos anteriormente ativados em outros biomas.
- A posição de Foundry foi afastada de um encontro/perigo próximo.

## 4. Plataformas e bloqueios de rota

A distribuição de 260 plataformas e suas colisões foi preservada. A mudança é de apresentação e de bloqueio de rota:

- Plataformas de rocha, metal envelhecido, água, raízes e núcleo são desenhadas com a paleta/material do bioma, borda orgânica e subestrutura.
- As superfícies superiores não são todas `bridge`: existem cinco pontes suspensas no conjunto atual, uma minoria das superfícies elevadas. Há três elevadores móveis como elementos especiais.
- As demais plataformas recebem suportes visuais que se ligam a outra plataforma sob a borda, ou seguem até o piso, reforçando a impressão de arquitetura contínua.
- Foi introduzida uma barreira física em cada bioma. Ela bloqueia o trajeto no nível inferior; a rota de plataforma superior existente permite transpor o bloqueio. A barreira faz parte dos sólidos do jogador e da colisão de projéteis/linha de visão.
- As barreiras não alteram a geometria das plataformas existentes nem removem rotas anteriores.

A validação automatizada confirma que cada barreira tem ao menos uma plataforma superior intersectando sua região horizontal. Isso não substitui o teste manual da dificuldade de alcançar cada plataforma.

## 5. Moldura fixa de viewport

O chão, teto, laterais e cantos não são imagens panorâmicas. São formas vetoriais leves desenhadas em espaço de tela depois do `g.restore()` que encerra a câmera do mundo. Isso foi escolhido nesta etapa para remover a rolagem indesejada e não usar as pinturas de fundo como moldura inadequada.

O teste dedicado confirma que `foregroundFrame()` não chama `drawImage`, não usa deslocamento de câmera e só admite uma transformação horizontal fixa para espelhar a margem direita. A moldura fica imóvel enquanto a câmera se desloca. A próxima evolução artística pode substituir as formas vetoriais por PNGs com alfa e ancoragem screen-space, sem alterar sua regra de coordenadas.

## 6. Inimigos e animação

Quatro spritesheets por arquétipo foram produzidos por recorte do master preexistente e integrados como PNGs individuais:

- crawler — quatro frames;
- stalker — quatro frames;
- skitter — quatro frames;
- burrower — quatro frames.

Cada arquivo mede 1536 × 256 px e contém quatro células de 384 × 256 px. O canal alfa RGBA foi inspecionado. O master é preservado em `assets/art_v4/source/` e os derivados estão em `assets/art_v4/enemy_animations/`.

Os oito arquétipos restantes, além das variantes de chefes, mantêm arte SVG individual e recebem animação procedural articulada (pernas/asas, antenas, placas respiratórias, núcleo e telegraph dos chefes). O carregamento de imagem mantém fallback procedural.

**Limitação artística:** esta integração usa quatro folhas animadas e rigs procedurais nos demais. Ainda não equivale a uma produção final de sprites pintados quadro a quadro para todos os treze arquétipos e três chefes.

## 7. Controles

Padrão de duas mãos:

- A/D: mover;
- W/S: mirar para cima/baixo;
- setas esquerda/direita: mirar horizontalmente;
- Espaço: pular;
- J: atirar;
- Numpad 0: interagir;
- Numpad 4: dash;
- Numpad 5: mapa;
- Numpad 6: trocar arma;
- Numpad 1–3: armas comuns;
- Numpad 7–8: armas secretas;
- Escape: pausar.

A mira digital permite oito vetores (cardinais e diagonais) distribuídos pelo arco de 360°. Não é um controle analógico contínuo de ângulo. A mira vertical isolada dispara verticalmente, sem inclinação herdada do personagem.

O menu personalizado permite remapear 18 ações, bloqueia teclas duplicadas/reservadas e persiste as escolhas em `localStorage`. A simulação fica congelada enquanto o diálogo de remapeamento está aberto. O mapa por teclado foi especificamente corrigido e testado.

Em dispositivos touch, controles ficam em três blocos: Mover, Mira e Ações. Tiro, Pulo, Dash, Usar, Arma e Mapa ficam agrupados em uma grade 2 × 3.

## 8. Testes realizados

`./TESTAR_BRUMAFLOR.sh` executa os 16 arquivos de teste existentes.

Cobertura principal:

1. assets e integração artística v2/v3;
2. controles padrão e personalizados;
3. conflitos de remapeamento;
4. toggle do mapa por keydown configurado;
5. dificuldade e quantidades de inimigos;
6. dez checkpoints únicos e afastamento de perigos/inimigos;
7. barreiras físicas e plataformas superiores;
8. folhas de animação e avanço de frame;
9. moldura fixa sem dependência da câmera;
10. mira vertical, diagonal, esquerda e atualização após mudança de direção;
11. colisão de projéteis;
12. restart e migração/carregamento de save;
13. mapa conectado, portas, puzzles, armas e habilidades;
14. renderização em todos os dez biomas.

**Resultado:** 16/16 arquivos de teste aprovados; `node --check` para os módulos JavaScript; HTML parseado com 22 IDs DOM únicos e IDs essenciais presentes; servidor local HTTP entregou `index.html`, `src/main.js` e uma spritesheet com HTTP 200.

## 9. O que não foi possível confirmar

O Chromium headless foi tentado novamente contra o servidor local, mas excedeu o limite de 12 segundos e não produziu DOM/captura. Portanto, não foi possível concluir inspeção visual em navegador real nem um playtest manual. Os testes de renderer usam Canvas simulado. Não se declara aprovação visual final ou jogabilidade integral apenas com base nos testes automatizados.

## 10. Arquivos relevantes

- `src/main.js`: ciclo de partida, menu, vitória, mapa e integração de UI.
- `src/input.js`: teclado, touch e remapeamento.
- `src/save.js`: persistência e migração de spawn.
- `src/world.js`: dificuldade, checkpoints e barreiras.
- `src/player.js`: mira vetorial, pulo, colisão e respawn.
- `src/combat.js`: colisão e dano.
- `src/renderer.js`: plataformas orgânicas, moldura fixa e inimigos.
- `assets/art_v4/`: spritesheets e master preservado.
- `CONTROLES_V4.md`: referência completa dos controles.
- `CHANGELOG_V4_0.md`: resumo das mudanças.
- `PROMPT_MESTRE_IMPLEMENTACAO_V4_0.md`: especificação de manutenção e próximos critérios.
