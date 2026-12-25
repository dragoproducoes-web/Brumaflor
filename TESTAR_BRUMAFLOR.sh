#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
count=0
for test_file in test-*.mjs; do
  printf '\n== %s ==\n' "$test_file"
  node "$test_file"
  count=$((count + 1))
done
printf '\nRESULTADO: %s arquivos de teste aprovados.\n' "$count"
