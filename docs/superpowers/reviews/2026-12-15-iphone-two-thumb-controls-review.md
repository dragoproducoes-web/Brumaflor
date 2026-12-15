# Auditoria Superpowers — Brumaflor 8.5 / dois polegares

**Base:** `main` em `be2001f`  
**Branch:** `feat/iphone-two-thumb-controls`  
**Último HEAD revisado:** `5be274ce52b8954693f4b2f04c18f95ea7b27466`  
**PR:** https://github.com/dragoproducoes-web/Brumaflor/pull/2

## Escopo e pontos fortes

- Reutiliza o joystick flutuante já existente; não introduz outro motor de movimento.
- A zona de mira touch usa ponteiro independente e converte para o canvas lógico 960×540.
- Auto-fire fica restrito ao contexto platformer; há toggle persistido e botão de tiro manual quando desativado.
- Os gestos geram edges de input; a física/Player continua responsável por aceitar pulo e dash.
- A direção do dash é preservada até o frame de atualização do Player por `axisX()`.
- Os controles antigos continuam disponíveis nos outros contextos, evitando regressão em nave/topdown.
- A bandeja secundária fica no topo, fecha ao selecionar, tocar fora, cancelar input via pause e ao liberar estados; inclui DASH explícito como alternativa ao gesto.
- Desktop e remapeamento não foram alterados intencionalmente.
- Nenhuma dependência foi adicionada.

## Issues

### Critical
- Nenhum problema crítico identificado na revisão estática.

### Important
1. **Playtest real no iPhone ainda não realizado.** Os testes Node usam DOM simulado; não validam ergonomia real, safe-area, Pointer Capture do Safari, rotação ou sensação do gesto.
2. **CI do HEAD mais recente pendente.** Os commits `14ed761` e `34320e1` passaram com 173 testes; o HEAD `5be274c` acrescenta DASH explícito na bandeja e precisa de execução verde.
3. **Sem revisão independente por subagente.** O ambiente não disponibilizou ferramenta de despacho de subagentes; esta é uma revisão interna, não independente.

### Minor
- A personalização de tamanho/posição dos controles ainda não foi implementada. Foi deliberadamente deixada para uma segunda iteração para manter o escopo e reduzir risco.
- Não há telemetria automatizada de erros de toque; métricas de conforto/precisão dependem do playtest manual.

## Comportamentos considerados fora do escopo

- Giroscópio como método principal: rejeitado pela evidência consultada e pelo requisito de manter a navegação estável.
- Dash vertical no platformer: rejeitado; a campanha mantém o dash horizontal já suportado.
- Alteração em dano, cooldown, física, armas, IA, fases, saves e arte: não realizada.

## Recomendações de validação

No iPhone Safari, em landscape:
1. Caminhar e mirar simultaneamente, incluindo diagonais.
2. Segurar mira/auto-fire, soltar e confirmar parada imediata do tiro.
3. Desligar auto-fire, mirar e disparar pelo botão manual.
4. Fazer flick para cima e double-flick horizontal em ambas as direções.
5. Abrir a bandeja, acionar cada opção, tocar fora e abrir pausa durante um toque ativo.
6. Girar a tela e repetir cancelamento/retomada.
7. Repetir em um modo de nave para confirmar que os controles touch antigos continuam ativos.

## Assessment

**Ready to merge? No — with verification outstanding.**

A implementação é coerente com a arquitetura e a pesquisa, e os commits `14ed761` e `34320e1` passaram 173 testes automatizados. Não fazer merge até o CI do HEAD atual ficar verde e o playtest humano no iPhone confirmar a experiência.
