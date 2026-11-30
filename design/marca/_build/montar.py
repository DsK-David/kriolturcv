"""Monta os ficheiros .vectorcraft (uma prancheta por página) e exporta os PDF.

    python3.9 montar.py marca normas ...          # constrói
    python3.9 montar.py --ver marca [pasta]       # só pré-visualizações PNG das páginas
"""
import importlib
import json
import re
import subprocess
import sys
from pathlib import Path

from kit import BUILD, LOGO, MARCA, UI

VC = "vectorcraft-cli"
DOCS = {
    "logotipos": ("Krioltur - Logotipos", "Ficheiros-mestre do logótipo", False, 4200),
    "marca": ("Krioltur - Manual da marca", "Essência, símbolo, cor, tipografia e voz", True, 4300),
    "normas": ("Krioltur - Manual de normas", "Regras de construção e de uso", True, 4300),
    "aplicacoes": ("Krioltur - Aplicacoes", "Peças da marca à escala", True, 5200),
}


def com_caixa(s, w, h):
    m = re.match(r"(<svg[^>]*>)", s)
    return m.group(1) + f'<rect x="0" y="0" width="{w}" height="{h}" fill="#FFFFFF" opacity="0"/>' + s[m.end():]


def disposicao(pages, gap, max_row):
    x = y = alt = 0
    pos = []
    for p in pages:
        if x > 0 and x + p["w"] > max_row:
            x, y, alt = 0, y + alt + gap, 0
        pos.append((x, y))
        x += p["w"] + gap
        alt = max(alt, p["h"])
    return pos


def correr(cmds, nome, entrada=None):
    jf = BUILD / f"_cmd_{nome}.json"
    jf.write_text(json.dumps(cmds))
    args = [VC, "run"] + (["--in", str(entrada)] if entrada else []) + ["--commands", str(jf)]
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"FALHOU {nome}: {r.stderr[-1500:]}")
    avisos = [l for l in r.stdout.splitlines() if '"warnings":[' in l and '"warnings":[]' not in l]
    for a in avisos[:5]:
        print("  aviso:", a[:300])


def construir(chave):
    titulo, desc, pdf, max_row = DOCS[chave]
    pages = importlib.import_module(chave).pages
    cmds = []

    def c(cmd, **params):
        cmds.append({"command": cmd, "params": params})
        return len(cmds) - 1

    pos = disposicao(pages, 72, max_row)
    c("file.new", name=titulo, width=pages[0]["w"], height=pages[0]["h"], units="Points")
    for i, (p, (x, y)) in enumerate(zip(pages, pos)):
        ab = dict(name=p["name"], x=x, y=y, width=p["w"], height=p["h"])
        if i == 0:
            c("artboard.setProps", index=0, **ab)
            c("layer.setProps", name=p["name"])
        else:
            c("artboard.new", **ab)
            c("layer.new", name=p["name"], top=True)
        c("clipboard.importSvg", svg=com_caixa(p["svg"], p["w"], p["h"]), center=[x + p["w"] / 2, y + p["h"] / 2])
        k = c("edit.pasteInPlace")
        c("object.group")
        c("edit.clear", ids=[f"${k}.ids.0"])
        c("select.none")
    c("swatch.newGroup", name="Krioltur · símbolo")
    for nome, _, hexa in LOGO:
        c("swatch.new", name=nome, color=hexa, group="Krioltur · símbolo", **{"global": True})
    c("swatch.newGroup", name="Krioltur · marca")
    for nome, _, hexa, _uso in UI:
        c("swatch.new", name=nome, color=hexa, group="Krioltur · marca", **{"global": True})
    c("file.info", title=titulo, author="Krioltur", description=desc,
      keywords=["Krioltur", "identidade visual", "Cabo Verde"])
    c("file.saveAs", path=str(MARCA / f"{titulo}.vectorcraft"))
    if pdf:
        c("document.export", path=str(MARCA / f"{titulo}.pdf"), format="pdf", range="all")
    correr(cmds, chave)
    print("ok", titulo, len(pages), "pranchetas")


def ver(chave, pasta):
    pasta = Path(pasta)
    pasta.mkdir(parents=True, exist_ok=True)
    pages = importlib.import_module(chave).pages
    for i, p in enumerate(pages):
        f = pasta / f"{chave}{i + 1:02d}.svg"
        f.write_text(p["svg"])
        subprocess.run([VC, "convert", str(f), str(f.with_suffix(".png")), "--scale",
                        str(min(1.0, 900 / p["w"]))], check=True, capture_output=True)
    from PIL import Image
    ims = [Image.open(pasta / f"{chave}{i + 1:02d}.png").convert("RGB") for i in range(len(pages))]
    cols = 4
    cw, ch = max(i.width for i in ims), max(i.height for i in ims)
    for s in range(0, len(ims), 8):
        parte = ims[s:s + 8]
        rows = (len(parte) + cols - 1) // cols
        folha = Image.new("RGB", (cols * (cw + 14), rows * (ch + 14)), (255, 0, 255))
        for k, im in enumerate(parte):
            folha.paste(im, ((k % cols) * (cw + 14), (k // cols) * (ch + 14)))
        folha.thumbnail((2400, 2400))
        folha.save(pasta / f"folha-{chave}-{s // 8}.png")
    print("pré-visualizações em", pasta)


if __name__ == "__main__":
    if sys.argv[1] == "--ver":
        ver(sys.argv[2], sys.argv[3])
    else:
        for k in sys.argv[1:]:
            construir(k)
