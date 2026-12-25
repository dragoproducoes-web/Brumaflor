# Brumaflor 7.0

## Progressão / combate
- Substituída a armadura antiga (que aumentava `maxHp` e era drop de chefe) por blindagem temporária de seis corações azuis.
- Adicionados caches preventivos em Foundry, Spire e Sanctum.
- A blindagem absorve seis golpes; o golpe converte azul em vermelho. A vida vermelha só cai após a blindagem zerar.
- Save passa a persistir `armorHp` e migra saves anteriores sem elevar `maxHp` acima de seis.
- Chefes ampliados e reforçados; ataques específicos por guardião/fase e wind-up legível.

## Interface
- HUD reorganizado em quatro áreas da tela e minimapa persistente.
- Arsenal e explosivos apresentados visualmente no inventário.
- Dicas e segredos navegáveis por bioma conhecido.
- QWERTY com mapeamentos de ação.
- Totais da jornada.
- Menu de pausa com navegação vertical.
- Mapa recebe legenda mais legível e decoração de raízes sem inventar rotas: passagens exibidas continuam condicionadas às conexões reais descobertas.

## Testes
- Atualizadas expectativas legadas sobre armadura, tamanho dos chefes, HUD e quantidade de páginas.
- Adicionados testes de absorção azul/vermelho e cobertura dos elementos de interface.
- Resultado: 104/104 aprovados.
