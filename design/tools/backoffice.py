"""Backoffice Krioltur (admin web) recriado em camadas FigCraft editáveis.

Fonte da verdade (só leitura): /Users/ideiamacbookpro/santos/krioltur/admin/src
Entrada: build(s) com s = ui.Session(). Todos os números mostrados são dados de exemplo.

Convenções do tailwind.config.js do admin que explicam raios "estranhos":
rounded-lg = 18, rounded-md = 11, rounded-sm / rounded-chip = 8, rounded-card = 14,
rounded-xl = 12, rounded-2xl = 16 (estes dois mantêm o valor por omissão do Tailwind).
"""
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ui  # noqa: E402
from ui import T, Icon, Img, Rect, Dot, Vec, Use, Grad, paint  # noqa: E402

LOGO = "/Users/ideiamacbookpro/santos/krioltur/admin/src/assets/logo-mark.png"
PAGE_DS = "Backoffice · Design system"
PAGE = "Backoffice"
SHELL_H = 1208  # altura em que a sidebar cabe inteira (22 itens), sem scroll
MAIN_W = 1184   # 1440 - sidebar 256
CW = 1136       # conteúdo: MAIN_W - px-6 dos dois lados

# ───────────────────────── tokens ─────────────────────────
COLORS = {
    "deep": "#020617", "deeper": "#010517", "charcoal": "#0F172A", "slate": "#1E293B",
    "slate-95": "#1E293BF2", "slate-80": "#1E293BCC", "slate-40": "#1E293B66", "deep-80": "#020617CC",
    "accent": "#3B82F6", "accent-focus": "#2563EB", "emerald": "#10B981", "amber": "#F59E0B",
    "danger": "#EF4444", "purple": "#8B5CF6", "purple-400": "#C084FC", "teal": "#06B6D4",
    "cyan-400": "#22D3EE", "light": "#F8FAFC", "muted": "#94A3B8", "white": "#FFFFFF",
    "light-90": "#F8FAFCE6", "light-85": "#F8FAFCD9", "light-80": "#F8FAFCCC", "light-70": "#F8FAFCB3",
    "muted-80": "#94A3B8CC", "muted-70": "#94A3B8B3", "muted-60": "#94A3B899", "muted-50": "#94A3B880",
    "muted-40": "#94A3B866", "muted-30": "#94A3B84D",
    "white-02": "#FFFFFF05", "white-03": "#FFFFFF08", "white-04": "#FFFFFF0A", "white-05": "#FFFFFF0D",
    "white-06": "#FFFFFF0F", "white-08": "#FFFFFF14", "white-10": "#FFFFFF1A",
    "black-40": "#00000066", "black-60": "#00000099", "black-70": "#000000B3",
    "accent-05": "#3B82F60D", "accent-08": "#3B82F614", "accent-10": "#3B82F61A", "accent-15": "#3B82F626",
    "accent-20": "#3B82F633", "accent-80": "#3B82F6CC", "emerald-10": "#10B9811A", "emerald-30": "#10B9814D",
    "amber-10": "#F59E0B1A", "danger-05": "#EF44440D", "danger-10": "#EF44441A", "danger-20": "#EF444433",
    "purple-10": "#A855F71A", "teal-10": "#06B6D41A",
    "grafico-verde": "#34C759", "grafico-laranja": "#FF9500", "grafico-vermelho": "#FF3B30",
    "grafico-cinza": "#7A7A7A", "grafico-grelha-clara": "#F0F0F0",
    "apple-azul": "#0066CC", "apple-azul-foco": "#0071E3", "apple-tinta": "#1D1D1F",
    "apple-cinza": "#7A7A7A", "apple-ardosia": "#4A5A6A",
}


def c(name):
    return f"$admin/{name}"


# nome: (tamanho, peso, entrelinha, espaçamento, caixa)
STYLES = {
    "Admin/Auth título": (38, 700, 42, -0.76, None),
    "Admin/Entrar": (30, 700, 45, -0.6, None),
    "Admin/Valor estatística": (30, 600, 30, -0.5, None),
    "Admin/Título de página": (28, 600, 42, -0.3, None),
    "Admin/Valor KPI": (28, 700, 28, -0.3, None),
    "Admin/Auth subtítulo": (28, 600, 42, -0.56, None),
    "Admin/Título dashboard": (24, 700, 36, -0.4, None),
    "Admin/Título de gaveta": (20, 600, 30, -0.2, None),
    "Admin/Título de modal": (18, 600, 27, None, None),
    "Admin/Título de cartão": (15, 600, 22.5, None, None),
    "Admin/Título de gráfico": (14, 600, 21, -0.35, None),
    "Admin/Corpo": (14, 400, 21, None, None),
    "Admin/Corpo forte": (14, 600, 21, None, None),
    "Admin/Pequeno": (13, 400, 19.5, None, None),
    "Admin/Navegação": (13, 400, 19.5, -0.33, None),
    "Admin/Legenda": (12, 400, 18, None, None),
    "Admin/Cabeçalho de tabela": (11, 600, 16.5, 0.88, "upper"),
    "Admin/Micro": (11, 400, 16.5, None, None),
    "Admin/Secção de navegação": (10, 600, 15, 1.2, "upper"),
}


# ───────────────────────── nós auxiliares ─────────────────────────
def F(name, kids=(), pad=0, **kw):
    """ui.F com padding ao estilo CSS: (vertical, horizontal) ou (cima, direita, baixo, esquerda)."""
    if isinstance(pad, tuple) and len(pad) == 2:
        pad = (pad[0], pad[1], pad[0], pad[1])
    return ui.F(name, kids, pad=pad, **kw)


def tx(text, size=14, color="light", wt=400, lh=None, ls=None, w=None, name=None, align=None, case=None,
       x=None, y=None, abs=False):
    col = color if color.startswith(("#", "$")) else c(color)
    return T(text, size, wt, col, w=w, name=name, lh=lh or round(size * 1.5, 2), ls=ls, align=align, case=case,
             x=x, y=y, abs=abs)


def st(text, style, color="light", w=None, name=None, align=None):
    col = color if color.startswith(("#", "$")) else c(color)
    return T(text, STYLES[style][0], STYLES[style][1], col, w=w, name=name, style=style, align=align)


def ic(name, size=16, color="muted", **kw):
    col = color if color.startswith(("#", "$")) else c(color)
    return Icon(name, size, col, lib="lu", **kw)


def Row(name, kids, gap=0, cross="center", **kw):
    return F(name, kids, row=True, gap=gap, cross=cross, **kw)


def Col(name, kids, gap=0, **kw):
    return F(name, kids, gap=gap, **kw)


def Sp(h=1, w=1):
    return F("Espaço", w=w, h=h)


def Fill(h=1):
    return F("Espaço flexível", w="fill", h=h)


def Box(name, size, kids, fill=None, r=0, **kw):
    """Caixa quadrada com o conteúdo centrado."""
    return F(name, kids, row=True, w=size, h=size, main="center", cross="center", fill=fill, r=r, **kw)


def Div(color="white-05", h=1, w="fill"):
    return Rect("Divisor", w, h, c(color))


CARD_SHADOW = (0, 1, 3, "#00000066")
ELEVATE = (0, 8, 32, "#00000080")


def Card(name, kids, w="fill", h=None, pad=24, gap=0, stroke="white-06", **kw):
    return F(name, kids, w=w, h=h, pad=pad, gap=gap, fill=c("slate"), stroke=c(stroke), r=14, shadow=CARD_SHADOW, **kw)


def LogoWhite(size, name="logo-branco"):
    """Silhueta branca do logo (o código usa brightness-0 invert): imagem como máscara sobre branco."""
    return F(name, [Img(LOGO, size, size, name="logo-mascara", x=0, y=0),
                    Rect("logo-tinta", size, size, c("white"), x=0, y=0)], free=True, w=size, h=size)


MEDAL = ui.scale_path("M 7.21 15 L 2.66 7.14 C 2.2 6.4 2.25 5.6 2.79 4.94 L 4.4 2.8 C 4.8 2.3 5.35 2 6 2 H 18 "
                      "C 18.65 2 19.2 2.3 19.6 2.8 L 21.2 4.94 C 21.75 5.6 21.8 6.4 21.34 7.14 L 16.79 15 Z "
                      "M 7 17 A 5 5 0 1 0 17 17 A 5 5 0 1 0 7 17 Z", 16 / 24)


# ───────────────────────── gráficos ─────────────────────────
def smooth(pts):
    """Curva cúbica monótona (equivalente ao type="monotone" do recharts)."""
    n = len(pts)
    if n < 3:
        return "M " + " L ".join(f"{x:.2f} {y:.2f}" for x, y in pts)
    d = [(pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]) for i in range(n - 1)]
    m = [d[0]] + [0 if d[i - 1] * d[i] <= 0 else (d[i - 1] + d[i]) / 2 for i in range(1, n - 1)] + [d[-1]]
    for i in range(n - 1):
        if d[i] == 0:
            m[i] = m[i + 1] = 0
            continue
        a, b = m[i] / d[i], m[i + 1] / d[i]
        s = a * a + b * b
        if s > 9:
            t = 3 / math.sqrt(s)
            m[i], m[i + 1] = t * a * d[i], t * b * d[i]
    out = [f"M {pts[0][0]:.2f} {pts[0][1]:.2f}"]
    for i in range(n - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        h = (x1 - x0) / 3
        out.append(f"C {x0+h:.2f} {y0+m[i]*h:.2f} {x1-h:.2f} {y1-m[i+1]*h:.2f} {x1:.2f} {y1:.2f}")
    return " ".join(out)


def nice_ticks(vmax, integer=True):
    raw = max(vmax, 1) / 4
    mag = 10 ** math.floor(math.log10(raw))
    for k in (1, 2, 2.5, 5, 10):
        step = k * mag
        if step >= raw and (not integer or step == int(step)):
            break
    return [step * i for i in range(5)]


def fmt_tick(v):
    return f"{v/1000:.0f}k" if v >= 1000 else f"{v:g}"


def dashed(x0, x1, y):
    parts, x = [], x0
    while x < x1:
        parts.append(f"M {x:.1f} {y:.1f} L {min(x+3, x1):.1f} {y:.1f}")
        x += 6
    return " ".join(parts)


def _axes(kids, w, bottom, left, right, top, ticks, tick_color, grid, yaxis, tickfmt):
    vmax = ticks[-1]
    for t in ticks:
        y = bottom - (bottom - top) * t / vmax
        kids.append(Vec(dashed(left, right, y), stroke=grid, sw=1, name="grelha"))
        if yaxis:
            kids.append(T(tickfmt(t), 10, 400, tick_color, w=36, align="right", lh=12, x=left - 42, y=y - 6,
                          name="eixo-y"))


def area_chart(w, h, values, labels, color, tick_color="#94A3B8", grid="#94A3B81A", yaxis=True, top=4,
               right_m=4, fill_a=0.2, sw=2.5, dots=False, label_idx=None, tickfmt=fmt_tick, vmax=None):
    left = 44 if yaxis else 2
    right, bottom = w - right_m - (10 if labels else 0), h - 30
    ticks = nice_ticks(vmax or max(values))
    top_v = ticks[-1]
    n = len(values)
    pts = [(left + (right - left) * i / (n - 1), bottom - (bottom - top) * v / top_v) for i, v in enumerate(values)]
    kids = []
    _axes(kids, w, bottom, left, right, top, ticks, tick_color, grid, yaxis, tickfmt)
    line = smooth(pts)
    kids.append(Vec(f"{line} L {right:.2f} {bottom:.2f} L {left:.2f} {bottom:.2f} Z",
                    fill=Grad(ui.alpha(color, fill_a), ui.alpha(color, 0)), name="área"))
    kids.append(Vec(line, stroke=color, sw=sw, name="linha", cap="round"))
    if dots:
        for x, y in pts:
            kids.append(Rect("ponto", 8, 8, color, ellipse=True, stroke="#0B1120", sw=2, x=x - 4, y=y - 4))
    for i in (label_idx if label_idx is not None else range(n)):
        kids.append(T(labels[i], 10, 400, tick_color, w=76, align="center", lh=12, x=pts[i][0] - 38, y=bottom + 10,
                      name="eixo-x"))
    return F("Gráfico de área", kids, free=True, w=w, h=h)


def bar_path(x, y, bw, h, r):
    r = min(r, bw / 2, h)
    if r <= 0:
        return f"M {x:.2f} {y:.2f} H {x+bw:.2f} V {y+h:.2f} H {x:.2f} Z"
    return (f"M {x:.2f} {y+h:.2f} V {y+r:.2f} Q {x:.2f} {y:.2f} {x+r:.2f} {y:.2f} H {x+bw-r:.2f} "
            f"Q {x+bw:.2f} {y:.2f} {x+bw:.2f} {y+r:.2f} V {y+h:.2f} Z")


def bar_chart(w, h, series, labels, colors, radius=4, maxbar=32, tick_color="#94A3B8", grid="#94A3B81A", top=8,
              line=None, tickfmt=fmt_tick):
    """series = lista de séries empilhadas; colors = cor (ou gradiente) por série."""
    left, right, bottom = 44, w - 4, h - 30
    totals = [sum(s[i] for s in series) for i in range(len(labels))]
    ticks = nice_ticks(max(totals))
    top_v = ticks[-1]
    band = (right - left) / len(labels)
    bw = min(maxbar, band * 0.8)
    kids = []
    _axes(kids, w, bottom, left, right, top, ticks, tick_color, grid, True, tickfmt)
    for i, lab in enumerate(labels):
        x = left + band * i + (band - bw) / 2
        y = bottom
        last = max((k for k in range(len(series)) if series[k][i] > 0), default=-1)
        for k, s in enumerate(series):
            if s[i] <= 0:
                continue
            bh = (bottom - top) * s[i] / top_v
            y -= bh
            kids.append(Vec(bar_path(x, y, bw, bh, radius if k == last else 0), fill=colors[k], name="barra"))
        kids.append(T(lab, 10, 400, tick_color, w=76, align="center", lh=12, x=left + band * (i + .5) - 38,
                      y=bottom + 10, name="eixo-x"))
    if line:
        values, lc = line
        pts = [(left + band * (i + .5), bottom - (bottom - top) * v / top_v) for i, v in enumerate(values)]
        kids.append(Vec(smooth(pts), stroke=lc, sw=2, name="linha", cap="round"))
    return F("Gráfico de barras", kids, free=True, w=w, h=h)


def donut(size, values, colors, ri=48, ro=72):
    cx = cy = size / 2
    total, a, kids = sum(values), 0.0, []
    p = lambda r, ang: (cx + r * math.cos(math.radians(ang)), cy - r * math.sin(math.radians(ang)))
    for v, col in zip(values, colors):
        b = a + 360 * v / total
        large = 1 if b - a > 180 else 0
        o0, o1, i1, i0 = p(ro, a), p(ro, b), p(ri, b), p(ri, a)
        kids.append(Vec(f"M {o0[0]:.3f} {o0[1]:.3f} A {ro} {ro} 0 {large} 0 {o1[0]:.3f} {o1[1]:.3f} "
                        f"L {i1[0]:.3f} {i1[1]:.3f} A {ri} {ri} 0 {large} 1 {i0[0]:.3f} {i0[1]:.3f} Z",
                        fill=col, name="fatia"))
        a = b
    return F("Gráfico circular", kids, free=True, w=size, h=size)


# ───────────────────────── dados de exemplo ─────────────────────────
PEOPLE = ["Ana Exemplo", "Bruno Amostra", "Carla Modelo", "Daniel Teste", "Elisa Exemplo", "Fábio Amostra",
          "Gina Modelo", "Hélder Teste", "Inês Exemplo", "Jorge Amostra", "Kátia Modelo", "Luís Teste",
          "Marta Exemplo", "Nuno Amostra", "Olga Modelo", "Paulo Teste", "Rita Exemplo", "Samir Amostra",
          "Tânia Modelo", "Vasco Teste"]


def mail(name):
    table = str.maketrans("áàâãéêíóôõúç", "aaaaeeiooouc")
    return name.lower().translate(table).replace(" ", ".") + "@exemplo.cv"


def initials(name):
    return "".join(p[0] for p in name.split()[:2]).upper()


MONTHS = ["Dez", "Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov"]
REVENUE = [312, 351, 390, 429, 468, 546, 624, 702, 780, 819, 897, 936]
NEW_SUBS = [8, 9, 11, 10, 14, 17, 19, 22, 24, 18, 21, 23]
SIGNUPS = [1, 2, 1, 3, 2, 0, 1, 2, 3, 2, 1, 2, 4, 2, 1, 2, 3, 1, 2, 2, 3, 5, 2, 3, 2, 1, 4, 3, 2, 0]
USER_COLS = [("Nome", 330), ("Email", 366), ("Papel", 170), ("Status", 190), ("", 80)]
PALETTE = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4", "#EC4899", "#6366F1"]

NAV = [
    ("MAIN", [("Dashboard", "layout-dashboard"), ("Analytics", "chart-column"), ("Overview", "layout-list"),
              ("Reports", "file-chart-column")]),
    ("MANAGEMENT", [("Users", "users"), ("Customers", "circle-user"), ("Teams", "users-round"),
                    ("Roles & Permissions", "shield-check"), ("Places", "package"), ("Guides", "shopping-cart"),
                    ("Inventory", "warehouse")]),
    ("BUSINESS", [("Finance", "landmark"), ("Payments", "credit-card"), ("Subscriptions", "repeat"),
                  ("Transactions", "receipt"), ("Invoices", "file-text")]),
    ("SYSTEM", [("Notifications", "bell"), ("Integrations", "puzzle"), ("Logs", "file-chart-column"),
                ("Security", "shield"), ("Settings", "settings"), ("Support", "life-buoy")]),
]

TINTS = {"accent": ("accent-10", "accent"), "emerald": ("emerald-10", "emerald"), "amber": ("amber-10", "amber"),
         "danger": ("danger-10", "danger"), "purple": ("purple-10", "purple-400"), "teal": ("teal-10", "cyan-400")}


class Backoffice:
    def __init__(self, s):
        self.s = s
        self.comp_ids = []  # (nome, id) pela ordem de criação

    # ───────── motor de overrides ─────────
    def find(self, root, seg):
        params = {"root": root, "limit": 2000}
        if seg.startswith("#"):
            params["type"] = seg[1:]
        else:
            params["name"] = seg
        ids = self.s.cmd("node.find", params)["ids"]
        if not ids:
            raise RuntimeError(f"camada '{seg}' não encontrada em {root}")
        return ids

    def resolve(self, root, path, cache):
        cur = [root]
        for i, seg in enumerate(path):
            key = (root,) + tuple(path[: i + 1])
            if key not in cache:
                cache[key] = self.find(cur[0], seg)
            cur = cache[key]
        return cur if path and path[-1].startswith("#") else cur[:1]

    def apply(self, root, ops):
        """ops: ("set", caminho, props) | ("icon", caminho_da_caixa, nome, cor, tamanho[, espessura])
        | ("props", caminho_da_instância, {propriedade: valor}) | ("swap", caminho_da_instância, componente)"""
        cache, steps = {}, []

        def flush():
            try:
                self.s.batch(steps)
            except RuntimeError as e:
                raise RuntimeError(f"{e}\n{steps}"[:3000]) from None
            steps.clear()

        for op in ops:
            kind, path = op[0], list(op[1])
            if kind == "set":
                props = {k: (paint(v) if k in ("fill", "stroke") else v) for k, v in op[2].items()}
                steps.append({"command": "node.set", "params": {"ids": self.resolve(root, path, cache), "props": props}})
            elif kind == "props":
                steps.append({"command": "instance.setProperties",
                              "params": {"ids": self.resolve(root, path, cache), "properties": op[2]}})
            elif kind == "swap":
                flush()
                self.s.cmd("instance.swap", {"ids": self.resolve(root, path, cache),
                                             "component": self.s.components[op[2]]["id"]})
                cache.clear()
            elif kind == "icon":
                name, color, size = op[2], op[3], op[4]
                weight = op[5] if len(op) > 5 else 2
                comp = self.s.components[self.s.icon_component("lu", name)]["id"]
                flush()
                inst = self.resolve(root, path, {})
                inner = self.find(inst[0], "#instance")[:1]
                self.s.cmd("instance.swap", {"ids": inner, "component": comp})
                inner = self.find(inst[0], "#instance")[:1]
                self.s.cmd("node.set", {"ids": inner, "props": {"width": size, "height": size}})
                vec = self.find(inner[0], "#vector")
                self.s.cmd("node.set", {"ids": vec, "props": {"stroke": paint(c(color)),
                                                             "strokeWeight": round(weight * size / 24, 2)}})
                cache.clear()
        flush()

    def comp(self, name, node, props=None, ops=None):
        cid = self.s.component(name, node, x=0, y=0, props=props)
        if ops:
            self.apply(cid, ops)
        self.comp_ids.append((name, cid))
        return cid

    # ═════════════════════════ componentes ═════════════════════════
    def build_components(self):
        self.shell_components()
        self.control_components()
        self.card_components()
        self.table_components()
        self.overlay_components()
        self.auth_components()

    # ───────── shell ─────────
    def shell_components(self):
        indicator = Rect("nav-indicador", 2, 20, Grad("#3B82F6", "#3B82F680"), r=1, x=0, y=8, abs=True,
                         shadow=(0, 0, 12, "#3B82F673"))
        self.comp("Admin/Nav item", Row("Admin/Nav item", [
            indicator,
            Box("nav-ic", 17, [ic("layout-dashboard", 17, "muted")]),
            st("Dashboard", "Admin/Navegação", "muted", w="fill", name="t-rotulo"),
            Row("nav-badge", [tx("3", 10, "accent", 600, name="t-contador")], pad=(0, 6), w=20, h=20, main="center",
                fill=c("accent-20"), r=10),
        ], gap=12, pad=(0, 12), w=232, h=36, r=18), props={"Rótulo": "t-rotulo"},
            ops=[("set", ["nav-indicador"], {"visible": False}), ("set", ["nav-badge"], {"visible": False})])

        self.comp("Admin/Nav item recolhido", Row("Admin/Nav item recolhido", [
            Rect("nav-indicador", 2, 20, Grad("#3B82F6", "#3B82F680"), r=1, x=0, y=8, abs=True),
            Box("nav-ic", 17, [ic("layout-dashboard", 17, "muted")]),
        ], w=39, h=37, main="center", r=18), ops=[("set", ["nav-indicador"], {"visible": False})])

        def brand_square():
            return Box("logo-quadrado", 36, [LogoWhite(20)], fill=Grad("#3B82F6", "#3B82F6B3", start=(0, 0), end=(1, 1)),
                       r=12, shadow=(0, 0, 16, "#3B82F633"))

        def avatar():
            return F("avatar", [
                Box("avatar-circulo", 32, [tx("AE", 12, "accent", 600, name="t-iniciais")],
                    fill=Grad("#3B82F64D", "#3B82F61A", start=(0, 0), end=(1, 1)), r=16, stroke=c("white-06"),
                    x=0, y=0),
                Rect("estado-online", 12, 12, c("emerald"), ellipse=True, stroke=c("deeper"), sw=2, x=22, y=22),
            ], free=True, w=32, h=32)

        sections, ops = [], []
        for label, items in NAV:
            kids = []
            for item, icon in items:
                key = f"nav[{item}]"
                kids.append(Use("Admin/Nav item", name=key, text={"Rótulo": item}))
                ops.append(("icon", [key, "nav-ic"], icon, "muted", 17))
            sections.append(Col(f"Secção {label}", [
                Row("rótulo-secção", [st(label, "Admin/Secção de navegação", "muted-40")], pad=(0, 8, 8, 8), w="fill"),
                Col("itens", kids, gap=2, w="fill"),
            ], w="fill"))
        ops.append(("set", ["nav[Notifications]", "nav-badge"], {"visible": True}))
        ops.append(("set", ["nav-fechar"], {"visible": False}))
        ops.append(("set", ["logo-mascara"], {"isMask": True}))
        self.comp("Admin/Sidebar", F("Admin/Sidebar", [
            Row("Marca", [
                brand_square(),
                Col("marca-texto", [
                    Row("nome", [tx("Krioltur", 15, "light", 600, ls=-0.38),
                                 Row("beta", [tx("BETA", 9, "accent-80", 600, lh=13.5, ls=0.45)], pad=(2, 6), r=11,
                                     fill=Grad("#3B82F633", "#3B82F61A", start=(0, .5), end=(1, .5)))], gap=8),
                    Row("estado", [Dot(6, c("emerald"), shadow=(0, 0, 6, "#10B98180")),
                                   tx("Backoffice", 11, "muted-50")], gap=6),
                ], w="fill"),
                Box("nav-fechar", 28, [ic("x", 16, "muted-40")], r=14),
            ], gap=12, pad=(16, 20), w="fill", stroke=c("white-05"), sides=(0, 0, 1, 0)),
            Col("Navegação", sections, gap=24, pad=(20, 12), w="fill", h="fill", clip=True),
            Col("Rodapé", [
                Row("recolher", [ic("chevron-left", 14, "muted-30"), tx("Collapse", 11, "muted-30")], gap=8,
                    main="center", w="fill", h=29, r=18),
                Row("utilizador", [
                    avatar(),
                    Col("identidade", [tx("Admin Exemplo", 12, "light-80", 600, ls=-0.3),
                                       tx("admin@exemplo.cv", 10, "muted-50")], w="fill"),
                    ic("chevron-down", 12, "muted-40"),
                ], gap=10, pad=(6, 8), w="fill", r=18),
            ], gap=8, pad=(12, 12), w="fill", stroke=c("white-05"), sides=(1, 0, 0, 0)),
        ], w=256, h=SHELL_H, fill=c("deeper"), stroke=c("white-05"), sides=(0, 1, 0, 0)), ops=ops)

        sections, ops = [], [("set", ["logo-mascara"], {"isMask": True})]
        for label, items in NAV:
            kids = []
            for item, icon in items:
                key = f"nav[{item}]"
                kids.append(Use("Admin/Nav item recolhido", name=key))
                ops.append(("icon", [key, "nav-ic"], icon, "muted", 17))
            sections.append(Col(f"Secção {label}", kids, gap=2, cross="center", w="fill"))
        self.comp("Admin/Sidebar recolhida", F("Admin/Sidebar recolhida", [
            Row("Marca", [brand_square()], main="center", pad=(16, 8), w="fill", stroke=c("white-05"),
                sides=(0, 0, 1, 0)),
            Col("Navegação", sections, gap=24, pad=(20, 12), w="fill", h="fill", clip=True, cross="center"),
            Col("Rodapé", [
                Row("expandir", [ic("chevron-right", 14, "muted-30")], main="center", w="fill", h=26),
                Row("utilizador", [avatar()], main="center", pad=(8, 0), w="fill"),
            ], gap=8, pad=(12, 12), w="fill", stroke=c("white-05"), sides=(1, 0, 0, 0)),
        ], w=64, h=SHELL_H, fill=c("deeper"), stroke=c("white-05"), sides=(0, 1, 0, 0)), ops=ops)

        def top_btn(icon, dot=False):
            kids = [ic(icon, 15, "muted-50")]
            if dot:
                kids.append(Rect("ponto-novo", 6, 6, c("accent"), ellipse=True, x=18, y=6, abs=True,
                                 shadow=(0, 0, 6, "#3B82F680")))
            return Box(f"botão-{icon}", 32, kids, r=18)

        def top_icons():
            return Row("ações", [top_btn("bell", True), top_btn("message-square"), top_btn("triangle-alert"),
                                 Row("separador", [Rect("linha", 1, 20, c("white-06"))], pad=(0, 8))], gap=4)

        self.comp("Admin/Top bar", Row("Admin/Top bar", [
            Row("esquerda", [
                Col("título", [tx("Dashboard", 15, "light-90", 600, ls=-0.38, name="t-titulo"),
                               Row("migalhas", [tx("Users", 12, "light-70", name="t-migalha")])]),
                Fill(),
                Row("pesquisa", [
                    ic("search", 14, "muted-50"), tx("Search pages...", 12, "muted-50"), Fill(),
                    Row("atalho", [tx("⌘", 10, "muted-40", lh=14), tx("K", 9, "muted-40", lh=14)], gap=4, pad=(2, 6),
                        r=4, fill=c("white-04"), stroke=c("white-06")),
                ], gap=10, pad=(0, 14), w=320, h=32, r=18, fill=c("white-06")),
            ], gap=16, w="fill"),
            top_icons(),
        ], gap=16, pad=(0, 24), w=MAIN_W, h=56, fill=c("deep-80"), stroke=c("white-05"), sides=(0, 0, 1, 0)),
            props={"Título": "t-titulo", "Migalha": "t-migalha"})

        self.comp("Admin/Top bar móvel", Row("Admin/Top bar móvel", [
            Box("hambúrguer", 36, [ic("menu", 18, "light")], fill=c("charcoal"), r=18, stroke=c("white-06"),
                shadow=CARD_SHADOW, x=12, y=12, abs=True),
            Fill(), top_icons(),
        ], gap=16, pad=(0, 24), w=390, h=56, fill=c("deep-80"), stroke=c("white-05"), sides=(0, 0, 1, 0)))

        self.comp("Admin/Page header", Row("Admin/Page header", [
            Box("ph-icone", 40, [ic("users", 20, "accent")], fill=c("accent-10"), r=20),
            Col("ph-texto", [st("Usuários", "Admin/Título de página", name="t-titulo"),
                             st("248 contas cadastradas", "Admin/Corpo", "muted", name="t-subtitulo")]),
        ], gap=12), props={"Título": "t-titulo", "Subtítulo": "t-subtitulo"})

    # ───────── controlos ─────────
    def control_components(self):
        glow = (0, 0, 12, "#3B82F640")
        self.comp("Admin/Button/Primary", Row("Admin/Button/Primary", [
            Box("btn-ic", 16, [ic("plus", 16, "white")]), tx("Novo lugar", 14, "white", name="t-rotulo"),
        ], gap=6, pad=(0, 20), h=44, r=18, fill=c("accent"), shadow=glow), props={"Rótulo": "t-rotulo"})
        self.comp("Admin/Button/Primary compacto", Row("Admin/Button/Primary compacto", [
            Box("btn-ic", 14, [ic("plus", 14, "white")]), tx("Nova", 13, "white", name="t-rotulo"),
        ], gap=6, pad=(0, 16), h=42, r=18, fill=c("accent")), props={"Rótulo": "t-rotulo"})
        self.comp("Admin/Button/Outline", Row("Admin/Button/Outline", [
            Box("btn-ic", 14, [ic("funnel", 14, "muted")]), tx("Não lidas", 13, "muted", name="t-rotulo"),
        ], gap=6, pad=(0, 16), h=42, r=18, stroke=c("white-10")), props={"Rótulo": "t-rotulo"})
        self.comp("Admin/Button/Modal secundário", Row("Admin/Button/Modal secundário", [
            tx("Cancelar", 15, "muted", name="t-rotulo"),
        ], pad=(0, 16), w=160, h=44, main="center", r=18, stroke=c("white-10")), props={"Rótulo": "t-rotulo"})
        self.comp("Admin/Button/Modal principal", Row("Admin/Button/Modal principal", [
            tx("Salvar", 15, "white", name="t-rotulo"),
        ], pad=(0, 16), w=160, h=44, main="center", r=18, fill=c("accent")), props={"Rótulo": "t-rotulo"})
        self.comp("Admin/Button/Danger", Row("Admin/Button/Danger", [
            tx("Apagar", 15, "white", name="t-rotulo"),
        ], pad=(0, 16), w=160, h=44, main="center", r=18, fill=c("danger")), props={"Rótulo": "t-rotulo"})
        self.comp("Admin/Button/Paginação", Row("Admin/Button/Paginação", [
            tx("Próxima", 12, "muted-80", name="t-rotulo"),
        ], pad=(6, 12), main="center", r=18, fill=c("white-04"), stroke=c("white-08")), props={"Rótulo": "t-rotulo"})

        self.comp("Admin/Search", Row("Admin/Search", [
            ic("search", 16, "muted"), tx("Buscar por nome ou email...", 14, "muted-50", w="fill", name="t-placeholder"),
        ], gap=10, pad=(0, 14), w=320, h=43, r=18, fill=c("white-05"), stroke=c("white-10")),
            props={"Placeholder": "t-placeholder"})
        self.comp("Admin/Filter select", Row("Admin/Filter select", [
            tx("Todos status", 14, "light", name="t-valor"), ic("chevron-down", 14, "light"),
        ], gap=24, pad=(0, 14), h=43, r=18, fill=c("white-05"), stroke=c("white-10")), props={"Valor": "t-valor"})
        self.comp("Admin/Date input", Row("Admin/Date input", [
            tx("dd/mm/aaaa", 13, "light", w="fill", name="t-valor"), ic("calendar", 13, "light"),
        ], gap=8, pad=(0, 12), w=150, h=38, r=18, fill=c("white-05"), stroke=c("white-10")), props={"Valor": "t-valor"})

        def field(name, box):
            return Col(name, [tx("Nome", 13, "muted", 600, name="t-rotulo"), box], gap=6, w=400)

        self.comp("Admin/Input", field("Admin/Input", Row("input-caixa", [
            tx("Praia de Santa Maria", 14, "light", w="fill", name="t-valor"),
            Box("input-seta", 14, [ic("chevron-down", 14, "light")]),
        ], gap=8, pad=(0, 14), w="fill", h=43, r=18, fill=c("white-05"), stroke=c("white-10"))),
            props={"Rótulo": "t-rotulo", "Valor": "t-valor"}, ops=[("set", ["input-seta"], {"visible": False})])
        self.comp("Admin/Select", field("Admin/Select", Row("input-caixa", [
            tx("Santiago", 14, "light", w="fill", name="t-valor"), ic("chevron-down", 14, "light"),
        ], gap=8, pad=(0, 14), w="fill", h=43, r=18, fill=c("white-05"), stroke=c("white-10"))),
            props={"Rótulo": "t-rotulo", "Valor": "t-valor"})
        self.comp("Admin/Textarea", field("Admin/Textarea", F("input-caixa", [
            tx("Texto de exemplo", 14, "light", w="fill", name="t-valor"),
        ], pad=(10, 14), w="fill", h=106, r=18, fill=c("white-05"), stroke=c("white-10"))),
            props={"Rótulo": "t-rotulo", "Valor": "t-valor"})

    # ───────── cartões ─────────
    def card_components(self):
        def kpi_top():
            return Row("kpi-topo", [
                Box("kpi-icone", 40, [ic("users", 18, "accent")], fill=c("accent-10"), r=12),
                Fill(),
                Row("kpi-mudanca", [Box("kpi-mud-ic", 10, [ic("trending-up", 10, "emerald")]),
                                    tx("+8.2%", 11, "emerald", 600, name="t-variacao")], gap=2, pad=(2, 8), r=11,
                    fill=c("emerald-10")),
            ], cross="min", w="fill")

        def kpi(name, slot):
            return F(name, [
                kpi_top(), Sp(16),
                st("Usuários", "Admin/Legenda", "muted", w="fill", name="t-rotulo"), Sp(2),
                st("248", "Admin/Valor KPI", w="fill", name="t-valor"), Sp(8),
                slot,
            ], w=176, pad=20, fill=c("slate"), stroke=c("white-06"), r=14, shadow=CARD_SHADOW, clip=True)

        props = {"Rótulo": "t-rotulo", "Valor": "t-valor", "Variação": "t-variacao"}
        self.comp("Admin/KPI card", kpi("Admin/KPI card", Col("kpi-sem-tendencia", [Div("white-06")], w="fill", h=36,
                                                              main="max")), props=props)
        w, h = 136, 36
        top = max(SIGNUPS)
        pts = [(i * w / (len(SIGNUPS) - 1), h - 1 - (h - 3) * v / top) for i, v in enumerate(SIGNUPS)]
        line = smooth(pts)
        spark = F("kpi-grafico", [
            Vec(f"{line} L {w} {h} L 0 {h} Z", fill=Grad("#3B82F64D", "#3B82F600"), name="spark-area"),
            Vec(line, stroke="#3B82F6", sw=2, name="spark-linha", cap="round"),
        ], free=True, w="fill", h=h)
        self.comp("Admin/KPI card tendência", kpi("Admin/KPI card tendência", spark), props=props,
                  ops=[("set", ["spark-area"], {"constraints": {"horizontal": "scale", "vertical": "scale"}}),
                       ("set", ["spark-linha"], {"constraints": {"horizontal": "scale", "vertical": "scale"}})])

        self.comp("Admin/Stat card", F("Admin/Stat card", [
            Box("stat-icone", 40, [ic("wallet", 18, "accent")], fill=c("accent-10"), r=12), Sp(16),
            tx("Receita Total", 13, "muted", lh=16.25, w="fill", name="t-rotulo"), Sp(4),
            st("936 CVE", "Admin/Valor estatística", w="fill", name="t-valor"),
        ], w=176, pad=20, fill=c("slate"), stroke=c("white-05"), r=14, shadow=(0, 1, 3, "#0000004D")),
            props={"Rótulo": "t-rotulo", "Valor": "t-valor"})

        self.comp("Admin/Metric chip", F("Admin/Metric chip", [
            Row("chip-topo", [Box("chip-ic", 12, [ic("calendar", 12, "muted")]),
                              tx("Próximos 7 dias", 12, "muted", name="t-rotulo")], gap=6),
            Sp(4),
            tx("2", 18, "light", 600, name="t-valor"),
            Col("chip-dica", [Sp(2), tx("assinaturas a expirar", 11, "muted-70", name="t-dica")]),
            Row("chip-tendencia", [Box("chip-tend-ic", 12, [ic("arrow-up", 12, "emerald")]),
                                   tx("+8.2%", 12, "emerald", 600, name="t-tendencia")], gap=2),
        ], w=272, pad=(12, 16), fill=c("slate"), stroke=c("white-05"), r=14, shadow=(0, 1, 3, "#0000004D")),
            props={"Rótulo": "t-rotulo", "Valor": "t-valor", "Dica": "t-dica", "Tendência": "t-tendencia"},
            ops=[("set", ["chip-tendencia"], {"visible": False})])

        self.comp("Admin/Card header", Row("Admin/Card header", [
            Col("textos", [st("Receita", "Admin/Título de cartão", name="t-titulo"),
                           st("Evolução da receita mensal (assinaturas)", "Admin/Legenda", "muted", name="t-subtitulo")],
                gap=2, w="fill"),
            Box("cab-icone", 16, [ic("dollar-sign", 16, "muted")]),
        ], gap=12, w=520), props={"Título": "t-titulo", "Subtítulo": "t-subtitulo"})
        self.comp("Admin/Chart card header", Col("Admin/Chart card header", [
            st("Receita mensal", "Admin/Título de gráfico", name="t-titulo"),
            st("Evolução da receita nos últimos 12 meses", "Admin/Legenda", "muted", name="t-subtitulo"),
        ], gap=2, w=500), props={"Título": "t-titulo", "Subtítulo": "t-subtitulo"})

        self.comp("Admin/Top list linha", Row("Admin/Top list linha", [
            Box("posicao", 24, [F("medalha", [Vec(MEDAL, fill="#FFD700", name="medalha-forma")], free=True, w=16,
                                  h=16),
                                tx("4", 12, "muted", 600, name="t-posicao")]),
            Col("textos", [tx("Santiago", 13, "light", 600, w="fill", name="t-nome"),
                           Col("linha-sub", [tx("120 avaliações", 11, "muted", name="t-sub")])], w="fill"),
            Col("valor", [tx("7", 14, "light", 600, name="t-valor"), tx("lugares", 10, "muted", name="t-unidade")],
                cross="max"),
        ], gap=12, pad=(10, 14), w=506, r=12, fill=c("white-02"), stroke=c("white-05")),
            props={"Posição": "t-posicao", "Nome": "t-nome", "Subtítulo": "t-sub", "Valor": "t-valor",
                   "Unidade": "t-unidade"})

        self.comp("Admin/Atividade", Row("Admin/Atividade", [
            Box("ativ-icone", 28, [ic("circle-plus", 14, "emerald")], fill=c("emerald-10"), r=14),
            Col("textos", [tx("Lugar criado", 13, "light", name="t-titulo"),
                           tx("Admin Exemplo  •  há 12 min", 11, "muted", name="t-meta")], w="fill"),
        ], gap=12, cross="min", pad=(14, 24), w=362, stroke=c("white-05"), sides=(0, 0, 1, 0)),
            props={"Título": "t-titulo", "Meta": "t-meta"})

        self.comp("Admin/Linha compacta", Row("Admin/Linha compacta", [
            Col("textos", [tx("Ana Exemplo", 13, "light", 600, name="t-nome"),
                           tx("ana.exemplo@exemplo.cv", 11, "muted", name="t-sub")], w="fill"),
            tx("3 sessões", 13, "muted", name="t-valor"),
            tx("30/11", 10, "muted-60", name="t-data"),
        ], gap=12, pad=(10, 14), w=506, r=18, fill=c("white-02"), stroke=c("white-05")),
            props={"Nome": "t-nome", "Detalhe": "t-sub", "Valor": "t-valor", "Data": "t-data"})

        self.comp("Admin/Notificação", Row("Admin/Notificação", [
            Box("notif-icone", 36, [ic("bell", 16, "accent")], fill=c("accent-10"), r=18),
            Col("textos", [
                Row("titulo", [tx("Novo guia registado", 14, "light", 600, name="t-titulo"),
                               Dot(8, c("accent"), name="notif-ponto")], gap=8),
                Sp(2), tx("Mensagem", 13, "muted", w="fill", name="t-mensagem"),
                Sp(4), tx("30/11/2026, 14:32", 11, "muted-60", name="t-data"),
            ], w="fill"),
        ], gap=14, cross="min", pad=(16, 20), w=CW, r=14, fill=c("slate-80"), stroke=c("accent-20")),
            props={"Título": "t-titulo", "Mensagem": "t-mensagem", "Data": "t-data"})

        self.comp("Admin/Card integração", F("Admin/Card integração", [
            Col("cabeçalho", [tx("Vinti4", 15, "light", 600, name="t-nome"),
                              tx("vinti4", 12, "muted", name="t-fornecedor")], w="fill"),
            Sp(16),
            Row("alternar", [Box("alt-ic", 16, [ic("toggle-right", 16, "emerald")]),
                             tx("Ativo", 13, "emerald", name="t-estado")], gap=8, pad=(8, 14), r=18,
                fill=c("emerald-10")),
            Col("sincronizacao", [Sp(12), Row("linha", [ic("refresh-cw", 10, "muted-60"),
                                                        tx("Última sincronização: 30/11, 14:32", 11, "muted-60",
                                                           name="t-sync")], gap=6)]),
        ], w=368, pad=20, r=14, fill=c("slate"), stroke=c("white-05")),
            props={"Nome": "t-nome", "Fornecedor": "t-fornecedor", "Estado": "t-estado", "Sincronização": "t-sync"})

        self.comp("Admin/Card definição", F("Admin/Card definição", [
            tx("app_name", 14, "light", 600, name="t-chave"), tx("Tipo: string", 11, "muted-60", name="t-tipo"), Sp(12),
            Row("valor", [tx("Krioltur", 13, "light", name="t-valor")], pad=(8, 12), r=18, fill=c("white-05")),
        ], w=CW, pad=20, r=14, fill=c("slate"), stroke=c("white-05")),
            props={"Chave": "t-chave", "Tipo": "t-tipo", "Valor": "t-valor"})

    # ───────── tabela ─────────
    def table_components(self):
        def cell(name, kids, gap=10, w=200):
            return Row(name, kids, gap=gap, pad=(12, 16), w=w)

        self.comp("Admin/Table/Header cell", Row("Admin/Table/Header cell", [
            st("Nome", "Admin/Cabeçalho de tabela", "muted-70", name="t-rotulo"),
        ], pad=(14, 16), w=200, h=45), props={"Rótulo": "t-rotulo"})
        for name, color, wt in (("Admin/Table/Cell", "light", 400), ("Admin/Table/Cell muted", "muted", 400),
                                ("Admin/Table/Cell forte", "light", 600)):
            style = "Admin/Corpo forte" if wt == 600 else "Admin/Corpo"
            self.comp(name, cell(name, [st("Santiago", style, color, name="t-texto")]), props={"Texto": "t-texto"})
        self.comp("Admin/Table/Cell avatar", cell("Admin/Table/Cell avatar", [
            Box("avatar", 32, [tx("AE", 11, "accent", 600, name="t-iniciais")], fill=c("accent-10"), r=16),
            st("Ana Exemplo", "Admin/Corpo forte", name="t-nome"),
        ]), props={"Iniciais": "t-iniciais", "Nome": "t-nome"})
        self.comp("Admin/Table/Cell pessoa", cell("Admin/Table/Cell pessoa", [
            st("Ana Exemplo", "Admin/Corpo forte", name="t-nome"),
            st("ana.exemplo@exemplo.cv", "Admin/Legenda", "muted", name="t-email"),
        ], gap=8, w=360), props={"Nome": "t-nome", "Email": "t-email"})
        self.comp("Admin/Table/Cell lugar", cell("Admin/Table/Cell lugar", [
            Box("miniatura", 32, [], r=8, stroke=c("white-10"),
                fill=Grad("#38BDF8", "#0F766E", start=(0, 0), end=(1, 1))),
            st("Cidade Velha", "Admin/Corpo forte", name="t-nome"),
        ], w=300), props={"Nome": "t-nome"})
        self.comp("Admin/Table/Cell guia", cell("Admin/Table/Cell guia", [
            Box("foto", 32, [ic("circle-user", 18, "white")], r=16, stroke=c("white-10"),
                fill=Grad("#64748B", "#334155", start=(0, 0), end=(1, 1))),
            st("Ana Exemplo", "Admin/Corpo forte", name="t-nome"),
        ], w=260), props={"Nome": "t-nome"})
        self.comp("Admin/Table/Cell ícone", cell("Admin/Table/Cell ícone", [
            Box("cel-icone", 15, [ic("waves", 15, "accent")]), st("praia", "Admin/Corpo", "muted", name="t-texto"),
        ], gap=6), props={"Texto": "t-texto"})

        def badge(name, bg, fg, label, small=False, icon=None, dot=False):
            kids = []
            if icon:
                kids.append(ic(icon, 13, fg))
            if dot:
                kids.append(Dot(6, c(fg)))
            kids.append(tx(label, 11 if small else 12, fg, 600, name="t-rotulo"))
            self.comp(name, Row(name, kids, gap=6 if dot else 4, pad=(2, 8 if small else 10), r=12, fill=c(bg)),
                      props={"Rótulo": "t-rotulo"})

        tones = {"Sucesso": ("emerald-10", "emerald", "Concluído"), "Aviso": ("amber-10", "amber", "Pendente"),
                 "Erro": ("danger-10", "danger", "Falhou"), "Neutro": ("white-05", "muted", "cancelled"),
                 "Destaque": ("accent-10", "accent", "open"), "Roxo": ("purple-10", "purple-400", "Reembolsado")}
        for tone, (bg, fg, label) in tones.items():
            badge(f"Admin/Badge/{tone}", bg, fg, label)
            badge(f"Admin/Badge pequeno/{tone}", bg, fg, label.lower(), small=True)
        badge("Admin/Badge/Papel admin", "accent-10", "accent", "admin", icon="shield-check")
        badge("Admin/Badge/Papel user", "white-05", "muted", "user", icon="shield")
        badge("Admin/Badge/Disponível", "emerald-10", "emerald", "available", dot=True)
        badge("Admin/Badge/Ocupado", "amber-10", "amber", "busy", dot=True)
        badge("Admin/Badge/Offline", "white-05", "muted", "offline", dot=True)
        badge("Admin/Badge/Ação", "white-05", "emerald", "place.create", icon="circle-plus")

        for name, icon, color, label in (("Admin/Status/Ativo", "circle-check", "emerald", "Ativo"),
                                         ("Admin/Status/Bloqueado", "circle-slash", "danger", "Bloqueado")):
            self.comp(name, Row(name, [ic(icon, 14, color), tx(label, 13, color)], gap=6))
        for name, color, label in (("Admin/Status/Sucesso", "emerald", "Sucesso"),
                                   ("Admin/Status/Falha", "danger", "Falha")):
            self.comp(name, Row(name, [Dot(6, c(color)), tx(label, 13, color)], gap=6))

        for name, icon, color in (("Admin/Ação/Ver", "eye", "accent"), ("Admin/Ação/Editar", "pencil", "accent"),
                                  ("Admin/Ação/Apagar", "trash-2", "danger"),
                                  ("Admin/Ação/Membros", "user-plus", "accent")):
            self.comp(name, Box(name, 28, [ic(icon, 16, color)], r=8))
        for name, acts, w in (("Admin/Table/Ações ver", ["Ver"], 80),
                              ("Admin/Table/Ações editar", ["Editar", "Apagar"], 100),
                              ("Admin/Table/Ações gerir", ["Membros", "Editar", "Apagar"], 120)):
            self.comp(name, cell(name, [Use(f"Admin/Ação/{a}", name=f"ac-{a}") for a in acts], gap=4, w=w))

        widths = [w for _, w in USER_COLS]
        self.comp("Admin/Table/Header", Row("Admin/Table/Header", [
            Use("Admin/Table/Header cell", w=w, name=f"th{i}", text={"Rótulo": label or " "})
            for i, (label, w) in enumerate(USER_COLS)
        ], w=CW, fill=c("white-03"), stroke=c("white-06"), sides=(0, 0, 1, 0)))
        self.comp("Admin/Table/Row", Row("Admin/Table/Row", [
            Use("Admin/Table/Cell avatar", w=widths[0], name="c-nome"),
            Use("Admin/Table/Cell", w=widths[1], name="c-email", text={"Texto": "ana.exemplo@exemplo.cv"}),
            Row("célula-papel", [Use("Admin/Badge/Papel user", name="c-papel")], pad=(12, 16), w=widths[2]),
            Row("célula-estado", [Use("Admin/Status/Ativo", name="c-estado")], pad=(12, 16), w=widths[3]),
            Use("Admin/Table/Ações ver", w=widths[4], name="c-acoes"),
        ], w=CW, h=57, stroke=c("white-04"), sides=(0, 0, 1, 0)))

    # ───────── overlays ─────────
    def overlay_components(self):
        self.comp("Admin/Drawer", F("Admin/Drawer", [
            Row("cabeçalho", [st("Novo lugar", "Admin/Título de gaveta", w="fill", name="t-titulo"),
                              Box("fechar", 30, [ic("x", 18, "muted")], r=15)], gap=12, pad=(20, 24), w="fill",
                stroke=c("white-05"), sides=(0, 0, 1, 0)),
            Col("campos", [
                Use("Admin/Input", w="fill", name="f-nome", text={"Rótulo": "Nome", "Valor": "Praia de Santa Mónica"}),
                Use("Admin/Select", w="fill", name="f-ilha", text={"Rótulo": "Ilha", "Valor": "Boa Vista"}),
                Use("Admin/Select", w="fill", name="f-categoria", text={"Rótulo": "Categoria", "Valor": "praia"}),
                Row("coordenadas", [
                    Use("Admin/Input", w=194, name="f-lat", text={"Rótulo": "Latitude", "Valor": "15.9830"}),
                    Use("Admin/Input", w=194, name="f-lon", text={"Rótulo": "Longitude", "Valor": "-22.9120"}),
                ], gap=12, w="fill"),
                Use("Admin/Textarea", w="fill", name="f-descricao", text={
                    "Rótulo": "Descrição",
                    "Valor": "Longa praia de areia clara na costa sul da ilha da Boa Vista (texto de exemplo)."}),
                Use("Admin/Input", w="fill", name="f-imagem",
                    text={"Rótulo": "URL da imagem", "Valor": "https://exemplo.cv/imagens/praia.jpg"}),
                Use("Admin/Input", w="fill", name="f-horario",
                    text={"Rótulo": "Horário de funcionamento (opcional)", "Valor": "08:00 - 18:00"}),
                Use("Admin/Input", w="fill", name="f-preco",
                    text={"Rótulo": "Preço de entrada (opcional)", "Valor": "Grátis"}),
            ], gap=16, pad=24, w="fill", h="fill"),
            Row("rodapé", [
                Use("Admin/Button/Modal secundário", w="fill", name="b-cancelar"),
                Use("Admin/Button/Modal principal", w="fill", name="b-salvar", text={"Rótulo": "Salvar"}),
            ], gap=12, pad=(16, 24), w="fill", stroke=c("white-05"), sides=(1, 0, 0, 0)),
        ], w=448, h=960, fill=c("slate"), stroke=c("white-10"), sides=(0, 0, 0, 1)), props={"Título": "t-titulo"},
            ops=[("set", ["f-horario", "t-valor"], {"fill": paint(c("muted-50"))}),
                 ("set", ["f-preco", "t-valor"], {"fill": paint(c("muted-50"))})])

        self.comp("Admin/Dialog", F("Admin/Dialog", [
            Box("dlg-icone", 40, [ic("triangle-alert", 19, "danger")], fill=c("danger-10"), r=20), Sp(12),
            tx("Apagar lugar", 17, "light", 600, ls=-0.2, w="fill", name="t-titulo"), Sp(8),
            tx('Tem certeza que quer apagar "Deserto de Viana"? Essa ação não pode ser desfeita.', 14, "muted",
               w="fill", name="t-mensagem"), Sp(24),
            Row("botões", [Use("Admin/Button/Modal secundário", w="fill", name="b-cancelar"),
                           Use("Admin/Button/Danger", w="fill", name="b-confirmar")], gap=12, w="fill"),
        ], w=384, pad=24, r=14, fill=c("slate"), stroke=c("white-10"), shadow=ELEVATE),
            props={"Título": "t-titulo", "Mensagem": "t-mensagem"})

        for name, icon, color, msg in (("Admin/Toast/Sucesso", "circle-check", "emerald", "Lugar criado com sucesso"),
                                       ("Admin/Toast/Erro", "circle-alert", "danger", "Falha ao salvar lugar"),
                                       ("Admin/Toast/Info", "info", "accent", "Erro ao carregar detalhes")):
            self.comp(name, Row(name, [
                Rect("barra-lateral", 4, 56, c(color), x=0, y=0, abs=True),
                ic(icon, 18, color),
                tx(msg, 13.5, "light", lh=18.5, w="fill", name="t-mensagem"),
                Box("fechar", 18, [ic("x", 14, "muted")], r=9),
            ], gap=10, pad=(14, 16, 14, 20), w=384, h=56, r=14, fill=c("slate-95"), stroke=c("white-10"),
                shadow=ELEVATE, clip=True, cross="center"), props={"Mensagem": "t-mensagem"})

        def line(label, value, key):
            return Row(f"linha-{key}", [tx(label, 14, "muted"), tx(value, 14, "light", name=f"t-{key}")], gap=4)

        def btn(name, icon, label, fill, fg, r, stroke=None):
            return Row(name, [ic(icon, 15, fg), tx(label, 14, fg)], gap=6, main="center", w="fill", h=44, r=r,
                       fill=c(fill) if fill else None, stroke=c(stroke) if stroke else None)

        self.comp("Admin/Modal de detalhe", F("Admin/Modal de detalhe", [
            Box("fechar", 28, [ic("x", 16, "muted")], r=14, x=340, y=16, abs=True),
            Box("avatar", 48, [tx("AE", 15, "accent", 600, name="t-iniciais")], fill=c("accent-10"), r=24), Sp(12),
            st("Ana Exemplo", "Admin/Título de modal", name="t-nome"),
            st("ana.exemplo@exemplo.cv", "Admin/Pequeno", "muted", name="t-email"), Sp(16),
            Col("dados", [line("Papel:", "user", "papel"), line("Status:", "Ativo", "estado"),
                          line("Plano:", "premium", "plano"), line("Cadastro:", "12/03/2026", "cadastro")], gap=6),
            Sp(20),
            Row("botões", [btn("b-papel", "shield-check", "Tornar admin", None, "muted", 18, "white-10"),
                           btn("b-bloquear", "lock", "Bloquear", "danger", "white", 22)], gap=12, w="fill"),
        ], w=384, pad=24, r=14, fill=c("slate"), stroke=c("white-10")),
            props={"Iniciais": "t-iniciais", "Nome": "t-nome", "Email": "t-email"})

    # ───────── autenticação ─────────
    def auth_components(self):
        self.comp("Admin/Auth/Campo escuro", Row("Admin/Auth/Campo escuro", [
            Box("campo-ic", 16, [ic("mail", 16, "muted")]),
            tx("user@example.com", 15, "muted-40", w="fill", name="t-valor"),
            Box("campo-olho", 16, [ic("eye", 16, "muted")]),
        ], gap=10, pad=(0, 14), w=360, h=49, r=18, fill=c("white-05"), stroke=c("white-10")),
            props={"Valor": "t-valor"}, ops=[("set", ["campo-olho"], {"visible": False})])
        self.comp("Admin/Auth/Botão", Row("Admin/Auth/Botão", [
            Box("btn-ic", 16, [ic("log-in", 16, "white")]), tx("Entrar", 15, "white", 600, name="t-rotulo"),
        ], gap=8, main="center", w=360, h=44, r=18, fill=c("accent")), props={"Rótulo": "t-rotulo"})

        def apple(name, kids):
            return F(name, [Box("campo-ic", 16, [ic("mail", 16, "apple-cinza")], x=16, y=22), *kids,
                            Box("campo-olho", 32, [ic("eye", 16, "apple-cinza")], r=16, x=360, y=14)],
                     free=True, w=400, h=60, r=26, fill=c("white"), stroke="#0066CC1F", sw=1.5)

        self.comp("Admin/Auth/Campo flutuante vazio", apple("Admin/Auth/Campo flutuante vazio", [
            tx("Email", 17, "apple-cinza", name="t-rotulo", x=44, y=17),
        ]), props={"Rótulo": "t-rotulo"}, ops=[("set", ["campo-olho"], {"visible": False})])
        self.comp("Admin/Auth/Campo flutuante preenchido", apple("Admin/Auth/Campo flutuante preenchido", [
            tx("Email", 11, "apple-cinza", name="t-rotulo", x=44, y=10),
            tx("admin@exemplo.cv", 17, "apple-tinta", name="t-valor", x=44, y=27),
        ]), props={"Rótulo": "t-rotulo", "Valor": "t-valor"}, ops=[("set", ["campo-olho"], {"visible": False})])
        self.comp("Admin/Auth/Botão Apple", Row("Admin/Auth/Botão Apple", [
            Box("btn-ic", 16, [ic("send-horizontal", 16, "white")]),
            tx("Enviar código", 17, "white", name="t-rotulo"),
        ], gap=8, main="center", w=400, h=50, r=25,
            fill=Grad("#004C99", "#0066CC", "#0077E6", start=(0, 0), end=(1, 1)),
            shadow=(0, 6, 16, "#0066CC4D")), props={"Rótulo": "t-rotulo"})

    # ═════════════════════════ blocos de página ═════════════════════════
    def header(self, title, sub, icon, ops, actions=None):
        ops.append(("icon", ["cab-pagina", "ph-icone"], icon, "accent", 20))
        head = Use("Admin/Page header", name="cab-pagina", text={"Título": title, "Subtítulo": sub})
        if not actions:
            return head
        return Row("Cabeçalho da página", [head, Fill(), Row("ações-pagina", actions, gap=8)], gap=12, w="fill")

    def primary(self, label):
        return Use("Admin/Button/Primary", name="b-novo", text={"Rótulo": label})

    def search(self, placeholder):
        return Use("Admin/Search", name="pesquisa-tabela", text={"Placeholder": placeholder})

    def select(self, label, i=0):
        return Use("Admin/Filter select", name=f"filtro-{i}", text={"Valor": label})

    def table(self, cols, rows, pagination=None, width=CW, name="Tabela"):
        """cols = [(cabeçalho, largura)]; rows = [[célula, ...]] com célula = (tipo, args...)."""
        head = []
        for i, (label, w) in enumerate(cols):
            head.append(Use("Admin/Table/Header cell", w=w, name=f"th{i}", text={"Rótulo": label or " "}))
        kids = [Row("Admin table header", head, w="fill", fill=c("white-03"), stroke=c("white-06"),
                    sides=(0, 0, 1, 0))]
        ops = self._table_ops
        for r, row in enumerate(rows):
            cells = []
            for i, (spec, (_, w)) in enumerate(zip(row, cols)):
                cells.append(self.cell(spec, w, f"{name[:3]}-r{r}c{i};", ops))
            last = r == len(rows) - 1 and not pagination
            kids.append(Row(f"Linha {r+1}", cells, w="fill", h=57 if any(
                x[0] in ("avatar", "lugar", "guia") for x in row) else 53,
                stroke=None if last else c("white-04"), sides=(0, 0, 1, 0)))
        if pagination:
            kids.append(self.pagination(*pagination, ops))
        return self.table_box(name, kids, width)

    def pagination(self, label, prev_disabled, ops):
        ops.append(("set", ["pag-anterior"], {"opacity": 0.3 if prev_disabled else 1}))
        return Row("Paginação", [
            tx(label, 13, "muted"), Fill(),
            Use("Admin/Button/Paginação", name="pag-anterior", text={"Rótulo": "Anterior"}),
            Use("Admin/Button/Paginação", name="pag-proxima", text={"Rótulo": "Próxima"}),
        ], gap=8, pad=(14, 16), w="fill", stroke=c("white-06"), sides=(1, 0, 0, 0))

    def table_box(self, name, kids, width=CW):
        return F(name, kids, w=width, fill=c("slate"), stroke=c("white-06"), r=14, shadow=CARD_SHADOW, clip=True)

    def cell(self, spec, w, key, ops):
        kind, *a = spec
        simple = {"text": "Admin/Table/Cell", "muted": "Admin/Table/Cell muted", "strong": "Admin/Table/Cell forte"}
        if kind in simple:
            return Use(simple[kind], w=w, name=key, text={"Texto": a[0]})
        if kind == "avatar":
            return Use("Admin/Table/Cell avatar", w=w, name=key, text={"Iniciais": initials(a[0]), "Nome": a[0]})
        if kind == "person":
            return Use("Admin/Table/Cell pessoa", w=w, name=key, text={"Nome": a[0], "Email": mail(a[0])})
        if kind == "lugar":
            tones = [("#38BDF8", "#0F766E"), ("#F59E0B", "#7C2D12"), ("#22D3EE", "#1D4ED8"), ("#A3E635", "#166534")]
            g = tones[a[1] % 4]
            ops.append(("set", [key, "miniatura"], {"fills": [Grad(*g, start=(0, 0), end=(1, 1))]}))
            return Use("Admin/Table/Cell lugar", w=w, name=key, text={"Nome": a[0]})
        if kind == "guia":
            return Use("Admin/Table/Cell guia", w=w, name=key, text={"Nome": a[0]})
        if kind == "icon":  # (texto, ícone, cor do ícone, cor do texto)
            ops.append(("icon", [key, "cel-icone"], a[1], a[2], 15))
            if len(a) > 3:
                ops.append(("set", [key, "t-texto"], {"fill": paint(c(a[3]))}))
            return Use("Admin/Table/Cell ícone", w=w, name=key, text={"Texto": a[0]})
        wrap = lambda kids: Row("célula", kids, pad=(12, 16), w=w, gap=6)
        if kind == "badge":  # (tom, rótulo)
            return wrap([Use(f"Admin/Badge/{a[0]}", name=key, text={"Rótulo": a[1]})])
        if kind == "action_badge":  # (ação, ícone, cor)
            ops.append(("set", [key, "#vector"], {"stroke": paint(c(a[2]))}))
            ops.append(("set", [key, "t-rotulo"], {"fill": paint(c(a[2]))}))
            if a[1] != "circle-plus":
                ops.append(("icon", [key], a[1], a[2], 13))
            return wrap([Use("Admin/Badge/Ação", name=key, text={"Rótulo": a[0]})])
        if kind == "comp":
            return wrap([Use(a[0], name=key)])
        if kind == "actions":
            return Use(f"Admin/Table/Ações {a[0]}", w=w, name=key)
        if kind == "raw":
            return wrap(a[0])
        raise ValueError(kind)

    def chart_card(self, title, sub, body, w, h=None, name="cartão-grafico"):
        return Card(name, [Use("Admin/Chart card header", w="fill", name=f"{name}-cab",
                               text={"Título": title, "Subtítulo": sub}), Sp(20), *body], w=w, h=h)

    def card_header(self, key, title, sub, icon, ops):
        ops.append(("icon", [key, "cab-icone"], icon, "muted", 16))
        return Use("Admin/Card header", w="fill", name=key, text={"Título": title, "Subtítulo": sub})

    def kpi(self, ops, label, value, icon, accent, change=None, spark=False, w=176, key=None):
        key = key or f"kpi[{label}]"
        bg, fg = TINTS[accent]
        text = {"Rótulo": label, "Valor": value}
        ops.append(("set", [key, "kpi-icone"], {"fill": c(bg)}))
        ops.append(("icon", [key, "kpi-icone"], icon, fg, 18))
        if change:
            val, direction = change
            text["Variação"] = val
            col = {"up": "emerald", "down": "danger", "flat": "muted"}[direction]
            ops.append(("set", [key, "kpi-mudanca"], {"fill": c("white-06" if direction == "flat" else col + "-10")}))
            ops.append(("set", [key, "t-variacao"], {"fill": paint(c(col))}))
            if direction == "flat":
                ops.append(("set", [key, "kpi-mud-ic"], {"visible": False}))
            elif direction == "down":
                ops.append(("icon", [key, "kpi-mud-ic"], "trending-down", col, 10, 2.5))
        else:
            ops.append(("set", [key, "kpi-mudanca"], {"visible": False}))
        if spark and w != 176:  # as instâncias não reescalam o vetor sozinhas
            for layer in ("spark-linha", "spark-area"):
                ops.append(("set", [key, layer], {"width": w - 40}))
        if spark and accent != "accent":
            hexa = {"purple": "#8B5CF6"}.get(accent, "#3B82F6")
            ops.append(("set", [key, "spark-linha"], {"stroke": hexa}))
            ops.append(("set", [key, "spark-area"], {"fills": [Grad(hexa + "4D", hexa + "00")]}))
        return Use("Admin/KPI card tendência" if spark else "Admin/KPI card", w=w, name=key, text=text)

    def stat(self, ops, label, value, icon, tint, w):
        key = f"stat[{label}]"
        bg, fg = TINTS[tint]
        ops.append(("set", [key, "stat-icone"], {"fill": c(bg)}))
        ops.append(("icon", [key, "stat-icone"], icon, fg, 18))
        return Use("Admin/Stat card", w=w, name=key, text={"Rótulo": label, "Valor": value})

    def chip(self, ops, label, value, w, icon=None, hint=None, trend=None, key=None):
        key = key or f"chip[{label}]"
        text = {"Rótulo": label, "Valor": value}
        if icon:
            ops.append(("icon", [key, "chip-ic"], icon, "muted", 12))
        else:
            ops.append(("set", [key, "chip-ic"], {"visible": False}))
        if hint:
            text["Dica"] = hint
        else:
            ops.append(("set", [key, "chip-dica"], {"visible": False}))
        if trend:
            text["Tendência"] = trend
            ops.append(("set", [key, "chip-tendencia"], {"visible": True}))
            if trend.startswith("0"):
                ops.append(("icon", [key, "chip-tend-ic"], "minus", "muted", 12, 2.5))
                ops.append(("set", [key, "t-tendencia"], {"fill": paint(c("muted"))}))
        return Use("Admin/Metric chip", w=w, name=key, text=text)

    def top_list(self, ops, key, title, icon, rows, unit, w=556):
        kids = []
        medal = ["#FFD700", "#C0C0C0", "#CD7F32"]
        for i, row in enumerate(rows):
            label, value, sub = (list(row) + [None])[:3]
            k = f"{key}-linha{i};"
            text = {"Posição": str(i + 1), "Nome": label, "Valor": value, "Unidade": unit}
            if sub:
                text["Subtítulo"] = sub
            else:
                ops.append(("set", [k, "linha-sub"], {"visible": False}))
            if i < 3:
                ops.append(("set", [k, "t-posicao"], {"visible": False}))
                ops.append(("set", [k, "medalha", "#vector"], {"fill": medal[i], "stroke": None}))
            else:
                ops.append(("set", [k, "medalha"], {"visible": False}))
            kids.append(Use("Admin/Top list linha", w="fill", name=k, text=text))
        return Card(f"Top · {title}", [
            Row("titulo", [ic(icon, 16, "muted"), st(title, "Admin/Título de cartão")], gap=8),
            Sp(16), Col("linhas", kids, gap=8, w="fill"),
        ], w=w)

    # ═════════════════════════ shell ═════════════════════════
    def shell(self, name, active, title, crumb, content, ops, collapsed=False):
        sidebar = "Admin/Sidebar recolhida" if collapsed else "Admin/Sidebar"
        side_w = 64 if collapsed else 256
        for item in active:
            key = f"nav[{item}]"
            ops.append(("set", ["sidebar", key], {"fills": [Grad(
                "#3B82F633", "#3B82F614", "#3B82F600", start=(0, .5), end=(1, .5))]}))
            ops.append(("set", ["sidebar", key, "nav-indicador"], {"visible": True}))
            ops.append(("set", ["sidebar", key, "nav-ic", "#vector"],
                        {"stroke": paint(c("accent")), "strokeWeight": 1.77,
                         "effects": [{"type": "dropShadow", "color": "#3B82F680", "offset": [0, 0], "radius": 8}]}))
            if not collapsed:
                ops.append(("set", ["sidebar", key, "t-rotulo"], {"fill": paint(c("white"))}))
        if crumb is None:
            ops.append(("set", ["topbar", "migalhas"], {"visible": False}))
        return F(name, [
            Use(sidebar, name="sidebar"),
            Col("Principal", [
                Use("Admin/Top bar", name="topbar", w="fill",
                    text={"Título": title, "Migalha": crumb or "Dashboard"}),
                Col("Conteúdo", content, pad=(32, 24), w="fill"),
            ], w=1440 - side_w),
        ], row=True, w=1440, fill=c("deep"), clip=True)

    def frame(self, spec, x, y, min_h=None, stretch=False):
        """Cria um ecrã (nó, ops) e devolve (id, largura, altura)."""
        node, ops = spec
        rid = self.s.render(node, x, y)
        if min_h:
            self.s.cmd("node.set", {"ids": [rid], "props": {"minHeight": min_h}})
        self.apply(rid, ops)
        w, h = self.size(rid)
        if stretch:
            # a sidebar acompanha a altura do ecrã (com altura fixa o motor de layout resolve-a bem)
            self.s.cmd("node.set", {"ids": self.find(rid, "sidebar")[:1], "props": {"height": h}})
        return rid, w, h

    def page_spec(self, name, active, title, crumb, builder, collapsed=False):
        ops = []
        self._table_ops = ops
        content = builder(ops)
        return self.shell(name, active, title, crumb, content, ops, collapsed), ops

    # ═════════════════════════ páginas ═════════════════════════
    def p_dashboard(self, ops):
        pill = Row("ao-vivo", [Dot(6, c("emerald")), tx("Ao vivo", 11, "emerald", 600)], gap=6, pad=(4, 10), r=13,
                   fill=c("emerald-10"))
        hero = Row("Cabeçalho do dashboard", [
            F("brilho-azul", free=True, w=192, h=192, r=96, fill="#3B82F60D", blur=64, x=1024, y=-80, abs=True),
            F("brilho-verde", free=True, w=160, h=160, r=80, fill="#10B9810A", blur=64, x=-40, y=40, abs=True),
            Box("dash-icone", 48, [ic("layout-dashboard", 22, "accent")], r=12, stroke=c("white-08"),
                fill=Grad("#3B82F640", "#3B82F60D", start=(0, 0), end=(1, 1)), shadow=(0, 0, 20, "#3B82F626")),
            Col("titulos", [Row("linha", [st("Dashboard", "Admin/Título dashboard"), pill], gap=10), Sp(2),
                            st("Visão geral do sistema Krioltur", "Admin/Pequeno", "muted-70")]),
            Fill(),
            Row("meta", [
                Row("data", [ic("calendar", 11, "muted-40"), tx("30 de novembro de 2026", 11, "muted-40")], gap=6),
                Rect("separador", 1, 12, c("white-06")),
                Row("hora", [ic("clock", 11, "muted-40"), tx("Atualizado às 14:32", 11, "muted-40")], gap=6),
            ], gap=12),
        ], gap=16, pad=24, w=CW, r=14, fill=c("slate-40"), stroke=c("white-06"), shadow=CARD_SHADOW, clip=True)
        ops.append(("icon", ["dash-icone"], "layout-dashboard", "accent", 22, 1.5))
        kpis = Row("KPIs", [
            self.kpi(ops, "Usuários", "248", "users", "accent", ("+8.2%", "up"), spark=True),
            self.kpi(ops, "Guias", "14", "compass", "emerald", ("+7.7%", "up")),
            self.kpi(ops, "Lugares", "26", "map-pin", "amber", ("0%", "flat")),
            self.kpi(ops, "Receita", "936 CVE", "dollar-sign", "accent", ("-2.1%", "down")),
            self.kpi(ops, "Cadastros (30d)", "63", "activity", "purple", ("+19%", "up"), spark=True),
            self.kpi(ops, "Assinaturas", "31", "shopping-cart", "teal"),
        ], gap=16, cross="min", w=CW)

        labels = [f"{m}/{'25' if m == 'Dez' else '26'}" for m in MONTHS]
        rev = Card("Receita", [
            self.card_header("cab-receita", "Receita", "Evolução da receita mensal (assinaturas)", "dollar-sign", ops),
            Sp(24), area_chart(700, 256, REVENUE, labels, "#3B82F6"),
        ], w=749, h=380)
        growth = Card("Crescimento", [
            self.card_header("cab-cresc", "Crescimento", "Novos cadastros (30d)", "trending-up", ops), Sp(16),
            Row("total", [tx("63", 32, "light", 700, ls=-0.5), tx("+19%", 13, "emerald", 600)], gap=8,
                cross="baseline"),
            Sp(8),
            area_chart(314, 192, SIGNUPS, [f"{i+1}/11" for i in range(30)], "#10B981", yaxis=False, right_m=6,
                       sw=2, label_idx=[0, 10, 20, 29]),
            Sp(10),
            Row("resumo", [tx("Média: 2.1/dia", 11, "muted"), tx("Melhor: 5", 11, "muted")], gap=16),
        ], w=363, h=380)

        islands = [("Santiago", 7), ("Sal", 6), ("Santo Antão", 4), ("Boa Vista", 3), ("São Vicente", 3),
                   ("Brava", 1), ("Fogo", 1), ("São Nicolau", 1)]
        bars = []
        for isl, n in islands:
            pct = round(n / 26 * 100)
            bars.append(Col(isl, [
                Row("texto", [tx(isl, 13, "light"), Fill(), tx(f"{n} lugares", 12, "muted")], w="fill"), Sp(6),
                Row("barra", [Rect("progresso", round(506 * pct / 100), 6, c("accent"), r=3)], w="fill", h=6, r=3,
                    fill=c("white-05"), clip=True),
            ], w="fill"))
        by_island = Card("Pontos turísticos por ilha", [
            self.card_header("cab-ilha", "Pontos turísticos por ilha", "Distribuição do conteúdo cadastrado", "globe", ops),
            Sp(16), Col("barras", bars, gap=12, w="fill"),
        ], w=556, h=446)
        cats = [("Natureza", 9), ("Praia", 7), ("Cultura", 5), ("Historia", 3), ("Montanha", 2)]
        legend = [Row(n, [Dot(8, PALETTE[i]), tx(n, 13, "muted", w="fill"), tx(str(v), 13, "light", 600)], gap=10,
                      w="fill") for i, (n, v) in enumerate(cats)]
        by_cat = Card("Lugares por categoria", [
            self.card_header("cab-cat", "Lugares por categoria", "Distribuição do conteúdo cadastrado", "chart-column", ops),
            Sp(8), Row("conteúdo", [donut(176, [v for _, v in cats], PALETTE[:5]),
                                    Col("legenda", legend, gap=10, w="fill")], gap=24, w="fill"),
        ], w=556, h=446)

        def head_row(labels_w):
            return Row("cabeçalho-colunas", [Row("th", [tx(l.upper(), 11, "muted", 600, ls=0.28)], pad=(12, 24), w=w)
                                             for l, w in labels_w], w="fill", stroke=c("white-05"),
                       sides=(0, 0, 1, 0))

        cols = [("Usuário", 265), ("Valor", 150), ("Data", 170), ("Status", 162)]
        tones = {"concluído": "Sucesso", "pendente": "Aviso", "falhou": "Erro", "reembolsado": "Neutro"}
        pays = [("Ana Exemplo", "39", "30/11/2026", "concluído"), ("Bruno Amostra", "79", "29/11/2026", "concluído"),
                ("Carla Modelo", "39", "28/11/2026", "pendente"), ("Daniel Teste", "39", "27/11/2026", "concluído"),
                ("Elisa Exemplo", "79", "26/11/2026", "falhou"), ("Fábio Amostra", "39", "25/11/2026", "concluído"),
                ("Gina Modelo", "39", "23/11/2026", "reembolsado"), ("Hélder Teste", "79", "22/11/2026", "concluído")]
        rows = []
        for i, (who, val, date, status) in enumerate(pays):
            rows.append(Row(f"transação {i+1}", [
                Row("u", [tx(who, 13)], pad=(0, 24), w=265), Row("v", [tx(f"{val} CVE", 13)], pad=(0, 24), w=150),
                Row("d", [tx(date, 13, "muted")], pad=(0, 24), w=170),
                Row("s", [Use(f"Admin/Badge pequeno/{tones[status]}", name=f"tr-badge{i};",
                              text={"Rótulo": status})], pad=(0, 24), w=162),
            ], w="fill", h=45, stroke=None if i == 7 else c("white-05"), sides=(0, 0, 1, 0)))

        def section_head(t, sub):
            return Col("cabeçalho", [st(t, "Admin/Título de cartão"), st(sub, "Admin/Legenda", "muted")],
                       pad=(16, 24), w="fill", stroke=c("white-05"), sides=(0, 0, 1, 0))

        trans = Card("Transações Recentes", [
            section_head("Transações Recentes", "Últimos pagamentos registrados"), head_row(cols), *rows,
        ], w=749, h=474, pad=0, clip=True)
        acts = [("Lugar criado", "Admin Exemplo", "há 12 min", "circle-plus", "emerald"),
                ("Guia atualizado", "Admin Exemplo", "há 2 h", "pencil", "amber"),
                ("Usuário bloqueado/desbloqueado", "Equipa Exemplo", "há 5 h", "lock", "danger"),
                ("Lugar atualizado", "Admin Exemplo", "há 1 d", "pencil", "amber"),
                ("Guia removido", "Equipa Exemplo", "há 2 d", "trash-2", "danger"),
                ("Usuário atualizado", "Admin Exemplo", "há 3 d", "pencil", "amber")]
        feed = []
        for i, (t, who, ago, icon, col) in enumerate(acts):
            k = f"ativ{i};"
            ops.append(("set", [k, "ativ-icone"], {"fill": c(col + "-10")}))
            ops.append(("icon", [k, "ativ-icone"], icon, col, 14))
            if i == len(acts) - 1:
                ops.append(("set", [k], {"strokes": []}))
            feed.append(Use("Admin/Atividade", w="fill", name=k, text={"Título": t, "Meta": f"{who}  •  {ago}"}))
        activity = Card("Atividade", [section_head("Atividade", "Últimas ações administrativas"), *feed],
                        w=363, h=474, pad=0, clip=True)
        return [hero, Sp(32), kpis, Sp(24), Row("gráficos 1", [rev, growth], gap=24, cross="min"), Sp(24),
                Row("gráficos 2", [by_island, by_cat], gap=24, cross="min"), Sp(24),
                Row("gestão", [trans, activity], gap=24, cross="min")]

    def p_analytics(self, ops):
        head = self.header("Analytics", "Métricas de envolvimento e crescimento", "chart-column", ops)
        kpis = Row("KPIs", [
            self.kpi(ops, "Utilizadores Ativos (DAU)", "42", "users", "accent", ("+8.2%", "up"), w=272),
            self.kpi(ops, "Total de Logins", "1284", "log-in", "emerald", w=272),
            self.kpi(ops, "Avaliações", "187", "star", "amber", w=272),
            self.kpi(ops, "Conversas Chat", "96", "message-square", "purple", w=272),
        ], gap=16, w=CW)
        chart = self.chart_card("Crescimento", "Total de utilizadores, lugares e guias", [
            area_chart(700, 256, [248, 26, 14], ["Utilizadores", "Lugares", "Guias"], "#3B82F6", fill_a=0.15,
                       dots=True, right_m=24),
        ], 749, 410, "analise")
        chips = [self.chip(ops, "Utilizadores", "248", 313, trend="+8.2%"),
                 self.chip(ops, "Lugares", "26", 313, trend="0%"),
                 self.chip(ops, "Guias", "14", 313, trend="+7.7%")]
        weekly = self.chart_card("Crescimento Semanal", "Variação WoW", [Col("chips", chips, gap=12, w="fill")],
                                 363, 410, "semanal")
        return [head, Sp(32), kpis, Sp(24), Row("gráficos", [chart, weekly], gap=24, cross="min")]

    def p_overview(self, ops):
        head = self.header("Overview", "Visão geral do sistema e conteúdo", "layout-list", ops)
        data = [("Utilizadores", "248", "users", "accent"), ("Lugares", "26", "map-pin", "emerald"),
                ("Guias", "14", "compass", "amber"), ("Avaliações", "187", "star", "purple"),
                ("Likes", "4312", "heart", "danger"), ("Receita", "93 600 CVE", "dollar-sign", "accent"),
                ("Subscrições Ativas", "31", "repeat", "teal"), ("Conversas", "96", "message-square", "purple")]
        rows = [Row(f"KPIs {j+1}", [self.kpi(ops, a, b, i, t, w=272) for a, b, i, t in data[j * 4:j * 4 + 4]], gap=16,
                    w=CW) for j in range(2)]
        pairs = [
            Row("listas 1", [
                self.top_list(ops, "ilhas", "Lugares por Ilha", "map-pin",
                              [("Santiago", "7"), ("Sal", "6"), ("Santo Antão", "4"), ("Boa Vista", "3"),
                               ("São Vicente", "3")], "lugares"),
                self.top_list(ops, "categorias", "Lugares por Categoria", "map-pin",
                              [("natureza", "9"), ("praia", "7"), ("cultura", "5"), ("historia", "3"),
                               ("montanha", "2")], "lugares"),
            ], gap=24, cross="min"),
            Row("listas 2", [
                self.top_list(ops, "melhores", "Melhores Avaliações", "star",
                              [("Pico do Fogo", "4,9", "212 avaliações"), ("Ponta do Sol", "4,9", "134 avaliações"),
                               ("Fajã de Água", "4,9", "61 avaliações"), ("Cidade Velha", "4,8", "148 avaliações"),
                               ("Praia de Chaves", "4,8", "175 avaliações")], "estrelas"),
                self.top_list(ops, "guiasilha", "Guias por Ilha", "compass",
                              [("Santiago", "4"), ("Sal", "3"), ("Santo Antão", "3"), ("São Vicente", "2"),
                               ("Fogo", "2")], "guias"),
            ], gap=24, cross="min"),
            Row("listas 3", [
                self.top_list(ops, "topguias", "Top Guias", "compass",
                              [("Ana Exemplo", "4,9", "58 tours"), ("Bruno Amostra", "4,8", "47 tours"),
                               ("Carla Modelo", "4,8", "39 tours"), ("Daniel Teste", "4,7", "31 tours")],
                              "classificação"),
            ], gap=24, cross="min"),
        ]
        out = [head, Sp(32), rows[0], Sp(16), rows[1]]
        for p in pairs:
            out += [Sp(24), p]
        return out

    def p_revenue(self, ops):
        head = Row("Cabeçalho da página", [
            Col("titulos", [
                Row("linha", [st("Receita", "Admin/Título de página"),
                              Row("mrr", [tx("936 CVE/mês", 11, "emerald", 600)], pad=(2, 10), r=12,
                                  fill=c("emerald-10"))], gap=10),
                Sp(4), st("Análise de receitas, assinaturas e métricas financeiras", "Admin/Corpo", "muted"),
            ]),
            Fill(),
            Row("intervalo", [ic("calendar", 15, "muted"), Use("Admin/Date input", name="de"),
                              tx("—", 13, "muted"), Use("Admin/Date input", name="ate")], gap=8),
            Use("Admin/Button/Outline", name="b-atualizar", text={"Rótulo": "Atualizar"}),
        ], gap=12, cross="min", w=CW)
        ops.append(("icon", ["b-atualizar", "btn-ic"], "refresh-cw", "muted", 14))
        ops.append(("set", ["b-atualizar"], {"height": 36, "fill": c("slate")}))
        stats = Row("Estatísticas", [
            self.stat(ops, "Receita Recorrente (MRR)", "936 CVE", "wallet", "accent", 176),
            self.stat(ops, "Assinaturas ativas", "31", "credit-card", "emerald", 176),
            self.stat(ops, "Total assinaturas", "211", "users", "accent", 176),
            self.stat(ops, "Churn rate", "4.2%", "trending-down", "teal", 176),
            self.stat(ops, "Canceladas/expiradas", "9", "trending-down", "amber", 176),
            self.stat(ops, "ARPU", "39 CVE", "chart-column", "purple", 176),
        ], gap=16, cross="min", w=CW)
        chips = Row("Indicadores", [
            self.chip(ops, "Próximos 7 dias", "2", 272, "calendar", "assinaturas a expirar"),
            self.chip(ops, "Próximos 30 dias", "6", 272, "clock", "assinaturas a expirar"),
            self.chip(ops, "Receita projetada (anual)", "11 232 CVE", 272, "trending-up"),
            self.chip(ops, "Receita por usuário", "39 CVE", 272, "users"),
        ], gap=16, cross="min", w=CW)
        g = {"tick_color": "#7A7A7A", "grid": "#F0F0F0"}
        c1 = self.chart_card("Receita mensal", "Evolução da receita nos últimos 12 meses", [
            area_chart(506, 224, REVENUE, MONTHS, "#34C759", fill_a=0.15, top=8, **g),
        ], 556, name="receita-mensal")
        active = [6, 7, 9, 9, 12, 15, 17, 20, 22, 17, 20, 23]
        expired = [1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 0]
        cancel = [1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 0]
        c2 = self.chart_card("Churn por mês", "Status das assinaturas criadas nos últimos 12 meses", [
            bar_chart(506, 224, [active, expired, cancel], MONTHS, ["#34C759", "#FF9500", "#FF3B30"], radius=3,
                      maxbar=24, line=(active, "#0066CC"), **g),
        ], 556, name="churn")
        plans = []
        for n, v, col in (("Free", 180, "#7A7A7A"), ("Premium", 24, "#0066CC"), ("Guide Pro", 7, "#34C759")):
            pct = round(v / 211 * 100)
            plans.append(Col(n, [
                Row("texto", [Dot(12, col), tx(n, 14, "light", 600), Fill(), tx(str(v), 14, "light", 600),
                              tx(f"{pct}%", 12, "muted")], gap=8, w="fill"), Sp(8),
                Row("barra", [Rect("progresso", max(4, round(506 * pct / 100)), 8, col, r=4)], w="fill", h=8, r=4,
                    fill=c("white-05"), clip=True),
            ], w="fill"))
        plans.append(Row("total", [tx("Total", 13, "muted"), Fill(), tx("211", 16, "light", 600)], pad=(12, 0, 0, 0),
                         w="fill", stroke=c("white-10"), sides=(1, 0, 0, 0)))
        subs = [("Ana Exemplo", "Premium", "02/12/2026", "39 CVE", True),
                ("Bruno Amostra", "Guide Pro", "05/12/2026", "79 CVE", True),
                ("Carla Modelo", "Premium", "11/12/2026", "39 CVE", False),
                ("Daniel Teste", "Premium", "16/12/2026", "39 CVE", False),
                ("Elisa Exemplo", "Guide Pro", "22/12/2026", "79 CVE", False),
                ("Fábio Amostra", "Premium", "28/12/2026", "39 CVE", False)]
        items = []
        for who, plan, date, price, urgent in subs:
            items.append(Row(who, [
                Col("textos", [tx(who, 13, "light", 600), tx(f"{plan}  •  {date}", 11, "muted")], w="fill"),
                Col("valor", [tx(price, 14, "light", 600), tx("Urgente", 10, "danger", 600) if urgent else None],
                    cross="max"),
            ], gap=12, pad=(10, 14), w="fill", r=12, stroke=c("danger-20" if urgent else "white-10"),
                fill=c("danger-05") if urgent else None))
        c3 = self.chart_card("Distribuição de planos", "Assinantes por tipo de plano",
                             [Sp(8), Col("planos", plans, gap=16, w="fill")], 556, name="planos")
        c4 = self.chart_card("Assinaturas a expirar", "Próximos 30 dias", [Col("lista", items, gap=6, w="fill")], 556,
                             name="expirar")
        c5 = self.chart_card("Assinaturas por mês", "Quantidade de novas assinaturas criadas", [
            bar_chart(1086, 224, [NEW_SUBS], MONTHS, [Grad("#3B82F6D9", "#3B82F64D")], radius=3, maxbar=28, **g),
        ], CW, name="por-mes")
        return [head, Sp(32), stats, Sp(20), chips, Sp(32), Row("gráficos 1", [c1, c2], gap=24, cross="min"), Sp(24),
                Row("gráficos 2", [c3, c4], gap=24, cross="min"), Sp(24), c5]

    def users_rows(self):
        out = []
        for i, p in enumerate(PEOPLE):
            blocked = i in (6, 15)
            admin = i in (0, 11)
            plan = ["premium", "free", "free", "guide_pro", "free", "—"][i % 6]
            date = f"{(i * 7) % 27 + 1:02d}/{11 - i // 3:02d}/2026"
            out.append((p, mail(p), "admin" if admin else "user", blocked, plan, date))
        return out

    def p_users(self, ops):
        head = self.header("Usuários", "248 contas cadastradas", "users", ops)
        rows = [Use("Admin/Table/Header", name="cabecalho-tabela")]
        for i, (n, e, role, blocked, _, _) in enumerate(self.users_rows()):
            k = f"linha{i};"
            rows.append(Use("Admin/Table/Row", name=k))
            ops.append(("props", [k, "c-nome"], {"Iniciais": initials(n), "Nome": n}))
            ops.append(("props", [k, "c-email"], {"Texto": e}))
            if role == "admin":
                ops.append(("swap", [k, "c-papel"], "Admin/Badge/Papel admin"))
                ops.append(("props", [k, "c-papel"], {"Rótulo": "admin"}))  # a troca conserva o texto anterior
            if blocked:
                ops.append(("swap", [k, "c-estado"], "Admin/Status/Bloqueado"))
        rows.append(self.pagination("1–20 de 248", True, ops))
        return [head, Sp(24), self.search("Buscar por nome ou email..."), Sp(20), self.table_box("Tabela", rows)]

    def p_customers(self, ops):
        head = self.header("Clientes", "248 contas registadas", "circle-user", ops)
        cols = [("Nome", 232), ("Email", 270), ("Tipo", 124), ("Status", 140), ("Plano", 140), ("Cadastro", 150),
                ("", 80)]
        # no código a coluna "Tipo" usa sempre o selo neutro com o ícone Shield, seja qual for o papel
        rows = [[("avatar", n), ("text", e), ("raw", [Use("Admin/Badge/Papel user", name=f"tipo{i};",
                                                         text={"Rótulo": r})]),
                 ("comp", f"Admin/Status/{'Bloqueado' if b else 'Ativo'}"), ("muted", plan), ("muted", date),
                 ("actions", "ver")] for i, (n, e, r, b, plan, date) in enumerate(self.users_rows())]
        return [head, Sp(24), self.search("Buscar por nome ou email..."), Sp(20),
                self.table(cols, rows, pagination=("1–20 de 248", True))]

    def p_places(self, ops):
        head = self.header("Lugares", "12 pontos turísticos", "map-pin", ops, [self.primary("Novo lugar")])
        cats = {"praia": "waves", "montanha": "mountain", "historia": "landmark", "cultura": "palette",
                "natureza": "leaf"}
        data = [("Cidade Velha", "Santiago", "historia", "4.8", "1245"),
                ("Pico do Fogo", "Fogo", "montanha", "4.9", "2103"),
                ("Praia de Santa Maria", "Sal", "praia", "4.7", "3421"),
                ("Salinas de Pedra de Lume", "Sal", "natureza", "4.6", "1876"),
                ("Mercado de Assomada", "Santiago", "cultura", "4.5", "892"),
                ("Praia de Chaves", "Boa Vista", "praia", "4.8", "2654"),
                ("Mindelo - Baía de São Vicente", "São Vicente", "cultura", "4.7", "1567"),
                ("Ponta do Sol", "Santo Antão", "natureza", "4.9", "1234"),
                ("Deserto de Viana", "Boa Vista", "natureza", "4.6", "1845"),
                ("Tarrafal", "Santiago", "praia", "4.7", "1456"),
                ("Buracona - Olho Azul", "Sal", "natureza", "4.8", "2178"),
                ("Fajã de Água", "Brava", "natureza", "4.9", "678")]
        cols = [("Nome", 366), ("Ilha", 200), ("Categoria", 200), ("Avaliação", 135), ("Likes", 135), ("", 100)]
        rows = []
        for i, (n, isl, cat, rating, likes) in enumerate(data):
            ops.append(("set", [f"Tab-r{i}c3;", "#vector"], {"fill": c("amber")}))
            rows.append([("lugar", n, i), ("text", isl), ("icon", cat, cats[cat], "accent"),
                         ("icon", rating, "star", "amber", "light"), ("icon", likes, "heart", "danger", "light"),
                         ("actions", "editar")])
        # o preenchimento da estrela tem de vir depois da troca do ícone
        stars = [o for o in ops if o[0] == "set" and o[1][-1] == "#vector" and o[1][0].endswith("c3;")]
        table = self.table(cols, rows)
        for o in stars:
            ops.remove(o)
        ops.extend(stars)
        return [head, Sp(24), self.search("Buscar por nome, descrição, ilha..."), Sp(20), table]

    def p_guides(self, ops):
        head = self.header("Guias", "8 guias cadastrados", "compass", ops, [self.primary("Novo guia")])
        data = [("Ana Exemplo", "Santiago", "€15", "Disponível", "available", True),
                ("Bruno Amostra", "Fogo", "€18", "Disponível", "available", True),
                ("Carla Modelo", "Sal", "€20", "Ocupado", "busy", True),
                ("Daniel Teste", "São Vicente", "€16", "Disponível", "available", False),
                ("Elisa Exemplo", "Santo Antão", "€17", "Offline", "offline", True),
                ("Fábio Amostra", "Boa Vista", "€19", "Ocupado", "busy", False),
                ("Gina Modelo", "Brava", "€14", "Disponível", "available", True),
                ("Hélder Teste", "São Nicolau", "€15", "Offline", "offline", False)]
        cols = [("Nome", 300), ("Ilha", 200), ("Valor/h", 140), ("Disponibilidade", 220), ("Verificado", 176),
                ("", 100)]
        rows = [[("guia", n), ("text", isl), ("text", rate), ("badge", tone, raw),
                 ("raw", [ic("badge-check", 17, "accent") if ver else ic("shield-off", 17, "muted")]),
                 ("actions", "editar")] for n, isl, rate, tone, raw, ver in data]
        return [head, Sp(24), self.search("Buscar por nome, ilha, especialidade..."), Sp(20), self.table(cols, rows)]

    def p_teams(self, ops):
        head = self.header("Equipas", "5 equipas", "users-round", ops, [self.primary("Nova equipa")])
        data = [("Equipa Santiago", "Ana Exemplo", "6", "12/01/2026"), ("Equipa Sal", "Bruno Amostra", "4", "03/02/2026"),
                ("Equipa Barlavento", "Carla Modelo", "5", "18/03/2026"),
                ("Equipa Sotavento", "Daniel Teste", "3", "07/05/2026"),
                ("Equipa de Conteúdo", "Elisa Exemplo", "4", "22/08/2026")]
        cols = [("Nome", 340), ("Líder", 300), ("Membros", 156), ("Criação", 220), ("", 120)]
        rows = [[("strong", n), ("muted", l), ("muted", m), ("muted", d), ("actions", "gerir")]
                for n, l, m, d in data]
        return [head, Sp(24), self.search("Buscar por nome..."), Sp(20), self.table(cols, rows)]

    def p_roles(self, ops):
        head = self.header("Papéis e Permissões", "4 papéis", "shield-check", ops, [self.primary("Novo papel")])
        data = [("Administrador", "admin", "create_user, delete_user, manage_roles...", "2"),
                ("Gestor de conteúdo", "content_manager", "create_place, update_place, delete_place...", "3"),
                ("Suporte", "support", "view_tickets, reply_tickets", "4"), ("Leitura", "viewer", "—", "6")]
        cols = [("Nome", 240), ("Slug", 200), ("Permissões", 416), ("Utilizadores", 160), ("", 120)]
        rows = [[("strong", n), ("muted", sl),
                 ("raw", [tx(p, 12, "muted")]), ("muted", u), ("actions", "gerir")] for n, sl, p, u in data]
        return [head, Sp(20), self.table(cols, rows)]

    def p_inventory(self, ops):
        head = self.header("Inventário", "8 itens", "package", ops, [self.primary("Novo item")])
        data = [("Colete salva-vidas", "Equipamento", "24", "un", "4500"),
                ("Máscara de mergulho", "Equipamento", "6", "un", "3200"),
                ("Bastões de caminhada", "Equipamento", "0", "un", "2800"),
                ("Mapa da ilha de Santiago", "Material", "180", "un", "150"),
                ("Guia impresso do Fogo", "Material", "12", "un", "600"),
                ("T-shirt Krioltur", "Merchandising", "75", "un", "1200"),
                ("Boné Krioltur", "Merchandising", "4", "un", "800"), ("Água engarrafada", "Outros", "96", "l", "60")]
        cols = [("Nome", 300), ("Categoria", 190), ("Qtd", 90), ("Unidade", 110), ("Preço unit.", 166),
                ("Status", 180), ("", 100)]
        rows = []
        for n, cat, q, u, price in data:
            qn = int(q)
            status = ("Erro", "Sem stock") if qn == 0 else (("Aviso", "Stock baixo") if qn <= 12 else
                                                           ("Sucesso", "Em stock"))
            rows.append([("strong", n), ("muted", cat), ("text", q), ("muted", u), ("text", f"{price} CVE"),
                         ("badge", *status), ("actions", "editar")])
        return [head, Sp(24), Row("filtros", [self.search("Buscar por nome..."), self.select("Todas categorias")], gap=12),
                Sp(20), self.table(cols, rows)]

    def p_finance(self, ops):
        head = self.header("Finanças", "Visão geral financeira", "landmark", ops)
        stats = Row("Estatísticas", [
            self.stat(ops, "Receita Total", "745 200 CVE", "dollar-sign", "emerald", 272),
            self.stat(ops, "Faturas Pendentes", "5", "file-text", "amber", 272),
            self.stat(ops, "Subscrições Ativas", "31", "repeat", "accent", 272),
            self.stat(ops, "MRR", "93 600 CVE", "trending-up", "teal", 272),
        ], gap=16, cross="min", w=CW)
        months = ["2025-12"] + [f"2026-{m:02d}" for m in range(1, 12)]
        c1 = self.chart_card("Receita Mensal", "Evolução de receita e transações", [
            bar_chart(1086, 288, [[v * 100 for v in REVENUE]], months, ["#3B82F6"], radius=4, maxbar=32),
        ], CW, name="receita")
        c2 = self.chart_card("Transações Mensais", "Número de transações por mês", [
            area_chart(1086, 256, NEW_SUBS, months, "#06B6D4", fill_a=0.15, right_m=24),
        ], CW, name="transacoes")
        return [head, Sp(32), stats, Sp(24), c1, Sp(24), c2]

    def p_payments(self, ops):
        head = self.header("Pagamentos", "12 transações", "credit-card", ops)
        states = {"completed": ("Sucesso", "Concluído"), "pending": ("Aviso", "Pendente"), "failed": ("Erro", "Falhou"),
                  "refunded": ("Roxo", "Reembolsado")}
        seq = ["completed", "completed", "pending", "completed", "failed", "completed", "refunded", "completed",
               "completed", "pending", "completed", "completed"]
        cols = [("Utilizador", 456), ("Valor", 140), ("Método", 130), ("Status", 170), ("Data", 160), ("", 80)]
        rows = []
        for i, status in enumerate(seq):
            rows.append([("person", PEOPLE[i]), ("text", "7900 CVE" if i % 4 == 1 else "3900 CVE"),
                         ("muted", ["card", "vinti4", "transfer"][i % 3]), ("badge", *states[status]),
                         ("muted", f"{30 - i * 2:02d}/11/2026"), ("actions", "ver")])
        return [head, Sp(24), Row("filtros", [self.search("Buscar por email ou nome..."), self.select("Todos status")],
                                  gap=12), Sp(20), self.table(cols, rows)]

    def p_subscriptions(self, ops):
        head = self.header("Subscrições", "10 subscrições", "repeat", ops)
        cols = [("Utilizador", 340), ("Plano", 106), ("Status", 120), ("Início", 114), ("Expira", 114),
                ("Pagamento", 130), ("Preço", 132), ("", 80)]
        tones = {"active": "Sucesso", "expired": "Aviso", "cancelled": "Neutro"}
        rows = []
        for i in range(10):
            plan = ["Premium", "Guide_pro", "Free", "Premium"][i % 4]
            status = ["active", "active", "active", "expired", "active", "cancelled"][i % 6]
            price = {"Premium": "3900", "Guide_pro": "7900", "Free": "0"}[plan]
            rows.append([("person", PEOPLE[i]), ("text", plan), ("badge", tones[status], status),
                         ("muted", f"{i * 2 + 3:02d}/03/2026"),
                         ("muted", "—" if plan == "Free" else f"{i * 2 + 3:02d}/03/2027"),
                         ("muted", "—" if plan == "Free" else ["card", "vinti4"][i % 2]), ("text", f"{price} CVE"),
                         ("actions", "ver")])
        return [head, Sp(24), Row("filtros", [self.select("Todos planos", 0), self.select("Todos status", 1)], gap=12),
                Sp(20), self.table(cols, rows)]

    def p_invoices(self, ops):
        head = self.header("Faturas", "10 faturas", "file-text", ops)
        cols = [("Fatura #", 142), ("Utilizador", 340), ("Valor", 110), ("Plano", 104), ("Status", 118),
                ("Vencimento", 126), ("Pago em", 116), ("", 80)]
        tones = {"paid": "Sucesso", "pending": "Aviso", "cancelled": "Neutro", "refunded": "Roxo"}
        seq = ["paid", "pending", "paid", "paid", "cancelled", "paid", "pending", "refunded", "paid", "paid"]
        rows = []
        for i, status in enumerate(seq):
            plan = "guide_pro" if i % 4 == 1 else "premium"
            rows.append([("strong", f"INV-2026-{118 - i:04d}"), ("person", PEOPLE[i]),
                         ("text", "7900 CVE" if plan == "guide_pro" else "3900 CVE"), ("muted", plan),
                         ("badge", tones[status], status), ("muted", f"{28 - i * 2:02d}/11/2026"),
                         ("muted", f"{27 - i * 2:02d}/11/2026" if status in ("paid", "refunded") else "—"),
                         ("actions", "ver")])
        return [head, Sp(24), Row("filtros", [self.search("Nº fatura..."), self.select("Todos status")], gap=12),
                Sp(20), self.table(cols, rows)]

    def p_notifications(self, ops):
        actions = [Use("Admin/Button/Outline", name="b-naolidas", text={"Rótulo": "Não lidas"}),
                   Use("Admin/Button/Outline", name="b-marcar", text={"Rótulo": "Marcar todas lidas"}),
                   Use("Admin/Button/Primary compacto", name="b-nova", text={"Rótulo": "Nova"})]
        ops.append(("icon", ["b-marcar", "btn-ic"], "check-check", "muted", 14))
        head = self.header("Notificações", "6 notificações", "bell", ops, actions)
        data = [("Novo guia registado", "Um novo perfil de guia em Santo Antão aguarda verificação.", "info", False,
                 "30/11/2026, 14:32"),
                ("Stock baixo", "O item “Boné Krioltur” tem apenas 4 unidades em stock.", "warning", False,
                 "30/11/2026, 09:10"),
                ("Pagamento concluído", "Foi recebido um pagamento do plano premium.", "success", False,
                 "29/11/2026, 18:47"),
                ("Novo lugar publicado", "“Deserto de Viana” já está visível na aplicação.", "success", True,
                 "28/11/2026, 11:05"),
                ("Falha de sincronização", "A integração de meteorologia não respondeu na última tentativa.", "warning",
                 True, "27/11/2026, 07:30"),
                ("Manutenção programada", "O painel ficará indisponível no domingo entre as 02:00 e as 03:00.", "info",
                 True, "25/11/2026, 16:00")]
        items = []
        for i, (t, m, kind, read, date) in enumerate(data):
            k = f"notif{i};"
            icon, col = {"info": ("bell", "accent"), "warning": ("triangle-alert", "amber"),
                         "success": ("circle-check", "emerald")}[kind]
            ops.append(("set", [k, "notif-icone"], {"fill": c(col + "-10")}))
            ops.append(("icon", [k, "notif-icone"], icon, col, 16))
            if read:
                ops.append(("set", [k], {"fill": c("slate"), "stroke": c("white-05")}))
                ops.append(("set", [k, "notif-ponto"], {"visible": False}))
            items.append(Use("Admin/Notificação", w="fill", name=k, text={"Título": t, "Mensagem": m, "Data": date}))
        return [head, Sp(24), Col("lista", items, gap=8, w=CW)]

    def p_integrations(self, ops):
        head = self.header("Integrações", "6 integrações", "puzzle", ops, [self.primary("Nova integração")])
        data = [("Vinti4", "vinti4", True, "30/11, 14:32"), ("Stripe", "stripe", True, "30/11, 08:15"),
                ("Mapas", "google-maps", True, "29/11, 22:04"), ("Notificações push", "expo", True, "30/11, 13:58"),
                ("Email transacional", "smtp", False, None), ("Meteorologia", "openweather", False, "27/11, 07:30")]
        cards = []
        for i, (n, prov, on, sync) in enumerate(data):
            k = f"integ{i};"
            text = {"Nome": n, "Fornecedor": prov, "Estado": "Ativo" if on else "Inativo"}
            if sync:
                text["Sincronização"] = f"Última sincronização: {sync}"
            else:
                ops.append(("set", [k, "sincronizacao"], {"visible": False}))
            if not on:
                ops.append(("set", [k, "alternar"], {"fill": c("white-05")}))
                ops.append(("set", [k, "t-estado"], {"fill": paint(c("muted"))}))
                ops.append(("icon", [k, "alt-ic"], "toggle-left", "muted", 16))
            cards.append(Use("Admin/Card integração", name=k, text=text))
        rows = [Row(f"fila {j+1}", cards[j * 3:j * 3 + 3], gap=16, cross="min") for j in range(2)]
        return [head, Sp(24), Col("grelha", rows, gap=16, w=CW)]

    def p_logs(self, ops):
        head = self.header("Logs", "Auditoria de ações administrativas — 14 registros", "scroll-text", ops)
        filt = Row("filtro-entidades", [ic("funnel", 15, "muted"), tx("Todas as entidades", 14, "light", w="fill"),
                                        ic("chevron-down", 14, "light")], gap=9, pad=(0, 14), w=224, h=43, r=14,
                   stroke=c("white-10"))
        acts = [("place.create", "place", 31, '{"name":"Deserto de Viana"}'),
                ("guide.update", "guide", 8, '{"availability":"busy"}'), ("user.block", "user", 112, '{"blocked":true}'),
                ("place.update", "place", 12, '{"rating":4.8}'), ("guide.delete", "guide", 5, None),
                ("user.role", "user", 47, '{"role":"admin"}'), ("guide.create", "guide", 14, '{"island":"Fogo"}'),
                ("place.delete", "place", 29, None), ("place.update", "place", 3, '{"island":"Sal"}'),
                ("user.block", "user", 98, '{"blocked":false}'), ("guide.update", "guide", 2, '{"verified":true}'),
                ("place.create", "place", 30, '{"name":"Fajã de Água"}'),
                ("user.role", "user", 12, '{"role":"user"}'), ("place.update", "place", 7, '{"likes":1234}')]
        icons = {"guide": "compass", "place": "map-pin", "user": "users"}
        cols = [("Quando", 230), ("Admin", 180), ("Ação", 200), ("Entidade", 180), ("Detalhes", 346)]
        rows = []
        for i, (a, ent, eid, det) in enumerate(acts):
            if a.endswith(".create"):
                aic, col = "circle-plus", "emerald"
            elif a.endswith(".update"):
                aic, col = "pencil", "accent"
            elif a.endswith(".delete"):
                aic, col = "trash-2", "danger"
            elif "role" in a:
                aic, col = "shield-check", "amber"
            else:
                aic, col = "lock", "light"
            code = Row("código", [tx(det, 11, "muted")], pad=(2, 6), r=4, fill=c("white-05")) if det else tx("—", 14, "muted")
            rows.append([("icon", f"{30 - i:02d}/11/2026, {17 - i % 9:02d}:{(i * 13) % 60:02d}:{(i * 7) % 60:02d}",
                          "clock", "muted", "light"),
                         ("strong", "Admin Exemplo" if i % 3 else "Elisa Exemplo"), ("action_badge", a, aic, col),
                         ("icon", f"{ent} #{eid}", icons[ent], "light", "light"), ("raw", [code])])
        return [head, Sp(24), filt, Sp(20), self.table(cols, rows)]

    def p_security(self, ops):
        head = self.header("Segurança", "Tentativas de login e sessões ativas", "shield", ops)
        days = [f"2026-11-{d}" for d in range(24, 31)]
        c1 = self.chart_card("Tentativas Falhadas", "Últimos dias", [
            bar_chart(506, 224, [[3, 1, 4, 2, 6, 2, 3]], days, ["#EF4444"], radius=4, maxbar=24),
        ], 556, 432, name="falhas")
        sess = []
        for i, (p, n, d) in enumerate([(PEOPLE[0], 4, "30/11"), (PEOPLE[1], 3, "30/11"), (PEOPLE[4], 2, "29/11"),
                                       (PEOPLE[11], 2, "28/11"), (PEOPLE[7], 1, "27/11")]):
            sess.append(Use("Admin/Linha compacta", w="fill", name=f"sessao{i};", text={
                "Nome": p, "Detalhe": mail(p), "Valor": f"{n} sessões", "Data": d}))
        c2 = self.chart_card("Sessões Ativas", "Utilizadores com mais sessões", [Col("lista", sess, gap=8, w="fill")],
                             556, 432, name="sessoes")
        cols = [("Email", 440), ("IP", 230), ("Resultado", 200), ("Data", 266)]
        rows = []
        for i in range(10):
            rows.append([("text", mail(PEOPLE[i])), ("muted", f"203.0.113.{14 + i * 11}"),
                         ("comp", f"Admin/Status/{'Falha' if i in (1, 4, 5, 8) else 'Sucesso'}"),
                         ("muted", f"30/11/2026, {14 - i:02d}:{(i * 17 + 5) % 60:02d}")])
        return [head, Sp(24), Row("gráficos", [c1, c2], gap=24, cross="min"), Sp(32),
                tx("Tentativas de Login", 18, "light", 600), Sp(16), self.search("Buscar por email ou IP..."), Sp(16),
                self.table(cols, rows)]

    def p_settings(self, ops):
        actions = [Use("Admin/Button/Outline", name="b-atualizar", text={"Rótulo": "Atualizar"})]
        ops.append(("icon", ["b-atualizar", "btn-ic"], "refresh-cw", "muted", 14))
        ops.append(("set", ["b-atualizar"], {"height": 36, "fill": c("white-05"), "stroke": c("white-05")}))
        head = self.header("Configurações", "Configurações do sistema", "settings", ops, actions)
        data = [("app_name", "string", "Krioltur"), ("support_email", "string", "suporte@exemplo.cv"),
                ("maintenance_mode", "boolean", False), ("push_notifications", "boolean", True),
                ("max_upload_mb", "number", "10"), ("featured_islands", "json", '[ "Santiago", "Sal", "Fogo" ]')]
        cards = []
        for i, (key, typ, val) in enumerate(data):
            k = f"def{i};"
            shown = ("Ligado" if val else "Desligado") if typ == "boolean" else val
            if typ == "boolean":
                ops.append(("set", [k, "valor"], {"fill": c("emerald-10" if val else "white-05")}))
                ops.append(("set", [k, "t-valor"], {"fill": paint(c("emerald" if val else "muted"))}))
            cards.append(Use("Admin/Card definição", w="fill", name=k,
                             text={"Chave": key, "Tipo": f"Tipo: {typ}", "Valor": shown}))
        return [head, Sp(24), Col("definições", cards, gap=12, w=CW)]

    def p_support(self, ops):
        head = self.header("Suporte", "9 tickets", "life-buoy", ops)
        data = [("Não recebo o código de verificação", "Fábio Amostra", "open", "high", "—"),
                ("Erro ao reservar guia no Sal", "Gina Modelo", "in_progress", "urgent", "Ana Exemplo"),
                ("Foto errada em Ponta do Sol", "Hélder Teste", "open", "low", "—"),
                ("Cobrança duplicada do plano", "Inês Exemplo", "in_progress", "high", "Elisa Exemplo"),
                ("Horário do Mercado de Assomada", "Jorge Amostra", "resolved", "low", "Ana Exemplo"),
                ("Aplicação fecha ao abrir o mapa", "Kátia Modelo", "open", "medium", "—"),
                ("Como alterar o email da conta?", "Luís Teste", "closed", "low", "Elisa Exemplo"),
                ("Pedido de reembolso", "Marta Exemplo", "resolved", "medium", "Ana Exemplo"),
                ("Idioma do guia incorreto", "Nuno Amostra", "closed", "medium", "Elisa Exemplo")]
        tones = {"open": "Destaque", "in_progress": "Aviso", "resolved": "Sucesso", "closed": "Neutro"}
        # no código, "high" usa a classe text-orange (não existe no Tailwind) e fica na cor do texto
        prio = {"low": "muted", "medium": "amber", "high": "light", "urgent": "danger"}
        cols = [("Assunto", 344), ("Utilizador", 160), ("Status", 150), ("Prioridade", 112), ("Atribuído a", 160),
                ("Criado em", 130), ("", 80)]
        rows = []
        for i, (subj, who, status, p, to) in enumerate(data):
            rows.append([("strong", subj), ("muted", who),
                         ("badge", tones[status], "Em progresso" if status == "in_progress" else status),
                         ("raw", [tx(p, 13, prio[p], 600)]), ("muted", to), ("muted", f"{29 - i * 2:02d}/11/2026"),
                         ("actions", "ver")])
        return [head, Sp(24), Row("filtros", [self.select("Todos status", 0), self.select("Todas prioridades", 1)],
                                  gap=12), Sp(20), self.table(cols, rows)]

    # ═════════════════════════ autenticação ═════════════════════════
    def auth_login(self, otp=False):
        ops = []
        logo_box = F("logo", [
            F("brilho", free=True, w=64, h=64, r=16, fill=c("accent-20"), blur=24, x=0, y=0),
            F("caixa", free=True, w=64, h=64, r=16, stroke=c("white-10"), x=0, y=0, shadow=ELEVATE,
              fill=Grad("#FFFFFF12", "#FFFFFF05", start=(0, 0), end=(1, 1))),
            Img(LOGO, 44, 44, name="logo-mark", x=10, y=10),
        ], free=True, w=64, h=64)

        def label(t, extra=None):
            return Row("rótulo", [tx(t, 13, "muted", 500), Fill(), extra], w="fill")

        form = []
        if not otp:
            ops.append(("set", ["campo-email"], {"stroke": c("accent"), "strokeWeight": 1.5}))
            ops.append(("icon", ["campo-senha", "campo-ic"], "lock", "muted", 16))
            ops.append(("set", ["campo-senha", "campo-olho"], {"visible": True}))
            form = [
                Col("email", [label("Email"), Use("Admin/Auth/Campo escuro", name="campo-email", w="fill")], gap=6,
                    w="fill"),
                Col("senha", [label("Senha", tx("Esqueceu a senha?", 12.5, "accent", 500)),
                              Use("Admin/Auth/Campo escuro", name="campo-senha", w="fill",
                                  text={"Valor": "••••••••"})], gap=6, w="fill"),
                Use("Admin/Auth/Botão", name="b-entrar", w="fill"),
            ]
        else:
            ops.append(("icon", ["campo-codigo", "campo-ic"], "key-round", "muted", 16))
            ops.append(("set", ["campo-codigo"], {"stroke": c("accent")}))
            ops.append(("set", ["campo-codigo", "t-valor"], {
                "textAlign": "center", "fontSize": 22, "fontStyle": "SemiBold", "letterSpacing": 11,
                "fill": paint(c("muted-30"))}))
            ops.append(("icon", ["b-verificar", "btn-ic"], "shield-check", "white", 16))
            ops.append(("set", ["b-verificar"], {"opacity": 0.5}))
            form = [
                Col("codigo", [label("Código de verificação"),
                               Use("Admin/Auth/Campo escuro", name="campo-codigo", w="fill", h=57,
                                   text={"Valor": "000000"})], gap=6, w="fill"),
                Use("Admin/Auth/Botão", name="b-verificar", w="fill", text={"Rótulo": "Verificar"}),
                Row("ligações", [Row("voltar", [ic("arrow-left", 14, "muted"), tx("Voltar", 13, "muted", 500)], gap=6),
                                 Fill(), tx("Reenviar em 52s", 13, "muted", 500)], pad=(4, 0, 0, 0), w="fill"),
            ]
        left = Col("Formulário", [
            Col("bloco", [
                logo_box, Sp(16),
                Row("marca", [tx("Krioltur", 17, "light", 600, ls=-0.43),
                              Row("admin", [tx("ADMIN", 10, "muted", 500, ls=0.25)], pad=(2, 8), r=12,
                                  fill=c("white-05"), stroke=c("white-10"))], gap=8),
                Sp(28), st("Verificar código" if otp else "Entrar", "Admin/Entrar"), Sp(6),
                tx("Enviamos um código de 6 dígitos por notificação push para admin@exemplo.cv" if otp
                   else "Informe seus dados abaixo para acessar o painel", 14, "muted", w="fill"),
                Sp(28), Col("campos", form, gap=16, w="fill"), Sp(40),
                tx("© Krioltur — Painel administrativo", 11, "muted-50"),
            ], w=360),
        ], w=605, h=900, main="center", cross="center", fill=c("deep"))

        gw, gh = 448, 308
        hx, hy = 0.50 * gw, 0.08 * gh
        nodes = [("waves", "#22D3EE", 9.4, 22.2), ("shield-check", "#10B981", 20.3, 46.9),
                 ("compass", "#3B82F6", 39.1, 61.1), ("map-pin", "#F59E0B", 60.9, 61.1),
                 ("users", "#8B5CF6", 79.7, 46.9), ("star", "#F43F5E", 90.6, 22.2)]
        orbit = []
        for rx, ry, col in ((42, 55, "#FFFFFF17"), (29, 38, "#FFFFFF0F")):
            seg = []
            for k in range(0, 360, 6):
                pts = []
                for a in (k, k + 3):
                    pts.append((hx + rx * gw / 100 * math.cos(math.radians(a)), hy + ry * gh / 100 * math.sin(math.radians(a))))
                if all(0 <= p[1] <= gh for p in pts):
                    seg.append(f"M {pts[0][0]:.1f} {pts[0][1]:.1f} L {pts[1][0]:.1f} {pts[1][1]:.1f}")
            orbit.append(Vec(" ".join(seg), stroke=col, sw=1.4, name="órbita"))
        for _, _, x, y in nodes:
            ex, ey = x * gw / 100, y * gh / 100
            dist = math.hypot(ex - hx, ey - hy)
            seg, d = [], 0
            while d < dist:
                a, b = d / dist, min(d + 4, dist) / dist
                seg.append(f"M {hx+(ex-hx)*a:.1f} {hy+(ey-hy)*a:.1f} L {hx+(ex-hx)*b:.1f} {hy+(ey-hy)*b:.1f}")
                d += 10
            orbit.append(Vec(" ".join(seg), stroke="#94A3B847", sw=1, name="ligação"))
        orbit.append(Rect("centro", 12, 12, c("white"), ellipse=True, shadow=(0, 0, 18, "#FFFFFF8C"), x=hx - 6,
                          y=hy - 6))
        for icon, col, x, y in nodes:
            orbit.append(Box(f"módulo-{icon}", 44, [ic(icon, 18, col)], fill=col + "1F", r=16, stroke=col + "40",
                             shadow=(0, 0, 24, col + "55"), x=x * gw / 100 - 22, y=y * gh / 100 - 22))
        quote = Col("citação", [
            tx("“Cada roteiro no Krioltur nasce de quem realmente conhece a ilha.”", 17, "light-85", lh=27.6, w="fill",
               align="right"), Sp(16),
            Row("autor", [tx("Vozes dos guias certificados", 13, "muted", 500),
                          Box("autor-ic", 36, [ic("compass", 15, "accent")], fill=c("accent-15"), r=18)], gap=12,
                main="max", w="fill"), Sp(16),
            Row("indicadores", [Rect("atual", 20, 6, c("accent"), r=3), Rect("p2", 6, 6, c("white-10"), r=3),
                                Rect("p3", 6, 6, c("white-10"), r=3)], gap=6, main="max", w="fill"),
        ], w=384)
        right = F("Painel de marca", [
            F("luz", free=True, w=500, h=300, r=150, fill="#3B82F622", blur=140, x=168, y=-170),
            F("luz-canto", free=True, w=288, h=288, r=144, fill="#3B82F60F", blur=100, x=640, y=700),
            F("conteúdo", [Row("topo", [quote], main="max", w="fill"), F("orbita", orbit, free=True, w=gw, h=gh, clip=True)],
              w=835, h=900, pad=(56, 64), main="spaceBetween", cross="center", x=0, y=0),
        ], free=True, w=835, h=900, fill=c("deeper"), clip=True)
        name = "Login · Verificar código" if otp else "Login"
        return F(name, [left, right], row=True, w=1440, h=900, fill=c("deep"), clip=True), ops

    def auth_recovery(self, reset=False):
        ops = []

        def step(icon, t, d):
            return Row(t, [Box("passo-ic", 32, [ic(icon, 15, "accent")], fill=c("accent-10"), r=11),
                           Col("textos", [tx(t, 13.5, "light", 600), Sp(2), tx(d, 12.5, "muted", lh=17.2, w="fill")],
                               w="fill")], gap=12, cross="min", w="fill")

        if not reset:
            extra = Col("passos", [
                step("mail", "1. Informe seu email",
                     "Localizamos a conta de administrador associada e preparamos um código de uso único."),
                step("smartphone", "2. Receba o código no app",
                     "O código de 6 dígitos chega por notificação push no app Krioltur vinculado à conta."),
                step("key-round", "3. Defina uma nova senha",
                     "Ao confirmar, todas as sessões ativas dessa conta são encerradas por segurança."),
            ], gap=16, w="fill")
            title = "Vamos recuperar seu acesso"
            desc = ("O código de verificação é enviado por notificação push para o app Krioltur vinculado à sua conta "
                    "de administrador.")
            foot = "Processo verificado em duas etapas"
        else:
            extra = Col("porquê", [
                Row("titulo", [ic("shield-check", 12, "emerald"),
                               tx("POR QUE PEDIMOS O CÓDIGO?", 11, "muted", 600, ls=1.1)], gap=8), Sp(12),
                tx("O código de uso único confirma que quem está redefinindo a senha tem acesso ao dispositivo "
                   "vinculado à conta — o mesmo padrão de segurança usado no login com dois fatores do app.", 13,
                   "light-70", lh=21.1, w="fill"),
            ], pad=20, w="fill", r=18, fill=c("white-03"), stroke=c("white-08"))
            title = "Falta pouco"
            desc = ("Digite o código de 6 dígitos recebido no app Krioltur e escolha uma nova senha para retomar o "
                    "acesso ao painel.")
            foot = "Sessões ativas serão encerradas após a troca"
        brand = F("Painel de marca", [
            F("luz", free=True, w=320, h=320, r=160, fill=c("accent-08"), blur=100, x=-96, y=-96),
            F("conteúdo", [
                Row("logo", [Img(LOGO, 32, 32, name="logo-mark"), tx("Krioltur", 15, "light", 600, ls=-0.38)], gap=10),
                Sp(28),
                Col("corpo", [
                    Row("etiqueta", [ic("shield-check", 11, "muted"),
                                     tx("RECUPERAÇÃO DE ACESSO", 10, "muted", 600, ls=1)], gap=6, pad=(4, 8), r=8,
                        fill=c("white-06")), Sp(16),
                    st(title, "Admin/Auth título"), Sp(12),
                    tx(desc, 15, "light-70", lh=24.4, w=512), Sp(28),
                    Col("extra", [extra], w=694),
                ], w="fill", h="fill"),
                Row("rodapé", [Dot(6, c("emerald")), tx(foot, 11, "muted-50")], gap=6),
            ], w=806, h=900, pad=(48, 56), x=0, y=0),
        ], free=True, w=806, h=900, fill=c("charcoal"), clip=True)

        def field(key, label, icon, value=None, focus=False, eye=False):
            ops.append(("icon", [key, "campo-ic"], icon, "apple-azul" if focus else "apple-cinza", 16))
            text = {"Rótulo": label}
            if value is not None:
                text["Valor"] = value
                comp = "Admin/Auth/Campo flutuante preenchido"
            else:
                comp = "Admin/Auth/Campo flutuante vazio"
            if focus:
                ops.append(("set", [key], {"stroke": c("apple-azul"), "effects": [
                    {"type": "dropShadow", "color": "#0071E333", "offset": [0, 0], "radius": 0, "spread": 2}]}))
                ops.append(("set", [key, "t-rotulo"], {"fill": paint(c("apple-azul"))}))
            if eye:
                ops.append(("set", [key, "campo-olho"], {"visible": True}))
            return Use(comp, name=key, text=text)

        if not reset:
            # o email tem autoFocus: o rótulo flutua e a borda fica azul
            fields = [field("c-email", "Email", "mail", " ", focus=True),
                      Use("Admin/Auth/Botão Apple", name="b-enviar")]
        else:
            ops.append(("icon", ["b-redefinir", "btn-ic"], "shield-check", "white", 16))
            fields = [field("c-email", "Email", "mail", "admin@exemplo.cv"),
                      field("c-codigo", "Código de 6 dígitos", "key-round", " ", focus=True),
                      Col("nova", [field("c-nova", "Nova senha", "lock", eye=True), Sp(6),
                                   Row("dica", [tx("Mínimo de 8 caracteres.", 12, "apple-cinza")], pad=(0, 4))]),
                      field("c-confirmar", "Confirmar nova senha", "lock"),
                      Use("Admin/Auth/Botão Apple", name="b-redefinir", text={"Rótulo": "Redefinir senha"})]
        block = [
            tx("KRIOLTUR", 13, "apple-azul", 600, ls=0.33), Sp(4),
            st("Redefinir senha" if reset else "Esqueceu a senha?", "Admin/Auth subtítulo", "apple-tinta"), Sp(6),
            tx("Confirme o código e escolha uma nova senha" if reset
               else "Informe o email da sua conta de administrador", 14, "apple-cinza"), Sp(28),
            Col("formulário", fields, gap=14, w="fill"), Sp(24),
            Row("voltar", [ic("arrow-left", 14, "apple-cinza"),
                           tx("Pedir um novo código" if reset else "Voltar para o login", 13, "apple-cinza", 500)],
                gap=6),
        ]
        if not reset:
            block += [Sp(40), Row("aviso", [
                ic("shield-check", 14, "apple-azul"),
                tx("Por segurança, nunca confirmamos se um email está cadastrado. Se existir uma conta, o código chega "
                   "no app vinculado.", 12, "apple-ardosia", lh=16.5, w="fill"),
            ], gap=8, cross="min", pad=(12, 14), w="fill", r=16, fill="#0066CC0A", stroke="#0066CC1F")]
        form = F("Painel do formulário", [
            Rect("bolha-1", 200, 200, "#0066CC14", ellipse=True, x=498, y=72),
            Rect("bolha-2", 250, 250, "#0066CC0F", ellipse=True, x=-80, y=515),
            Rect("bolha-3", 150, 150, "#0066CC0A", ellipse=True, x=-40, y=405),
            F("centro", [Col("bloco", block, w=400)], w=634, h=900, main="center", cross="center", x=0, y=0),
        ], free=True, w=634, h=900, clip=True, fill=Grad("#F5F5F7", "#E8F1F8", "#F5F5F7"))
        name = "Redefinir senha" if reset else "Recuperar senha"
        return F(name, [brand, form], row=True, w=1440, h=900, clip=True, fill=c("charcoal")), ops

    # ═════════════════════════ overlays e shell ═════════════════════════
    PAGES = [
        ("MAIN", [
            ("Dashboard", "/", ["Dashboard"], "Dashboard", None, "p_dashboard"),
            ("Analytics", "/analytics", ["Analytics"], "Analytics", "Analytics", "p_analytics"),
            ("Overview", "/overview", ["Overview"], "Overview", "Overview", "p_overview"),
            ("Reports", "/revenue", ["Reports", "Transactions"], "Reports", "Revenue", "p_revenue"),
        ]),
        ("MANAGEMENT", [
            ("Users", "/users", ["Users"], "Users", "Users", "p_users"),
            ("Customers", "/customers", ["Customers"], "Customers", "Customers", "p_customers"),
            ("Teams", "/teams", ["Teams"], "Teams", "Teams", "p_teams"),
            ("Roles & Permissions", "/roles", ["Roles & Permissions"], "Roles & Permissions", "Roles", "p_roles"),
            ("Places", "/places", ["Places"], "Places", "Places", "p_places"),
            ("Guides", "/guides", ["Guides"], "Guides", "Guides", "p_guides"),
            ("Inventory", "/inventory", ["Inventory"], "Inventory", "Inventory", "p_inventory"),
        ]),
        ("BUSINESS", [
            ("Finance", "/finance", ["Finance"], "Finance", "Finance", "p_finance"),
            ("Payments", "/payments", ["Payments"], "Payments", "Payments", "p_payments"),
            ("Subscriptions", "/subscriptions", ["Subscriptions"], "Subscriptions", "Subscriptions",
             "p_subscriptions"),
            ("Invoices", "/invoices", ["Invoices"], "Invoices", "Invoices", "p_invoices"),
        ]),
        ("SYSTEM", [
            ("Notifications", "/notifications", ["Notifications"], "Notifications", "Notifications",
             "p_notifications"),
            ("Integrations", "/integrations", ["Integrations"], "Integrations", "Integrations", "p_integrations"),
            ("Logs", "/logs", ["Logs"], "Logs", "Logs", "p_logs"),
            ("Security", "/security", ["Security"], "Security", "Security", "p_security"),
            ("Settings", "/settings", ["Settings"], "Settings", "Settings", "p_settings"),
            ("Support", "/support", ["Support"], "Support", "Support", "p_support"),
        ]),
    ]

    def overlay(self, name, base, layer, backdrop="black-60", blur=True, h=960):
        """Viewport 1440×h: a página por baixo, o fundo escurecido e a camada por cima."""
        base_node, ops = base
        base_node.kw.update({"x": 0, "y": 0, "h": h})
        ops.append(("set", ["sidebar"], {"height": h}))
        kids = [base_node]
        if backdrop:
            kids.append(Rect("fundo-escurecido", 1440, h, c(backdrop), x=0, y=0))
            if blur:
                ops.append(("set", ["fundo-escurecido"], {"effects": [{"type": "backgroundBlur", "radius": 8}]}))
        kids.extend(layer)
        return F(name, kids, free=True, w=1440, h=h, clip=True, fill=c("deep")), ops

    def overlays(self):
        def places():
            return self.page_spec("Página · Places", ["Places"], "Places", "Places", self.p_places)

        drawer = self.overlay("Overlay · Gaveta de formulário", places(), [Use("Admin/Drawer", name="gaveta", x=992, y=0)])
        dialog = self.overlay("Overlay · Diálogo de confirmação", places(),
                              [Use("Admin/Dialog", name="dialogo", x=528, y=360)])
        toast = self.overlay("Overlay · Toast", places(),
                             [Use("Admin/Toast/Sucesso", name="toast", x=1036, y=20)], backdrop=None)
        users = self.page_spec("Página · Users", ["Users"], "Users", "Users", self.p_users)
        detail = self.overlay("Overlay · Detalhe de utilizador", users,
                              [Use("Admin/Modal de detalhe", name="detalhe", x=528, y=300)], backdrop="black-40",
                              blur=False)
        return [("Gaveta · Novo lugar (FormDrawer)", drawer), ("Confirmação · Apagar lugar (ConfirmDialog)", dialog),
                ("Toast de sucesso (Toast)", toast), ("Modal de detalhe · Usuários", detail)]

    def mobile(self, open_menu=False):
        ops = []
        hero = Col("Cabeçalho do dashboard", [
            Row("topo", [
                Box("dash-icone", 48, [ic("layout-dashboard", 22, "accent")], r=12, stroke=c("white-08"),
                    fill=Grad("#3B82F640", "#3B82F60D", start=(0, 0), end=(1, 1))),
                Col("titulos", [
                    Row("linha", [st("Dashboard", "Admin/Título dashboard"),
                                  Row("ao-vivo", [Dot(6, c("emerald")), tx("Ao vivo", 11, "emerald", 600)], gap=6,
                                      pad=(4, 10), r=13, fill=c("emerald-10"))], gap=10),
                    st("Visão geral do sistema Krioltur", "Admin/Pequeno", "muted-70")], gap=2),
            ], gap=16),
            Row("meta", [
                Row("data", [ic("calendar", 11, "muted-40"), tx("30 de novembro de 2026", 11, "muted-40")], gap=6),
                Rect("separador", 1, 12, c("white-06")),
                Row("hora", [ic("clock", 11, "muted-40"), tx("Atualizado às 14:32", 11, "muted-40")], gap=6),
            ], gap=12),
        ], gap=16, pad=(24, 20), w=342, r=14, fill=c("slate-40"), stroke=c("white-06"))
        cards = [self.kpi(ops, "Usuários", "248", "users", "accent", ("+8.2%", "up"), spark=True, w=163),
                 self.kpi(ops, "Guias", "14", "compass", "emerald", ("+7.7%", "up"), w=163),
                 self.kpi(ops, "Lugares", "26", "map-pin", "amber", ("0%", "flat"), w=163),
                 self.kpi(ops, "Receita", "936 CVE", "dollar-sign", "accent", ("-2.1%", "down"), w=163),
                 self.kpi(ops, "Cadastros (30d)", "63", "activity", "purple", ("+19%", "up"), spark=True, w=163),
                 self.kpi(ops, "Assinaturas", "31", "shopping-cart", "teal", w=163)]
        grid = Col("KPIs", [Row(f"fila {j+1}", cards[j * 2:j * 2 + 2], gap=16, cross="min") for j in range(3)], gap=16)
        labels = [f"{m}/{'25' if m == 'Dez' else '26'}" for m in MONTHS]
        rev = Card("Receita", [
            self.card_header("cab-receita", "Receita", "Receita mensal (assinaturas)", "dollar-sign", ops), Sp(24),
            area_chart(292, 256, REVENUE, labels, "#3B82F6", label_idx=[0, 4, 8, 11]),
        ], w=342)
        body = [Use("Admin/Top bar móvel", name="topbar-movel"),
                Col("Conteúdo", [hero, Sp(32), grid, Sp(24), rev], pad=(32, 24), w=390)]
        if not open_menu:
            return F("Shell móvel · fechado", body, w=390, fill=c("deep"), clip=True), ops
        page = F("Página", body, w=390, x=0, y=0, fill=c("deep"))
        ops.append(("set", ["fundo-escurecido"], {"effects": [{"type": "backgroundBlur", "radius": 8}]}))
        ops.append(("set", ["sidebar", "nav-fechar"], {"visible": True}))
        ops.append(("set", ["sidebar", "recolher"], {"visible": False}))
        ops.append(("set", ["sidebar", "nav[Dashboard]"], {"fills": [Grad(
            "#3B82F633", "#3B82F614", "#3B82F600", start=(0, .5), end=(1, .5))]}))
        ops.append(("set", ["sidebar", "nav[Dashboard]", "nav-indicador"], {"visible": True}))
        ops.append(("set", ["sidebar", "nav[Dashboard]", "nav-ic", "#vector"], {"stroke": paint(c("accent"))}))
        ops.append(("set", ["sidebar", "nav[Dashboard]", "t-rotulo"], {"fill": paint(c("white"))}))
        return F("Shell móvel · menu aberto", [
            page, Rect("fundo-escurecido", 390, 844, c("black-70"), x=0, y=0),
            Use("Admin/Sidebar", name="sidebar", x=0, y=0, h=844),
        ], free=True, w=390, h=844, clip=True, fill=c("deep")), ops

    # ═════════════════════════ página do design system ═════════════════════════
    def design_system(self):
        s = self.s
        s.render(Col("Título", [
            tx("Krioltur Backoffice · Design system", 40, "#F8FAFC", 700),
            tx("Variáveis admin/*, estilos de texto Admin/* e componentes Admin/* recriados a partir de "
               "admin/tailwind.config.js e admin/src.", 16, "#CBD5E1"),
        ], gap=8), 0, -2000)
        swatches = []
        for name, hexa in COLORS.items():
            swatches.append(Col(name, [
                F("amostra", w=152, h=64, r=12, fill=c(name), stroke="#FFFFFF33"),
                tx(f"admin/{name}", 12, "#F8FAFC", 600), tx(hexa, 11, "#CBD5E1"),
            ], gap=4, w=152))
        colors = s.render(F("Cores", swatches, row=True, wrap=True, gap=16, rowgap=20, pad=32, w=1920, r=24,
                            fill="#334155"), 0, -1860)
        type_rows = []
        for name, (size, wt, lh, ls, case) in STYLES.items():
            type_rows.append(Row(name, [
                tx(f"{name}  ·  {size}px / {wt}", 12, "#94A3B8", w=360),
                st("Praia de Santa Maria, Sal", name),
            ], gap=24))
        y = -1860 + self.size(colors)[1] + 80
        types = s.render(F("Escala tipográfica", type_rows, gap=16, pad=32, w=1920, r=24, fill=c("deep")), 0, y)
        y += self.size(types)[1] + 120
        # dispõe os componentes em filas, cada um com o nome por cima
        x, row_h, max_w = 0, 0, 2400
        for name, cid in self.comp_ids:
            w, h = self.size(cid)
            cell_w = max(w, len(name) * 7.5)
            if x and x + cell_w > max_w:
                x, y, row_h = 0, y + row_h + 80, 0
            s.render(tx(name, 12, "#FBBF24", 600), x, y)
            s.cmd("node.set", {"ids": [cid], "props": {"x": x, "y": y + 28}})
            x += cell_w + 64
            row_h = max(row_h, h + 28)
        s.cmd("page.setBackground", {"color": "#0B1120"})

    def size(self, nid):
        got = self.s.cmd("node.get", {"id": nid, "fields": ["width", "height"]})
        got = got.get("node", got)
        return got["width"], got["height"]

    # ═════════════════════════ montagem ═════════════════════════
    def screens(self):
        s = self.s
        frames = {}
        y = 0

        s.render(Col("Nota", [
            tx("Krioltur · Backoffice", 56, "#F8FAFC", 700),
            tx("Atenção: todos os números, nomes, emails, datas e IPs destes ecrãs são dados de exemplo "
               "(ilustrativos), não são dados reais. Os nomes de ilhas e lugares vêm dos seeds do backend.", 22,
               "#FBBF24", 500),
        ], gap=12), 0, -260)
        s.cmd("page.setBackground", {"color": "#0B0F19"})

        def row(title, items):
            nonlocal y
            s.render(tx(title, 36, "#F8FAFC", 700), 0, y)
            y += 100
            x, tallest = 0, 0
            for label, spec, min_h in items:
                rid, w, h = self.frame(spec, x, y, min_h, stretch=label.startswith("Sidebar"))
                s.render(tx(label, 20, "#94A3B8", 600), x, y - 36)
                frames[label] = rid
                x += max(w, 520) + 120
                tallest = max(tallest, h)
            y += tallest + 160

        row("Autenticação", [
            ("Login · /login", self.auth_login(), None),
            ("Login · passo 2, código · /login", self.auth_login(otp=True), None),
            ("Recuperar senha · /forgot-password", self.auth_recovery(), None),
            ("Redefinir senha · /reset-password", self.auth_recovery(reset=True), None),
        ])
        for group, pages in self.PAGES:
            title = {"MAIN": "Principal", "MANAGEMENT": "Gestão", "BUSINESS": "Negócio", "SYSTEM": "Sistema"}[group]
            items = []
            for name, route, active, header, crumb, fn in pages:
                items.append((f"{name} · {route}", (name, active, header, crumb, fn), SHELL_H))
            # os ecrãs são construídos um a um (as ops das tabelas dependem do ecrã atual)
            s.render(tx(title, 36, "#F8FAFC", 700), 0, y)
            y += 100
            x, tallest = 0, 0
            for label, (name, active, header, crumb, fn), min_h in items:
                spec = self.page_spec(name, active, header, crumb, getattr(self, fn))
                rid, w, h = self.frame(spec, x, y, min_h, stretch=True)
                s.render(tx(label, 20, "#94A3B8", 600), x, y - 36)
                frames[label] = rid
                x += w + 120
                tallest = max(tallest, h)
            y += tallest + 160

        s.render(tx("Overlays", 36, "#F8FAFC", 700), 0, y)
        y += 100
        x = 0
        for label, spec in self.overlays():
            rid, w, h = self.frame(spec, x, y)
            s.render(tx(label, 20, "#94A3B8", 600), x, y - 36)
            frames[label] = rid
            x += w + 120
        y += 960 + 160

        collapsed = self.page_spec("Shell · sidebar recolhida", ["Users"], "Users", "Users", self.p_users_wide,
                                   collapsed=True)
        row("Shell", [
            ("Sidebar recolhida (w-16)", collapsed, SHELL_H),
            ("Móvel 390 · menu fechado", self.mobile(), 844),
            ("Móvel 390 · menu aberto", self.mobile(open_menu=True), None),
        ])
        return frames

    def p_users_wide(self, ops):
        """Exemplo do shell recolhido: o conteúdo (1328 px) ganha a largura libertada pela sidebar."""
        head = self.header("Usuários", "248 contas cadastradas", "users", ops)
        cols = [("Nome", 400), ("Email", 438), ("Papel", 200), ("Status", 210), ("", 80)]
        rows = [[("avatar", n), ("text", e), ("comp", f"Admin/Badge/Papel {r}"),
                 ("comp", f"Admin/Status/{'Bloqueado' if b else 'Ativo'}"), ("actions", "ver")]
                for n, e, r, b, _, _ in self.users_rows()[:12]]
        return [head, Sp(24), self.search("Buscar por nome ou email..."), Sp(20),
                self.table(cols, rows, width=1328)]


def build(s):
    """Cria as páginas "Backoffice · Design system" e "Backoffice" na sessão dada. Devolve {rótulo: id}."""
    b = Backoffice(s)
    s.page(PAGE_DS)
    s.variables("Backoffice", {f"admin/{k}": v for k, v in COLORS.items()})
    for name, (size, wt, lh, ls, case) in STYLES.items():
        s.text_style(name, size, wt, lh=lh, ls=ls, case=case)
    b.build_components()
    b.design_system()
    s.page(PAGE)
    frames = b.screens()
    s.backoffice_frames = frames
    return frames


if __name__ == "__main__":
    import time
    t0 = time.time()
    session = ui.Session()
    try:
        frames = build(session)
        out = ui.DESIGN / "figcraft" / "_backoffice-teste.figcraft"
        session.save(out)
        print(f"{len(frames)} ecrãs em {time.time() - t0:.0f}s → {out}")
        if len(sys.argv) > 1:  # pasta opcional para capturas de verificação
            folder = Path(sys.argv[1])
            folder.mkdir(parents=True, exist_ok=True)
            session.page(PAGE)
            for i, (label, rid) in enumerate(frames.items()):
                session.shot([rid], folder / f"{i:02d}.png", max_size=2000)
                print(f"{i:02d} {label}")
            session.page(PAGE_DS)
            ids = session.cmd("node.find", {"type": "component", "limit": 500})["ids"]
            session.shot(ids, folder / "ds.png", max_size=2400)
    finally:
        session.close()
