# Brumaflor — Controles v4.0

## Padrão de teclado (duas mãos)

| Ação | Tecla padrão |
|---|---|
| Mover à esquerda / direita | A / D |
| Mirar para cima / baixo | W / S |
| Mirar para esquerda / direita | ← / → |
| Pular | Espaço |
| Atirar | J |
| Interagir | Teclado numérico 0 |
| Dash | Teclado numérico 4 |
| Abrir / fechar mapa | Teclado numérico 5 |
| Trocar arma | Teclado numérico 6 |
| Rifle / dispersor / foguete | Teclado numérico 1 / 2 / 3 |
| Armas secretas 1 / 2 | Teclado numérico 7 / 8 |
| Pausar / retomar | Escape |

Movimento horizontal, mira vertical/horizontal, salto e disparo são ações distintas. O vetor de tiro usa a mira atual; o botão de pulo não altera a mira. O teclado numérico é usado para interação e comandos secundários, mantendo as duas mãos próximas das respectivas áreas de operação.

## Personalização

No menu inicial, selecione **Configurar controles**. Durante a partida, abra **Teclas** na barra superior. As ações estão agrupadas em Movimento e mira, Combate, e Exploração e interface. Clique no botão da ação, pressione a nova tecla e conclua. Teclas repetidas são recusadas; as escolhas ficam salvas no armazenamento local deste navegador. **Restaurar padrão** repõe o esquema acima.

A simulação fica pausada enquanto o diálogo de configuração estiver aberto.

## Controles por toque

Os controles touch são divididos visualmente em três blocos: Mover (esquerda), Mira (centro-direita) e Ações (tiro, pulo, dash, usar, arma e mapa), com as ações agrupadas em uma grade 2 × 3. A área de toque usa pointer events e não depende de teclado físico.
