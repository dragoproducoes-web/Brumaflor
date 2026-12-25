# Brumaflor 8.5 — pacote iPhone

## Formato
PWA (Progressive Web App) instalável pela opção **Adicionar à Tela de Início** do Safari. Não é um binário nativo `.ipa`.

## Alterações
- Manifesto web com modo standalone, orientação landscape e identidade do app.
- Ícones PNG 192, 512 e Apple Touch Icon 180.
- Service worker com cache dos arquivos principais e cache progressivo dos recursos same-origin acessados.
- Registro do service worker no carregamento.
- Título atualizado para 8.5 e mensagem de boot adequada a hospedagem HTTPS.
- Preservados controles táteis já existentes no jogo.

## Limitações
O iOS exige origem HTTPS para service workers. Portanto, o ZIP é o pacote de publicação; precisa ser hospedado em HTTPS antes de instalar no iPhone. O cache é progressivo, não uma garantia de que todas as rotas e assets estarão offline antes de serem visitados.
