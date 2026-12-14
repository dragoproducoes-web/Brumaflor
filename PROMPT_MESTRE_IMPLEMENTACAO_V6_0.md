# BRUMAFLOR — PROMPT-MESTRE DE IMPLEMENTAÇÃO E MANUTENÇÃO V6.0

## Missão desta versão
Corrigir o deslocamento inicial da câmera, organizar a HUD, tornar o mapa uma representação espacial legível, validar os dez puzzles como sistemas realmente solucionáveis e introduzir leitura de galerias/cavernas sem reescrever o mundo ou a física já aprovada.

## Hierarquia de fontes
1. Código, dados e testes incluídos no pacote Etapa 5.0 e nas correções v6.0: fonte de verdade do comportamento.
2. Prompts cumulativos v1.2, v2.0, v3.0, v4.0 e v5.0: preservar seus limites e requisitos ainda válidos.
3. Este prompt v6.0: correções específicas e testes de regressão desta etapa.
4. Referências acadêmicas/de design listadas no relatório v6.0: informam princípios, não substituem inspeção do código.

## Regra de escopo
- Preservar os dez biomas, as 28 portas, os 183 inimigos, os 300 segmentos/plataformas existentes, as três lutas de chefe, os sistemas de armas/vidas/continues e a duração geral da exploração.
- Não alterar hitboxes, colisões, velocidades, gravidade, pulo, dash, IA, quantidade de plataformas ou disposição das portas sem defeito reproduzido e teste de regressão.
- Não redesenhar arte aprovada. Não gerar novas imagens nesta etapa.
- A geometria das câmaras é uma camada de composição ambiental derivada de volumes de mundo e de plataformas já existentes; não deve criar colisões novas.
- Distinguir sempre: implementado, verificado automaticamente, verificado em navegador e testado por pessoa.

## Requisitos obrigatórios v6.0

### A. Inicialização e câmera
- No início de uma nova partida, carregar save, continuar, renascer ou atravessar uma porta, definir a câmera imediatamente a partir da posição real do jogador.
- A câmera não pode iniciar em (0,0) e interpolar até o personagem durante os primeiros segundos.
- Após a sincronização inicial, manter o acompanhamento suave normal.
- A transição entre portas pode usar fade curto, mas deve trocar de sala uma única vez e sincronizar a câmera no meio do fade.

### B. HUD
- Vida, vidas, continues, armas, sala, habilidades, missão e pista/lore devem ocupar regiões não sobrepostas no viewport lógico 960×540.
- Mensagens longas devem quebrar linha, respeitar altura máxima e não cobrir permanentemente a área jogável.
- Verificar limites com testes geométricos e revisar textos com o maior comprimento conhecido.

### C. Mapa e conectividade
- Usar as coordenadas de sala reais (`gx`, `gy`) e as coordenadas reais dos extremos das portas.
- Representar as ligações como túneis/passagens, com ancoragem nos dois extremos, não como linhas de teleporte ou links sem origem/destino.
- Mini-planta de cada bioma deve derivar das plataformas, paredes estruturais e volumes de câmara cadastrados no mundo.
- Mostrar descoberta/visibilidade progressiva sem inventar posições ou rotas.
- A topologia deve continuar sendo 10 salas, 28 portas e 14 ligações bidirecionais.

### D. Geometria de cavernas e andares
- Cada bioma mantém seu layout de colisão existente.
- Volumes de câmara/galeria são elementos visuais em coordenadas de mundo, com pelo menos três estratos de plataforma existentes por volume.
- Não adicionar barreiras invisíveis ou colisores novos em nome da aparência de caverna.
- As plataformas existentes continuam sendo a verdade de alcançabilidade; o desenho de teto/arco deve respeitar as rotas e não ocultar jogador, inimigos ou projéteis de forma ilegível.

### E. Puzzles, narrativa e recompensas
- Um puzzle por bioma, dez no total; quatro estações distribuídas ao longo do bioma.
- Dispositivos são interativos e não sólidos; suportes de acesso são seguros, unidirecionais e não ocupam hazard.
- Sequence, circuit e timing precisam ter soluções determinísticas e pistas que façam sentido no contexto narrativo.
- O puzzle de Hub concede Dash; Cistern concede Salto Triplo; Foundry concede Canhão de Pulso. Os puzzles restantes reforçam história, relés e atalhos.
- Timing puzzles devem ser vencíveis percorrendo as estações com a velocidade real do personagem e uma janela razoável de interação.
- Recompensa é idempotente: recarregar, interagir de novo ou acionar duas vezes não duplica relés, habilidades, pontuação nem drops.
- Algumas portas podem depender de habilidades ou resolução de puzzle; outras permanecem abertas. As rotas de acesso à Câmara do Núcleo exigem Dash e Salto Triplo.
- O beat narrativo de cada puzzle deve responder: o que o dispositivo fazia, por que foi interrompido e qual consequência a solução tem para a cidade/jogador.

### F. Progressão de equipamentos
- Primeiro chefe: Míssil Guiado com munição inicial utilizável e um continue.
- Segundo chefe: armadura reforçada e um continue.
- Terceiro chefe: um continue.
- Dash e Salto Triplo são ganhos em puzzles, não pickups aleatórios.
- Saves antigos são migrados sem duplicar continue já coletado.

## Pesquisa de design — princípios, não receitas
- Smith, Cha e Whitehead (2008): analisar 2D platformers em unidades de desafio, componentes e estrutura de nível; o jogo deve ensinar, combinar e escalonar desafios dentro da lógica do gênero.
- Fernandez, Mikami e Kondo (2018): graph grammars para construir múltiplos caminhos e avaliar dificuldade percebida; testar rotas reais em vez de deduzir dificuldade apenas do mapa.
- Mawhorter et al. (2021) e o trabalho de representação topológica: portas, itens, chefes e bloqueios podem ser modelados como grafo de estados e transições condicionadas por habilidades.
- Barzan (2015) sobre Symphony of the Night: coerência arquitetônica, hierarquia espacial, salas de destaque e geografia que comunica progressão. Tratar como análise crítica de design, não estudo experimental.
- Entrevista Team Cherry (2017): primeiro bloquear salas e testar corrida/salto/alcance com geometria simples; só depois acrescentar arte, inimigos e interatividade. Preservar clareza de caminhos e retorno entre áreas.

## Testes obrigatórios
1. Iniciar nova partida com câmera sincronizada no primeiro frame.
2. Carregar save, renascer e atravessar portas sem salto de câmera.
3. Confirmar easing de câmera durante exploração normal.
4. Verificar limites HUD/toast sem sobreposição.
5. Verificar grafo de dez salas, 28 portas e ancoragem dos links.
6. Desenhar mapa de todos os biomas com planta derivada de plataformas/câmaras.
7. Confirmar 20 volumes de galeria/caverna e estratos de plataforma existentes.
8. Resolver por lógica real os dez puzzles, inclusive timing com deslocamento.
9. Validar dicas/storyBeat/recompensa idempotente e portas que abrem após requisito.
10. Confirmar Míssil Guiado após chefe 1, armadura após chefe 2 e continue por chefe.
11. Executar toda a suíte em duas extrações limpas e independentes do ZIP final.
12. Rodar `node --check` em todos os módulos, conferir HTML/IDs e fazer smoke test HTTP.
13. Tentar browser real quando disponível; registrar falha sem chamar testes automatizados de playtest.

## Entregáveis
- ZIP inicializável e íntegro.
- Relatório de causa-raiz, escopo e matriz de validação.
- Prompt v6.0 e changelog.
- Testes automatizados executáveis por `TESTAR_BRUMAFLOR.sh`.
- Lista explícita de limitações de validação.

## Regra final
Não ampliar o escopo. A v6.0 deve corrigir início, HUD, mapa, leitura espacial e puzzles sem sacrificar o que já funciona. Nenhum teste automatizado autoriza afirmar que houve playtest humano.
