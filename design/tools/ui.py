"""Construtor declarativo de ecrãs para o FigCraft (via figcraft-cli mcp, sem janela).

Descreve-se uma árvore (F, T, Icon, Img, Rect, Use…) e o `Session` traduz para um lote de
comandos: frames com auto layout, variáveis de cor, estilos de texto, componentes e instâncias.

Cores: "$app/accent" liga a uma variável; "#RRGGBB[AA]" é literal; None é sem preenchimento.
Tamanhos (w/h): int = fixo, "fill" = preencher (só dentro de auto layout), None = abraçar.
"""
import json
import re
import subprocess
from pathlib import Path

CLI = "/Users/ideiamacbookpro/.local/bin/figcraft-cli"
ROOT = Path(__file__).resolve().parents[2]  # kriolturcv/
DESIGN = ROOT / "design"
ICONS_DIR = DESIGN / "tools" / "icons"  # <lib>/<nome>.svg
FONTS = DESIGN / "fontes"
READ_ROOTS = ["/Users/ideiamacbookpro/santos"]
WEIGHTS = {400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold"}


# ───────────────────────── nós ─────────────────────────
class N:
    def __init__(self, kind, **kw):
        self.kind = kind
        self.kw = kw


def F(name, kids=(), row=False, free=False, gap=0, pad=0, fill=None, stroke=None, sw=1, sides=None,
      r=0, w=None, h=None, main="min", cross="min", wrap=False, rowgap=None, clip=False, shadow=None,
      opacity=None, x=None, y=None, abs=False, blur=None):
    """Frame. row=True horizontal; free=True sem auto layout (filhos com x/y)."""
    return N("frame", name=name, kids=[k for k in kids if k is not None], row=row, free=free, gap=gap, pad=pad,
             fill=fill, stroke=stroke, sw=sw, sides=sides, r=r, w=w, h=h, main=main, cross=cross, wrap=wrap,
             rowgap=rowgap, clip=clip, shadow=shadow, opacity=opacity, x=x, y=y, abs=abs, blur=blur)


def T(text, size=14, wt=400, color="#000000", w=None, family="Inter", lh=None, ls=None, align=None, case=None,
      name=None, style=None, italic=False, x=None, y=None, abs=False, lines=None):
    return N("text", text=str(text), size=size, wt=wt, color=color, w=w, family=family, lh=lh, ls=ls, align=align,
             case=case, name=name, style=style, italic=italic, x=x, y=y, abs=abs, lines=lines)


def Icon(name, size=20, color="#000000", lib="ph", weight=None, x=None, y=None, abs=False):
    """lib "ph" = Phosphor (weight None|"fill"), lib "lu" = Lucide (traço)."""
    return N("icon", icon=name, size=size, color=color, lib=lib, weight=weight, x=x, y=y, abs=abs)


def Img(path, w, h, r=0, name="Imagem", x=None, y=None, abs=False):
    return N("image", path=str(path), w=w, h=h, r=r, name=name, x=x, y=y, abs=abs)


def Rect(name="Retângulo", w=10, h=10, fill=None, r=0, stroke=None, x=None, y=None, abs=False, opacity=None,
         ellipse=False, shadow=None, sw=1):
    return N("rect", name=name, w=w, h=h, fill=fill, r=r, stroke=stroke, x=x, y=y, abs=abs, opacity=opacity,
             ellipse=ellipse, shadow=shadow, sw=sw)


def Dot(size, fill, **kw):
    return Rect(kw.pop("name", "Ponto"), size, size, fill, ellipse=True, **kw)


def Vec(path, fill=None, stroke=None, sw=1, name="Vetor", x=None, y=None, abs=False, w=None, h=None, opacity=None,
        cap=None):
    """Vetor a partir de dados SVG em coordenadas do pai (a caixa fica onde o desenho está)."""
    return N("vector", path=path, fill=fill, stroke=stroke, sw=sw, name=name, x=x, y=y, abs=abs, w=w, h=h,
             opacity=opacity, cap=cap)


def Use(component, text=None, name=None, w=None, h=None, x=None, y=None, abs=False):
    """Instância de um componente registado com Session.component; text = {propriedade: valor}."""
    return N("use", component=component, text=text or {}, name=name, w=w, h=h, x=x, y=y, abs=abs)


def Spacer(w="fill", h=1, name="Espaço"):
    return F(name, w=w, h=h)


def Grad(*stops, start=(0.5, 0), end=(0.5, 1)):
    return {"type": "linearGradient", "stops": list(stops), "from": list(start), "to": list(end)}


def alpha(hex_, a):
    return hex_[:7] + "%02X" % round(a * 255)


# ───────────────────────── SVG → caminho ─────────────────────────
_TOK = re.compile(r"[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?")
_ARGS = {"M": 2, "L": 2, "H": 1, "V": 1, "C": 6, "S": 4, "Q": 4, "T": 2, "A": 7, "Z": 0}


def scale_path(d, s):
    """Escala um caminho SVG por s (aceita flags de arco coladas)."""
    out, i, n = [], 0, len(d)
    num = re.compile(r"[\s,]*([-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?)")
    flag = re.compile(r"[\s,]*([01])")
    cmd_re = re.compile(r"[\s,]*([MmLlHhVvCcSsQqTtAaZz])")
    cmd = None
    first = True
    while i < n:
        m = cmd_re.match(d, i)
        if m:
            cmd = m.group(1)
            i = m.end()
            if cmd in "Zz":
                out.append("Z")
                continue
        elif not num.match(d, i):
            break
        U = cmd.upper()
        vals = []
        for k in range(_ARGS[U]):
            mm = (flag if U == "A" and k in (3, 4) else num).match(d, i)
            vals.append(float(mm.group(1)))
            i = mm.end()
        if U == "A":
            vals = [vals[0] * s, vals[1] * s, vals[2], int(vals[3]), int(vals[4]), vals[5] * s, vals[6] * s]
        else:
            vals = [v * s for v in vals]
        c = cmd
        if first and c == "m":
            c = "M"
        first = False
        out.append(c + " " + " ".join(("%g" % round(v, 3)) for v in vals))
        if cmd in "Mm":
            cmd = "L" if cmd == "M" else "l"
    return " ".join(out)


def _svg_to_path(svg):
    """Junta todas as formas de um SVG de ícone num só caminho."""
    parts = []
    for tag, attrs in re.findall(r"<(path|circle|rect|line|polyline|polygon|ellipse)\b([^>]*?)/?>", svg, re.S):
        a = dict(re.findall(r'([\w-]+)="([^"]*)"', attrs))
        g = lambda k, d=0.0: float(a.get(k, d))
        if tag == "path":
            parts.append(scale_path(a["d"].strip(), 1))  # normaliza e torna o 1.º "m" absoluto
        elif tag in ("circle", "ellipse"):
            cx, cy = g("cx"), g("cy")
            rx = g("r") if tag == "circle" else g("rx")
            ry = g("r") if tag == "circle" else g("ry")
            parts.append(f"M {cx-rx} {cy} A {rx} {ry} 0 1 0 {cx+rx} {cy} A {rx} {ry} 0 1 0 {cx-rx} {cy} Z")
        elif tag == "rect":
            x, y, w, h = g("x"), g("y"), g("width"), g("height")
            r = g("rx", a.get("ry", 0))
            if r:
                parts.append(f"M {x+r} {y} H {x+w-r} A {r} {r} 0 0 1 {x+w} {y+r} V {y+h-r} "
                             f"A {r} {r} 0 0 1 {x+w-r} {y+h} H {x+r} A {r} {r} 0 0 1 {x} {y+h-r} V {y+r} "
                             f"A {r} {r} 0 0 1 {x+r} {y} Z")
            else:
                parts.append(f"M {x} {y} H {x+w} V {y+h} H {x} Z")
        elif tag == "line":
            parts.append(f"M {g('x1')} {g('y1')} L {g('x2')} {g('y2')}")
        else:
            p = [float(v) for v in re.split(r"[\s,]+", a["points"].strip())]
            d = f"M {p[0]} {p[1]} " + " ".join(f"L {p[i]} {p[i+1]}" for i in range(2, len(p), 2))
            parts.append(d + (" Z" if tag == "polygon" else ""))
    return " ".join(parts)


def paint(c):
    if c is None:
        return "none"
    if isinstance(c, str) and c.startswith("$"):
        return {"$var": c[1:]}
    return c


# ───────────────────────── sessão ─────────────────────────
class Session:
    def __init__(self):
        args = [CLI, "mcp"]
        for r in READ_ROOTS + [str(DESIGN)]:
            args += ["--automation-read-root", r]
        args += ["--automation-write-root", str(DESIGN)]
        self.p = subprocess.Popen(args, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                  stderr=subprocess.DEVNULL, text=True, bufsize=1)
        self._id = 0
        self._n = 0
        self.components = {}  # nome -> {"id", "w", "h"}
        self._icon_paths = {}
        self.current_page = None
        self._rpc("initialize", {"protocolVersion": "2025-06-18", "capabilities": {},
                                 "clientInfo": {"name": "krioltur-ui", "version": "1"}})
        self._rpc("notifications/initialized", notify=True)
        for f in sorted(FONTS.glob("*.ttf")):
            self.cmd("text.loadFont", {"path": str(f)})

    # — transporte —
    def _rpc(self, method, params=None, notify=False):
        msg = {"jsonrpc": "2.0", "method": method}
        if params is not None:
            msg["params"] = params
        if not notify:
            self._id += 1
            msg["id"] = self._id
        self.p.stdin.write(json.dumps(msg, ensure_ascii=False) + "\n")
        self.p.stdin.flush()
        if notify:
            return None
        while True:
            line = self.p.stdout.readline()
            if not line:
                raise RuntimeError("figcraft-cli fechou a ligação")
            res = json.loads(line)
            if res.get("id") == self._id:
                return res

    def call(self, tool, args=None, image=None):
        r = self._rpc("tools/call", {"name": tool, "arguments": args or {}})
        if "error" in r:
            raise RuntimeError(f"{tool}: {r['error']}")
        res = r["result"]
        texts = []
        for part in res.get("content", []):
            if part.get("type") == "text":
                texts.append(part["text"])
            elif part.get("type") == "image" and image:
                import base64
                Path(image).write_bytes(base64.b64decode(part["data"]))
        txt = "\n".join(texts)
        if res.get("isError"):
            raise RuntimeError(f"{tool}: {txt[:2000]}")
        try:
            return json.JSONDecoder().raw_decode(txt)[0]
        except Exception:
            return txt

    def cmd(self, command, params=None):
        return self.call("run_command", {"command": command, "params": params or {}})

    def batch(self, steps):
        if not steps:
            return {}
        res = self.call("batch", {"commands": steps})
        if isinstance(res, dict):
            res = res.get("results", res)
        out = {}
        for step, r in zip(steps, res):
            if "as" in step:
                out[step["as"]] = r
        return out

    # — documento —
    def page(self, name):
        pages = self.cmd("page.list")
        lst = pages.get("pages", pages) if isinstance(pages, dict) else pages
        for p in lst:
            if p.get("name") == name:
                self.cmd("page.select", {"id": p["id"]})
                self.current_page = p["id"]
                return p["id"]
        if len(lst) == 1 and lst[0].get("name") in ("Page 1", "Página 1"):
            self.cmd("page.rename", {"id": lst[0]["id"], "name": name})
            self.current_page = lst[0]["id"]
            return lst[0]["id"]
        r = self.cmd("page.add", {"name": name})
        pid = r.get("id") if isinstance(r, dict) else r
        self.cmd("page.select", {"id": pid})
        self.current_page = pid
        return pid

    def page_background(self, color):
        self.cmd("page.setBackground", {"color": color})

    def variables(self, collection, values):
        """values: {"app/accent": "#9184D9", "app/raio": 8}"""
        steps = [{"command": "variable.createCollection", "params": {"name": collection}}]
        for name, v in values.items():
            typ = "color" if isinstance(v, str) and v.startswith("#") else (
                "number" if isinstance(v, (int, float)) else "string")
            steps.append({"command": "variable.create",
                          "params": {"collection": collection, "name": name, "type": typ, "value": v}})
        self.batch(steps)

    def text_style(self, name, size, wt=400, lh=None, ls=None, family="Inter", case=None):
        tmp = self.cmd("node.create", {"type": "text", "text": "Ag", "props": self._font(family, wt, size, lh, ls, case)})
        self.cmd("style.create", {"type": "text", "name": name, "from": tmp["id"]})
        self.cmd("edit.delete", {"ids": [tmp["id"]]})

    def save(self, path):
        return self.call("save_file", {"path": str(path)})

    def shot(self, ids, path, max_size=1600):
        return self.call("screenshot", {"ids": ids, "maxSize": max_size}, image=str(path))

    def close(self):
        try:
            self.p.stdin.close()
            self.p.wait(timeout=10)
        except Exception:
            self.p.kill()

    # — ícones —
    def _icon_d(self, lib, name, weight):
        key = (lib, name, weight)
        if key not in self._icon_paths:
            fname = f"{name}-{weight}" if weight else name
            self._icon_paths[key] = _svg_to_path((ICONS_DIR / lib / f"{fname}.svg").read_text())
        return self._icon_paths[key]

    def icon_component(self, lib, name, weight=None):
        cname = f"Ícone/{'Phosphor' if lib == 'ph' else 'Lucide'}/{name}{'-' + weight if weight else ''}"
        if cname in self.components:
            return cname
        # os componentes de ícone vivem numa grelha na página atual de ícones
        k = sum(1 for c in self.components if c.startswith("Ícone/"))
        back = self.current_page
        self.page("Ícones")
        d = scale_path(self._icon_d(lib, name, weight), 24 / (256 if lib == "ph" else 24))
        steps = [{"command": "node.create", "as": "c", "params": {
            "type": "component", "name": cname, "x": (k % 12) * 48, "y": (k // 12) * 48, "width": 24, "height": 24,
            "select": False, "props": {"fill": "none", "clip": False}}}]
        props = {"constraints": {"horizontal": "scale", "vertical": "scale"}}
        if lib == "ph":
            props.update({"fill": "#101828", "stroke": "none"})
        else:
            props.update({"fill": "none", "stroke": "#101828", "strokeWeight": 2, "strokeAlign": "center",
                          "strokeCap": "round", "strokeJoin": "round"})
        steps.append({"command": "node.create", "params": {
            "type": "vector", "name": "traço", "parent": {"$ref": "c"}, "path": d, "x": 0, "y": 0,
            "select": False, "props": props}})
        out = self.batch(steps)
        self.components[cname] = {"id": out["c"]["id"], "w": 24, "h": 24}
        if back is not None:
            self.cmd("page.select", {"id": back})
            self.current_page = back
        return cname

    # — compilação —
    def _font(self, family, wt, size, lh=None, ls=None, case=None, italic=False):
        style = WEIGHTS[wt]
        if italic:
            style = "Italic" if wt == 400 else style + " Italic"
        p = {"fontFamily": family, "fontStyle": style, "fontSize": size}
        if lh:
            p["lineHeight"] = lh
        if ls is not None:
            p["letterSpacing"] = ls
        if case:
            p["textCase"] = case
        return p

    def _ref(self):
        self._n += 1
        return f"n{self._n}"

    def _size(self, steps, ref, w, h, hug_ok):
        s = {}
        for axis, v in (("sizingH", w), ("sizingV", h)):
            if v == "fill":
                s[axis] = "fill"
            elif isinstance(v, (int, float)):
                s[axis] = "fixed"
            elif hug_ok:
                s[axis] = "hug"
        if s:
            steps.append({"command": "node.set", "params": {"ids": [{"$ref": ref}], "props": s}})

    def _emit(self, node, parent, steps, icons, root_xy=None):
        k = node.kw
        ref = self._ref()
        base = {"select": False}
        if parent is not None:
            base["parent"] = parent
        if root_xy:
            base["x"], base["y"] = root_xy
        elif k.get("x") is not None or k.get("y") is not None:
            base["x"], base["y"] = k.get("x") or 0, k.get("y") or 0

        if node.kind in ("frame", "component"):
            layout = None if k["free"] else ("horizontal" if k["row"] else "vertical")
            props = {"layout": layout, "fill": paint(k["fill"]), "clip": k["clip"]}
            if layout:
                props.update({"gap": k["gap"], "padding": list(k["pad"]) if isinstance(k["pad"], tuple) else k["pad"],
                              "mainAlign": k["main"], "crossAlign": k["cross"]})
                if k["wrap"]:
                    props["wrap"] = True
                    props["crossGap"] = k["rowgap"] if k["rowgap"] is not None else k["gap"]
            if isinstance(k["fill"], dict):
                props.pop("fill")
                props["fills"] = [k["fill"]]
            elif isinstance(k["fill"], list):
                props.pop("fill")
                props["fills"] = [paint(c) for c in k["fill"]]
            if k["stroke"]:
                props.update({"stroke": paint(k["stroke"]), "strokeWeight": k["sw"], "strokeAlign": "inside"})
                if k["sides"]:
                    props["strokeSides"] = [k["sw"] if s else 0 for s in k["sides"]]
            if k["r"]:
                props["cornerRadius"] = k["r"]
            effects = []
            if k["shadow"]:
                dx, dy, rad, col = k["shadow"]
                effects.append({"type": "dropShadow", "color": col, "offset": [dx, dy], "radius": rad})
            if k["blur"]:
                effects.append({"type": "layerBlur", "radius": k["blur"]})
            if effects:
                props["effects"] = effects
            if k["opacity"] is not None:
                props["opacity"] = k["opacity"]
            if k["abs"]:
                props["absolute"] = True
            base.update({"type": node.kind, "name": k["name"], "props": props,
                         "width": k["w"] if isinstance(k["w"], (int, float)) else 10,
                         "height": k["h"] if isinstance(k["h"], (int, float)) else 10})
            steps.append({"command": "node.create", "as": ref, "params": base})
            if parent is not None:
                self._size(steps, ref, k["w"], k["h"], bool(layout))
            for child in k["kids"]:
                self._emit(child, {"$ref": ref}, steps, icons)
            if parent is None:
                self._size(steps, ref, k["w"], k["h"], bool(layout))
            return ref

        if node.kind == "text":
            props = {}
            if not k["style"]:
                props = self._font(k["family"], k["wt"], k["size"], k["lh"], k["ls"], k["case"], k["italic"])
            props["fill"] = paint(k["color"])
            if k["align"]:
                props["textAlign"] = k["align"]
            if k["abs"]:
                props["absolute"] = True
            base.update({"type": "text", "text": k["text"], "props": props})
            if k["name"]:
                base["name"] = k["name"]
            if isinstance(k["w"], (int, float)):
                base["width"] = k["w"]
            steps.append({"command": "node.create", "as": ref, "params": base})
            if k["style"]:
                steps.append({"command": "style.apply", "params": {"ids": [{"$ref": ref}], "style": k["style"]}})
            if k["w"] is not None:
                p = {"textAutoResize": "height"}
                if k["w"] == "fill":
                    p["sizingH"] = "fill"
                else:
                    p["width"] = k["w"]
                if k["lines"]:
                    p.update({"maxLines": k["lines"], "textAutoResize": "truncate"})
                steps.append({"command": "node.set", "params": {"ids": [{"$ref": ref}], "props": p}})
            return ref

        if node.kind == "icon":
            comp = self.components[self.icon_component(k["lib"], k["icon"], k["weight"])]
            params = {"component": comp["id"]}
            if parent is not None:
                params["parent"] = parent
            steps.append({"command": "instance.create", "as": ref, "params": params})
            p = {"width": k["size"], "height": k["size"]}
            if k["abs"]:
                p["absolute"] = True
            if k["x"] is not None:
                p["x"], p["y"] = k["x"], k["y"] or 0
            if root_xy:
                p["x"], p["y"] = root_xy
            steps.append({"command": "node.set", "params": {"ids": [{"$ref": ref}], "props": p}})
            icons.append((ref, k["lib"], k["color"], k["size"]))
            return ref

        if node.kind == "image":
            params = {"path": k["path"], "name": k["name"], "mode": "fill",
                      "width": k["w"] if isinstance(k["w"], (int, float)) else 100,
                      "height": k["h"] if isinstance(k["h"], (int, float)) else 100}
            if parent is not None:
                params["parent"] = parent
            steps.append({"command": "image.place", "as": ref, "params": params})
            p = {}
            if k["r"]:
                p["cornerRadius"] = k["r"]
            if k["w"] == "fill":
                p["sizingH"] = "fill"
            if k["h"] == "fill":
                p["sizingV"] = "fill"
            if k["abs"]:
                p["absolute"] = True
            if k["x"] is not None:
                p["x"], p["y"] = k["x"], k["y"] or 0
            if root_xy:
                p["x"], p["y"] = root_xy
            if p:
                steps.append({"command": "node.set", "params": {"ids": [{"$ref": ref}], "props": p}})
            return ref

        if node.kind == "rect":
            props = {"fill": paint(k["fill"])}
            if isinstance(k["fill"], dict):
                props = {"fills": [k["fill"]]}
            if k["r"]:
                props["cornerRadius"] = k["r"]
            if k["stroke"]:
                props.update({"stroke": paint(k["stroke"]), "strokeWeight": k["sw"], "strokeAlign": "inside"})
            if k["opacity"] is not None:
                props["opacity"] = k["opacity"]
            if k["shadow"]:
                dx, dy, rad, col = k["shadow"]
                props["effects"] = [{"type": "dropShadow", "color": col, "offset": [dx, dy], "radius": rad}]
            if k["abs"]:
                props["absolute"] = True
            base.update({"type": "ellipse" if k["ellipse"] else "rectangle", "name": k["name"], "props": props,
                         "width": k["w"] if isinstance(k["w"], (int, float)) else 10,
                         "height": k["h"] if isinstance(k["h"], (int, float)) else 10})
            steps.append({"command": "node.create", "as": ref, "params": base})
            if k["w"] == "fill" or k["h"] == "fill":
                self._size(steps, ref, k["w"], k["h"], False)
            return ref

        if node.kind == "vector":
            props = {"fill": paint(k["fill"]), "stroke": paint(k["stroke"])}
            if isinstance(k["fill"], dict):
                props.pop("fill")
                props["fills"] = [k["fill"]]
            if k["stroke"]:
                props.update({"strokeWeight": k["sw"], "strokeAlign": "center"})
                if k["cap"]:
                    props.update({"strokeCap": k["cap"], "strokeJoin": "round"})
            if k["opacity"] is not None:
                props["opacity"] = k["opacity"]
            if k["abs"]:
                props["absolute"] = True
            base.setdefault("x", 0)
            base.setdefault("y", 0)
            base.update({"type": "vector", "name": k["name"], "path": k["path"], "props": props})
            if k["w"]:
                base["width"] = k["w"]
            if k["h"]:
                base["height"] = k["h"]
            steps.append({"command": "node.create", "as": ref, "params": base})
            return ref

        if node.kind == "use":
            comp = self.components[k["component"]]
            params = {"component": comp["id"]}
            if parent is not None:
                params["parent"] = parent
            steps.append({"command": "instance.create", "as": ref, "params": params})
            if k["text"]:
                steps.append({"command": "instance.setProperties",
                              "params": {"ids": [{"$ref": ref}], "properties": k["text"]}})
            p = {}
            if k["name"]:
                p["name"] = k["name"]
            for axis, dim, v in (("sizingH", "width", k["w"]), ("sizingV", "height", k["h"])):
                if v == "fill":
                    p[axis] = "fill"
                elif isinstance(v, (int, float)):
                    p[dim] = v
            if k["abs"]:
                p["absolute"] = True
            if k["x"] is not None:
                p["x"], p["y"] = k["x"], k["y"] or 0
            if root_xy:
                p["x"], p["y"] = root_xy
            if p:
                steps.append({"command": "node.set", "params": {"ids": [{"$ref": ref}], "props": p}})
            return ref
        raise ValueError(node.kind)

    def _ensure_icons(self, node):
        if node.kind == "icon":
            self.icon_component(node.kw["lib"], node.kw["icon"], node.kw["weight"])
        for c in node.kw.get("kids", []):
            self._ensure_icons(c)

    def _recolor(self, out, icons):
        if not icons:
            return
        finds = [{"command": "node.find", "as": f"q{i}", "params": {"root": out[ref]["id"], "type": "vector"}}
                 for i, (ref, *_) in enumerate(icons)]
        found = self.batch(finds)
        steps = []
        for i, (ref, lib, color, size) in enumerate(icons):
            ids = found[f"q{i}"]["ids"]
            props = {"fill": paint(color)} if lib == "ph" else {"stroke": paint(color),
                                                                "strokeWeight": round(2 * size / 24, 2)}
            steps.append({"command": "node.set", "params": {"ids": ids, "props": props}})
        self.batch(steps)

    def render(self, node, x=0, y=0, parent=None):
        """Cria a árvore na página atual e devolve o id da raiz."""
        self._ensure_icons(node)
        steps, icons = [], []
        ref = self._emit(node, parent, steps, icons, root_xy=(x, y))
        out = self.batch(steps)
        self._recolor(out, icons)
        return out[ref]["id"]

    def component(self, name, node, x=0, y=0, props=None):
        """Cria um componente a partir de um F(). props = {"Rótulo": "nome-da-camada-de-texto"}."""
        node.kind = "component"
        node.kw["name"] = name
        self._ensure_icons(node)
        steps, icons = [], []
        ref = self._emit(node, None, steps, icons, root_xy=(x, y))
        out = self.batch(steps)
        self._recolor(out, icons)
        cid = out[ref]["id"]
        self.components[name] = {"id": cid}
        for prop, layer in (props or {}).items():
            found = self.cmd("node.find", {"root": cid, "name": layer, "type": "text"})["ids"]
            # node.find procura por parte do nome: escolher a camada com o nome exato
            ids = []
            for i in found:
                info = self.call("get_node", {"id": i, "depth": 0})
                if info.get("node", info).get("name") == layer:
                    ids.append(i)
            if not ids:
                raise ValueError(f"{name}: camada de texto '{layer}' não encontrada")
            self.cmd("component.addProperty", {"id": ids[0], "name": prop, "type": "text"})
        return cid
