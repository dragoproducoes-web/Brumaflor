# BRUMAFLOR 7.0 — Interface, progressão e guardiões

## Como iniciar no Linux
1. Extraia o ZIP.
2. Abra a pasta `brumaflor-7.0-work`.
3. Execute `./INICIAR_BRUMAFLOR.sh`.
4. O servidor local abrirá o endereço indicado no terminal. Não abra `index.html` diretamente.

Para rodar os testes: `./TESTAR_BRUMAFLOR.sh` (ou `node --test test-*.mjs`).

## O que mudou
- Blindagens preventivas em Foundry, Spire e Sanctum, posicionadas antes dos respectivos chefes.
- Cada blindagem restaura seis corações azuis. Cada golpe converte um coração azul em vermelho sem reduzir a vida vermelha. Depois de esgotar o azul, o dano reduz a vida normalmente.
- A blindagem não aumenta a vida máxima. Estado de proteção é salvo e restaurado.
- Chefes maiores e com mais resistência. Os três têm padrões de projéteis diferentes e ataques precedidos por telegráficos.
- HUD com vida/armadura, vidas e continues no alto à esquerda; bioma no centro; arma e munição/explosivos no alto à direita; minimapa no canto inferior direito.
- Inventário com símbolos para armas e explosivos.
- Páginas de dicas e segredos com navegação por bioma conhecido.
- Diagrama QWERTY com teclas associadas às ações atuais e linhas visuais de ligação.
- Página Totais da Jornada.
- Menu de pausa verticalizado.
- Cartografia com linguagem visual orgânica/raízes; as conexões continuam sendo derivadas das portas reais descobertas, não de ligações decorativas.

## Verificação
- 104 testes automatizados aprovados; 0 falhas.
- `node --check` aprovado nos módulos principais.
- Não foi possível concluir captura visual headless neste ambiente: o Chromium não encerrou a inicialização dentro do limite de execução. Portanto, não afirmo que houve playtest visual/humano.

## Observações de balanceamento
Aumentei tamanho e resistência dos chefes e diferenciei os padrões, mas a calibração final de dificuldade ainda precisa de playtest humano. A base preserva as mecânicas anteriores que não faziam parte desta etapa.
