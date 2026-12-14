# Adendo para a próxima etapa — Brumaflor após 6.3 revisada

## Estado de referência

Use **BRUMAFLOR_ETAPA_6_3_CORRIGIDA.zip** como base futura. Não volte à 6.2 ou à 6.3 anterior sem pedido explícito. Leia `RELATORIO_TECNICO_6_3_REVISADO.md`, `CHANGELOG_V6_3_REVISADO.md`, `CONTROLES_V6_3_REVISADO.md` e `BALANCEAMENTO_V6_3_REVISADO.md` antes de alterar sistemas.

## Pendências prioritárias

1. Fazer playtest real em navegador com campanha nova e save migrado; registrar vídeo/capturas e reproduções de bugs. Não tratar HTTP 200 como validação de jogo.
2. Validar visualmente mapa, símbolos, escala e legibilidade da HUD/pausa em monitor grande e viewport mobile.
3. Testar todas as 13–14 ações e condições de combate/segredo no percurso completo, incluindo paredes ocultas, chefes e arena final.
4. Validar grafo de navegação em todas as salas com geometria real e nos tipos de inimigo, observando aterrissagens, loops e pontos sem caminho; o grafo atual cobre a sala ativa e as transições físicas existentes.
5. Criar tutorial orgânico, curto e opcional, para ensinar granada e EMP sem forçar consumo de cargas.
6. Decidir, com captura visual e produção de arte, se e quando preencher os 95 slots V5 do manifesto. Não converter `.gitkeep`, manifestos ou caminhos vazios em alegações de artes prontas.
7. Avaliar balanceamento com métricas de dano real em jogo e curvas de chefe, não apenas DPS teórico.
8. Executar teste formal de fotossensibilidade nos efeitos e no jogo inteiro; o controle de redução de flashes do EMP é apenas uma mitigação localizada, não uma certificação.

## Restrições de preservação

- Não redesenhar biomas amplamente nesta etapa seguinte sem solicitação.
- Preservar os assets originais, o motor Canvas, as físicas e sistemas de progressão aprovados.
- Manter save migrável e IDs de segredos/portas estáveis.
- Toda alteração de dano, vida, velocidade, munição, alcance ou dificuldade deve trazer tabela anterior/novo/justificativa.
- Toda feature nova precisa de teste de comportamento real, não apenas busca de texto no source.
- Testes automatizados não substituem sessão visual e jogável.
- Não declarar conformidade XAG 118 sem avaliação de fotossensibilidade.
