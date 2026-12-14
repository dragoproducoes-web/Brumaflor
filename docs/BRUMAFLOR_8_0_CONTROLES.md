# Brumaflor 8.0 — Perfis contextuais de controles

Os comandos são ações abstratas. Os perfis podem usar a mesma tecla em ações diferentes em modalidades diferentes. Os bindings legados da plataforma não são sobrescritos.

| Modalidade | Movimento / operação | Mira / disparo | Ações adicionais |
|---|---|---|---|
| Plataforma 7.1 | A/D; K pulo | W/S mira; J disparo | S+J descer; Shift dash; G granada; B EMP; L arma; H minimapa; M mapa; I interação; Esc pausa |
| Top-down | WASD | Setas mira; J disparo | E agarrar; Q sacudir; F arremessar; R soltar; Shift dash; G granada; B EMP; Esc pausa |
| Jetpack | A/D; W impulso; S descer | Setas mira; J disparo | Shift boost; Esc pausa |
| Veículo top-down | W acelerar; S frear/ré; A/D direção | J disparo na direção do veículo | Shift boost; G especial; Esc pausa |
| Veículo lateral | D acelerar; A frear; W/S controle vertical | J disparo | Shift boost; G especial; Esc pausa |
| Nave lateral | WASD movimento | J disparo para frente | B especial; Shift boost; Esc pausa |
| Nave vertical | WASD movimento | J disparo para frente | B especial; Shift boost; Esc pausa |

Os perfis padrão estão em `src/stages/control-profiles.js`. O perfil `platformer` é mantido pela camada de input original e pelo armazenamento antigo. As teclas dos perfis novos podem ser alteradas na configuração contextual; os protótipos QA exibem os valores padrão.

A página Stage Lab usa os bindings padrão da tabela. O remapeamento no menu principal ainda não foi conectado à UI de configuração do Stage Lab; a estrutura de perfil contextual já existe para essa integração posterior.
