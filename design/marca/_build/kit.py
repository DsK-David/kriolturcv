"""Ferramentas da marca Krioltur: cores, motor de texto (tudo em curvas) e desenho SVG."""
import functools
from pathlib import Path

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont

BUILD = Path(__file__).resolve().parent
MARCA = BUILD.parent
RAIZ = MARCA.parent.parent
FONTES = MARCA.parent / "fontes"
VERSAO = "v1.0 · novembro 2026"
ASSINATURA = "Explore Cabo Verde"

# ───────────────────────── cores ─────────────────────────
# As sete cores do símbolo, medidas no logótipo original.
LOGO = [  # nome, chave, hex
    ("Céu", "ceu", "#7FC6D1"), ("Lagoa", "lagoa", "#3DB0CE"), ("Maré", "mare", "#2890C6"),
    ("Oceano", "oceano_logo", "#2A72B3"), ("Montanha", "montanha", "#1D5037"), ("Vale", "vale", "#2E824C"),
    ("Rebento", "rebento", "#6CAD54"),
]
# Cores de interface (as mesmas variáveis do site).
UI = [  # nome, chave, hex, uso
    ("Azul Krioltur", "oceano", "#0A5FB4", "Cor principal: botões, ligações, destaques."),
    ("Mar Fundo", "oceano_escuro", "#083F78", "Estado premido e títulos sobre claro."),
    ("Noite", "noite", "#12202D", "Fundos escuros, rodapé, secção de guias."),
    ("Tinta", "tinta", "#14212E", "Títulos e palavra do logótipo."),
    ("Basalto", "corpo", "#3C4A57", "Texto corrido."),
    ("Bruma", "suave", "#5F6C78", "Texto secundário."),
    ("Areia", "areia", "#FBF6EE", "Fundo principal."),
    ("Duna", "areia_2", "#F4EBDD", "Blocos e fundos alternados."),
    ("Linha", "linha", "#E8DCCB", "Contornos e separadores."),
    ("Sol", "sol", "#F0AE6E", "Acento quente sobre escuro; botão de destaque."),
    ("Pôr do Sol", "por", "#D97757", "Gradientes e ilustração. Nunca em texto pequeno."),
    ("Monte", "monte", "#2E824C", "Natureza e confirmações."),
]
C = {k: h for _, k, h in LOGO}
C.update({k: h for _, k, h, _ in UI})
C["branco"] = "#FFFFFF"
C["preto"] = "#000000"

W, H = 841.89, 595.28  # A4 ao baixo, em pontos

# ───────────────────────── texto em curvas ─────────────────────────
FONTS = {
    ("fraunces", 400): "Fraunces-Regular", ("fraunces", 500): "Fraunces-Medium",
    ("fraunces", 600): "Fraunces-SemiBold", ("fraunces-it", 400): "Fraunces-Italic",
    ("fraunces-it", 500): "Fraunces-MediumItalic", ("dm", 400): "DMSans-Regular", ("dm", 500): "DMSans-Medium",
    ("dm", 600): "DMSans-SemiBold", ("dm", 700): "DMSans-Bold", ("inter", 400): "Inter-Regular",
    ("inter", 500): "Inter-Medium", ("inter", 600): "Inter-SemiBold",
}


@functools.lru_cache(None)
def _font(font, wt):
    return TTFont(FONTS[(font, wt)].join([str(FONTES) + "/", ".ttf"]))


@functools.lru_cache(None)
def _glyph(font, wt, ch):
    f = _font(font, wt)
    name = f.getBestCmap().get(ord(ch))
    if name is None:
        raise KeyError(f"{font} {wt} não tem o caráter {ch!r} (U+{ord(ch):04X})")
    gs = f.getGlyphSet()
    pen = DecomposingRecordingPen(gs)
    gs[name].draw(pen)
    return name, pen.value, gs[name].width


@functools.lru_cache(None)
def _kern(font, wt):
    f = _font(font, wt)
    out = {}
    if "GPOS" not in f:
        return out
    for lk in f["GPOS"].table.LookupList.Lookup:
        for st in lk.SubTable:
            st = getattr(st, "ExtSubTable", st)
            if getattr(st, "LookupType", 2) != 2 or not hasattr(st, "Format"):
                continue
            if st.Format == 1:
                for g1, ps in zip(st.Coverage.glyphs, st.PairSet):
                    for pv in ps.PairValueRecord:
                        v = getattr(pv.Value1, "XAdvance", 0) if pv.Value1 else 0
                        if v:
                            out.setdefault((g1, pv.SecondGlyph), v)
            elif st.Format == 2:
                c1, c2 = st.ClassDef1.classDefs, st.ClassDef2.classDefs
                for g1 in st.Coverage.glyphs:
                    k1 = c1.get(g1, 0)
                    for g2, k2 in c2.items():
                        rec = st.Class1Record[k1].Class2Record[k2]
                        v = getattr(rec.Value1, "XAdvance", 0) if rec.Value1 else 0
                        if v:
                            out.setdefault((g1, g2), v)
    return out


def n(v):
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def _upm(font, wt):
    return _font(font, wt)["head"].unitsPerEm


def measure(s, size, font="dm", wt=400, track=0):
    """Largura em pontos; track em milésimos de em."""
    upm = _upm(font, wt)
    k = size / upm
    x, prev, kern = 0, None, _kern(font, wt)
    for ch in s:
        g, _, adv = _glyph(font, wt, ch)
        x += (kern.get((prev, g), 0) if prev else 0) + adv + track * upm / 1000
        prev = g
    return (x - track * upm / 1000) * k if s else 0


def text_d(s, size, x, y, font="dm", wt=400, track=0):
    upm = _upm(font, wt)
    k = size / upm
    pen, prev, kern, out = 0, None, _kern(font, wt), []
    for ch in s:
        g, ops, adv = _glyph(font, wt, ch)
        if prev:
            pen += kern.get((prev, g), 0)
        ox = x + pen * k
        for op, args in ops:
            p = [(ox + a * k, y - b * k) for a, b in args]
            j = lambda q: " ".join(f"{n(a)} {n(b)}" for a, b in q)
            if op == "moveTo":
                out.append("M" + j(p))
            elif op == "lineTo":
                out.append("L" + j(p))
            elif op == "curveTo":
                out.append("C" + j(p))
            elif op == "qCurveTo":
                while len(p) > 2:
                    mid = ((p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2)
                    out.append("Q" + j([p[0], mid]))
                    p = p[1:]
                out.append("Q" + j(p))
            elif op in ("closePath", "endPath"):
                out.append("Z")
        pen += adv + track * upm / 1000
        prev = g
    return "".join(out)


def T(s, x, y, size=10, fill=None, font="dm", wt=400, track=0, anchor="start", opacity=None):
    """Uma linha de texto (y = linha de base)."""
    if anchor != "start":
        w = measure(s, size, font, wt, track)
        x -= w if anchor == "end" else w / 2
    return PATH(text_d(s, size, x, y, font, wt, track), fill or C["tinta"], opacity=opacity)


def wrap(s, size, width, font="dm", wt=400, track=0):
    lines = []
    for par in s.split("\n"):
        cur = ""
        for word in par.split(" "):
            t = (cur + " " + word).strip()
            if cur and measure(t, size, font, wt, track) > width:
                lines.append(cur)
                cur = word
            else:
                cur = t
        lines.append(cur)
    return lines


def P(s, x, y, width, size=9.2, fill=None, font="dm", wt=400, lead=1.55, anchor="start"):
    """Parágrafo com quebra automática. Devolve (svg, y da última linha)."""
    out = []
    lines = wrap(s, size, width, font, wt)
    for i, ln in enumerate(lines):
        if ln:
            out.append(T(ln, x, y + i * size * lead, size, fill or C["corpo"], font, wt, anchor=anchor))
    return "".join(out), y + (len(lines) - 1) * size * lead


def label(s, x, y, fill=None, anchor="start", size=6.8):
    return T(s.upper(), x, y, size, fill or C["oceano"], "dm", 700, 140, anchor)


# ───────────────────────── formas ─────────────────────────
def PATH(d, fill="none", stroke=None, sw=1, opacity=None, dash=None, cap=None, rule=None):
    a = [f'<path d="{d}" fill="{fill}"']
    if stroke:
        a.append(f' stroke="{stroke}" stroke-width="{n(sw)}"')
    if dash:
        a.append(f' stroke-dasharray="{dash}"')
    if cap:
        a.append(f' stroke-linecap="{cap}"')
    if rule:
        a.append(f' fill-rule="{rule}"')
    if opacity is not None:
        a.append(f' opacity="{n(opacity)}"')
    return "".join(a) + "/>"


def rrect(x, y, w, h, r=0):
    if not r:
        return f"M{n(x)} {n(y)}H{n(x+w)}V{n(y+h)}H{n(x)}Z"
    r = min(r, w / 2, h / 2)
    k = r * 0.4477
    return (f"M{n(x+r)} {n(y)}H{n(x+w-r)}C{n(x+w-k)} {n(y)} {n(x+w)} {n(y+k)} {n(x+w)} {n(y+r)}"
            f"V{n(y+h-r)}C{n(x+w)} {n(y+h-k)} {n(x+w-k)} {n(y+h)} {n(x+w-r)} {n(y+h)}H{n(x+r)}"
            f"C{n(x+k)} {n(y+h)} {n(x)} {n(y+h-k)} {n(x)} {n(y+h-r)}V{n(y+r)}"
            f"C{n(x)} {n(y+k)} {n(x+k)} {n(y)} {n(x+r)} {n(y)}Z")


def R(x, y, w, h, fill, r=0, stroke=None, sw=0.6, opacity=None):
    return PATH(rrect(x, y, w, h, r), fill, stroke, sw, opacity)


def circle_d(cx, cy, r):
    k = r * 0.5523
    return (f"M{n(cx)} {n(cy-r)}C{n(cx+k)} {n(cy-r)} {n(cx+r)} {n(cy-k)} {n(cx+r)} {n(cy)}"
            f"C{n(cx+r)} {n(cy+k)} {n(cx+k)} {n(cy+r)} {n(cx)} {n(cy+r)}"
            f"C{n(cx-k)} {n(cy+r)} {n(cx-r)} {n(cy+k)} {n(cx-r)} {n(cy)}"
            f"C{n(cx-r)} {n(cy-k)} {n(cx-k)} {n(cy-r)} {n(cx)} {n(cy-r)}Z")


def CIRC(cx, cy, r, fill="none", stroke=None, sw=0.6, opacity=None, dash=None):
    return PATH(circle_d(cx, cy, r), fill, stroke, sw, opacity, dash)


def L(x1, y1, x2, y2, stroke, sw=0.6, dash=None, cap=None):
    return PATH(f"M{n(x1)} {n(y1)}L{n(x2)} {n(y2)}", "none", stroke, sw, dash=dash, cap=cap)


def G(inner, x=0, y=0, s=1, rotate=0, sx=None, sy=None, opacity=None):
    t = f"translate({n(x)} {n(y)})"
    if rotate:
        t += f" rotate({n(rotate)})"
    if s != 1 or sx or sy:
        t += f" scale({sx or s} {sy or s})"
    o = f' opacity="{n(opacity)}"' if opacity is not None else ""
    return f'<g transform="{t}"{o}>{inner}</g>'


_ids = [0]


def uid(p="id"):
    _ids[0] += 1
    return f"{p}{_ids[0]}"


def CLIP(d, inner):
    i = uid("c")
    return f'<defs><clipPath id="{i}"><path d="{d}"/></clipPath></defs><g clip-path="url(#{i})">{inner}</g>'


def GRAD(d, stops, x1, y1, x2, y2, opacity=None):
    i = uid("g")
    st = "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
    o = f' opacity="{n(opacity)}"' if opacity is not None else ""
    return (f'<defs><linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="{n(x1)}" y1="{n(y1)}" '
            f'x2="{n(x2)}" y2="{n(y2)}">{st}</linearGradient></defs><path d="{d}" fill="url(#{i})"{o}/>')


def PHOTO(path, x, y, w, h, clip_d=None, focus=(0.5, 0.5)):
    """Fotografia recortada (preenche a caixa)."""
    import base64
    import io

    from PIL import Image
    im = Image.open(path).convert("RGB")
    s = max(w / im.width, h / im.height)
    cw, ch = w / s, h / s
    left, top = (im.width - cw) * focus[0], (im.height - ch) * focus[1]
    im = im.crop((round(left), round(top), round(left + cw), round(top + ch)))
    if im.width > 1800:
        im = im.resize((1800, round(im.height * 1800 / im.width)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=88)
    uri = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
    img = (f'<image x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" preserveAspectRatio="none" '
           f'href="{uri}"/>')
    return CLIP(clip_d or rrect(x, y, w, h), img)


def svg(w, h, inner):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{n(w)}" height="{n(h)}" '
            f'viewBox="0 0 {n(w)} {n(h)}">{inner}</svg>')


# ───────────────────────── contraste WCAG ─────────────────────────
def lum(h):
    h = h.lstrip("#")
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def cmyk(h):
    r, g, b = (c / 255 for c in rgb(h))
    k = 1 - max(r, g, b)
    if k >= 1:
        return (0, 0, 0, 100)
    return tuple(round(v * 100) for v in ((1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k))
