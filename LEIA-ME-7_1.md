# BRUMAFLOR 7.1 — Ecos da Última Cidade

## Iniciar no Linux

1. Extraia o arquivo ZIP.
2. Entre na pasta `BRUMAFLOR_7_1`.
3. Execute `./INICIAR_BRUMAFLOR.sh`.
4. O script inicia um servidor local e abre o endereço no navegador. Mantenha o terminal aberto enquanto joga.

Alternativa manual:

```bash
python3 -m http.server 8000
```

Depois abra `http://127.0.0.1:8000/index.html`.

Não abra `index.html` diretamente pelo sistema de arquivos: o jogo usa módulos JavaScript ES e precisa de um servidor HTTP local.

## Controles principais

| Ação | Tecla padrão |
|---|---|
| Mover | A / D |
| Mirar para cima / baixo | W / S |
| Pular | K |
| Atirar | J ou clique esquerdo |
| Descer por uma plataforma | S + J, estando apoiado nela |
| Minimapa | H mostrar/esconder |
| Mapa global | M |
| Interagir / Computaflor | I |
| Dash | Shift ou toque duplo em A/D |
| Granada | G |
| EMP | B |
| Trocar arma | L |
| Pausa | Esc |

Os controles podem ser remapeados no menu de controles. A indicação da descida usa as teclas configuradas para mirar para baixo e atirar.

## Testes

Com Node.js 22 ou compatível:

```bash
node --test test-*.mjs
```

Ou execute `./TESTAR_BRUMAFLOR.sh`.

## Notas da versão

A versão 7.1 mantém os assets da base 7.0 e adiciona descida contextual por plataformas, HUD reduzido, minimapa ocultável, feedback visual ao Pulso dos Jardins, circuitos randomizados por campanha e viagem rápida por Computaflor. O save foi atualizado para preservar os padrões dos circuitos e o ponto de retorno selecionado.
