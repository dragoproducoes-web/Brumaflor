# Brumaflor — Relatório de manutenção pontual v5.0

## Escopo
A Etapa 5.0 é uma revisão cirúrgica da Etapa 4.0. Nenhuma imagem foi gerada. O trabalho concentrou-se em correções de input, combate e renderização opcional, mais auditoria dos sistemas de portas, puzzles, vidas, bloqueios e assets futuros.

## Causa-raiz e correção

### 1. Moldura visual
- **Pedido:** retirar a moldura completamente.
- **Estado confirmado no renderer:** `foregroundFrame()` já não existe e nenhuma camada screen-space é desenhada sobre as extremidades. O teste `test-open-scene.mjs` valida a ausência da função e do uso de imagens `foreground`.
- **Atenção:** o chão, teto e plataformas que fazem parte da geometria do mundo continuam em world-space e acompanham a câmera. Isso não é moldura fixa; são partes do cenário jogável.

### 2. Portas e puzzles
- Há 28 portas organizadas nos links já aprovados. `World.solids()` não adiciona os portais como colisores. Portas comuns são acionadas por proximidade + Interagir; gates/barreiras explicitamente definidos continuam sólidos por serem bloqueios de rota.
- As portas são desenhadas como parede de rocha/raízes integrada ao bioma, com abertura arquitetônica profunda, ombreiras, raízes ancoradas, soleira sobre o piso e sigilo esculpido no contraforte. Não há anel oval nem placa flutuante. Não existe arte PNG dedicada em `art_v5` ainda; o desenho atual é fallback procedural. A próxima etapa de geração poderá substituí-lo pelos dez arquivos `<bioma>_arch.png`.
- Há dez puzzles, um em cada bioma, com quatro estações separadas por mais de 600 unidades. Os consoles não são sólidos nem hazards; os suportes de acesso são plataformas unidirecionais independentes. Os dispositivos não têm propriedades de hitbox/sólido. Os apoios de acesso são plataformas unidirecionais acima dos hazards de piso. A interação calcula distância 2D ao dispositivo.
- O sistema oferece três famílias: sequência, circuito e sincronização. As estações percorrem o bioma, transformando cada puzzle em percurso de quatro pontos e não em uma concentração junto à mesma sala de controle.

### 3. Derrapagem/moonwalk
- A Etapa 4.0 já substituía o arrasto quase infinito por fricção e frenagem de reversão.
- Na 5.0 a física não foi ampliada nem acelerada. O teste `test-friction.mjs` continua verificando que a velocidade cai ao soltar a direção e que o personagem não mantém a face oposta à velocidade durante a inversão.

### 4. Mira de 360° e interceptação
- O teclado mantém os oito eixos úteis (incluindo diagonais). A mira por mouse agora produz ângulo contínuo usando coordenadas lógicas do canvas e o offset da câmera. Clique esquerdo dispara.
- A interceptação de projéteis usa o ponto de menor distância entre os segmentos percorridos no frame. Um projétil marcado como interceptado é ignorado no restante do mesmo frame; projéteis que atingem parede também são descartados antes de testar dano no jogador. Isso evita dano fantasma após a interceptação.

### 5. Vidas, continue e armas especiais
- Novo jogador: cinco vidas e seis pontos de integridade.
- Quando a integridade zera, uma vida é consumida e ocorre respawn. Sem vidas/continues, Game Over. Um continue coletado restaura cinco vidas quando a última vida seria perdida.
- Cada boss dropa um continue. A 11ª morte consecutiva de inimigo comum sem dano efetivo gera uma vida coletável e reinicia a sequência.
- Armas especiais: Espinhos (24), Arco de Fase (18) e Míssil Guiado (8) no estado inicial de munição, ainda bloqueadas até suas caches. A munição é consumida por rajada; o arco gasta uma unidade por disparo triplo. Ao esgotar, o jogador retorna ao rifle sem erro.
- O míssil ajusta a trajetória para um alvo válido. Os projéteis do jogador removem tiros inimigos quando as trajetórias se cruzam.

### 6. Bloqueios e chefe final
- O desenho e a distribuição das portas foram preservados.
- Os links de entrada no bioma `vault` e o selo `final-access` exigem simultaneamente Salto Triplo e Dash. As dez barreiras de rota permanecem sólidas com percurso superior de plataforma.

### 7. Preparação de arte
- O carregador anterior solicitava `root_support.png` mas o desenho não consumia a imagem. Agora a camada é realmente desenhada quando disponível; a geometria vetorial segue como fallback.
- A renderização das texturas de superfície/corpo foi simplificada para usar tiles inteiros e borda final recortada, evitando descartar metade da textura.
- Chão/teto podem receber textura contínua específica de bioma em coordenadas do mundo. Não criam máscara de viewport.
- Há 95 slots de arte listados no manifesto, todos com estado `awaiting_art`. Nenhuma imagem foi gerada ou falsamente marcada como integrada.

## Matriz de validação

| Verificação | Resultado |
|---|---|
| Suíte `test-*.mjs` | 28 arquivos aprovados |
| `node --check` nos 7 módulos | Aprovado |
| Portas sem colisores de portal | Aprovado em teste dedicado |
| 10 puzzles / 4 estações / acesso seguro | Aprovado |
| Moldura de viewport removida | Aprovado por teste do renderer |
| Mira mouse contínua e offset de câmera | Aprovado em teste do Player |
| Listeners de pointer e clique de tiro | Aprovado em teste da classe Input |
| Interceptação de tiros cruzados entre frames | Aprovado em teste de segmentos |
| Munição e padrões das armas especiais | Aprovado em teste do Player |
| 5 vidas, Game Over, vida extra, continues | Aprovado em teste Combat |
| Persistência de saves/loot | Aprovado em teste Save/Load |
| Render simulado nas 10 salas | Aprovado em teste de renderer |
| Game Over overlay CSS + estado | Aprovado por `test-gameover-ui.mjs` |
| HTTP para página e módulos | Aprovado por `curl` |
| Navegador headless real | Não concluído: Chromium CLI excedeu 12 s; Playwright retornou `ERR_BLOCKED_BY_ADMINISTRATOR` ao navegar para loopback |
| Playtest humano | Pendente: não declarar como realizado |

## Testes adicionais criados
- `test-boss-continue-idempotent.mjs`
- `test-art-v5-slots.mjs`
- `test-door-integration.mjs`
- `test-gameover-ui.mjs`
- `test-input-pointer.mjs`
- `test-mouse-aim.mjs`
- `test-projectile-swept-intercept.mjs`
- `test-special-weapons.mjs`

## Arquivos de runtime alterados na 5.0
- `src/input.js`: mira de mouse e clique para disparar.
- `src/player.js`: consumo do ângulo contínuo com compensação da câmera.
- `src/main.js`: fornece o offset atual da câmera ao Player.
- `src/combat.js`: interceptação varrida de projéteis, descarte imediato de tiros interceptados/que atingem paredes antes da checagem contra o jogador, e morte de inimigo idempotente para impedir drops duplicados.
- `src/save.js`: migração de saves antigos para inserir o continue de chefes derrotados quando o registro de loot ainda não existe.
- `src/renderer.js`: usa suporte de raízes, tiles completos e texturas opcionais de chão/teto; texto de míssil padronizado.
- `src/world.js`: rótulo do cache corrigido.
- `index.html`: título, instrução do mouse e estilo/visibilidade de tela cheia para Game Over.

## Pendências honestas
1. Não há pinturas novas de plataformas, portas, consoles, chão/teto ou spritesheets adicionais nesta versão. Os 95 caminhos estão preparados e mantêm fallback.
2. Ainda não há screenshot real de Chromium nem playtest humano. O renderer passou por teste simulado; isso não prova aparência final no browser.
3. A integração PNG por bioma deverá ser feita após a geração das imagens e validação de transparência, bordas tileables, pivôs e escalas.

## Como executar
- Linux: `./INICIAR_BRUMAFLOR.sh`.
- Alternativa: `python3 run_game.py`.
- Testes: `./TESTAR_BRUMAFLOR.sh`.
