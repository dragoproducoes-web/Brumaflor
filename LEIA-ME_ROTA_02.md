# Brumaflor 8.2 — Missão Especial 02: Travessia Vetorial

## Executar

1. Extraia o pacote integral de Brumaflor 8.2.
2. Entre na pasta extraída.
3. Execute `./INICIAR_BRUMAFLOR.sh` (Linux) ou `python3 run_game.py`.
4. No menu principal, selecione **ABRIR HUB CENTRAL DE FASES**. Escolha **TRAVESSIA VETORIAL**. Nesta build de desenvolvimento, a rota está liberada para acesso e revisitação.

A missão também pode ser aberta diretamente em `space-route-02.html`, desde que servida por HTTP local. Para voltar ao Hub Central, use o botão do menu ou abra `index.html?hub=1`. Não abra o HTML diretamente via `file://`, pois utiliza ES modules.

Para iniciar um servidor manualmente:

```bash
python3 -m http.server 8000
```

Depois acesse `http://127.0.0.1:8000/space-route-02.html`.

## Conceito

Shmup espacial com rolagem vertical contínua, da órbita terrestre até a aproximação de Sangue Frio. O percurso agora tem 96.000 unidades e 13 setores: doze setores antes do Fragmento de Lari e um setor de aproximação final de Sangue Frio. A formação preta pré-chefe surge perto de 84 mil unidades; o Fragmento só entra depois que ela for eliminada. A duração de referência é de aproximadamente 10 minutos, variando com o tempo gasto no combate e na coleta.

O campo de combate é um corredor vertical central. As laterais são cenário e telemetria, não espaço de colisão.

## Controles padrão

| Tecla | Ação |
|---|---|
| W / A / S / D | Pilotar em quatro direções |
| K | Foco / esquiva precisa |
| J | Disparo contínuo |
| Shift | Dash vetorial; atinge inimigos atravessados |
| B | Ruptura Vetorial: investida automática pelos alvos e retorno à origem |
| G | Bomba / EMP |
| L | Trocar arma desbloqueada |
| Esc | Pausar / retomar |

Os controles são contextuais ao modo `ship-topdown` e remapeáveis no painel **CONTROLES** da missão. Eles não substituem o perfil da campanha plataforma. Há controles de toque em dispositivos compatíveis.

## Recursos

- Casco: 4 unidades iniciais.
- Vidas: 3 iniciais.
- Blindagem azul: 2 unidades iniciais.
- Bombas/EMP: 2 cargas iniciais.
- Energia Vetorial: 18/100 no início; recarga passiva de 3 unidades/s e células como pickups.
- Dash: custo 18; causa dano aos inimigos cruzados.
- Ruptura Vetorial: exige 100; a nave investe automaticamente e elimina cada hostil elegível visível, um por um, retornando à posição original.

A recarga passiva é de 3 unidades por segundo (cerca de 33 s do zero). A Ruptura não seleciona baleias neutras, não ignora partes invulneráveis do Fragmento e não devolve energia pelos próprios abates.

## Arsenal

- Canhão Vetorial: infinito.
- Matriz Dispersora.
- Lança de Fase.
- Míssil Guiado.
- Cadeia de Relé.

As armas secundárias usam munição finita. Os desbloqueios de nave são persistidos separadamente do arsenal terrestre.

## Segredos

1. Carregador mineral azul no cinturão de asteroides.
2. Três nós de relé destruídos no mesmo encontro do data center.
3. Trava externa do cargueiro no cemitério de destroços.
4. Proteger a baleia ciborgue eliminando os parasitas sem atingir a criatura.
5. Destruir a âncora do enxame na primeira manifestação de Lari.

Os segredos entregam recursos ou desbloqueios compatíveis com a progressão de Brumaflor. Recompensas de primeira conclusão são idempotentes.

## Acessibilidade e legibilidade

O painel **CONTROLES** permite remapear as ações. **REDUZIR FLASHES** reduz pulsos e flashes de apresentação sem ocultar telegraphs, projéteis ou sinais necessários ao combate.

## Testes e limitações

Executar a suíte completa na pasta extraída:

```bash
./TESTAR_BRUMAFLOR.sh
```

O gate automatizado desta revisão registrou 163/163 arquivos de teste aprovados. O smoke de rota percorreu 10 seeds em 60 fps simulado, confirmou a formação pré-Lari, a intro única do Fragmento e a chegada final; o maior update medido foi 13,090 ms e o pico foi de 10 inimigos ativos. `node --check`, `git diff --check` e smoke HTTP também foram executados.

Não houve playtest visual humano nesta sessão. A simulação automatizada valida o ciclo lógico e mede o motor, mas não substitui a confirmação no navegador de que o congelamento gráfico relatado desapareceu nem o balanceamento humano final.


Na atualização 8.2, asteroides colidem em três campos, módulos de suprimento podem ser destruídos para liberar loot, e o segredo das três caixas concede uma vida. Após derrotar Lari, uma cápsula de continue pode ser coletada na aproximação de Sangue Frio.
