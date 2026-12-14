# Brumaflor 6.3 — Manual de controles

Os controles podem ser usados integralmente pelo teclado. Mouse é alternativa de mira/disparo e pode ser remapeado; não é requisito para jogar.

## Padrão de teclado

| Ação | Padrão |
|---|---|
| Mover esquerda/direita | A / D |
| Mira cima/baixo | W / S |
| Mira esquerda/direita | ← / → |
| Mira diagonais | Q / E / Z / C |
| Pular, segundo e terceiro salto quando habilitados | Espaço |
| Atirar | J |
| Dash | Num 4 |
| Granada | G |
| Bomba EMP | B |
| Interagir | Num 0 |
| Mapa | Num 5 |
| Trocar arma | Num 6 |
| Selecionar armas 1–6 | Num 1–3 e Num 7–9 |
| Pausar / voltar um nível | ESC |

## Mouse

O padrão associa disparo ao botão esquerdo. A tela de controles permite atribuir os botões 0–4 do Pointer Events: esquerdo, meio, direito, lateral 1 e lateral 2, quando o dispositivo/navegador os disponibilizar.

## Remapeamento

1. Abrir **Controles** no menu inicial ou na pausa.
2. Usar o primeiro botão da ação para capturar uma tecla.
3. Usar o segundo botão para capturar um botão do mouse.
4. ESC cancela a captura. O botão **Cancelar** também cancela.
5. Conflitos são recusados com indicação da ação que já usa a tecla/botão.
6. **Restaurar padrão** repõe teclado e mouse originais.

As escolhas são gravadas no navegador. ESC permanece reservado como pausa de emergência e não pode ser substituído. Repetições automáticas de `keydown` enquanto a tecla de pausa é mantida pressionada são ignoradas para evitar saltar vários níveis do menu. A mesma proteção se aplica à tecla do mapa: mantê-la pressionada não abre e fecha o mapa em sequência. Se a janela perder foco durante o jogo, a captura é cancelada, entradas e estados de borda pendentes são limpos, e o jogo entra em pausa; se a pausa já estiver aberta, a página/submenu atual é preservada. A mudança de foco não funciona como comando de voltar/fechar menu. O evento `pointercancel` libera todos os botões de mouse, inclusive quando o navegador informa `button = -1`, evitando disparo/mira presos após interrupção do ponteiro.

## Observações

- Salto duplo/triplo usa a mesma ação de pulo; o terceiro salto depende da habilidade adquirida.
- O teclado oferece mira em oito direções sem depender do mouse.
- Botões de controle tátil aparecem em dispositivos com ponteiro de toque; também oferecem granada e EMP.
