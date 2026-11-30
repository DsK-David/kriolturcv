"""Exporta logótipos (SVG, PDF, PNG), ícones, favicon, pacote do site e variáveis.

    python3.9 exportar.py   (depois de `montar.py logotipos aplicacoes`)
"""
import json
import re
import shutil

from PIL import Image

import logotipos
from kit import C, LOGO, MARCA, UI, rgb
from montar import correr

LOGOS = MARCA / "logos"
WEB = MARCA / "web"
for d in (LOGOS / "svg", LOGOS / "pdf", LOGOS / "png", LOGOS / "app-icons", LOGOS / "favicon", WEB / "img",
          WEB / "app", MARCA / "aplicacoes"):
    d.mkdir(parents=True, exist_ok=True)

cmds = []


def ex(i, path, fmt, fundo=False, **kw):
    cmds.append({"command": "document.export", "params": dict(artboard=i, path=str(path), format=fmt,
                                                              includeArtboardFill=fundo, **kw)})


for i, p in enumerate(logotipos.pages):
    f = p["file"]
    if f.startswith("krioltur-app-icon") or f.startswith("krioltur-android") or f == "krioltur-splash":
        for s in ((1024, 512, 192, 180) if "app-icon" in f else (1024,)):
            ex(i, LOGOS / "app-icons" / f"{f}-{s}.png", "png", scale=s / 1024)
        ex(i, LOGOS / "svg" / f"{f}.svg", "svg")
        continue
    if f == "krioltur-favicon":
        for s in (16, 32, 48, 96, 192, 512):
            ex(i, LOGOS / "favicon" / f"favicon-{s}.png", "png", scale=s / 1024)
        ex(i, LOGOS / "favicon" / "favicon.svg", "svg")
        continue
    ex(i, LOGOS / "svg" / f"{f}.svg", "svg")
    ex(i, LOGOS / "pdf" / f"{f}.pdf", "pdf")
    for suf, esc in (("", 1), ("@2x", 2), ("@4x", 4)):
        ex(i, LOGOS / "png" / f"{f}{suf}.png", "png", scale=esc)
correr(cmds, "exp_logos", MARCA / "Krioltur - Logotipos.vectorcraft")



def limpar_svg(f):
    """Retira as camadas vazias (as outras pranchetas) que o VectorCraft deixa no SVG."""
    t = f.read_text()
    while True:
        novo = re.sub(r"\s*<g\b[^>]*>\s*</g>|\s*<g\b[^>]*/>|\s*<desc>.*?</desc>", "", t)
        if novo == t:
            break
        t = novo
    f.write_text(t)


for f in [*(LOGOS / "svg").glob("*.svg"), LOGOS / "favicon" / "favicon.svg"]:
    limpar_svg(f)

# peças das aplicações em PNG (digital) e PDF (impressão)
import aplicacoes  # noqa: E402

cmds = []
for i, p in enumerate(aplicacoes.pages):
    slug = p["name"].split(" ", 1)[1].lower()
    for a, b in (("ç", "c"), ("ã", "a"), ("á", "a"), ("ó", "o"), ("í", "i"), ("é", "e"), (" · ", "-"), (" ", "-"),
                 ("(", ""), (")", ""), (":", "-")):
        slug = slug.replace(a, b)
    nome = f"{i + 1:02d}-{slug}"
    impressa = any(k in nome for k in ("cartaz", "cartao", "autocolante", "roll-up"))
    ex(i, MARCA / "aplicacoes" / f"{nome}.png", "png", scale=4 if impressa else 1)
    if impressa:
        ex(i, MARCA / "aplicacoes" / f"{nome}.pdf", "pdf")
correr(cmds, "exp_apl", MARCA / "Krioltur - Aplicacoes.vectorcraft")

# ── pacote do site (nomes que o krioltur-site já usa, mais os SVG) ──
copia = lambda de, para: shutil.copyfile(de, para)
for f in ("krioltur-horizontal-cor", "krioltur-horizontal-negativo", "krioltur-horizontal-simples-cor",
          "krioltur-horizontal-simples-negativo", "krioltur-vertical-cor", "krioltur-vertical-negativo",
          "krioltur-simbolo", "krioltur-simbolo-reduzido"):
    copia(LOGOS / "svg" / f"{f}.svg", WEB / "img" / f"{f}.svg")
copia(LOGOS / "png" / "krioltur-vertical-cor@2x.png", WEB / "img" / "krioltur-logo.png")
copia(LOGOS / "png" / "krioltur-simbolo.png", WEB / "img" / "krioltur-pino.png")
copia(MARCA / "aplicacoes" / "01-partilha-1200x630.png", WEB / "img" / "og.png")
copia(LOGOS / "favicon" / "favicon.svg", WEB / "app" / "icon.svg")
copia(LOGOS / "favicon" / "favicon-192.png", WEB / "app" / "icon.png")
copia(LOGOS / "app-icons" / "krioltur-app-icon-180.png", WEB / "app" / "apple-icon.png")
Image.open(LOGOS / "favicon" / "favicon-48.png").save(WEB / "app" / "favicon.ico",
                                                      sizes=[(16, 16), (32, 32), (48, 48)])

# ── variáveis ──
css = ["/* Krioltur · variáveis da marca v1.0. Gerado por design/marca/_build/exportar.py.",
       "   Os nomes são os que o site já usa (Tailwind v4): basta substituir o bloco @theme. */",
       "@theme static {"]
for nome, chave, hexa, uso in UI:
    css.append(f"  --color-{chave.replace('_', '-')}: {hexa.lower()}; /* {nome}: {uso} */")
css.append("  --color-ceu: #5ac8fa; /* usado pelo site actual em categorias e brilhos */")
css.append("  --color-monte-claro: #e4f3e8;")
css.append("")
css.append("  /* cores do símbolo: só para o logótipo e as ondas */")
for nome, chave, hexa in LOGO:
    css.append(f"  --color-logo-{chave.replace('_logo', '')}: {hexa.lower()}; /* {nome} */")
css += ["", "  --font-display: var(--font-fraunces), Georgia, serif;",
        "  --font-sans: var(--font-dm-sans), system-ui, sans-serif;", "",
        "  --radius-cartao: 24px;", "  --radius-destaque: 32px;", "  --ease-k: cubic-bezier(0.2, 0, 0, 1);", "}", ""]
(WEB / "tokens.css").write_text("\n".join(css))
(WEB / "tokens.json").write_text(json.dumps({
    "versao": "1.0",
    "cores": {c.replace("_", "-"): {"nome": n, "hex": h, "rgb": rgb(h), "uso": u} for n, c, h, u in UI},
    "simbolo": {c.replace("_logo", ""): {"nome": n, "hex": h} for n, c, h in LOGO},
    "fontes": {"titulos": {"familia": "Fraunces", "pesos": [400, 500, 600], "italico": True},
               "texto": {"familia": "DM Sans", "pesos": [400, 500, 600]}},
    "raios": {"cartao": 24, "destaque": 32, "botao": 999},
    "movimento": {"curva": [0.2, 0, 0, 1]},
}, ensure_ascii=False, indent=2))
print("exportado:", sum(1 for _ in MARCA.rglob("*") if _.is_file() and "_build" not in str(_)), "ficheiros")
