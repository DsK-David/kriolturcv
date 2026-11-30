#!/usr/bin/env python3
"""Gera design/figcraft/krioltur.figcraft (app + backoffice) e as exportações.

    python3 build.py [--ver PASTA]   # --ver grava um PNG de cada ecrã
"""
import sys
import time
from pathlib import Path

import app
import backoffice
from ui import DESIGN, Session

SAIDA = DESIGN / "figcraft" / "krioltur.figcraft"

inicio = time.time()
s = Session()
s.page("App · Design system")
s.page("App · Telemóvel")
s.page("Ícones")
app.build(s)
backoffice.build(s)
s.page("App · Telemóvel")
s.save(SAIDA)

paginas = s.cmd("page.list")
for p in paginas:
    print(f"{p['name']}: {p['children']} camadas de topo")
print("fontes em falta:", s.cmd("text.missingFonts"))

if "--ver" in sys.argv:
    pasta = Path(sys.argv[sys.argv.index("--ver") + 1])
    pasta.mkdir(parents=True, exist_ok=True)
    for p in paginas:
        if p["name"] not in ("App · Telemóvel", "Backoffice"):
            continue
        s.cmd("page.select", {"id": p["id"]})
        s.call("screenshot", {"maxSize": 2400}, image=str(pasta / f"pagina-{p['id']}.png"))
s.close()
print(f"ok · {SAIDA} · {time.time() - inicio:.0f} s")
