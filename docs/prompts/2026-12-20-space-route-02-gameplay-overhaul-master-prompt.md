# PROMPT MESTRE — BRUMAFLOR · ROTA ESPACIAL 02 · REVISÃO DE GAMEPLAY E PARALLAX

## Papel da equipe
Atue como uma equipe sênior de desenvolvimento de jogos: direção técnica, engenharia de gameplay, simulação/colisão, renderização Canvas 2D, controles desktop/mobile, game feel, arte técnica, performance e QA. Trabalhe como responsável por uma versão que precisa ser robusta em produção: nenhuma correção cosmética pode esconder uma regressão de gameplay.

## Objetivo
Transformar a Rota 02 — Travessia Vetorial — em um shoot'em up vertical dinâmico, legível, responsivo e progressivamente desafiador, preservando o motor existente, o desenho dos chefes, a identidade visual e a compatibilidade Safari/iPhone.

## Estado e diagnóstico inicial confirmado
- A branch de trabalho atual é `fix/space-route-02-iphone-density`; PR #4 permanece draft e aberto.
- O atlas original `assets/space-route-02/production-art-atlas.png` já está versionado e contém painéis de Terra, asteroides, estação orbital, data center, jardim de vácuo, manifestação de Lari e planeta exterior.
- O renderizador atual apresenta um painel por setor, sobrepõe o mesmo fundo da Terra no trecho inicial e faz transições com alfa entre placas. Ainda não há um panorama vertical contínuo da rota.
- A habilidade conectada ao botão especial é atualmente Vector Rupture: ela transporta a nave entre alvos e tenta retornar à origem. Essa movimentação automática é desnecessária para a habilidade defensiva pretendida e é um fator plausível no sumiço relatado; provar com teste, não afirmar causalidade sem telemetria.
- O sistema de duas escoltas já existe, absorve impactos e dispara automaticamente, mas começa com dois slots vazios, dependente de pickups.
- O motor já tem colisão de asteroides, destroços, inimigos e projéteis contra a nave. O que falta é o caminho inverso: projéteis aliados ainda não interceptam projéteis inimigos.
- A energia vetorial regenera atualmente a 3 unidades por segundo. O especial atual exige 100 unidades.
- Os inimigos têm movimentos parcialmente independentes; não há um contrato de formação/ataque encadeado explícito.

## Arte e pano de fundo
Criar um panorama vertical contínuo com proporção aproximada 1:10 (largura:altura), mantendo a largura e identidade da arte original. Não inventar uma estética alheia ao atlas já aprovado.
- Sequência espacial de cima para baixo: horizonte terrestre e órbita; satélites/estações; cinturão de asteroides; Via Láctea/nebula; ruínas orbitais e data centers; jardim de vácuo; campo de destroços; manifestação de Lari; corredor de nano-losangos; aproximação do planeta Fäng (antigo Sangue Frio).
- Preservar/ reaproveitar os elementos já existentes: Terra, satélites, estações, asteroides, destroços, faixa de galáxia e planeta exterior.
- O fundo deve ser um panorama longo percorrido pelo progresso vertical, não treze cartões com transições artificiais.
- Nenhuma imagem ambiental pode ter fade-in/fade-out por alfa. O ambiente deve atravessar o horizonte e aproximar-se da nave por movimento/parallax e escala espacial; a aparição de objetos deve ser orientada à nave, sem spawn súbito em cima dela.
- Usar múltiplas velocidades: estrelas e nebulosa distantes; satélites e estruturas médias; asteroides e destroços próximos. A taxa global cresce gradualmente da saída da Terra até uma velocidade arcade alta no corredor de losangos/Lari.
- Depois de derrotar Lari, desacelerar a parallax progressivamente, sem pausa longa, rumo ao horizonte de Fäng.
- Se o gerador de imagem não estiver disponível, não fingir que arte IA foi produzida. Reutilizar o atlas versionado e documentar a arte derivada. O prompt de geração deve permanecer disponível como rascunho.

## Ritmo, ameaças e colisões
- Aumentar aproximadamente em 2× a população de asteroides/objetos de rota em comparação com a versão atual, preservando IDs/recompensas/segredos já referenciados por testes e saves.
- Não dobrar entidades sem controle: manter limites simultâneos, limpeza fora da tela, seeded randomness e corredores de evasão.
- Aumentar velocidades de inimigos de forma moderada e progressiva; o começo deve ser mais lento, o final mais intenso. A velocidade nunca pode tornar a nave incapaz de escapar com controles normais.
- Colisão de asteroides, destroços e inimigos com nave deve causar dano de forma consistente, respeitando invulnerabilidade, blindagem e escoltas.
- Formações inimigas devem ser legíveis e geométricas (V, coluna, losango, corrente/serpentina), com slots e fase próprios, não apenas inimigos aleatórios próximos.
- Formações em corrente devem escalonar disparos e realizar ataques encadeados/especiais telegráficos. O jogador deve enxergar a leitura da ameaça antes do impacto.
- Projéteis aliados devem colidir com projéteis inimigos usando retângulos varridos (swept collision) para evitar atravessamento em alta velocidade. O disparo aliado não pode apagar projéteis fora da interseção.

## Escudo vetorial e escoltas
- O comando especial deve ser um escudo defensivo, com duração exata de 2 segundos e custo exato de 50% da barra vetorial máxima (50 de 100).
- O escudo absorve/bloqueia projéteis e colisões hostis durante a janela ativa. Feedback visual claro, sem obscurecer os projéteis.
- Teclado: dois pressionamentos de K em janela curta ativam o escudo. Um K mantido continua sendo foco; não sequestrar o comportamento atual de foco.
- iPhone: arrastar o polegar direito para a esquerda ativa o escudo. O double-tap já existente continua trocando armas.
- A energia vetorial regenera mais rápido que os atuais 3/s; adotar valor inicial de 6/s, sujeito a ajuste com telemetria, sem recarregar instantaneamente.
- As duas naves-escolta devem acompanhar a nave principal desde o início da Rota 02; cada uma mantém seus pontos de integridade, orbitando e atacando inimigos. Recompensas elementais além de dois continuam convertendo-se em energia, sem criar terceira escolta.
- O escudo temporário não deve apagar nem confundir o sistema permanente de escoltas.

## Arsenal
- A notificação de troca deve exibir o nome real da arma equipada, por exemplo “ARMAMENTO · LANÇA DE FASE”.
- Na faixa numérica horizontal superior do QWERTY, 1–5 selecionam diretamente as armas desbloqueadas na ordem em que foram adquiridas. Não selecionar armas ainda bloqueadas; não reordenar o histórico de aquisição.
- iPhone mantém dois toques no polegar direito para avançar para a próxima arma desbloqueada.
- Falta de munição deve manter fallback atual para Canhão Vetorial e informar a arma realmente selecionada.

## Nave visível — regressão prioritária
- A nave não pode sumir após habilidade especial, dash, transição de setor, mudança de velocidade, invulnerabilidade ou troca de orientação.
- Remover do caminho de input especial a sequência automática de deslocamento da nave; preservar a função legada se usada por progressão/testes, mas não a disparar pelo novo comando de escudo.
- Garantir retorno/normalização de coordenadas de tela, clamp ao campo, reset de transform/alpha/composite/filter e fallback procedural de sprite.
- Em corredor de nano-losangos, repetir teste de acionamento do escudo e confirmar nave sempre visível antes/durante/depois.
- Nunca resolver invisibilidade escondendo a nave, piscando alpha para zero ou movendo-a para fora da tela.

## Preservação e não objetivos
- Não modificar `main`, não mesclar PR #4, não publicar como versão oficial.
- Não reescrever engine, renderer ou input globais.
- Não alterar a física global, o dash direcional existente, seus cooldowns/custos/distância, a lógica/hitboxes/fases de Lari, sistema de checkpoints, saves, recompensas e identidade dos setores.
- Preservar IDs internos dos setores e itens para não invalidar perfis; trocar somente a identidade textual visível “Sangue Frio” por “Fäng”.
- Canvas lógico continua 960×540; preservar iPhone landscape e gestos de dois polegares.
- Sem dependências externas no runtime.

## Método obrigatório (Superpowers)
1. Auditar branch, SHA, PR, workflows, código, assets, cache e testes antes de editar.
2. Registrar causa-raiz e separar fatos de hipóteses.
3. Escrever testes que falhem antes de implementar cada capacidade.
4. Executar RED; só então alterar o código.
5. Implementar a menor alteração modular possível.
6. Executar GREEN e regressões específicas.
7. Rodar a suíte completa Node 22 (`for f in test-*.mjs; do node "$f"; done`).
8. Medir limites de entidades/projéteis e tempo de renderização quando em modo de teste.
9. Fazer revisão independente de diff, caminhos de assets, eventos de input, compatibilidade iOS e cache/service worker.
10. Atualizar plano, changelog e relatório com SHA, testes, CI e preview.

## Critérios de aceite mensuráveis
- Panorama vertical versionado, altura/largura ≥ 9.5:1, carregado pelo renderer e com fallback, sem fade ambiental.
- Parallax/scroll começa perto de 158 unidades/s, sobe monotonicamente para faixa aproximada 260–285 perto do corredor/Lari e cai progressivamente para faixa aproximada 190–215 após derrota de Lari.
- Densidade de asteroides pelo menos 2× na janela de teste equivalente, sem deslocar o índice/recompensa secreta já contratada.
- Escudo dura 2.0 s, custa 50 de energia, bloqueia dano e tiros, não teleporta a nave e não afeta o dash.
- Duas escoltas existem e estão ativas no início da fase; cada uma preserva integridade e auto-fire existentes.
- Tiros do jogador destroem/interceptam tiros hostis em colisão real e varrida.
- 1–5 selecionam slot entre armas desbloqueadas na ordem de coleta; toque duplo continua ciclando.
- K duplo ativa especial; K segurado continua foco; swipe-left direito ativa especial sem roubar double-tap.
- Formações têm ID/shape/slot/count consistentes; formação-corrente telegráfa e dispara ataque encadeado.
- Aviso de arma exibe o nome selecionado; todos os textos visíveis de destino dizem Fäng.
- Nave está visível e em coordenadas válidas em 100% dos frames dos testes de transição/especial.
- Todos os testes existentes e novos passam no Node 22 Actions; Pages preview aponta para o SHA exato.
- Teste físico Safari/iPhone continua obrigatório antes de merge; não alegar que foi realizado sem dispositivo.

## Relatório final
Informar branch/commit, PR, arquivos, resultados RED/GREEN, suíte/Actions/Pages, link preview, arte efetivamente usada ou bloqueio de geração, e o que ainda depende do playtest físico. Não declarar perfeito, completo ou testado em iPhone sem evidência.