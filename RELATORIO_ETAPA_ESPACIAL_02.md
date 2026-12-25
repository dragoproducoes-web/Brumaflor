# Relatório técnico — Brumaflor 8.0 / Rota 02: Travessia Vetorial

## 1. Escopo

Implementação de uma missão vertical de nave, do entorno da Terra à aproximação de Sangue Frio. A rota introduz as primeiras manifestações de Lari, a singularidade formada por losangos/nanopartículas negras. A missão é lançada pelo menu principal, usa o perfil contextual `ship-topdown` e grava resultados no save de campanha schema 12 quando disponível.

## 2. Base e isolamento

- Base de código: commit `49093f1` — `baseline: Brumaflor 8.0 verified source`.
- Branch de trabalho: `feature/space-shmup-stage-02`.
- Commits de integração: `4032b8d` (missão/código/testes), `a107d2b` (prompt, manual e relatório), `34dfd62` (verificação de release) e `1470916` (quickstart).
- A implementação foi mantida numa cópia/branch isolada; a base de referência não foi modificada.
- Não foi criada engine paralela nem adicionada dependência de runtime.
- Canvas 2D e módulos existentes foram reutilizados.

## 3. Design do estágio

- ID: `space-route-02-earth-to-blood-cold`.
- Comprimento: 17.400 unidades de mundo.
- Scroll vertical: 158 unidades por segundo (aprox. 110 segundos de travessia antes do combate final, sujeito ao tempo de luta).
- 7 segmentos: órbita terrestre, cinturão de asteroides, data center esquecido, cemitério de destroços, jardim de vácuo, primeira forma de Lari e aproximação de Sangue Frio.
- 19 ondas/formações autoradas com variação determinística por seed.
- 13 arquétipos de inimigos e um chefe colossal multipartes.
- 5 armas, 5 segredos e 8 categorias de loot.

A última formação normal antecede a chegada de Lari por uma janela maior, criando uma pausa de antecipação antes do chefe. O chefe permanece ativo se a câmera alcançar o fim da rota antes de sua derrota.

## 4. Campo de jogo e câmera

A apresentação permanece 960×540 / 16:9. O campo de combate é um corredor central de 440×470 (x=260, y=70), mais alto do que largo. As duas laterais são não letais e exibem cenário, telemetria, progresso, sinal de Lari e energia vetorial.

Nave, inimigos, projéteis e pickups são limitados ao corredor. O mapeamento de ponteiro converte coordenadas da tela para o canvas lógico e rejeita cliques na HUD ou nas laterais. Zooms cinematográficos são aplicados apenas no render, sem alterar física, colisões ou coordenadas de save.

## 5. Sistemas de gameplay

### Nave e recursos iniciais
- Casco: 4.
- Vidas: 3.
- Blindagem azul: 2.
- Bombas/EMP: 2.
- Energia vetorial: 18/100.
- Dash: custo 18 e cooldown.
- Ruptura Vetorial: custo 100; recarga lenta, reforçada por destruição de inimigos/células.

### Arsenal
- Canhão Vetorial (infinito).
- Matriz Dispersora.
- Lança de Fase.
- Míssil Guiado.
- Cadeia de Relé.

A munição é limitada nas armas secundárias e o sistema retorna ao canhão padrão quando a munição acaba. O Míssil Guiado não escolhe baleias neutras como alvo.

### Ruptura Vetorial
A habilidade desacelera o combate ao redor enquanto a nave executa uma sequência rápida de ataques contra todos os inimigos hostis elegíveis visíveis. Cada alvo é processado uma vez por ativação. Abates feitos pela própria habilidade não reembolsam a energia gasta. Se Lari estiver vulnerável, a habilidade pode atingir a parte exposta; caso contrário, não ignora a invulnerabilidade.

### Inimigos e justiça de combate
Os padrões incluem tiro direcionado, leques, tiros duplos, radiais, fragmentos, minas, espinhos, arcos sônicos, lanças negras, varreduras de asa, tramas hexagonais e anéis de pulso. Inimigos anunciam seus disparos e não atiram fora da área visível. A baleia ciborgue não ataca enquanto neutra; tiros diretos podem provocá-la, mas bombas, Ruptura e mísseis guiados não a selecionam automaticamente. Atingi-la invalida o segredo de proteção.

### Lari
Chefe composto de enxame de losangos, com partes destrutíveis (asas, coil/serpente e núcleo), fases e ataques telegráficos. Bombas e Ruptura só danificam a parte explicitamente exposta durante a janela de vulnerabilidade. A vitória abre a rota para Sangue Frio e concede a recompensa do chefe uma única vez.

## 6. Segredos e recompensas

1. Carregador mineral no cinturão: fragmento de relé.
2. Três nós de relé no mesmo encontro do data center: fragmento e Cadeia de Relé.
3. Trava externa do cargueiro: Míssil Guiado.
4. Proteger a baleia ciborgue dos parasitas: fragmento de relé.
5. Destruir a âncora do enxame: célula vetorial.

O loot comum pode conceder pontuação, fragmentos, núcleos, vidas, blindagem, bombas, armas/munição e células vetoriais. IDs de segredo e loot são únicos para impedir duplicação dentro da missão.

## 7. Arte, parallax e áudio

A arte da missão é procedural e original em Canvas 2D, sem reutilizar sprites, mapas ou imagens protegidas de Acrobat Mission ou Star Fox. O cenário inclui Terra, sol, megastruturas orbitais de escala Tipo III, asteroides, data center, cargueiros destruídos, plantas no vácuo, baleias ciborgues, enxames de nano-losangos e Sangue Frio.

A cena usa planos de parallax e zooms de apresentação. Um véu escuro sutil no corredor central reduz interferência do cenário. Projéteis hostis são desenhados acima de chefe, explosões, partículas e pickups; a nave fica no topo. Explosões são localizadas, não flashes de tela inteira.

Os efeitos sonoros usam a classe `AudioFeedback` já existente. O jogador pode ajustar SFX e reduzir flashes; as preferências usam a chave de apresentação compartilhada da campanha. Não foi adicionada trilha musical final.

## 8. Integração com save/campanha

- Usa a chave existente `brumaflor-stage3-save` e schema 12.
- `stageProgress` registra tentativas, conclusões, melhor tempo, pontuação, retorno e recompensa de primeira conclusão.
- `spaceRouteProgress` registra armas da nave, munição, segredos e recordes.
- `applyStageResult` aplica score, relés, núcleos, vidas, blindagem e granadas de forma idempotente.
- Sem save de campanha, a missão mantém recorde local; não cria um perfil de campanha vazio.
- Save malformado ou de versão futura não é sobrescrito.
- Uma checagem de concorrência evita sobrescrever um save que tenha mudado em outra aba.
- A missão aparece no menu principal; o menu mostra o estado/recorde resumido.

## 9. Arquivos

### Novos
- `PROMPT_IMPLEMENTACAO_BRUMAFLOR_ROTA_02.md`
- `LEIA-ME_ROTA_02.md`
- `MANUAL_CONTROLES_ROTA_02.md`
- `CHANGELOG_SPACE_ROUTE_02.md`
- `RELATORIO_ETAPA_ESPACIAL_02.md`
- `space-route-02.html`
- `src/space/space-route-02-data.js`
- `src/space/space-route-02-engine.js`
- `src/space/space-route-02-renderer.js`
- `src/space/space-route-02-audio.js`
- `src/space/space-route-02-progression.js`
- `src/space/space-route-02.js`
- `test-space-route-02-*.mjs` (novos testes de dados, simulação, boss, renderer, áudio, corredor, progressão e correções)

### Modificados
- `index.html`, `src/main.js` — entrada e status da missão.
- `src/stages/control-profiles.js` — bindings específicos de nave sem substituir controles globais.
- `src/save.js`, `src/stages/stage-result.js` — progresso aditivo e recompensas schema 12.
- Dados/engine/testes da rota — ondas, segredos, telegraphs, física, boss, loot, efeitos e validação.

## 10. Validação e limitações

- Baseline verificado no commit de origem desta implementação: **151 arquivos de teste aprovados**.
- Suíte integral final, reexecutada após as correções e antes do empacotamento: **154/154 arquivos de teste aprovados**, exit code 0.
- Quatro novos arquivos de teste cobrem áudio, correções integradas, corredor/limites e renderer; testes existentes de boss, engine, save, input e progressão também foram ampliados.
- `node --check` passou para todos os módulos JS e testes MJS.
- Smoke de importação confirmou os exports do engine, renderer, progression, áudio e `AudioFeedback`.
- Smoke HTTP retornou **200** para `index.html`, `space-route-02.html` e sete módulos/recursos centrais.
- `git diff --check` passou.
- ZIP integral criado (aprox. 44 MB), `unzip -t` sem erros e suíte reexecutada após extração: **154/154**.
- SHA-256 do ZIP é fornecido no arquivo sidecar `BRUMAFLOR_8_0_ROTA_02.sha256`.
- Testes focados: dados, física, corredor, ponteiro, segredos, padrões, telegraphs, baleia neutra, loot, armas, Ruptura Vetorial, vulnerabilidade do chefe, áudio, render profile e save.
- A suíte completa foi reexecutada no workspace e novamente a partir do ZIP extraído: 154/154 em ambas as execuções.
- `node --check` foi executado em todos os arquivos JavaScript alterados e nos módulos de `src/space/`; `git diff --check` terminou sem apontamentos.
- Smoke test HTTP retornou HTTP 200 para `index.html`, `space-route-02.html` e os seis módulos principais da missão, tanto no workspace quanto após extrair o pacote final.
- O Chromium/Playwright deste ambiente foi bloqueado pela política local (`ERR_BLOCKED_BY_ADMINISTRATOR` / acesso localhost bloqueado). Portanto não houve captura visual confiável nem playtest humano nesta sessão. A página e os módulos responderam via HTTP, mas isso não comprova visual ou jogabilidade. Não declarar aprovação visual.
- A arte é procedural em Canvas 2D (profundidade 2.5D por parallax, perspectiva, oclusão e zoom), não uma migração para 3D real. Sprites finais pintados, música composta, balanceamento humano e integração da entrada como nó específico no mapa/Computaflor ainda podem ser refinados numa etapa posterior.

## 11. Referências de pesquisa aplicadas

- Pederassi Lomba de Araujo & Feijó (2013), “Evaluating dynamic difficulty adaptivity in shoot’em up games”, SBGames. Fundamenta a relação entre desafio e habilidade; nesta missão preferimos padrões autorados e previsíveis, em vez de alterar ataques de forma invisível durante a partida.
- Atmaja, Sugiarto & Mandyartha (2020), “Difficulty Curve-Based Procedural Generation of Scrolling Shooter Enemy Formations”, *Journal of Physics: Conference Series* 1569, 022049, DOI 10.1088/1742-6596/1569/2/022049. Fundamenta variedade e curva de perigo das formações.
- Carotenuto (2015), “Designing smart, meaningful SHMUPs”, Game Developer. Orienta o fluxo de ondas como problemas legíveis, a progressão da mecânica, a preparação para o chefe e a existência de rotas de esquiva.
- Molinari (2010), “The Anatomy of a Shmup”, Game Developer. Fundamenta visibilidade de projéteis, proibição de disparos fora da tela, hit feedback, contraste e fluxo.
- Caroux & Mouginé (2022), “Influence of visual background complexity and task difficulty on action video game players’ performance”, *Entertainment Computing* 41, 100471, DOI 10.1016/j.entcom.2021.100471. O estudo encontrou pior desempenho com maior complexidade de fundo; isso informa a separação do corredor, HUD e cenário.
- Discussões da comunidade r/shmups: “New vertical shmup I’m working on” (2026) critica ruído visual e bullets obscurecidos; “widescreen vertical shooter” (2025) sugere manter a ação numa área central e usar laterais como cenário; “What are your shmup pet peeves?” (2024) reforça contraste de projéteis e remapeamento. São observações de jogadores/desenvolvedores, não evidência experimental.
- OpenRetro, ficha de *Acrobat Mission* (1992). Usada somente para confirmar a tradição vertical, upgrades Wide/Hurricane, bombas e chefes; foram reaproveitados princípios gerais, sem copiar assets nem padrões proprietários.
