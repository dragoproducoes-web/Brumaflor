# BRUMAFLOR — Etapa 2: mundo, leitura visual e correções

## Objetivo desta entrega
Transformar a fundação em uma fatia explorável com circulação horizontal e vertical, salas conectadas, túneis, bifurcações, materiais distinguíveis e animação condicional. Esta entrega mantém arte final como slots substituíveis: os materiais procedurais são temporários e não devem ser confundidos com a direção artística final.

## Alterações principais
- Mundo com 10 salas distribuídas em quatro níveis, com rotas horizontais, verticais e conexões alternativas.
- Portais explícitos com coordenadas de entrada/saída; transição preserva posição aproximada e sala visitada.
- Mapa revela as salas já visitadas e desenha as conexões descobertas.
- Pisos, tetos, pontes e superfícies recebem famílias de material distintas, com juntas, bordas e desgaste procedural.
- Fundo em camadas com parallax e paletas próprias por bioma.
- Personagem agora usa estado `idle` estático, `run`, `fire`, `dash`, `jump` e `fall`; o ciclo de corrida só avança quando há deslocamento.
- A folha original foi recortada em células 4×2 (o layout correto da imagem de origem), segmentada e exportada como PNG RGBA. Os arquivos antigos tinham recortes que truncavam o corpo e preservavam parte do fundo.
- Inimigos voadores agora oscilam em torno de uma altura-base, em vez de acumular deslocamento vertical indefinidamente.
- Checkpoints e itens adquiridos são persistidos em `localStorage`.
- Controles de toque para mover, saltar, disparar, dash e trocar arma.

## Controles
- A/D ou setas: mover.
- Espaço / W / ↑: saltar (salto duplo).
- Z / J: disparar (segurar para tiro contínuo).
- Q / C: trocar arma.
- X / Shift: dash (após adquirir a habilidade).
- M: mapa.
- E: reservado para interação futura.
- P / Esc: pausa.
- Shift+R: apagar o save local e reiniciar.

## Slots de arte
- `assets/environment/cidade_base.png`: cenário panorâmico herdado do protótipo, usado com baixa opacidade como plano distante.
- `assets/player/clean/pose_00.png` a `pose_11.png`: poses recortadas em RGBA. 00–03 corrida; 04–07 tiro; 08 dash (reaproveitamento de pose); 09–11 salto/queda/dano provisórios reaproveitados. A etapa 3 deverá substituir os três últimos por sprites dedicados e criar idle próprio com respiração/tecido.
- Os materiais de cenário são gerados em Canvas em `renderer.js`. `THEME` e `tile()` são os pontos de substituição por tilesets/ilustrações por biome.

## Problemas conhecidos / honestidade de escopo
- A arte de personagem é uma folha gerada e segmentada automaticamente. A máscara está melhor, mas pode haver pequenos halos em áreas de fumaça/tecido; revisar em escala real.
- O personagem não tem ainda animação dedicada de idle, salto, queda ou dano; há poses reaproveitadas para provar o pipeline.
- As salas usam geometria e materiais procedurais, não tilesets finais pintados. Isso é deliberado para testar navegação antes de investir na arte.
- A fase ainda não está calibrada para 10–15 minutos; precisamos medir sessões de teste e ampliar conteúdo após validar rotas.
- A colisão de plataformas é de cima/baixo; não há colisão lateral completa em cada bloco. As bordas de sala e portais controlam a circulação nesta versão.
- O teste headless do Chromium no ambiente de construção expirou; o servidor HTTP respondeu 200 e todos os módulos passaram `node --check`. O teste real de navegador/dispositivo continua necessário.

## Critérios de teste da Etapa 2
1. Parado: pose imóvel, sem ciclo de corrida.
2. Andando: ciclo de quatro poses de corrida.
3. Atirando: animação de disparo e projéteis contínuos ao segurar Z.
4. Troca de arma: rifle, dispersor e foguete.
5. Explorar: entrar e sair de salas por laterais, teto e piso.
6. Mapa: revelar salas conforme são visitadas.
7. Aquisição: pegar Dash/Canhão de Pulso e abrir rotas condicionais.
8. Salvar: checkpoint e progresso persistem após recarregar.
9. Inimigos: drones não derivam para fora de sua altura-base.

## Referências de design consultadas
- Ari Gibson / Team Cherry, entrevista sobre o desenvolvimento do mapa de *Hollow Knight*, PC Gamer: https://www.pcgamer.com/how-to-design-a-great-metroidvania-map/ — evolução iterativa do mapa, salas prototipadas com tiles simples e depois enriquecidas com arte e inimigos; importância de coerência física e atalhos.
- Game Developer, “Building the Level Design of a procedurally generated Metroidvania”: https://www.gamedeveloper.com/design/building-the-level-design-of-a-procedurally-generated-metroidvania-a-hybrid-approach- — separar estrutura fixa do mundo, módulos de salas e grafos de conexão; biomas devem ter identidades e funções distintas.
- Bao et al. (2026), “Functional node layout in Metroidvania game worlds: A complex network analysis”, PLOS ONE: https://doi.org/10.1371/journal.pone.0354705 — analisar salas como rede e avaliar distribuição de checkpoints, teletransportes e chefes.
- Andriano & Caracciolo (2025), “Metroidvania ecologies”, Eludamos: https://doi.org/10.7557/ejcgc.v16i2.7958 — mundo interconectado e ecologia ambiental como resistência à exploração linear e puramente utilitária.

## Próxima etapa
A Etapa 3 deve preservar as APIs e substituir progressivamente materiais temporários por tilesets por bioma, arte de personagem dedicada, animações completas, novos inimigos e efeitos. Não remover os testes de circulação enquanto a arte for integrada.

## Verificação automatizada adicional
`test-world.mjs` percorre o grafo de salas e verifica conectividade e reciprocidade de todos os portais. Resultado nesta entrega: 10/10 salas alcançáveis, 24 portais com saída recíproca, 71 plataformas, 12 inimigos e 7 itens.


---

# Revisão 2.1 — estabilização e expansão jogável

## O que foi alterado nesta revisão
- Hitbox do jogador reduzida de 42×66 para 36×56; sprite passa a ser desenhado em 62×69, ancorado pelos pés, eliminando a discrepância de escala anterior.
- Ponto de disparo agora é calculado por arma a partir do personagem; mira vertical por cima/baixo e velocidade/dano/recarga distintos entre rifle, dispersor e foguete.
- Dash corrigido para Shift esquerdo, Shift direito e X; janela de invulnerabilidade, consumo de energia, recarga e rastro.
- Aberturas de portais verticais agora recortam pisos e tetos contínuos na região da passagem.
- Transição procura a saída recíproca pela orientação oposta e proximidade da coordenada; projéteis de uma sala são limpos na troca.
- Adicionadas 30 plataformas complementares, três plataformas móveis com transporte do personagem, três zonas de perigo e dois bloqueios destrutíveis.
- Inimigos ampliados de 12 para 17 e incluem stalker, spitter e burrower, além de crawler, drone, turret, brute e warden.
- Combate agora verifica impacto de projéteis com cenário, inimigos, bloqueios destrutíveis e perigos ambientais.
- HTML raiz corrigido (`<html>`), controles de toque ampliados com mira para baixo.

## Testes executados
- `node --check` em todos os módulos JavaScript: aprovado.
- `test-player.mjs`: aprovado (idle, corrida e disparo).
- `test-world.mjs`: aprovado (10/10 salas alcançáveis; 24 portais recíprocos; 101 plataformas; 17 inimigos; 7 itens).
- `test-systems.mjs`: aprovado (abertura de piso/teto nos portais, origem do disparo, dash e movimento de projétil).

## Limitações ainda abertas — não declarar como final
- A validação automatizada de navegador real não concluiu neste ambiente; é necessário testar no Firefox/Linux e Safari/iPhone.
- A arte de inimigos continua sendo desenho procedural no Canvas, não spritesheets finais animadas.
- A geometria ganhou plataformas e mecanismos, mas as cavernas ainda não são tilesets ilustrados de alta qualidade.
- A colisão lateral de plataformas comuns continua deliberadamente ausente; paredes/gates têm colisão lateral.
- A transição deve ser validada manualmente em todas as orientações e salas, sobretudo com portais bloqueados.
- Plataformas móveis, hazards e paredes destrutíveis precisam de teste de balanceamento durante jogo contínuo.

## Critério para liberar Etapa 3
Só avançar depois de testar manualmente todas as passagens, dash com teclado e toque, mira/disparo em oito direções, checkpoints, morte/respawn, plataformas móveis, destruição de barreiras e combate com o warden.


## Expedição 3.0 — reconstrução longitudinal
- Dez biomas com 4.800 px de extensão horizontal e câmera de acompanhamento.
- 181 inimigos incluindo guardião final; 102 itens e recursos distribuídos.
- 18 portas apenas nas extremidades; interação deliberada com E, sem teletransporte automático.
- Plataformas e perigos específicos por bioma, checkpoints e paredes destrutíveis para exploração.
- Testes de estrutura e sistemas executados com Node.js. O playtest visual em navegador ainda precisa ser feito.
