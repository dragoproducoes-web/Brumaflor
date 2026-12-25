# BRUMAFLOR 6.4 — Debug de controles, menus e portas

Base: BRUMAFLOR_ETAPA_6_3_CORRIGIDA.

## Controles padrão

- A / D: deslocamento horizontal.
- W / S: mira vertical. Com A ou D pressionado, mira diagonal.
- Setas esquerda/direita: ajuste horizontal independente da mira.
- K: pulo (saltos adicionais mantêm a mecânica existente).
- J ou botão esquerdo do mouse: disparo.
- G: granada; B: EMP.
- L: alternar arma.
- 1–6 na fileira numérica superior: seleção direta de armas.
- I: interagir; M: mapa; ESC: pausa.
- Dash: toque duplo em A ou D (janela de 280 ms), além do atalho configurável Shift.
- Todos os 21 comandos listados na tela de controles permanecem remapeáveis.

Os controles antigos salvos em `brumaflor-controls-v2` são migrados: os padrões antigos são atualizados e remapeamentos personalizados são preservados. Os atalhos diagonais Q/E/Z/C foram removidos da lista e da configuração migrada.

## Menus e informação

- Navegação da pausa reorganizada com retorno ao título e Nova Jornada com confirmação.
- Voltar ao título preserva o save. Nova Jornada apaga o save atual e inicia outra expedição.
- Não há botão de fechar aba: navegadores normalmente bloqueiam esse comportamento em páginas abertas pelo usuário.
- A seção Mapa aciona o mapa real do jogo, mantendo a ocultação de áreas ainda não descobertas.
- Inventário passa a usar cartões por arma adquirida e blocos gráficos de recursos.
- Progresso, segredos, mecanismos e guardiões são filtrados pelo bioma atual; valores zerados e listas vazias deixam de ocupar espaço.
- Puzzles recebem medidor visual de progresso.
- Configurações mantêm redução de flashes, acrescentam volume de SFX funcional e reservam um controle de música desativado até existir trilha integrada.
- Efeito de fundo desfocado da pausa preservado.

## Personagem e combate

- Removido o método e a camada procedural independente de arma no renderer. O rifle integrado às poses da spritesheet é a única arma desenhada, evitando a duplicação visual.
- O ponto de origem dos disparos foi reajustado para a posição do cano na arte integrada; o vetor dos projéteis continua seguindo a mira em 360°.
- IA existente preserva os seis arquétipos e seus papéis, com estados de percepção, busca, perseguição, ataque, reposicionamento e retorno. Não foram achatados em um único comportamento.

## Geometria das portas

- Cada abertura de porta recebe uma zona vertical de passagem sem plataformas sobrepostas. Plataformas horizontais finas são divididas nas laterais; geometrias que bloqueavam a abertura são removidas.
- A checagem automatizada confirma 30 aberturas sem interseção de plataforma.

## Verificação

- `./TESTAR_BRUMAFLOR.sh`: 102 arquivos de teste aprovados.
- O teste cobre controles, migração, dash por toque duplo, mira em oito direções, camada de arma, 30 portas, colisões, IA, progressão e renderização por simulação.
- Não foi possível concluir uma captura headless do Chromium neste ambiente; portanto, não declaro validação visual manual em navegador. Recomenda-se abrir `index.html` localmente e conferir especialmente o alinhamento do cano nas poses de corrida, pulo e disparo.
