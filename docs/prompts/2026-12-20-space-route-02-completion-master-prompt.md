# PROMPT MESTRE — BRUMAFLOR · ROTA 02 · COMPLETION PASS / REVISION 2

## Estado
A alteração anterior da Rota 02 está oficialmente classificada como **INCOMPLETA**. A suíte Node passou, mas os testes não provaram os requisitos de experiência. As escoltas apareciam desde a partida, o gesto K×2 não estava conectado à aplicação, a bomba EMP não tinha animação persistente, os asteroides tinham entradas basicamente laterais e render simples, e as formações inimigas eram sobretudo metadados e offsets iniciais.

## Papel
Equipe sênior: direção de jogo, gameplay, IA, colisão/física, renderização/FX, controles móveis e QA. Trabalhar com padrão de produção, não com protótipo cosmético.

## Objetivo de jogo
Converter a Rota 02 — Travessia Vetorial — em um shoot'em up espacial com velocidade arcade, leitura imediata, domínio de pilotagem, rotas arriscadas e recompensadoras e encontros memoráveis. Aplicar princípios de Star Fox sem copiar assets ou personagens: aceleração/frenagem com significado, corredores estreitos, obstáculos coreografados, formações, aliados, telégrafos legíveis e alternância de pressão e respiro.

## Controles e especial
- B continua ativando a bolha vetorial.
- K pressionado uma vez continua foco. Dois keydown distintos em K dentro de 330 ms ativam a mesma bolha. event.repeat nunca conta como segundo toque. O listener deve existir na página da Rota 02 e ser coberto por teste.
- Dash direcional existente preservado.
- G e botão BOMBA EMP continuam sendo a bomba EMP, separada da bolha.
- iPhone mantém double-tap do polegar direito para alternar armas; o swipe especial não pode ser confundido com esse gesto.
- Teclas 1–5 selecionam armas desbloqueadas na ordem de aquisição.

## Escoltas conquistadas, não presentes de graça
- A missão começa com duas posições vazias em escorts.units.
- Cada um dos dois primeiros pickups space-elemental desbloqueia uma nave.
- Primeira entra voando pela lateral esquerda; segunda pela direita. Começam fora do canvas, deixam trilha e aceleram/curvam até a órbita, em animação visível de 0,9–1,2 s.
- Não podem aparecer instantaneamente nem surgir em (0,0).
- Só disparam e interceptam dano depois da chegada; cada uma mantém dois pontos de integridade.
- Elementais excedentes viram energia vetorial. IDs de pickups e saves permanecem idempotentes.

## Asteroides — recuperar o espetáculo e a função
- Preservar identificadores antigos, posições do cinturão e o asteroide secreto 85.
- Multiplicar a população visível real (alvo: 3× em janelas equivalentes), não apenas adicionar candidatos.
- Entradas coreografadas pelas laterais, de cima, de baixo e em espiral.
- Campos em gates, arcos, diagonais, enxames e espirais. Cada formação deixa ao menos uma faixa de navegação legível.
- Asteroides colidem com a nave e causam dano/impulso; tiros podem danificá-los e destruí-los. Rochas especiais têm núcleo, veios, cráteres, fragmentos e recompensa única.
- Visual de relevo facetado, cráteres, veios minerais, núcleo luminoso para loot, partículas e rastros coerentes com a direção.
- Densidade com limite simultâneo, limpeza fora de tela, seeded randomness e orçamento de colisão.
- Testar objetos realmente visíveis/renderizáveis, cada direção, colisão, destruição e drop. Não aceitar teste que só mede o tamanho do array.

## Inimigos inteligentes
- Formações V, coluna, losango, corrente, pinça e flanco têm líder, slots e movimento coletivo; os membros não perdem geometria por movimento independente.
- Inimigos rápidos tentam interceptar a trajetória prevista; perseguidores, flanqueadores e sentinelas têm papéis diferentes.
- Ataques em cadeia coordenados por slot/tempo. Projetéis antecipam moderadamente a velocidade da nave, mas deixam corredor de fuga.
- Ataques especiais têm telegraph visível por pelo menos 0,4 s.
- Inimigos podem forçar mudança de rota, defender objetos e punir permanência no mesmo ponto; não podem ter mira perfeita impossível de esquivar.
- Comportamento determinístico por seed.

## Ritmo Star Fox
- Alternar aproximação, leitura do obstáculo, travessia estreita, emboscada, abertura segura e recompensa.
- A velocidade crescente afeta fundo, asteroides, destroços e entrada dos inimigos, não apenas o número do scroll.
- Alvo de velocidade: 170–180 na partida, 300–320 no corredor/Lari, 215–230 após Lari rumo a Fäng.
- O pico de velocidade precisa vir acompanhado de rotas legíveis, tempo de reação e espaços seguros. A dificuldade deve vir de decisões e geometria, não de dano inevitável.

## EMP
- Bomba continua limpando projéteis hostis e aplicando o dano de área existente.
- Criar onda persistente centrada na nave: anéis expansivos, arcos eletromagnéticos, linhas radiais/símbolos e partículas de descarga.
- Duração aproximada de 1,0–1,3 s; raio cresce, atinge o campo e o efeito é removido ao terminar.
- Respeitar reducedFlashes; sem flashes agressivos de tela cheia.
- FX numa camada explícita, sem alterar estado global do Canvas nem esconder a nave.

## Fundo e cenário
- Preservar arte aprovada de Terra, satélites, ruínas, asteroides, Via Láctea, jardim, Lari e Fäng.
- Enriquecer com planos autônomos: estrelas profundas, nebulosa, símbolos de navegação, constelações/glyphs orbitais, satélites, estruturas, destroços e detritos próximos.
- Cada plano tem velocidade/escala/parallax própria e acompanha a curva da rota. Objetos atravessam o horizonte e passam perto da nave; não surgem por fade-in.
- Símbolos são cenário, não HUD: não cobrir nave, projéteis, hitboxes nem rotas seguras.
- Manter custo de desenho e memória compatíveis com Safari/iPhone; assets leves e precache essencial.

## Invariantes
- Não tocar em main, não mesclar PR #4.
- Preservar engine Canvas 2D, render da nave, Lari, física/movimento/dash, armas, checkpoints, saves, IDs, recompensas e segredos.
- Não renomear IDs internos; manter rótulo visível Fäng.
- Sem regressão de áudio, PWA, orientação horizontal, zoom ou controles móveis.
- Nunca alegar playtest físico de iPhone sem dispositivo.

## Método Superpowers
1. Auditar o relatório e marcar a entrega como INCOMPLETA.
2. Traçar os fluxos pickup→escolta→órbita; K→gesto→bolha; G→EMP→FX; agenda de asteroides→movimento→render→colisão→destruição→recompensa; formação→IA→telegraph→projétil.
3. Escrever testes antes do código e observar RED pela causa correta.
4. Implementar por módulos pequenos em ciclos RED→GREEN.
5. Medir limites de asteroides, inimigos, projéteis, partículas, efeitos e custo de render.
6. Rodar suíte Node 22 completa depois de cada etapa.
7. Revisar diff em input, escoltas, spawns, cleanup, colisões e Canvas state.
8. Atualizar plano, relatório e changelog sem exagerar o que foi validado.
9. Publicar prévia do SHA exato; PR permanece aberto/draft.

## Critérios de aceite
- Partida começa com zero escoltas.
- Pickup 1 traz nave pela esquerda; pickup 2 traz nave pela direita; animação visível e sem pop-in.
- K×2 ativa bolha; K segurado continua foco; B também ativa; key-repeat não dispara.
- G/EMP produz animação expansiva, impacto, limpeza de tiros e cleanup.
- Asteroides aparecem em cinco modalidades (esquerda, direita, cima, baixo, espiral), em formações com safe lane, 3× densidade real dentro dos limites e geometria visual rica.
- Asteroides colidem, recebem dano, quebram, criam partículas e drop idempotente.
- Formações mantêm geometria e coordenam ataques com telegraph e corredor de evasão.
- Velocidades 170–180 / 300–320 / 215–230; objetos seguem a curva.
- Cenário tem camadas independentes sem fade ambiental.
- Suíte Node 22 e Pages passam no mesmo SHA.
- Teste físico em Safari/iPhone permanece aceite manual pendente.
