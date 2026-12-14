# Relatório de auditoria e implementação — Travessia Vetorial

## Base e integridade

- Base usada: `BRUMAFLOR_8_0_ROTA_02_FRAGMENTO_LARI_HUB.zip`.
- SHA-256 da base: `e6fc5994f704b8bea14889b9367a276c0e546492af3f85947a5d9e505dbf1d58`.
- A extração limpa foi feita em workspace isolado e a branch de trabalho é `fix/travessia-expansao-pre-lari`.
- O pacote `BRUMAFLOR_TRAVESSIA_VETORIAL_PATCH.zip` não foi usado.
- A imagem `assets/space-route-02/earth-orbit-panorama.png` foi preservada byte a byte.

## Achados de auditoria

1. A rota original tinha 30.000 unidades e sete setores; a wave de Lari estava em aproximadamente `worldY=28.140`.
2. O zoom da Terra terminava nos primeiros 3.275 pontos de rota, apesar de o percurso continuar por dezenas de milhares de unidades.
3. Data centers, conduítes e destroços usavam `worldY - progresso × fator`, deslocando-os para cima na tela enquanto as estrelas se deslocavam para baixo.
4. A baleia decorativa oscilava verticalmente em vez de atravessar o quadro com o fluxo espacial.
5. A criação do Fragmento era disparada diretamente pelo cruzamento do gatilho da última wave. Não existia um estado explícito para limpar a formação preta e impedir a intro do chefe enquanto ela ainda estivesse ativa.

O congelamento visual relatado pelo jogador não foi reproduzido de forma gráfica neste ambiente headless. Portanto, não atribuo o travamento do navegador a uma exceção ou linha específica sem evidência. A correção aplicada resolve a falha estrutural da sequência: a câmera agora para no gate, mantém a formação preta na faixa de combate e só cria Lari uma vez depois que a formação for eliminada. A otimização de hexágonos reduz alocações temporárias no desenho repetido do enxame.

## Implementação

- Rota ampliada para 96.000 unidades.
- 13 setores contínuos: 12 antes de Lari e um setor final de chegada.
- Wave de preparação em `worldY≈80.000`, formação preta pré-Lari em `worldY=83.920–84.080`.
- Lari em `worldY=84.420–84.840`, aproximadamente 3× o ponto de aparição original.
- Gate de combate `CLEAR_PRE_BOSS_WAVE`, com estado idempotente de intro e chefe.
- Chegada a Sangue Frio somente após derrotar Lari e percorrer o trecho final.
- Zoom da imagem fotográfica interpolado por toda a rota, do valor 3,2 até 0,7.
- Data centers, conduítes, destroços e baleia com deslocamento descendente; streaks de estrelas aumentam suavemente com a distância.
- Sangue Frio aproxima-se pelo limite direito/superior e cresce até o último trecho.
- Asteroides restaurados em dois setores de cinturão; caches de armas redistribuídos ao longo da rota.
- Geometria do boss, armas, nave, menus, Hub e campanha terrestre preservados.

## Verificação automatizada

- Baseline antes das alterações: 160 arquivos de teste aprovados.
- Suíte final: 163 arquivos de teste aprovados.
- Smoke completo de 10 seeds: gate pré-Lari alcançado, formação mantida na faixa, intro única, boss spawnado após a limpeza e vitória somente na chegada final.
- Maior tempo de update observado na simulação de 10 seeds a 60 fps: 9,114 ms.
- Pico de inimigos ativos na mesma simulação: 10.
- Testes de câmera: zoom monotônico durante 0%, 25%, 50%, 75% e 100%; Sangue Frio cresce e se aproxima no trecho final.

## Limites da validação

A simulação percorre a lógica da fase e mede o tempo de update; ela não executa o Canvas em navegador real nem substitui o teste humano. Não houve playtest visual completo nesta execução. A entrega deve ser testada no navegador do usuário, em especial na formação preta, no gate e na transição para a batalha de Lari.
