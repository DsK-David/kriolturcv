"""Peças partilhadas pelas páginas dos manuais."""
from kit import (C, H, LOGO, RAIZ, VERSAO, W, CIRC, G, L, P, PATH, PHOTO, R, T, label, measure, n, rrect, svg)
from logo import colocar, largura_simbolo, simbolo
from simbolo import ONDAS, pino_d

M = 48
FOTOS = [RAIZ / "assets" / f for f in ("welcome.jpg", "slide2.jpg", "slide3.jpg")]


def paisagem(x, y, w, h, camadas=7, cores=None):
    """O elemento gráfico da marca: as ondas do símbolo abertas na horizontal."""
    nomes = ["lagoa", "mare", "oceano_logo", "montanha", "vale", "rebento", "vale"]
    out = []
    for i, ((cor, pts), nome) in enumerate(zip(ONDAS[:camadas], nomes)):
        p = [(x + (px - 20) / 940 * w, y + (py - 174) / 674 * h) for px, py in pts]
        d = f"M{n(p[0][0])} {n(p[0][1])}"
        for k in range(len(p) - 1):
            a, b, c, e = p[max(k - 1, 0)], p[k], p[k + 1], p[min(k + 2, len(p) - 1)]
            c1 = (b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6)
            c2 = (c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6)
            d += f"C{n(c1[0])} {n(c1[1])} {n(c2[0])} {n(c2[1])} {n(c[0])} {n(c[1])}"
        baixo = y + h * 1.12
        d += f"L{n(x+w)} {n(baixo)}L{n(x)} {n(baixo)}Z"
        out.append(PATH(d, (cores or {}).get(nome, C[cor])))
    return "".join(out)


def moldura(doc, num, total, fundo=None, escuro=False, w=W, h=H):
    tinta = C["branco"] if escuro else C["tinta"]
    leve = "#9DB0C0" if escuro else C["suave"]
    out = [R(0, 0, w, h, fundo or (C["noite"] if escuro else C["areia"])),
           colocar(M, 24, altura=17, tipo="horizontal-simples", fundo="escuro" if escuro else "claro"),
           label(f"{doc}   {num:02d} / {total:02d}", w - M, 36, leve, "end"),
           L(M, 54, w - M, 54, "#2B3F51" if escuro else C["linha"], 0.6),
           label("krioltur · explore cabo verde", M, h - 22, leve), label(VERSAO, w - M, h - 22, leve, "end")]
    return "".join(out)


def titulo(sec, texto, y=92, escuro=False, x=M, tam=28):
    out = [label(sec, x, y, C["sol"] if escuro else C["oceano"])]
    linhas = texto.split("\n")
    for i, ln in enumerate(linhas):
        out.append(T(ln, x, y + 6 + tam + i * tam * 1.12, tam, C["branco"] if escuro else C["tinta"], "fraunces", 500))
    return "".join(out)


def corpo(texto, x, y, w, escuro=False, tam=9.6):
    return P(texto, x, y, w, tam, "#C9D5DF" if escuro else C["corpo"])[0]


def cartao(x, y, w, h, fill=None, stroke=None, r=14):
    return R(x, y, w, h, fill or C["branco"], r, stroke)


def bloco(titulo_, texto, x, y, w, escuro=False, num=None, tam=9.2):
    """Título curto + parágrafo. Devolve (svg, y final)."""
    out, tx = [], x
    if num is not None:
        out.append(T(f"{num:02d}", x, y, 8, C["sol"] if escuro else C["oceano"], "dm", 700, 60))
        tx = x + 24
    out.append(T(titulo_, tx, y, 12.5, C["branco"] if escuro else C["tinta"], "fraunces", 600))
    s, fim = P(texto, tx, y + 17, w - (tx - x), tam, "#C9D5DF" if escuro else C["corpo"])
    return "".join(out) + s, fim


def amostra(x, y, w, h, hexa, nome, linhas=(), escuro_txt=None, r=12):
    from kit import contrast
    claro = contrast(hexa, "#FFFFFF") >= contrast(hexa, C["tinta"])
    cor = C["branco"] if claro else C["tinta"]
    out = [R(x, y, w, h, hexa, r, C["linha"] if hexa.upper() in ("#FBF6EE", "#FFFFFF") else None),
           T(nome, x + 11, y + h - 12 - 11.5 * len(linhas), 10.5, cor, "fraunces", 600)]
    for i, ln in enumerate(linhas):
        out.append(T(ln, x + 11, y + h - 11 - 11.5 * (len(linhas) - 1 - i), 7.4, cor, "dm", 500, 20))
    return "".join(out)


def botao(x, y, texto, fill, cor, w=None, h=30, stroke=None, tam=10):
    w = w or measure(texto, tam, "dm", 600) + 36
    return (R(x, y, w, h, fill or "none", h / 2, stroke, 1) +
            T(texto, x + w / 2, y + h / 2 + tam * 0.34, tam, cor, "dm", 600, anchor="middle")), w


def pino_foto(path, cx, topo, altura, focus=(0.5, 0.5), borda=None):
    """Fotografia recortada pela forma do pino."""
    s = altura / 268
    d = pino_d(cx, topo + 100 * s, s)
    out = PHOTO(path, cx - 100 * s, topo, 200 * s, 268 * s, clip_d=d, focus=focus)
    if borda:
        out += PATH(d, "none", borda, 2)
    return out


def rotulo(x, y, texto, cor=None):
    cor = cor or C["oceano"]
    return R(x, y - 3.6, 16, 1.6, cor) + label(texto, x + 24, y, cor)


def pagina(nome, conteudo, w=W, h=H, **extra):
    return dict(name=nome, svg=svg(w, h, conteudo), w=w, h=h, **extra)
