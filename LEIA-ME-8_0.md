# BRUMAFLOR 8.0 — Expansão multimodal (base técnica)

## O que esta versão é

A 8.0 é uma expansão da infraestrutura da 7.1. O modo plataforma, a campanha original e os seus assets continuam sendo o caminho padrão. A versão acrescenta contratos e sistemas para definir estágios com outras físicas, câmeras, camadas visuais e objetivos.

Os novos cenários apresentados em **Laboratório Multimodal (QA)** são protótipos técnicos, não níveis finais da campanha. Eles usam geometria de depuração deliberadamente simples e não substituem os biomas, a arte ou o conteúdo aprovado.

## Executar

1. Extraia o ZIP integral.
2. Entre na pasta extraída.
3. Execute `./INICIAR_BRUMAFLOR.sh` ou `python3 run_game.py`.
4. Mantenha o terminal aberto enquanto utiliza o jogo.
5. No menu inicial, escolha **ABRIR LABORATÓRIO MULTIMODAL (QA)** para experimentar os novos controladores.

Alternativa manual:

```bash
python3 -m http.server 8000
```

Abra `http://127.0.0.1:8000/index.html`. Não abra o HTML diretamente pelo sistema de arquivos: o projeto usa ES modules e precisa de HTTP local.

## Laboratório QA

A página `qa-stage-lab.html` contém dez cenários de teste, cobrindo sete modalidades e dez arquétipos. Selecione um estágio e pressione **Iniciar estágio**. O laboratório suporta pausa, retomada, encerramento e eventos de zoom onde configurados.

No cenário **QA · Navegação superior e manipulação**:

- WASD: deslocamento top-down.
- J: disparo.
- E: agarrar o núcleo ressonante.
- Q: acumular energia/sacudir enquanto segura.
- F: arremessar na direção da mira.
- R: soltar o objeto.
- Os controles da página disparam os eventos de zoom `reveal-arena` e `focus-core`.
- Esc: pausa/retomada.

O laboratório usa coordenadas e formas geométricas de QA. Ele valida a estrutura de controle e o comportamento lógico, mas não representa arte final, balanceamento final, layout de fase ou playtest visual da campanha.

## Controles da campanha original

Os controles da plataforma continuam iguais aos da 7.1:

| Ação | Tecla padrão |
|---|---|
| Movimento | A / D |
| Mira vertical | W / S |
| Pulo | K |
| Disparo | J ou clique esquerdo |
| Descida por plataforma | S + J |
| Dash | Shift |
| Granada | G |
| EMP | B |
| Trocar arma | L |
| Minimapa | H |
| Mapa global | M |
| Interação / Computaflor | I |
| Pausa | Esc |

Os perfis adicionais para modalidades podem ser remapeados independentemente. A lista de comandos por modalidade está em `docs/BRUMAFLOR_8_0_CONTROLES.md`.

## Testes

Com Node.js 22 ou compatível:

```bash
./TESTAR_BRUMAFLOR.sh
```

O relatório reproduzível está em `RELATORIO_TESTES_8_0.md`.

## Documentação

- `RELATORIO_TECNICO_8_0.md`: arquitetura, módulos e limites conhecidos.
- `docs/BRUMAFLOR_8_0_STAGE_AUTHORING.md`: como definir os próximos estágios.
- `docs/BRUMAFLOR_8_0_CONTROLES.md`: perfis de input.
- `CHANGELOG_V8_0.md`: alterações em relação à 7.1.
