# Brumaflor 6.3 — Tabela de balanceamento

Os dados abaixo vêm dos perfis efetivamente usados por `Player.fire()` em `src/weapons.js`. DPS é teórico: soma do dano de cada projétil por disparo dividido pelo cooldown. No dispersor, pressupõe que os cinco projéteis acertem o mesmo alvo; o DPS real depende de dispersão, distância, precisão, colisão, invulnerabilidade e fase do inimigo.

## Armas

| Arma | Dano/projétil (6.2 → 6.3) | Projéteis/disparo | Cooldown | Velocidade | Vida do projétil | DPS teórico 6.3 | Observação |
|---|---:|---:|---:|---:|---:|---:|---|
| Rifle | 1 → 1 | 1 | 0,13 s | 900 px/s | 1,25 s | 7,69 | Precisão, munição infinita |
| Dispersor | 1 → 1 | 5 | 0,38 s | 690 px/s | 0,90 s | 13,16* | Forte a curta distância; consome 1 munição por disparo |
| Foguete | 5 → 5 | 1 | 0,62 s | 520 px/s | 2,20 s | 8,06 | Dano concentrado e alcance maior |
| Lançador de espinhos | 2 → 2 | 1 | 0,22 s | 760 px/s | 1,35 s | 9,09 | Cadência e precisão intermediárias |
| Arco de fase | 2 → 2 | 3 | 0,48 s | 620 px/s | 1,05 s | 12,50* | Três projéteis em leque estreito |
| Míssil teleguiado | 4 → 6 | 1 | 0,72 s | 450 px/s | 3,40 s | 8,33 | Homing; única alteração de dano em relação à 6.2 |

`*` Para dispersor e arco, o DPS assume que todos os projéteis acertam. O arco também tem três ângulos diferentes.

### Alcance de voo aproximado

Produto velocidade × vida, antes de colisões/steering: rifle 1125 px; dispersor 621 px; foguete 1144 px; espinhos 1026 px; arco 651 px; míssil 1530 px (a trajetória guiada altera o caminho efetivo). A munição atual limita o uso das armas especiais; o rifle permanece infinito.

## Bomba EMP

| Parâmetro | Valor |
|---|---:|
| Cargas iniciais | 2 |
| Estoque máximo | 4 |
| Inimigos comuns | Eliminados se vivos, na viewport e na mesma sala no instante da ativação |
| Chefes normais | 50% da vida máxima atual por alvo |
| Chefe final | 30% da vida máxima; HP nunca reduzido abaixo de 1 por uma ativação |
| Alvos posteriores/fora da tela/outra sala | Não são afetados |
| Proteção do alvo | `invulnerable`, `phaseInvulnerable`, `inv > 0` ou fase listada em `empImmunePhases` bloqueiam o dano EMP |
| Consumo | 1 carga por ativação válida |

## Granada de pulso

| Parâmetro | Valor |
|---|---:|
| Cargas iniciais | 0 |
| Estoque máximo | 5 |
| Velocidade horizontal inicial | 350 px/s na direção da mira |
| Impulso vertical base | −210 px/s além da componente vertical da mira |
| Gravidade | 900 px/s² |
| Fusível | 1,25 s |
| Raio | 160 px |
| Dano central máximo | 48 |
| Dano radial | Linear: `48 × (1 − distância/160)` |
| Colisão | Paredes/estruturas sólidas; plataformas sólidas bloqueiam de cima e de baixo; plataformas unidirecionais bloqueiam por cima; colunas atravessáveis |
| Dano próprio | Desligado |
| Linha de visão | Exigida; bloqueada por geometria sólida |

## Aquisição e limites

Granadas têm pickups distribuídos no hub e em regiões posteriores; EMP possui reabastecimentos finitos em regiões posteriores. Estoques cheios não consomem o pickup. O jogador começa com duas cargas EMP e nenhuma granada, mantendo os dois recursos separados.

## Justificativa do míssil

A proteção por fase do EMP não é inferida apenas pelo número da fase: um chefe só fica imune quando declara explicitamente `empImmunePhases` (além das flags gerais de invulnerabilidade). Isso mantém mudanças de padrão de ataque distintas de invulnerabilidade mecânica.

O míssil teleguiado é a arma mais tardia, desbloqueada como recompensa de chefe. O dano 4 → 6 eleva seu DPS nominal de 5,56 para 8,33 sem alterar cooldown, velocidade ou duração; permanece abaixo do DPS teórico máximo do dispersor/arco em condições de acerto total, mas oferece correção de trajetória e maior alcance nominal. Os cinco outros perfis preservam os parâmetros da 6.2.
