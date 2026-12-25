# Brumaflor 8.4 — Correções da nave e do Fragmento de Lari

## Correções
- Nave: removida a troca da imagem principal por quadros de efeito durante dash, dano e Ruptura Vetorial. A pose principal permanece estável; efeitos auxiliares continuam separados.
- Lari: restaurados os braços esquerdo e direito como hitboxes independentes, com vida e destruição próprias.
- Combate em três etapas: (1) destruir os dois braços; (2) danificar o núcleo exposto; (3) finalizar o núcleo instável com ataques mais rápidos e janela de vulnerabilidade menor.
- Colisão: o projétil usa o retângulo varrido entre os quadros, evitando perder tiros rápidos que atravessam uma hitbox sem terminar dentro dela.
- Habilidades: dash, EMP e Ruptura Vetorial respeitam as partes vulneráveis da etapa atual.
- HUD: informa a etapa do chefe e a vida de cada braço na primeira etapa; mantém a barra geral do chefe.

## Testes
- Novo teste `test-space-route-02-boss-arms-and-ship.mjs`.
- Testes de combate, chefe, auditoria final, colisão e contratos visuais atualizados.
- Suíte total executada: 166 testes, 166 aprovados.
- `node --check` dos arquivos JavaScript de `src` executado na verificação de entrega.
- Teste de navegador deve ser distinguido dos testes automatizados no relatório de entrega.
