# Brumaflor — ponte de campanha e física espacial

## Intenção de design
Brumaflor deve ser percebido como uma campanha contínua, mesmo quando a linguagem mecânica muda entre exploração/plataforma e combate espacial. As duas fases compartilham inventário, vidas, continues, pontuação e totais de jornada; menus e leitura visual também devem compartilhar identidade.

## Decisões fechadas
- A fase 1 não encerra ao derrotar a Voz sem Rosto. A nave de travessia é liberada no Santuário; o jogador continua andando, encontra a nave, aciona INTERAGIR e embarca. A rota espacial só começa depois da animação curta de embarque. Sem diálogos, lore ou cutscene nesta entrega.
- O save atual continua sendo a fonte da campanha. Ao cruzar de fase, preservar vidas, continues, pontuação/totais e mapear o inventário comum entre as duas convenções de armas. Resultado da fase espacial atualiza o mesmo save para a próxima fase.
- Asteroides têm massa proporcional à área, classes visíveis e velocidades inversamente proporcionais ao tamanho. A entrada usa uma curva parabólica determinística e limitada; concluída a entrada, o corpo segue por inércia. Direção só muda após colisão, com impulso 2D e restituição controlada. Não há steering aleatório, órbitas eternas nem ruído por frame.
- Cadência de spawn menor e padrões de entrada legíveis. Manter o asteroide secreto 85 e recompensas/hitboxes existentes.
- O Fragmento de Lari tem quatro estados de combate claramente legíveis: braços; núcleo/corpo exposto; núcleo instável; cabeça humanoide final. Cada estágio anuncia ataques antes de executá-los.
- No corredor de losangos, a nave do jogador deve ser desenhada por uma representação procedural garantida, sem depender de frames opcionais do atlas.
- O pano de fundo deve declarar e contar seus planos. Meta da entrega: pelo menos 14 planos de fundo distintos, com contraste subordinado ao gameplay e sem mudar a ordem de colisão.
- Os menus da fase 1 e da rota espacial mantêm a estrutura necessária de cada modo, mas compartilham tokens visuais, hierarquia, estados de foco, safe areas e limites de altura/largura para impedir sobreposição.

## Restrições de preservação
Não reescrever física/movimento da fase 1, armas, controles, inimigos, chefes já aprovados, atalhos, segredos, checkpoint/Computaflor ou mecânicas da rota espacial fora do escopo. Não remover o Data Center Esquecido nem os padrões já bons de Lari. Não alterar `main`; continuar na branch de PR #4.

## Princípios da pesquisa aplicados
- Alternar trechos de alta pressão e respiro; cada trecho tem um objetivo observável.
- Padrões previsíveis, avisos de ataque e contraste de ameaças; fundo não compete com tiros/nave/HUD.
- Transição entre fases diegética: deslocamento, aproximação, interação e embarque, sem tela intermediária.
- Profundidade por parallax em planos discretos, medidos e econômicos para mobile.
- Física espacial legível: curva determinística de entrada, inércia, massa e transferência de momento somente em colisões.

## Critérios de aceite
1. Ao derrotar o chefe final da fase 1, não aparece a tela de vitória; nave fica disponível em sanctum e pode ser alcançada a pé.
2. Interagir perto da nave anima o embarque e inicia a rota 02; recarregar o save antes do embarque mantém a nave disponível.
3. Vidas, continues, pontuação/totais de jornada e armas/munição compatíveis permanecem no save durante a transição e ao sair da fase 02.
4. Asteroides repetem a mesma trajetória com a mesma seed; pequenos são mais rápidos que grandes; depois da curva de entrada mantêm velocidade constante; colisão transfere impulso e altera os dois vetores.
5. Asteroides deixam de orbitar/steer aleatoriamente, têm cadência menor e preservam segredo 85 e sistema de recompensas.
6. Nave permanece visível no corredor de losangos em qualquer quadro, direção de movimento e estado de dano.
7. Renderer exporta contagem explícita de pelo menos 14 planos de fundo e testes confirmam a contagem.
8. Fase 1 e fase 2 usam os mesmos tokens visuais de menus; painéis respeitam HUD, viewport e safe areas.
9. Lari só é derrotada depois da cabeça final; cada estágio conserva telegraph, hitboxes e feedback.
10. Node 22 suite e GitHub Pages concluem com sucesso. Teste físico real em iPhone deve ser declarado separadamente, não presumido.
