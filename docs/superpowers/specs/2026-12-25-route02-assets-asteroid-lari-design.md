# Rota 02: carregamento de arte, ingresso de asteroides e combate de Lari

## Intenção
Eliminar os quadros de erro e os saltos visuais provocados por recursos gráficos que ainda não terminaram de decodificar, tornar determinística a entrada lateral de todos os asteroides da Rota 02 e dar ao encontro de Lari uma dificuldade mais alta sem redesenhar agora suas partes.

## Objetivos
- O personagem da primeira fase nunca deve ser representado por um retângulo vermelho enquanto a pose real carrega. Usar uma pose já decodificada ou uma silhueta procedural temporária.
- A arte de cenário da campanha deve ser pré-carregada e só ser desenhada quando a imagem estiver efetivamente pronta; erros de leitura/desenho devem manter a camada de fallback, sem interromper o frame.
- A nave espacial deve usar apenas frames de corpo conhecidos do spritesheet. A escolha do frame não pode depender de leitura de pixels em canvas nem cachear falhas transitórias como se fossem frames vazios.
- Todos os asteroides efetivamente criados pela Rota 02 entram pela borda esquerda ou direita, completamente fora do viewport, com trajetória contínua e determinística. Nenhum spawn central, superior, inferior ou espiral na composição de campanha.
- A margem de entrada/culling deve considerar a extensão real desenhada, inclusive o halo.
- Lari mantém quatro etapas existentes: dois braços, núcleo, núcleo instável e rosto final. Aumentar a reserva de vida, reduzir janelas de vulnerabilidade e tornar ataques mais rápidos/pressionantes.
- O rosto final deve ter uma silhueta procedural alienígena monumental, inspirada de modo abstrato na iconografia Anunnaki: coroa alongada, laterais simétricas, máscara geométrica e olhos luminosos. Será provisório até a produção das artes finais das partes.

## Abordagens consideradas
1. Remendar cada onload isoladamente e manter o teste de pixels do spritesheet. É a menor alteração, mas deixa falhas de sincronização e cache transitório espalhadas.
2. Normalizar estado de carregamento/decodificação, oferecer fallback procedural e eliminar a leitura de pixels para seleção de frame. É a abordagem escolhida: mantém a engine Canvas atual e corrige a fronteira entre asset e renderer, sem introduzir biblioteca ou pré-carregamento bloqueante.
3. Substituir os spritesheets e atlases por novas imagens. Não é adequado nesta etapa: as artes aprovadas existem e o problema relatado é a leitura/temporização, não a direção de arte.

## Decisões de implementação
- Conservar todas as imagens, paths e frames aprovados.
- No platformer, um frame pendente ou quebrado cai para pose idle já pronta; sem pose pronta, usa desenho procedural reconhecível. Não desenhar caixa de erro vermelha.
- Preservar lazy-loading das seis vistas runtime: carregar a vista do ambiente ativo e antecipar os destinos diretos de seus portais; nunca baixar todas as vistas no boot. Manter JPGs de bioma e desenhos de geometria como fallback.
- Para a nave espacial, aceitar somente frames de corpo 0, 1 e 3 do atlas 4×3 de 128 px. Derivar o retângulo da célula pelo metadata, sem getImageData.
- No cinturão, converter as cinco posições/candidatos atuais para ingressos laterais alternados esquerda/direita. Preservar IDs, seeds, janelas do cinturão, curvas, formações, física, colisões e loot.
- A extensão de asteroide será a maior entre o corpo transformado e o halo aplicado pelo renderer (1,68× do corpo transformado em rochas com loot/secret/heavy/colossal).
- Usar como novo perfil normal de Lari: braços com 260 HP cada, núcleo com 720 HP, rosto final com 820 HP; reserva total 2.060 HP. Janelas de vulnerabilidade mais curtas por etapa; telegraphs e projéteis preservam sinais legíveis.
- Não criar braços ou partes adicionais agora; apenas endurecer as quatro etapas existentes.
- Branch isolada baseada em integrate/space-route-02-asteroid-ship-fix. Não alterar main, não integrar a PR #6 automaticamente e não publicar a versão oficial.

## Fora de escopo
- Não substituir as imagens aprovadas por novas artes.
- Não mudar física, hitboxes do jogador, controles, armas, dash, Ruptura Vetorial, checkpoints ou a estrutura dos 13 segmentos.
- Não fazer merge em main; teste real no Safari/iPhone continua obrigatório antes de integração.
