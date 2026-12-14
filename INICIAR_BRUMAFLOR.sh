#!/usr/bin/env bash
set -e
cd "$(dirname "$(readlink -f "$0")")"
if ! command -v python3 >/dev/null 2>&1; then
  echo "ERRO: Python 3 não está instalado. Instale python3 e tente novamente."
  read -r -p "Pressione ENTER para fechar."
  exit 1
fi
python3 run_game.py
