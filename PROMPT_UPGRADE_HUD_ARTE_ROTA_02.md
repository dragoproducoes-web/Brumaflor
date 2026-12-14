# PROMPT MESTRE — BRUMAFLOR 8.0 / ROTA 02 — HUD, ARTE, PROFUNDIDADE E EXTENSÃO

Atue como uma equipe sênior multidisciplinar de desenvolvimento de jogos: direção de arte, engenharia de gameplay, rendering 2D/2.5D, UI/UX, technical art, ferramentas, QA e integração de campanha. Trabalhe sobre o pacote integral BRUMAFLOR 8.0 + ROTA 02, preservando a campanha plataforma original e o save schema 12. Não reescreva módulos estáveis sem necessidade.

## 1. Auditoria obrigatória antes de editar
- Inspecione estrutura, dependências, branch, commits, assets, renderer, engine, input, save, menus e testes.
- Execute a suíte baseline e registre resultados reais.
- Inspecione visualmente o primeiro estágio terrestre e extraia uma ficha de direção de arte: textura, contraste, contorno, paleta, escala, granulação, tratamento de luz, vinheta, composição e profundidade. Não invente compatibilidade estética: compare imagens reais.
- Identifique a origem do HUD duplicado/sobreposto entre pause/mapa e informações de armas nos dois modos.
- Gere plano de mudanças por risco e mantenha a versão anterior recuperável.

## 2. HUD da campanha terrestre e da nave
- Reduzir substancialmente a escala visual do HUD; não reduzir legibilidade abaixo do mínimo.
- Pause, mapa, controles e outros botões nunca podem cobrir nome/ícone/munição da arma, vida, blindagem, relés ou qualquer telemetria.
- Criar zonas seguras explícitas para HUD e botões em desktop, widescreen, janela reduzida e touch.
- Preferir HUD compacto, translúcido e contextual; esconder informações secundárias em pausa ou em painéis recolhíveis.
- Botões externos devem ficar em área reservada, com z-index e âncoras independentes do HUD desenhado no canvas.
- Preservar ações e acessibilidade; não remover mapa, pause ou seleção de armas.
- Testar resoluções 16:9, 16:10, 4:3, ultrawide e mobile; evitar que a área jogável seja comprimida.

## 3. Voo em tela inteira
- Na missão espacial, a nave deve poder navegar livremente por toda a área visível, incluindo laterais e regiões superiores/inferiores, com limites suaves e colisões corretas.
- Cenários devem preencher a tela inteira. Remover colunas laterais decorativas que reduzem o campo de jogo.
- A HUD deve ser uma camada overlay compacta, não uma moldura física nem uma área de bloqueio de navegação.
- Ajustar spawn de inimigos, projéteis, pickups, chefe, hitboxes, pointer mapping e limites para a nova área integral.
- Garantir que os elementos do HUD não recebam colisões nem bloqueiem o controle da nave.

## 4. Direção de arte e assets
- Usar o primeiro estágio terrestre como referência estética principal: arte pintada, composição atmosférica, contraste controlado, textura rica, silhuetas reconhecíveis e profundidade em camadas.
- A estética espacial deve ser predominantemente preta/escura, com acentos luminosos econômicos em azul, ciano, violeta, magenta e âmbar.
- Cada environment deve ser uma composição independente, com fundo preto profundo e vinheta escura periférica para permitir transições imperceptíveis.
- Produzir assets separados e funcionais: backgrounds, camadas de parallax, objetos de cenário, planetas, estações, destroços, flora espacial, baleias ciborgues, enxames de Lari, nave do jogador, inimigos, projéteis, explosões, pickups, ícones e efeitos de transição.
- Criar spritesheet da nave com células de dimensões idênticas, fundo transparente, pivô consistente e separação documentada: idle, banking esquerda/direita, aceleração, dash, Ruptura Vetorial, dano, destruição. Não usar pranchas conceituais com rótulos como spritesheet final.
- Criar manifest de assets com nome, dimensão, escala, pivô, animação, frames, uso, licença/origem e arquivo associado.
- Otimizar textura e memória: atlas por categoria, lazy loading quando apropriado, evitar duplicação e não carregar assets não usados.

## 5. Rota Terra → Sangue Frio (Titã)
O trajeto deve ser reconhecível e coerente com o sistema solar, sem desviar para uma visita turística a cada planeta. A missão é o percurso espacial até Titã, lua de Saturno, chamada Sangue Frio no lore.

Sequência visual progressiva, com passagens reconhecíveis e escalas corretas em linguagem artística:
1. Terra recuando e órbita terrestre/infraestrutura humana.
2. Lua e região cislunar, tráfego e estruturas abandonadas.
3. Vizinhança solar interior sugerida por luz, planetas distantes e geometrias orbitais, sem exigir paradas artificiais.
4. Cinturões de asteroides e rochas de diferentes escalas.
5. Data centers orbitais esquecidos e megastruturas de civilização Tipo III.
6. Destroços, cargueiros, satélites e robôs inimigos.
7. Regiões externas frias, gigantes gasosos e anéis de Saturno.
8. Aproximação de Titã/Sangue Frio com atmosfera densa, superfície reconhecível e presença da singularidade.

## 6. Transições invisíveis entre environments
- Nenhuma troca abrupta de fundo. Usar transições sobrepostas por tempo e distância, com duração configurável e curva suave.
- O ambiente anterior deve persistir enquanto objetos do novo ambiente entram gradualmente: poeira, asteroides, estruturas, silhuetas e partículas funcionam como ponte visual.
- Usar pelo menos quatro planos: deep space/stars, distant celestial bodies, midground structures, near debris/foreground. Cada plano com velocidade, escala, opacidade e direção próprias.
- Fazer crossfade de environments por camadas, não simplesmente substituir uma imagem por outra.
- Usar vinheta radial escura e máscaras de luminância para esconder bordas de assets, mantendo o centro da ação legível.
- A transição deve funcionar nos dois sentidos se o jogador desacelerar, pausar ou recuar dentro dos limites da fase; não depender somente de um timer unidirecional.
- Criar um sistema de ambiente baseado em dados: `from`, `to`, `startWorldY`, `blendDistance`, `holdDistance`, `parallaxProfile`, `vignetteProfile`, `transitionObjects`.
- Nunca alterar coordenadas físicas, colisões ou save por causa de crossfade/zoom.

## 7. Comprimento e liberdade
- Alongar a missão substancialmente, com ritmo de exploração e combate; evitar segmentos que terminem antes de sua composição ser percebida.
- Distribuir encontros, segredos, pausas de leitura, perigos ambientais e respiros; o comprimento não deve ser preenchido com repetição vazia.
- Inimigos de vários tamanhos, padrões de formação e ameaças ambientais precisam ser anunciados visualmente.
- Manter a progressão de armas, bombas, vidas, blindagem, relés e segredos conectada ao save da campanha e idempotente.
- Lari deve surgir em manifestações menores ao longo do caminho, antes do encontro maior; a narrativa visual deve evoluir sem revelar prematuramente toda a entidade.

## 8. QA, testes e Superpowers
- Antes/depois: auditoria de HUD, clipping, input, pointer mapping, colisões, camera, parallax, transições, save/load e regressões do estágio terrestre.
- Testes unitários para geometria do HUD, zonas seguras, nave em toda a tela, crossfade bidirecional, continuidade dos planos, spawn, bounds, spritesheet metadata e memória de assets.
- Testes integrados de missão completa, pause/resume, restart, morte, vitória, persistência e repetição sem duplicação de loot.
- Capturar screenshots em cada segmento e validar visualmente que não existem cortes, saltos de imagem ou áreas vazias.
- Executar fluxo Superpowers: brainstorming, plano, TDD, implementação incremental, debugging sistemático, code review e verificação final. Não alegar uso de subagente ou plugin se não estiver realmente disponível.
- Não declarar playtest humano se não foi realizado.

## 9. Entregáveis
- Código completo e pacote jogável integral.
- Assets originais separados e spritesheet real com metadata.
- Manifest de assets.
- Prompt final, changelog, manual de controles e relatório de auditoria.
- Relatório de testes com comandos, resultados, falhas e limitações.
- ZIP extraído e revalidado, checksum SHA-256 e instruções de execução.
- Preservar branch/base anterior e fornecer diff claro.

## 10. Restrições
- Não copiar sprites, backgrounds, personagens ou layouts protegidos de Star Fox, Acrobat Mission ou outros jogos. Usar apenas princípios gerais de gênero e linguagem visual original.
- Não substituir a estética aprovada do estágio terrestre por arte genérica de IA; usar a referência como direção e manter consistência.
- Não sacrificar legibilidade, performance ou controle da nave em nome de efeitos visuais.
- Se um asset gerado não tiver qualidade técnica para uso em runtime, registrá-lo como concept/reference e não fingir que é um sprite pronto.
