"""Logótipo Krioltur: símbolo (de simbolo.py), palavra desenhada letra a letra e assinatura.

Unidades do logótipo: altura das maiúsculas da palavra = 100.
"""
import re

from kit import ASSINATURA, BUILD, C, PATH, G, measure, n, text_d

# ───────────────────────── símbolo ─────────────────────────
PIN_W, PIN_H = 200.0, 268.0  # unidades do símbolo (raio 100, ponta em 168)


def _ler(nome):
    """Caminhos exportados pelo VectorCraft, recentrados no centro do círculo."""
    s = (BUILD / f"_{nome}.svg").read_text()
    formas = []
    for tag in re.findall(r"<path\b[^>]*>", s):
        d = re.search(r' d="([^"]+)"', tag).group(1)
        f = re.search(r' fill="([^"]+)"', tag)
        formas.append((f.group(1) if f else "#000000", d))
    nums = [(float(a), float(b)) for _, d in formas for a, b in re.findall(r"(-?[\d.]+)[ ,](-?[\d.]+)", d)]
    topo = min(y for _, y in nums)
    baixo = max(y for _, y in nums)
    esq = min(x for x, y in nums)
    # o desenho tem 268 de altura: calcular o centro a partir do topo e da ponta (os pontos de controlo
    # laterais podem sair da forma, por isso o centro horizontal vem da ponta)
    ponta = max(((y, x) for x, y in nums))[1]
    cx, cy = ponta, baixo - 168
    mover = lambda d: re.sub(r"(-?[\d.]+) (-?[\d.]+)",
                             lambda m: f"{n(float(m.group(1)) - cx)} {n(float(m.group(2)) - cy)}", d)
    return [(f, mover(d)) for f, d in formas]


def simbolo(altura=268.0, x=0.0, y=0.0, versao="cor", cor=None):
    """Símbolo com o canto superior esquerdo em (x, y). versao: cor | reduzido | mono."""
    nome = {"cor": "simbolo", "reduzido": "simbolo-reduzido", "mono": "simbolo-mono"}[versao]
    s = altura / PIN_H
    formas = "".join(PATH(d, cor or (C["tinta"] if versao == "mono" else f)) for f, d in _ler(nome))
    return G(formas, x + 100 * s, y + 100 * s, round(s, 6))


def largura_simbolo(altura):
    return altura * PIN_W / PIN_H


# ───────────────────────── palavra ─────────────────────────
ESPESSURA, CANTO = 16.0, 4.0
V = lambda x, y, r=CANTO: ("v", x, y, r)  # vértice (r = raio do canto)
Cb = lambda a, b, c: ("c", a, b, c)       # curva até c

LETRAS = {
    "K": (77, [[V(0, 0), V(16, 0), V(16, 47, 0), V(55, 0), V(76, 0), V(36, 46, 0), V(77, 100), V(56, 100),
                V(25.5, 59.5, 0), V(16, 70, 0), V(16, 100), V(0, 100)]]),
    "R": (76, [[V(0, 0), V(44, 0, 0), Cb((63, 0), (74, 13), (74, 31)), Cb((74, 48), (65, 59), (50, 62)),
                V(76, 100), V(56.5, 100), V(32.5, 63, 0), V(16, 63, 0), V(16, 100), V(0, 100)],
               [V(16, 15.5, 0), V(16, 47.5, 0), V(43, 47.5, 0), Cb((52, 47.5), (57.5, 40.5), (57.5, 31.5)),
                Cb((57.5, 22), (52, 15.5), (43, 15.5))]]),
    "I": (16, [[V(0, 0), V(16, 0), V(16, 100), V(0, 100)]]),
    "O": (101.5, "O"),
    "L": (63.5, [[V(0, 0), V(16, 0), V(16, 84.5, 0), V(63.5, 84.5), V(63.5, 100), V(0, 100)]]),
    "T": (78, [[V(0, 0), V(78, 0), V(78, 16), V(47, 16, 0), V(47, 100), V(31, 100), V(31, 16, 0), V(0, 16)]]),
    "U": (79, [[V(0, 0), V(16, 0), V(16, 60, 0), Cb((16, 75.5), (25.5, 85), (39.5, 85)),
                Cb((53.5, 85), (63, 75.5), (63, 60)), V(63, 0), V(79, 0), V(79, 60, 0),
                Cb((79, 85), (62.5, 101.5), (39.5, 101.5)), Cb((16.5, 101.5), (0, 85), (0, 60))]]),
}
POSICOES = [("K", 0), ("R", 91.5), ("I", 186), ("O", 217), ("L", 336), ("T", 397.5), ("U", 487), ("R", 585)]
PALAVRA_W = 661.0


def _contorno(seg, ox):
    """Converte a lista de vértices num caminho, arredondando os cantos entre retas."""
    pts = [(s[1], s[2]) if s[0] == "v" else s[3] for s in seg]
    out, N = [], len(seg)
    p = lambda q: f"{n(q[0] + ox)} {n(q[1])}"

    def rumo(a, b, d):
        dx, dy = b[0] - a[0], b[1] - a[1]
        m = (dx * dx + dy * dy) ** 0.5
        t = min(d, m / 2) / m
        return a[0] + dx * t, a[1] + dy * t

    inicio = None
    for i, s in enumerate(seg):
        cur = pts[i]
        if s[0] == "c":
            out.append(f"C{p(s[1])} {p(s[2])} {p(cur)}")
            continue
        r = s[3]
        reta_antes = s[0] == "v"
        reta_depois = seg[(i + 1) % N][0] == "v"
        if r and reta_antes and reta_depois:
            a = rumo(cur, pts[i - 1], r)
            b = rumo(cur, pts[(i + 1) % N], r)
            out.append(("M" if i == 0 else "L") + p(a))
            out.append(f"Q{p(cur)} {p(b)}")
        else:
            out.append(("M" if i == 0 else "L") + p(cur))
    return "".join(out) + "Z"


def _elipse(cx, cy, rx, ry):
    kx, ky = rx * 0.5523, ry * 0.5523
    return (f"M{n(cx)} {n(cy-ry)}C{n(cx+kx)} {n(cy-ry)} {n(cx+rx)} {n(cy-ky)} {n(cx+rx)} {n(cy)}"
            f"C{n(cx+rx)} {n(cy+ky)} {n(cx+kx)} {n(cy+ry)} {n(cx)} {n(cy+ry)}"
            f"C{n(cx-kx)} {n(cy+ry)} {n(cx-rx)} {n(cy+ky)} {n(cx-rx)} {n(cy)}"
            f"C{n(cx-rx)} {n(cy-ky)} {n(cx-kx)} {n(cy-ry)} {n(cx)} {n(cy-ry)}Z")


def palavra_d():
    """Um caminho por letra."""
    out = []
    for ch, x in POSICOES:
        w, forma = LETRAS[ch]
        if forma == "O":
            out.append(_elipse(x + 50.75, 50, 50.75, 51.25) + _elipse(x + 50.75, 50, 34.5, 35.5))
        else:
            out.append("".join(_contorno(s, x) for s in forma))
    return out


def palavra(altura=100.0, x=0.0, y=0.0, cor=None):
    s = altura / 100
    inner = "".join(PATH(d, cor or C["tinta"], rule="evenodd") for d in palavra_d())
    return G(inner, x, y, round(s, 6))


# ───────────────────────── assinatura ─────────────────────────
def assinatura(cap, x, y, largura, cor=None):
    """«EXPLORE CABO VERDE» com a largura pedida; (x, y) = canto superior esquerdo, cap = altura."""
    texto = ASSINATURA.upper()
    tam = cap / 0.70
    base = measure(texto, tam, "dm", 500, 0)
    track = (largura - base) / (len(texto) - 1) * 1000 / tam
    return PATH(text_d(texto, tam, x, y + cap, "dm", 500, track), cor or C["tinta"])


# ───────────────────────── composições ─────────────────────────
ASS_CAP, ASS_W = 27.0, 468.0


def logo(tipo="vertical", versao="cor", fundo="claro", cor=None):
    """Devolve (svg, largura, altura) em unidades do logótipo.

    tipo: vertical | horizontal | horizontal-simples | palavra | palavra-assinatura | simbolo
    versao: cor | reduzido | mono
    fundo: claro | escuro      cor: força uma cor única (versão a uma cor)
    """
    texto = cor or (C["branco"] if fundo == "escuro" else C["tinta"])
    sim = lambda h, x, y: simbolo(h, x, y, versao, cor if versao == "mono" else None)
    if tipo == "simbolo":
        return sim(268, 0, 0), 200, 268
    if tipo == "palavra":
        return palavra(100, 0, 0, texto), PALAVRA_W, 101.5
    if tipo == "palavra-assinatura":
        return (palavra(100, 0, 0, texto) + assinatura(ASS_CAP, (PALAVRA_W - ASS_W) / 2, 136, ASS_W, texto),
                PALAVRA_W, 136 + ASS_CAP)
    if tipo == "vertical":
        h = 500
        w = largura_simbolo(h)
        s = sim(h, (PALAVRA_W - w) / 2, 0)
        s += palavra(100, 0, h + 78, texto)
        s += assinatura(ASS_CAP, (PALAVRA_W - ASS_W) / 2, h + 78 + 136, ASS_W, texto)
        return s, PALAVRA_W, h + 78 + 136 + ASS_CAP
    if tipo == "horizontal":
        h = 216
        w = largura_simbolo(h)
        gap = 56
        y = (h - (136 + ASS_CAP)) / 2 - 8
        s = sim(h, 0, 0) + palavra(100, w + gap, y, texto)
        s += assinatura(ASS_CAP, w + gap + 2, y + 136, PALAVRA_W - 4, texto)
        return s, w + gap + PALAVRA_W, h
    if tipo == "horizontal-simples":
        h = 150
        w = largura_simbolo(h)
        gap = 42
        s = sim(h, 0, 0) + palavra(100, w + gap, 18, texto)
        return s, w + gap + PALAVRA_W, h
    raise ValueError(tipo)


def colocar(x, y, largura=None, altura=None, tipo="vertical", centro=False, **kw):
    """Logótipo escalado para uma largura ou altura, com (x, y) no canto (ou no centro)."""
    s, w, h = logo(tipo, **kw)
    k = largura / w if largura else altura / h
    if centro:
        x, y = x - w * k / 2, y - h * k / 2
    return G(s, x, y, round(k, 6))


if __name__ == "__main__":
    from kit import R, svg

    W_, H_ = 1600, 1000
    out = [R(0, 0, W_, H_, "#FFFFFF"), colocar(80, 80, altura=640, tipo="vertical"),
           colocar(700, 100, largura=820, tipo="horizontal"), colocar(700, 340, largura=820, tipo="horizontal-simples"),
           R(680, 520, 860, 240, C["noite"]), colocar(700, 560, largura=820, tipo="horizontal", fundo="escuro"),
           colocar(80, 800, altura=160, tipo="simbolo", versao="reduzido"),
           colocar(260, 800, altura=160, tipo="simbolo", versao="mono"),
           colocar(700, 800, largura=820, tipo="palavra-assinatura")]
    (BUILD / "_logos.svg").write_text(svg(W_, H_, "".join(out)))
