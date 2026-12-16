# Auditoria Superpowers — Brumaflor two-thumb touch controls

**Data:** 16/12/2026  
**Branch:** `feat/iphone-two-thumb-controls`

## Diagnóstico inicial
- O PR já continha testes para o conceito novo, mas a implementação ainda mantinha auto-fire, zona de mira contínua à direita e gestos antigos.
- A execução de CI existente falhava em `test-mobile-independent-aim-vector.mjs`: a mira vertical herdava a direção horizontal do movimento.
- A implementação anterior e a especificação mais recente estavam divergentes; esta auditoria passa a considerar a especificação de 16/12 como fonte de verdade.

## Revisão do escopo
- Input alterado para dois canais touch independentes: joystick/flick de mira à esquerda e gesto de fogo/pulo/dash à direita.
- Player passa a consumir o vetor temporário de mira sem alterar a física.
- Interface troca auto-fire e botões de pulo/tiro antigos pela zona de gestos e bandeja secundária.
- Mouse/teclado e perfis especiais devem ser verificados pela suíte de regressão.

## Riscos a verificar
1. Falso reconhecimento de flick em movimentos rápidos do joystick.
2. Perda de captura de ponteiro durante fogo contínuo.
3. Interferência de safe-area e topbar em Safari iOS landscape.
4. Dash sujeito às validações originais do Player.
5. Ergonomia real dos gestos em diferentes tamanhos de tela.

## Estado da revisão
- A auditoria independente por subagente não está disponível neste ambiente; não será alegada.
- Revisão técnica interna e testes automatizados serão atualizados após o CI do commit.
- Playtest humano em iPhone Safari landscape continua pendente.
