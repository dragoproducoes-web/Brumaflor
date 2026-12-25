# Brumaflor 6.3 revisada — instalação e execução

## Executar

1. Extraia `BRUMAFLOR_ETAPA_6_3_CORRIGIDA.zip` para uma pasta.
2. Tenha Python 3 instalado.
3. Execute `python3 run_game.py` dentro da pasta extraída.
4. O script inicia um servidor HTTP local e tenta abrir o navegador padrão. Mantenha o terminal aberto enquanto joga. Encerre com Ctrl+C.

Alternativa: execute um servidor estático na pasta, por exemplo `python3 -m http.server 8000`, e abra `http://127.0.0.1:8000/index.html`.

## Testes

Node.js 18+ recomendado. Na pasta extraída execute:

```bash
./TESTAR_BRUMAFLOR.sh
```

O script executa os arquivos `test-*.mjs`. A entrega foi verificada com 99 arquivos aprovados. O ZIP 6.2 de base contém 64 testes no script; todos foram reexecutados e aprovados (64/64), embora o relatório anterior informasse 43.

## Controles

Consulte `CONTROLES_V6_3_REVISADO.md`. ESC é a pausa de emergência. Teclado permite jogar sem mouse.

## Documentos

- `RELATORIO_TECNICO_6_3_REVISADO.md`
- `CHANGELOG_V6_3_REVISADO.md`
- `CONTROLES_V6_3_REVISADO.md`
- `BALANCEAMENTO_V6_3_REVISADO.md`
- `PROMPT_MESTRE_ADENDO_6_3_REVISADO.md`
- `RELATORIO_TESTES_6_3_REVISADO.txt`
- `MATRIZ_COBERTURA_PROMPT_6_3.md`
- `MANIFESTO_ENTREGA_6_3.txt`
- `MANIFESTO_ENTREGA_6_3.txt`

## Limitação conhecida

O pacote passa pela suíte automatizada e pelo smoke test HTTP, mas a sessão visual/jogável em Chromium ficou pendente: Playwright foi bloqueado (`net::ERR_BLOCKED_BY_ADMINISTRATOR`) e Chromium headless excedeu o limite de 120 segundos sem captura confiável. Consulte a seção de validação do relatório técnico.
