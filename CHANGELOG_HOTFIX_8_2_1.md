# Brumaflor 8.2.1 — correção pontual da batalha final

Base: `BRUMAFLOR_8_2_TRAVESSIA_VETORIAL_JOGABILIDADE.zip`.

## Corrigido
- A batalha contra o Fragmento de Lari começa imediatamente após a limpeza da formação negra pré-chefe. A entrada não depende mais de alcançar um segundo marco distante da rota.
- Removidos os halos/gradientes radiais rosas do desenho do Fragmento de Lari, que eram recalculados a cada quadro e cobriam uma área ampla do campo.
- Preservadas a silhueta escura, a geometria das partes destrutíveis, o núcleo luminoso e o contorno tracejado da parte vulnerável.

## Preservado
- Dano, vida, fases, telegraphs, ataques, armas, drops, câmera, panorama, setores, controles, HUD, áudio, save e progressão da rota.
- Nenhuma alteração na campanha terrestre ou nos demais sistemas.

## Verificação
- Testes focados de gate pré-chefe, surgimento único do chefe, combate de Lari e renderização 8.2.
- A validação automatizada não substitui o teste visual no navegador do jogador.
