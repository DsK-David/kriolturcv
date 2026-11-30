#!/usr/local/bin/python3.9
"""Gera as fontes estáticas usadas no design a partir de fontes variáveis (OFL) já presentes na máquina."""
import sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

OUT = Path(__file__).resolve().parent.parent / "fontes"
SITE = Path("/Users/ideiamacbookpro/santos/krioltur-site/.next/static/media")
INTER = Path("/Applications/XAMPP/xamppfiles/htdocs/acg-portfolio-wp/wp-content/themes/twentytwenty/assets/fonts/inter/Inter-upright-var.woff2")
WEIGHTS = {400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold"}


def static(src, family, weight, style, axes=None):
    f = TTFont(src)
    loc = {a.axisTag: a.defaultValue for a in f["fvar"].axes}
    loc["wght"] = weight
    loc.update(axes or {})
    f = instancer.instantiateVariableFont(f, loc)
    ps = (family + "-" + style).replace(" ", "")
    for rec in list(f["name"].names):
        if rec.nameID in (1, 2, 3, 4, 6, 16, 17, 21, 22, 25):
            f["name"].removeNames(nameID=rec.nameID)
    base = "Italic" if "Italic" in style else ("Bold" if style == "Bold" else "Regular")
    legacy = family if style in ("Regular", "Bold", "Italic") else f"{family} {style}"
    for nid, val in {1: legacy, 2: base, 3: ps, 4: f"{family} {style}", 6: ps, 16: family, 17: style}.items():
        f["name"].setName(val, nid, 3, 1, 0x409)
    f["OS/2"].usWeightClass = weight
    f.flavor = None
    path = OUT / f"{ps}.ttf"
    f.save(path)
    print(path.name)


def find(family, italic=False):
    best = None
    for p in SITE.glob("*.woff2"):
        f = TTFont(p)
        name = f["name"].getDebugName(1)
        sub = f["name"].getDebugName(2)
        if name.startswith(family) and ("Italic" in sub) == italic:
            n = len(f.getBestCmap())
            if 0xE7 in f.getBestCmap() and (best is None or n > best[0]):
                best = (n, p)
    return best[1]


OUT.mkdir(exist_ok=True)
for w, s in WEIGHTS.items():
    static(INTER, "Inter", w, s)
fr, fri, dm = find("Fraunces"), find("Fraunces", True), find("DM Sans")
fr_axes = lambda p: {}
for w, s in WEIGHTS.items():
    static(fr, "Fraunces", w, s)
    static(dm, "DM Sans", w, s)
static(fri, "Fraunces", 400, "Italic")
static(fri, "Fraunces", 500, "Medium Italic")
