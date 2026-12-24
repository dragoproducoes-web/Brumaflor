# Plano — correção de entrada dos asteroides e visibilidade final da nave

## Escopo autorizado
Somente dois defeitos na Travessia Vetorial (Rota 02): entrada lateral dos asteroides e posição/visibilidade da nave na região final. A branch parte de `feat/space-route-02-tuning`; `main` permanece intocada.

## Etapas

1. **Diagnóstico sistemático**
   - Seguir o fluxo de criação, posicionamento e renderização de asteroides.
   - Seguir seleção de alvos, interpolação da Ruptura Vetorial, câmera e coordenadas de tela/mundo da nave.
   - Registrar causa reproduzível, sem redesenhar nem refatorar o sistema.

2. **Regressão antes da correção (TDD / RED)**
   - Testar a extensão renderizada dos asteroides para entradas pelas duas laterais.
   - Incluir o asteroide secreto de índice 85 após seu override.
   - Criar cenário na faixa final com um alvo na borda inferior que não pode deslocar o corpo da nave para fora.
   - Confirmar falha do teste no GitHub Actions antes de corrigir.

3. **Correção mínima (GREEN)**
   - Calcular a extensão visual real considerando escala dupla do renderer e halo de 1,6× de rochas colossais/secretas.
   - Posicionar asteroides completamente fora da borda, com margem de 48 unidades, e recalcular após overrides.
   - Selecionar alvos da Ruptura apenas quando a nave inteira couber no playfield.
   - Limitar a interpolação da nave e sincronizar `y` e `screenY`.

4. **Verificação e revisão**
   - Rodar o teste novo e toda a suíte `test-*.mjs`.
   - Rodar verificações de sintaxe e conferir o diff.
   - Autorrevisar o escopo, porque não há ferramenta de subagente/revisor independente nesta execução.
   - Não declarar inspeção visual ou playtest iPhone sem executá-los.

5. **Publicação**
   - Publicar o preview experimental em `/preview/` por GitHub Pages.
   - Manter `main` inalterada e abrir PR para a branch de tuning, sem merge automático.

## Critérios de aceite

- Nenhum pixel do corpo/halo de asteroide aparece antes de cruzar a borda.
- A entrada lateral mantém o sinal da velocidade horizontal e a trajetória determinística.
- O índice 85 também nasce completamente fora da tela.
- A Ruptura ignora um alvo cuja interceptação deixe a nave parcialmente fora do viewport, sem consumir energia.
- Alvos alcançáveis seguem funcionando e a nave permanece integralmente dentro do campo durante a sequência.
- Suíte automatizada aprovada; publicação do preview confirmada.
