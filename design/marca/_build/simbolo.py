"""Redesenho do símbolo Krioltur: pino geométrico (círculo + duas tangentes) com mar e montes.

Unidades: raio do pino = 100, centro (0,0), ponta em (0,168). As ondas seguem o desenho original,
agora como curvas contínuas. O VectorCraft recorta e apara as camadas para ficarem sem sobreposições.

    python3.9 simbolo.py   ->  simbolo.json  (lista de [cor, caminho])
"""
import json
import math
import re
import subprocess

from kit import BUILD, C, PATH, n, svg

R, D = 100.0, 168.0
TX = R * math.sin(math.acos(R / D))  # ponto de tangência
TY = R * R / D


def pino_d(cx=0, cy=0, s=1.0):
    p = lambda x, y: f"{n(cx + x * s)} {n(cy + y * s)}"
    k = 0.5523 * R
    # ponta → tangente esquerda → arco por cima → tangente direita → ponta
    a = math.atan2(TY, TX)  # ângulo do ponto de tangência
    h = 4 / 3 * math.tan(a / 4) * R
    c = lambda t: (R * math.cos(t), R * math.sin(t))
    left, right = (-TX, TY), (TX, TY)
    # arco inferior esquerdo: de (π - a) até π
    t0, t1 = math.pi - a, math.pi
    l1 = (left[0] - h * math.sin(t0), left[1] + h * math.cos(t0))
    l2 = (-R + h * math.sin(t1), 0 + h * 1.0)
    r1 = (R, h)
    r2 = (right[0] + h * math.sin(a), right[1] - h * math.cos(a))
    return (f"M{p(0, D)}L{p(*left)}C{p(*l1)} {p(-R, h)} {p(-R, 0)}"
            f"C{p(-R, -k)} {p(-k, -R)} {p(0, -R)}C{p(k, -R)} {p(R, -k)} {p(R, 0)}"
            f"C{p(*r1)} {p(*r2)} {p(*right)}Z")


# pontos das ondas medidos no original (recorte ampliado 3x: centro (487,461), raio 381)
ONDAS = [
    ("lagoa", [(20, 205), (100, 215), (188, 234), (262, 253), (335, 256), (425, 233), (525, 193), (620, 178),
               (690, 174), (755, 183), (890, 215), (960, 235)]),
    ("mare", [(20, 420), (110, 388), (200, 362), (285, 364), (415, 386), (520, 370), (635, 326), (725, 314),
              (805, 322), (890, 350), (960, 370)]),
    ("oceano_logo", [(20, 430), (110, 450), (250, 490), (400, 525), (515, 514), (630, 482), (725, 460),
                     (800, 447), (890, 458), (960, 470)]),
    ("montanha", [(20, 520), (110, 506), (190, 489), (272, 432), (335, 419), (392, 438), (462, 490), (532, 527),
                  (640, 568), (718, 579), (782, 533), (825, 525), (870, 552), (960, 600)]),
    ("vale", [(20, 760), (190, 708), (300, 678), (418, 604), (490, 576), (555, 593), (640, 636), (705, 653),
              (775, 655), (850, 675), (960, 700)]),
    ("rebento", [(20, 730), (190, 738), (265, 754), (360, 773), (435, 757), (500, 713), (560, 660), (603, 649),
                 (655, 668), (720, 708), (810, 732), (960, 745)]),
    ("vale", [(20, 815), (190, 808), (300, 804), (405, 817), (515, 848), (595, 853), (680, 832), (770, 805),
              (960, 780)]),
]


def curva(pts, fechar=True):
    """Catmull-Rom → Bézier, fechada pelo fundo."""
    p = [((x - 487) / 3.81, (y - 461) / 3.81) for x, y in pts]
    d = f"M{n(p[0][0])} {n(p[0][1])}"
    for i in range(len(p) - 1):
        a, b, c, e = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        c1 = (b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6)
        c2 = (c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6)
        d += f"C{n(c1[0])} {n(c1[1])} {n(c2[0])} {n(c2[1])} {n(c[0])} {n(c[1])}"
    return d + f"L{n(p[-1][0])} 200L{n(p[0][0])} 200Z" if fechar else d


# versão reduzida (até 48 px): quatro planos em vez de sete
REDUZIDA = [
    ("lagoa", None),
    ("oceano_logo", [(20, 345), (200, 300), (420, 350), (640, 290), (960, 330)]),
    ("montanha", [(20, 540), (180, 495), (335, 400), (500, 525), (690, 590), (810, 510), (960, 580)]),
    ("rebento", [(20, 790), (250, 750), (420, 720), (590, 620), (760, 720), (960, 760)]),
]


def flatten(camadas, nome):
    """Executa no VectorCraft: para cada onda, interseta com o pino; depois apara o conjunto."""
    W_, H_ = 220, 290
    cmds = []

    def c(cmd, **params):
        cmds.append({"command": cmd, "params": params})
        return len(cmds) - 1

    def forma(d, fill):
        # compensa o centro: o VectorCraft centra a caixa do desenho no ponto indicado
        xs, ys = bbox(d)
        centro = [110 + (xs[0] + xs[1]) / 2, 110 + (ys[0] + ys[1]) / 2]
        c("clipboard.importSvg", svg=svg(W_, H_, PATH(d, fill)), center=centro)
        return c("edit.paste")

    c("file.new", name=nome, width=W_, height=H_, units="Pixels")
    for cor, pts in camadas:
        if pts is None:
            forma(pino_d(), C[cor])
            continue
        a = forma(pino_d(), "#000000")
        b = forma(curva(pts), C[cor])
        c("object.pathfinder.intersect", ids=[f"${a}.ids.0", f"${b}.ids.0"])
    c("select.all")
    c("object.pathfinder.trim")
    out = BUILD / f"_{nome}.svg"
    c("document.export", path=str(out), format="svg")
    jf = BUILD / f"_cmd_{nome}.json"
    jf.write_text(json.dumps(cmds))
    r = subprocess.run(["vectorcraft-cli", "run", "--commands", str(jf)], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr[-1500:])
    return out


def bbox(d):
    """Caixa envolvente exata de um caminho absoluto M/L/C/Z."""
    xs, ys = [], []
    cur = (0, 0)
    for cmd, args in re.findall(r"([MLCZ])([^MLCZ]*)", d):
        v = [float(t) for t in args.split()]
        pts = list(zip(v[0::2], v[1::2]))
        if cmd in "ML":
            for q in pts:
                xs.append(q[0]); ys.append(q[1]); cur = q
        elif cmd == "C":
            for i in range(0, len(pts), 3):
                p0, p1, p2, p3 = cur, pts[i], pts[i + 1], pts[i + 2]
                for k in range(41):
                    t = k / 40
                    u = 1 - t
                    xs.append(u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0])
                    ys.append(u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1])
                cur = p3
    return (min(xs), max(xs)), (min(ys), max(ys))


def mono():
    """Versão a uma cor: o pino com as linhas das ondas abertas em negativo."""
    W_, H_ = 220, 290
    cmds = []

    def c(cmd, **params):
        cmds.append({"command": cmd, "params": params})
        return len(cmds) - 1

    def forma(d, **kw):
        xs, ys = bbox(d)
        c("clipboard.importSvg", svg=svg(W_, H_, PATH(d, **kw)),
          center=[110 + (xs[0] + xs[1]) / 2, 110 + (ys[0] + ys[1]) / 2])
        return c("edit.paste")

    c("file.new", name="simbolo-mono", width=W_, height=H_, units="Pixels")
    pin = forma(pino_d(), fill="#000000")
    cortes = [ONDAS[0], ONDAS[1], ONDAS[3], ONDAS[4], ONDAS[6]]
    refs = []
    for _, pts in cortes:
        refs.append(forma(curva(pts, False), fill="none", stroke="#FF0000", sw=5))
    c("select.none")
    for r in refs:
        c("select.add", ids=[f"${r}.ids.0"])
    c("object.path.outlineStroke")
    c("select.all")
    c("object.pathfinder.minusFront")
    out = BUILD / "_simbolo-mono.svg"
    c("document.export", path=str(out), format="svg")
    jf = BUILD / "_cmd_mono.json"
    jf.write_text(json.dumps(cmds))
    r = subprocess.run(["vectorcraft-cli", "run", "--commands", str(jf)], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr[-1500:])
    return out


if __name__ == "__main__":
    flatten([("ceu", None)] + ONDAS, "simbolo")
    flatten(REDUZIDA, "simbolo-reduzido")
    mono()
    print("ok")
