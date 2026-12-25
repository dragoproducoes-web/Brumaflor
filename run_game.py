#!/usr/bin/env python3
"""Inicia Brumaflor em um servidor local e abre o navegador."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os
import shutil
import subprocess
import sys
import time
import webbrowser

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass

server = None
for port in range(8000, 8101):
    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), QuietHandler)
        break
    except OSError:
        continue

if server is None:
    print("ERRO: não encontrei uma porta livre entre 8000 e 8100.")
    input("Pressione ENTER para fechar.")
    raise SystemExit(1)

url = f"http://127.0.0.1:{server.server_port}/index.html"
print("\nBRUMAFLOR — servidor local ativo")
print(f"Endereço do jogo: {url}")
print("Deixe esta janela aberta. Para encerrar, pressione Ctrl+C.\n")

try:
    # Dá tempo para o servidor começar a responder antes de abrir o navegador.
    import threading
    threading.Thread(target=server.serve_forever, daemon=True).start()
    opened = False
    try:
        opened = bool(webbrowser.open_new_tab(url))
    except Exception:
        pass
    if not opened:
        opener = shutil.which("xdg-open")
        if opener:
            try:
                subprocess.Popen([opener, url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            except OSError:
                pass
    # Mantém o processo principal vivo para o servidor continuar funcionando.
    while True:
        time.sleep(1)
except KeyboardInterrupt:
    print("\nServidor encerrado.")
finally:
    server.shutdown()
    server.server_close()
