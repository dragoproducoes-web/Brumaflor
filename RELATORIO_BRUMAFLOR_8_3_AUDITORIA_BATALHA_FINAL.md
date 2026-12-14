# BRUMAFLOR 8.3 — Relatório técnico

Base: `BRUMAFLOR_8_2_1_TRAVESSIA_VETORIAL_FINAL.zip`
Entrega: `BRUMAFLOR_8_3_AUDITORIA_BATALHA_FINAL.zip`

## A. Diagnóstico

### Efeito rosa

A versão-base ainda continha em `src/space/space-route-02-renderer.js`, dentro de `drawBloodCold()`, a chamada `glow(g, x, y, 260, '#bd426b', .18)`. Ela desenhava um gradiente radial rosa com 260 px de raio, muito maior do que o próprio planeta. A correção anterior havia retirado o brilho amplo de `drawBoss()`, mas não havia removido esse segundo brilho, independente, do ambiente de Sangue Frio. Por isso o efeito rosa ainda podia aparecer na chegada ao setor.

Nesta versão, o brilho global foi removido. O planeta mantém seu gradiente local e um contorno atmosférico fino; não há mais o preenchimento radial rosa de grande área.

### Transição para Lari

A máquina de estados contém o bloqueio da formação final. Ao remover todos os inimigos associados à onda pré-chefe, o motor deve liberar o portão e chamar a introdução de Lari. Na simulação integral da tabela original de 21 ondas, a transição ocorreu sem bloqueio em duas sementes testadas:

- Semente 1: Lari criada após 31.896 quadros; um único evento `boss-intro`.
- Semente 8303: Lari criada após 31.902 quadros; um único evento `boss-intro`.

Portanto, não foi reproduzido um deadlock determinístico do portão no motor. O teste antigo de formação isolada não era suficiente para provar a campanha inteira; a nova auditoria percorre a lista real de ondas. Isso não prova que o congelamento visual relatado nunca ocorra em navegador: o problema não foi reproduzido no teste de simulação do motor.

### Complexidade do chefe

A versão-base tinha quatro componentes destrutíveis independentes (duas asas, espiral e núcleo), progressão por fases e seleção de componente vulnerável. A renderização também recalculava a silhueta com 72 losangos animados por quadro, além dos desenhos de partes. Essa arquitetura tornava o dano e a vulnerabilidade mais difíceis de diagnosticar e elevava o trabalho por quadro na cena mais crítica.

A versão 8.3 substitui esse arranjo por uma entidade, uma barra de vida, uma hitbox e um núcleo vulnerável único. A simplificação reduz a quantidade de estados e cálculos, mas preserva os sinais visuais, a leitura de ataques e o caráter orgânico/reptiliano-aviano de Lari.

## B. Modificações

### `src/space/space-route-02-engine.js`

- Lari agora tem 620 pontos de vida, uma entidade e um único núcleo de 88 × 88 px.
- O ciclo de combate alterna manifestação, aviso de ataque e janela de vulnerabilidade; os padrões são `HEX-WEAVE`, `SERPENT-LANCE` e `AVIAN-SWEEP`.
- A derrota é resolvida uma única vez. Na campanha, a rota continua até Sangue Frio e as recompensas são mantidas. No modo de teste, a derrota encerra a sessão sem recompensas ou progressão permanente.
- Adicionada a proteção de vida infinita limitada ao modo de teste. Ela não desativa colisões, ataques ou dano ao chefe.
- Adicionado início direto antes da onda pré-chefe real, mantendo a tabela original de ondas e usando a mesma lógica de liberação do chefe.

### `src/space/space-route-02-renderer.js`

- Removido o halo rosa radial de grande área em `drawBloodCold()`.
- Redesenhada Lari para combinar com a hitbox única e sem partículas/gradientes radiais de grande escala no desenho do chefe.
- HUD dividido em três colunas com limites fixos: recursos à esquerda, fase/setor e vida de Lari no centro, armamento à direita. Altura do painel: 72 px.
- A renderização define um estado-base do Canvas e restaura contexto externo e camada transformada com `try/finally`, inclusive quando um desenho interno lança erro.

### `src/space/space-route-02.js` e `space-route-02.html`

- A tela inicial oferece **MODO DE TESTE · ÚLTIMA FORMAÇÃO**.
- O teste usa a semente fixa `8303`, ignora a execução das ondas anteriores e para imediatamente antes da formação que antecede Lari.
- A vida infinita pode ser escolhida antes de começar e alternada durante a execução pelo botão ou pela tecla `I`.
- O diagnóstico do teste separa intervalo entre quadros (FPS), tempo de execução do quadro, tempo total de renderização, duração média/pico de renderização de Lari e contagens de inimigos, projéteis e partículas. Também exibe uso do heap JavaScript quando o navegador disponibiliza essa métrica.
- Reiniciar a sessão preserva o modo escolhido. O fluxo de teste não carrega nem grava o perfil da campanha e não chama a rotina de aplicação de recompensas.

## C. Testes

Executados todos os 165 arquivos `test-*.mjs`: **165 passaram, 0 falharam**.

A nova auditoria também verifica:

- início direto na formação pré-chefe;
- proteção de vida infinita e retorno ao dano normal;
- transição da formação real para a criação de Lari;
- ciclo de ataque e vulnerabilidade do núcleo único;
- derrota e ausência de recompensas no teste;
- uma execução completa da tabela real de 21 ondas;
- ausência do halo rosa de grande área;
- separação das três colunas do HUD;
- restauração do estado do Canvas após renderizar a cena de Lari;
- presença dos controles de teste e reinício no mesmo modo.

**Navegador:** tentei abrir a fase no Chromium headless. O ambiente de execução bloqueou tanto o endereço local (`127.0.0.1`) quanto o endereço `file://` com a mensagem de política “Your organization doesn’t allow you to view this site”. Por isso, não declaro teste visual ou de interação em navegador aprovado. O teste visual humano no navegador normal continua necessário.

## D. Como testar

1. Abra a Travessia Vetorial pelo HUB ou diretamente em `space-route-02.html`.
2. Na tela inicial, selecione **MODO DE TESTE · ÚLTIMA FORMAÇÃO**.
3. A opção **VIDA INFINITA NO TESTE** já inicia marcada; desmarque antes de começar para jogar com dano normal.
4. Durante a sessão, use o botão `VIDA INF` ou a tecla `I` para alternar a proteção.
5. Elimine a formação final. Lari deve aparecer imediatamente após a última baixa.
6. Ataque o núcleo quando ele estiver exposto. A barra de vida fica no centro superior.
7. Ao derrotar Lari, a sessão de teste termina sem alterar progresso ou inventário. Use **JOGAR NOVAMENTE** para voltar à mesma formação.

Controles de combate permanecem os da missão: WASD mover, K foco, J/clique disparar, G bomba/EMP, B Ruptura Vetorial, Shift dash, L trocar arma e Esc pausar.

## Limite do diagnóstico

O gradiente rosa amplo foi identificado e removido no código. A lógica do portão foi exercitada por simulação integral e não apresentou bloqueio determinístico nas sementes testadas. Como a política do navegador deste ambiente impediu abrir a página, não afirmo que o congelamento visual foi reproduzido e eliminado em um navegador real. O modo de teste foi incluído justamente para permitir essa validação rápida e repetível fora deste ambiente.
