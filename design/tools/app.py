"""App móvel Krioltur (Expo) recriada no FigCraft a partir do código atual.

Fonte: screens/, components/, theme/ e i18n/locales/pt-PT.json.
"""
import json

from ui import DESIGN, ROOT, Dot, F, Grad, Icon, Img, Rect, Session, Spacer, T, Use, Vec

W, H = 390, 844
FOTOS = [ROOT / "assets" / n for n in ("welcome.jpg", "slide2.jpg", "slide3.jpg")]
TR = json.loads((ROOT / "i18n" / "locales" / "pt-PT.json").read_text())

COR = {
    "bg": "#161826", "surface": "#232532", "text": "#E9E9ED", "text-secondary": "#E9E9EDB3",
    "text-muted": "#E9E9ED8C", "accent": "#9184D9", "accent-soft": "#9184D929", "border": "#E9E9ED29",
    "progress-inactive": "#595D6C", "danger": "#E5484D", "glow": "#8C7CF0",
    "neutral-100": "#F3F5FE", "neutral-200": "#E4E7F5", "neutral-300": "#CFD3E5", "neutral-400": "#B2B6CA",
    "neutral-500": "#9397AB", "neutral-600": "#75798C", "neutral-700": "#595D6C", "neutral-800": "#3F424D",
    "neutral-900": "#292B31", "accent-100": "#F5F4FF", "accent-200": "#E7E5FE", "accent-300": "#D2CEFD",
    "accent-400": "#B5ABFC", "accent-500": "#968AE0", "accent-600": "#796CBF", "accent-700": "#5D5294",
    "accent-800": "#423A6A", "accent-900": "#2B2741",
}

ESTILOS = {  # nome: (tamanho, peso, entrelinha, espaçamento, caixa)
    "App/Display": (34, 500, 40, None, None),
    "App/Título auth": (30, 500, 36, None, None),
    "App/Título 1": (28, 500, 33, None, None),
    "App/Título passo": (25, 500, 30, None, None),
    "App/Título 2": (23, 500, 28, None, None),
    "App/Corpo grande": (16, 400, 22, None, None),
    "App/Corpo": (15, 400, 21, None, None),
    "App/Cartão": (15, 600, 21, None, None),
    "App/Nota": (13, 400, 18, None, None),
    "App/Legenda": (12, 400, 16, None, None),
    "App/Sobretítulo": (11, 700, 13, 1.5, "upper"),
    "App/Sobretítulo auth": (12, 700, 15, 1.5, "upper"),
}


def t(chave, **kw):
    v = TR
    for p in chave.split("."):
        v = v[p]
    for k, x in kw.items():
        v = v.replace("{{%s}}" % k, str(x))
    return v


def txt(s, style, color="$app/text", **kw):
    return T(s, color=color, style=style, **kw)


# ───────────────────────── peças ─────────────────────────
def status_bar():
    sinais = F("Indicadores", [
        F("Rede", [Rect("b1", 3, 4, "$app/text", r=1), Rect("b2", 3, 6, "$app/text", r=1),
                   Rect("b3", 3, 8, "$app/text", r=1), Rect("b4", 3, 11, "$app/text", r=1)], row=True, gap=2,
          cross="max"),
        F("Bateria", [Rect("carga", 18, 7, "$app/text", r=1.5)], row=True, w=24, h=12, pad=2.5, r=3.5,
          stroke="$app/text-muted", cross="center"),
    ], row=True, gap=7, cross="center")
    return F("Barra de estado", [T("9:41", 16, 600, "$app/text"), sinais], row=True, w=W, h=47, pad=(6, 28, 0, 34),
             main="spaceBetween", cross="center")


def home_indicator():
    return F("Indicador de início", [Rect("barra", 134, 5, "$app/text", r=3)], row=True, w=W, h=34, main="center",
             cross="max", pad=(0, 0, 8, 0))


def primary(label="Continuar"):
    return F("Botão principal", [T(label, 16, 700, "$app/accent", name="rótulo")], row=True, w=342, h=56, r=999,
             stroke="$app/accent", sw=1.5, main="center", cross="center", pad=(0, 24))


def social(label, logo):
    return F("Botão social", [Icon(logo, 18, "$app/text", weight="fill" if logo == "apple-logo" else "bold"),
                              T(label, 15, 600, "$app/text", name="rótulo")], row=True, w=342, h=52, r=8, gap=8,
             fill="$app/surface", stroke="$app/border", main="center", cross="center")


def field(label, value, estado="normal"):
    borda = {"normal": "$app/border", "foco": "$app/accent", "erro": "$app/danger", "senha": "$app/border"}[estado]
    inner = [T(value, 16, 400, "$app/text", w="fill", name="valor")]
    if estado == "senha":
        inner.append(Icon("eye", 20, "$app/text-muted"))
    kids = [T(label, 13, 600, "$app/text-secondary", name="rótulo"),
            F("Caixa", inner, row=True, w="fill", h=52, r=8, gap=8, pad=(0, 16), fill="$app/surface", stroke=borda,
              cross="center")]
    if estado == "erro":
        kids.append(T(t("auth.errors.invalidEmail"), 12, 400, "$app/danger", name="erro"))
    return F("Campo", kids, w=342, gap=4)


INTERESSES = [("family-roots", "familyRoots", "house-line"), ("kite-surf", "kiteSurf", "wind"),
              ("trails", "trails", "mountains"), ("morna-food", "mornaFood", "music-notes"),
              ("diving", "diving", "waves")]


def chip(label, icone, sel):
    cor = "$app/accent-200" if sel else "$app/neutral-300"
    return F("Interesse", [Icon(icone, 15, cor, weight="fill" if sel else None), T(label, 13, 400, cor, name="rótulo")],
             row=True, gap=6, pad=(9, 13), r=999, stroke="$app/accent" if sel else "$app/border",
             fill="$app/accent-soft" if sel else None, cross="center")


def island_option(nome, sub, sel, w=167):
    return F("Opção de ilha", [T(nome, 16, 600, "$app/text", w="fill", name="nome"),
                               T(sub, 13, 400, "$app/accent" if sel else "$app/text-muted", w="fill", name="legenda")],
             w=w, h=76, pad=16, gap=2, r=8, fill="$app/accent-soft" if sel else "$app/surface",
             stroke="$app/accent" if sel else "$app/border", main="center")


def language_option(code, nome, sel):
    badge = F("Selo", [T(code, 13, 700, "$app/bg" if sel else "$app/text-secondary", ls=0.5, name="código")],
              row=True, w=40, h=40, r=999, fill="$app/accent" if sel else "#FFFFFF0F", main="center", cross="center")
    kids = [badge, T(nome, 16, 600, "$app/text" if sel else "$app/text-secondary", w="fill", name="idioma")]
    if sel:
        kids.append(Icon("check-circle", 22, "$app/accent", weight="fill"))
    return F("Opção de idioma", kids, row=True, w=342, h=64, pad=(8, 16), gap=16, r=8, cross="center",
             fill="$app/accent-soft" if sel else "$app/surface", stroke="$app/accent" if sel else "$app/border")


def dots(total, ativo):
    return F("Paginação", [Rect("ativo" if i == ativo else "ponto", 20 if i == ativo else 6, 6,
                                "$app/accent" if i == ativo else "$app/progress-inactive", r=3)
                           for i in range(total)], row=True, gap=4)


def icon_button(icone, nome="Botão de ícone"):
    return F(nome, [Icon(icone, 19, "$app/neutral-300")], row=True, w=36, h=36, r=999, fill="$app/surface",
             stroke="$app/border", main="center", cross="center")


def search_bar(placeholder="Kel bo krê? Trails, kite, morna…", w=342, h=48, size=15):
    return F("Barra de pesquisa", [Icon("magnifying-glass", 16, "$app/neutral-500"),
                                   T(placeholder, size, 400, "$app/text-muted", name="texto", w="fill")],
             row=True, w=w, h=h, pad=(0, 16), gap=8, r=8, fill="$app/surface", stroke="$app/border", cross="center")


def island_card(foto, nome="Santiago", vila="Praia · Tarrafal"):
    return F("Cartão de ilha", [Img(foto, 128, 96, r=8, name="foto"), Spacer(w=128, h=2),
                                T(nome, 13, 600, "$app/text", lh=18, name="ilha"),
                                T(vila, 11, 400, "$app/text-muted", lh=13, name="vila")], w=128, gap=2)


def experience_card(foto, ilha="Fogo", nome="Pico do Fogo", nota="4.9", dif="Difícil", preco="Gratuito"):
    meta = F("meta", [F("nota", [Icon("star", 11, "$app/accent-400", weight="fill"),
                                 T(nota, 12, 400, "$app/text-secondary", lh=16, name="nota")], row=True, gap=3,
                        cross="center"),
                      T("· " + dif, 12, 400, "$app/text-secondary", lh=16, name="dificuldade"),
                      T("· " + preco, 12, 400, "$app/text-secondary", lh=16, name="preço")], row=True, gap=4,
             cross="center")
    corpo = F("texto", [T(ilha, 11, 700, "$app/accent", lh=13, ls=1, case="upper", name="ilha"),
                        T(nome, 15, 600, "$app/text", lh=21, w="fill", name="nome"), meta], w="fill", gap=2)
    return F("Cartão de experiência", [Img(foto, 64, 64, r=4, name="foto"), corpo], row=True, w=342, pad=8, gap=16,
             r=8, fill="$app/surface", stroke="$app/border", cross="center")


def featured_pick(eyebrow, titulo, desc):
    return F("Destaque", [
        F("sobretítulo", [Icon("path", 15, "$app/accent", weight="fill"),
                          T(eyebrow, 11, 700, "$app/accent-300", ls=1, case="upper", name="sobretítulo")], row=True,
          gap=4, cross="center"),
        T(titulo, 16, 500, "$app/text", lh=22, w="fill", name="título"),
        T(desc, 12, 400, "$app/neutral-400", lh=16, w="fill", name="descrição", lines=2),
    ], w=342, pad=16, gap=4, r=14, stroke="$app/accent-800", clip=True,
        fill=Grad("#423A6A80", "#23253280", start=(0, 0), end=(1, 1)))


TABS = [("discover", "house", "Descobrir"), ("islands", "compass", "Ilhas"), ("map", "map-trifold", "Mapa"),
        ("trip", "path", "Viagem"), ("guide", "lifebuoy", "Guia")]


def tab_bar(ativo):
    itens = []
    for key, icone, _ in TABS:
        on = key == ativo
        itens.append(F("separador " + key, [
            Icon(icone, 21, "$app/accent" if on else "$app/neutral-500", weight="fill" if on else None),
            T(t("tabs." + key), 11, 500, "$app/accent-300" if on else "$app/neutral-600", lh=13)],
            w="fill", gap=2, cross="center"))
    return F("Barra de separadores", [F("itens", itens, row=True, w=W), home_indicator()], w=W, pad=(8, 0, 0, 0),
             fill="$app/bg", stroke="$app/border", sides=(1, 0, 0, 0))


def back_button():
    return F("Botão voltar", [Icon("arrow-left", 18, "$app/text")], row=True, w=36, h=36, r=999, fill="$app/bg",
             stroke="$app/border", main="center", cross="center")


def like_pill(n, liked):
    return F("Gostar", [Icon("heart", 18, "$app/danger" if liked else "$app/neutral-300",
                             weight="fill" if liked else None),
                        T(n, 12, 600, "$app/text-secondary", name="contagem")], row=True, gap=4, pad=(4, 8), r=999,
             fill="$app/surface", stroke="$app/border", cross="center")


def glow(top, right):
    camadas = [(460, .03), (350, .05), (250, .08), (160, .13), (90, .2)]
    return [Rect("brilho", s, s, "#8C7CF0%02X" % round(a * 255), ellipse=True, x=W - (right - s / 2) - s,
                 y=top - s / 2, abs=True) for s, a in camadas]


def loading():
    return F("A carregar", [Rect("indicador", 28, 28, None, ellipse=True, stroke="$app/accent-800", sw=3)], w="fill",
             h="fill", main="center", cross="center")


def screen(nome, kids, h=H, estado_por_cima=False):
    if estado_por_cima:  # ecrãs com fotografia até ao topo: barra de estado sobreposta
        kids = kids + [Use("App/Barra de estado", x=0, y=0, abs=True)]
    return F(nome, kids, w=W, h=h, fill="$app/bg", clip=True)


def body(kids, pad=(0, 24), gap=0, **kw):
    kw.setdefault("h", "fill")
    return F("conteúdo", kids, w="fill", pad=pad, gap=gap, **kw)


def hero(h, foto, pag=None):
    kids = [Img(foto, W, h, name="fotografia", x=0, y=0),
            Rect("véu", W, h, Grad("#16182600", "#16182600", "#161826FF", start=(0.5, -0.22), end=(0.5, 1)), x=0, y=0)]
    if pag is not None:
        p = dots(3, pag)
        p.kw.update(x=24, y=h - 22)
        kids.append(p)
    return F("Herói", kids, free=True, w=W, h=h, abs=True, x=0, y=0, clip=True)


# ───────────────────────── ecrãs ─────────────────────────
def idioma(sel):
    textos = {k: json.loads((ROOT / "i18n" / "locales" / f"{k}.json").read_text())["languageSelection"]
              for k in ("en", "fr", "pt-PT")}
    c = textos[sel]
    opcoes = [Use("App/Opção de idioma/" + ("Selecionada" if k == sel else "Normal"),
                  text={"Código": b, "Idioma": n}) for k, b, n in
              (("en", "EN", "English"), ("fr", "FR", "Français"), ("pt-PT", "PT", "Português"))]
    return screen(f"01 Idioma · {sel}", glow(-60, -40) + [
        Use("App/Barra de estado"),
        body([txt("Krioltur", "App/Sobretítulo auth", "$app/accent"),
              F("centro", [F("textos", [txt(c["title"], "App/Display", w="fill"),
                                        txt(c["subtitle"], "App/Corpo", "$app/text-secondary", w="fill")], w="fill",
                             gap=8),
                           F("opções", opcoes, w="fill", gap=16),
                           Use("App/Botão principal", text={"Rótulo": c["continue"]})],
                w="fill", h="fill", gap=32, main="center")], pad=(16, 24, 0, 24)),
        Use("App/Indicador de início")])


def auth_header(titulo, sub):
    return [txt("Krioltur", "App/Sobretítulo auth", "$app/accent"), txt(titulo, "App/Título auth", w="fill"),
            F("subtítulo", [txt(sub, "App/Corpo", "$app/text-secondary", w="fill")], w="fill", pad=(0, 0, 8, 0))]


def rodape_auth(pergunta, ligacao):
    return F("rodapé", [T(pergunta + " ", 14, 400, "$app/text-secondary"), T(ligacao, 14, 600, "$app/accent")],
             row=True, w="fill", gap=4, main="center", pad=(8, 0, 0, 0))


def login(erro=False):
    campos = [
        Use("App/Campo/Erro" if erro else "App/Campo/Normal",
            text={"Rótulo": t("auth.login.emailLabel"), "Valor": "ana@exemplo" if erro else "ana@exemplo.cv"}),
        Use("App/Campo/Palavra-passe", text={"Rótulo": t("auth.login.passwordLabel"), "Valor": "••••••••••"}),
    ]
    divisor = F("divisor", [Rect("linha", "fill", 1, "$app/border"),
                            T(t("auth.login.orDivider"), 12, 400, "$app/text-muted"),
                            Rect("linha", "fill", 1, "$app/border")], row=True, w="fill", gap=8, cross="center")
    return screen("02b Iniciar sessão · erro" if erro else "02a Iniciar sessão", glow(-110, -70) + [
        Use("App/Barra de estado"),
        body(auth_header(t("auth.login.title"), t("auth.login.subtitle")) + campos + [
            Use("App/Botão principal", text={"Rótulo": t("auth.login.submit")}), divisor,
            Use("App/Botão social/Google", text={"Rótulo": t("auth.login.google")}),
            Use("App/Botão social/Apple", text={"Rótulo": t("auth.login.apple")}),
            rodape_auth(t("auth.login.noAccount"), t("auth.login.signUpLink"))], pad=24, gap=16),
        Use("App/Indicador de início")])


def signup():
    pais = F("campo país", [T(t("auth.signup.countryLabel"), 13, 600, "$app/text-secondary"),
                            F("Caixa", [T(t("auth.signup.countryPlaceholder"), 16, 400, "$app/text-muted")], row=True,
                              w="fill", h=52, r=8, pad=(0, 16), fill="$app/surface", stroke="$app/border",
                              cross="center")], w="fill", gap=4)

    def c(lbl, v, tipo="Normal"):
        return Use("App/Campo/" + tipo, text={"Rótulo": t(lbl), "Valor": v})

    return screen("03a Criar conta", glow(-110, -70) + [
        Use("App/Barra de estado"),
        body(auth_header(t("auth.signup.title"), t("auth.signup.subtitle")) + [
            c("auth.signup.nameLabel", "Ana Tavares"), c("auth.signup.emailLabel", "ana@exemplo.cv"), pais,
            c("auth.signup.passwordLabel", "••••••••••", "Palavra-passe"),
            c("auth.signup.confirmPasswordLabel", "••••••••••", "Palavra-passe"),
            Use("App/Botão principal", text={"Rótulo": t("auth.signup.submit")}),
            rodape_auth(t("auth.signup.haveAccount"), t("auth.signup.loginLink"))], pad=24, gap=16),
        Use("App/Indicador de início")])


def paises():
    linhas = [F("país " + p, [T(p, 16, 400, "$app/text")], w="fill", pad=(16, 0), stroke="$app/border",
                sides=(0, 0, 1, 0)) for p in
              ("Cape Verde", "Portugal", "France", "United Kingdom", "Germany", "Netherlands", "Spain", "Italy",
               "United States", "Brazil", "Afghanistan", "Albania")]
    folha = F("folha", [search_bar_plain("Search country"), Spacer(h=16)] + linhas, w=W, h="fill", pad=(24, 24, 0, 24),
              fill="$app/bg", r=[12, 12, 0, 0], clip=True)
    return screen("03b Escolher país", [Use("App/Barra de estado"), Spacer(h=8), folha])


def search_bar_plain(ph):
    return F("pesquisa", [T(ph, 16, 400, "$app/text-muted")], row=True, w="fill", h=48, r=8, pad=(0, 16),
             fill="$app/surface", stroke="$app/border", cross="center")


def welcome():
    chips = F("interesses", [Use(f"App/Interesse/{key}/{'Selecionado' if key == 'family-roots' else 'Normal'}")
                             for key, _, _ in INTERESSES], row=True, w="fill", gap=8, wrap=True)
    return screen("04 Boas-vindas", [
        hero(380, FOTOS[0], 0),
        body([F("folga", w="fill", h="fill"),
              F("textos", [txt("Krioltur", "App/Sobretítulo", "$app/accent-400"),
                           txt("Bem-vindo", "App/Display", w="fill"),
                           T(t("welcome.subtitle"), 14.5, 400, "$app/neutral-400", lh=21, w="fill")], w="fill", gap=8),
              Spacer(h=24), chips,
              F("ações", [Use("App/Botão principal", text={"Rótulo": t("welcome.continue")}),
                          T(t("welcome.skip"), 12.5, 400, "$app/neutral-500", w="fill", align="center")], w="fill",
                gap=16, pad=(24, 0, 16, 0))]),
        Use("App/Indicador de início")], estado_por_cima=True)


def ilhas(variant):
    sel = {"inicial": set(), "escolha": {"Santiago", "Sal"}, "explorar": set()}[variant]
    dados = [("Fogo", "Chã das Caldeiras"), ("Santo Antão", "Ribeira Grande"), ("Sal", "Santa Maria"),
             ("São Vicente", "Mindelo"), ("Santiago", "Praia · Tarrafal"), ("Boa Vista", "Sal Rei")]
    grelha = F("grelha", [Use("App/Opção de ilha/" + ("Selecionada" if n in sel else "Normal"),
                              text={"Nome": n, "Legenda": v}) for n, v in dados], row=True, w=342, gap=8, wrap=True)
    explorar = Use("App/Opção de ilha/" + ("Selecionada" if variant == "explorar" else "Normal"),
                   text={"Nome": t("islands.exploreName"), "Legenda": t("islands.exploreSubtitle")}, w=342)
    letra = {"inicial": "a", "escolha": "b", "explorar": "c"}[variant]
    return screen(f"05{letra} Ilhas · {variant}", [
        hero(260, FOTOS[0]),
        body([F("rolagem", [Spacer(h=190), dots(3, 1), Spacer(h=32),
              F("textos", [txt(t("islands.step"), "App/Sobretítulo", "$app/accent-400"),
                           txt(t("islands.title"), "App/Título passo", w="fill"),
                           T(t("islands.subtitle"), 14.5, 400, "$app/neutral-400", lh=21, w="fill")], w="fill", gap=4),
              Spacer(h=24), grelha, Spacer(h=8), explorar], w="fill", h="fill", clip=True),
              F("ações", [Use("App/Botão principal", text={"Rótulo": t("islands.continue")}),
                          T(t("islands.skip"), 12.5, 400, "$app/neutral-500", w="fill", align="center")], w="fill",
                gap=16, pad=(16, 0))]),
        Use("App/Indicador de início")], estado_por_cima=True)


ILHAS_HOME = [("Santiago", "Praia · Tarrafal", 0), ("Fogo", "Chã das Caldeiras", 1), ("Sal", "Santa Maria", 2),
              ("São Vicente", "Mindelo", 1), ("Santo Antão", "Ribeira Grande", 2), ("Boa Vista", "Sal Rei", 0)]
LUGARES = [("Santiago", "Cidade Velha", "4.8", "Fácil", "500 CVE", 2),
           ("Fogo", "Pico do Fogo", "4.9", "Difícil", "Gratuito", 1),
           ("Sal", "Praia de Santa Maria", "4.7", "Fácil", "Gratuito", 0),
           ("Sal", "Salinas de Pedra de Lume", "4.6", "Moderado", "500 CVE", 2),
           ("Santiago", "Mercado de Assomada", "4.5", "Fácil", "Gratuito", 1),
           ("Boa Vista", "Praia de Chaves", "4.8", "Fácil", "Gratuito", 0)]
DESC_CV = ("Antiga capital de Cabo Verde e Património Mundial da UNESCO. Fundada em 1462, foi a primeira cidade "
           "europeia nos trópicos. Possui fortaleza histórica, pelourinho e ruínas coloniais que contam a história "
           "da colonização portuguesa e do comércio de escravos.")


def cartao(lugar):
    ilha, nome, nota, dif, preco, f = lugar
    return Use(f"App/Cartão de experiência/Foto {f + 1}",
               text={"Ilha": ilha, "Nome": nome, "Nota": nota, "Dificuldade": "· " + dif, "Preço": "· " + preco})


def secao(titulo, extra, conteudo):
    return F("secção " + titulo, [F("cabeçalho", [txt(titulo, "App/Sobretítulo", "$app/neutral-500", w="fill"), extra],
                                    row=True, w="fill", cross="center"), conteudo], w="fill", gap=8)


def home(estado="normal"):
    if estado != "normal":
        miolo = loading() if estado == "carregar" else body(
            [T(t("home.error"), 15, 400, "$app/danger", lh=21, w="fill")], pad=24)
        return screen("06b Descobrir · a carregar" if estado == "carregar" else "06c Descobrir · erro",
                      [Use("App/Barra de estado"), miolo, Use("App/Barra de separadores/discover")])
    cabecalho = F("cabeçalho", [
        F("textos", [txt(t("home.greeting", name="Ana"), "App/Sobretítulo", "$app/accent-400", w="fill"),
                     txt(t("home.headline.explore"), "App/Título 2", w="fill")], w="fill", gap=4),
        F("ícones", [icon_button("heart", "Favoritos"), icon_button("lifebuoy", "Ajuda")], row=True, gap=8)],
        row=True, w="fill", gap=8)
    carrossel = F("carrossel", [F("fila", [Use(f"App/Cartão de ilha/Foto {f + 1}", text={"Ilha": n, "Vila": v})
                                           for n, v, f in ILHAS_HOME], row=True, gap=11, x=24, y=0)],
                  free=True, w=W, h=134, clip=True)
    ilhas_sec = F("secção ilhas", [
        F("cabeçalho", [txt(t("home.islandsSection.title"), "App/Sobretítulo", "$app/neutral-500", w="fill"),
                        T(t("home.islandsSection.all", count=9), 13, 600, "$app/accent")], row=True, w="fill",
          pad=(0, 24), cross="center"), carrossel], w=W, gap=8)

    def margem(*k):
        return F("margem", list(k), w=W, pad=(0, 24))

    return screen("06a Descobrir", [
        Use("App/Barra de estado"),
        F("conteúdo", [margem(cabecalho), margem(search_bar()), ilhas_sec,
                       margem(Use("App/Destaque", text={"Sobretítulo": t("home.featuredPick.eyebrow", island="Santiago"),
                                                        "Título": "Cidade Velha", "Descrição": DESC_CV})),
                       margem(secao(t("home.picksSection.title"),
                                    T(t("home.picksSection.subtitle"), 11, 400, "$app/neutral-600"),
                                    F("lista", [cartao(x) for x in LUGARES], w="fill", gap=16)))],
          w=W, gap=24, pad=(24, 0)),
        Use("App/Barra de separadores/discover")], h=None)


def pesquisa(estado):
    cab = F("cabeçalho", [Icon("arrow-left", 20, "$app/text"),
                          search_bar("Mindelo" if estado == "resultados" else
                                     ("neve" if estado == "vazio" else "Kel bo krê? Trails, kite, morna…"),
                                     w=306, h=44, size=16)], row=True, w=W, pad=(0, 24, 16, 24), gap=16,
            cross="center")
    if estado == "resultados":
        kids = [cartao(("São Vicente", "Mindelo - Baía de São Vicente", "4.7", "Fácil", "Gratuito", 1))]
        nome = "07b Pesquisa · resultados"
    else:
        msg = t("search.prompt") if estado == "inicial" else t("search.empty", query="neve")
        kids = [Spacer(h=16), T(msg, 15, 400, "$app/text-muted", w="fill", align="center")]
        nome = "07a Pesquisa · início" if estado == "inicial" else "07c Pesquisa · sem resultados"
    return screen(nome, [Use("App/Barra de estado"), cab, body(kids, pad=(0, 24), gap=16),
                         Use("App/Indicador de início")])


def heroi_detalhe(h, foto):
    b = back_button()
    b.kw.update(x=24, y=55)
    return F("Herói", [Img(foto, W, h, name="fotografia", x=0, y=0), b], free=True, w=W, h=h, clip=True)


def ilha_detalhe(vazio=False):
    nome, vila = ("Brava", "Nova Sintra") if vazio else ("Santiago", "Praia · Tarrafal")
    lista = (T(t("islandDetail.empty"), 15, 400, "$app/text-muted", w="fill") if vazio else
             F("lugares", [cartao(LUGARES[0]), cartao(LUGARES[4])], w="fill", gap=16))
    n = 0 if vazio else 2
    return screen("08b Ilha · sem lugares" if vazio else "08a Ilha · Santiago", [
        heroi_detalhe(200, FOTOS[2]),
        body([F("nome", [txt(nome, "App/Título 1", w="fill"),
                         txt(vila, "App/Corpo", "$app/text-secondary", w="fill")], w="fill", gap=8),
              txt(TR["islandDetail"]["placesCount_other" if n != 1 else "placesCount_one"].replace("{{count}}", str(n)),
                  "App/Sobretítulo", "$app/neutral-500", w="fill"), lista], pad=24, gap=16),
        Use("App/Indicador de início")], estado_por_cima=True)


def lugar_detalhe(liked):
    def meta(icone, s, cor="$app/neutral-400", fill=None):
        return F("meta", [Icon(icone, 14, cor, weight=fill), T(s, 13, 500, "$app/text-secondary")], row=True, gap=4,
                 cross="center")

    return screen("09b Lugar · com gosto" if liked else "09a Lugar", [
        heroi_detalhe(260, FOTOS[0]),
        body([F("cabeçalho", [F("textos", [T("Santiago", 11, 700, "$app/accent", ls=1.4, case="upper"),
                                           txt("Cidade Velha", "App/Título 1", w="fill")], w="fill", gap=4),
                              Use("App/Gostar/" + ("Ativo" if liked else "Normal"),
                                  text={"Contagem": "1246" if liked else "1245"})], row=True, w="fill", gap=16),
              F("detalhes", [meta("star", "4.8", "$app/accent-400", "fill"),
                             T(t("home.category.historia"), 13, 500, "$app/text-secondary"),
                             meta("clock", "08:00 - 18:00"), meta("ticket", "500 CVE")], row=True, w="fill", gap=16,
                wrap=True, cross="center"),
              txt(DESC_CV, "App/Corpo", "$app/text-secondary", w="fill"),
              F("localização", [Icon("map-pin", 14, "$app/neutral-500"),
                                T("14.9167, -23.6069", 12, 400, "$app/neutral-500")], row=True, gap=4,
                cross="center")], pad=24, gap=16),
        Use("App/Indicador de início")], estado_por_cima=True)


def lugar_erro():
    return screen("09c Lugar · erro", [
        F("centro", [T(t("placeDetail.error"), 15, 400, "$app/danger", lh=21, w=342, align="center"),
                     F("voltar", [T(t("placeDetail.back"), 15, 600, "$app/accent")], pad=(8, 16))], w="fill",
          h="fill", gap=16, main="center", cross="center")])


def brevemente(key, icone, n):
    return screen(f"10{n} {t('tabs.' + key)} · brevemente", [
        Use("App/Barra de estado"),
        F("centro", [Icon(icone, 32, "$app/neutral-500"), T(t("tabs." + key), 18, 600, "$app/text"),
                     T(t("auth.comingSoon"), 14, 400, "$app/text-muted")], w="fill", h="fill", gap=8, main="center",
          cross="center"),
        Use(f"App/Barra de separadores/{key}")])


# ───────────────────────── páginas ─────────────────────────
def componentes(s: Session):
    y = [0]

    def add(nome, node, x=0, props=None, h=100):
        s.component(nome, node, x=1500 + x, y=y[0], props=props)

    def linha(h):
        y[0] += h

    add("App/Barra de estado", status_bar()); linha(80)
    add("App/Indicador de início", home_indicator()); linha(70)
    add("App/Botão principal", primary(), props={"Rótulo": "rótulo"}); linha(90)
    add("App/Botão social/Google", social(t("auth.login.google"), "google-logo"), props={"Rótulo": "rótulo"})
    add("App/Botão social/Apple", social(t("auth.login.apple"), "apple-logo"), x=380, props={"Rótulo": "rótulo"})
    linha(86)
    for i, (nome, est) in enumerate((("Normal", "normal"), ("Palavra-passe", "senha"), ("Erro", "erro"))):
        add("App/Campo/" + nome, field("Email", "ana@exemplo.cv", est), x=i * 380,
            props={"Rótulo": "rótulo", "Valor": "valor"})
    linha(130)
    x = 0
    for key, tk, icone in INTERESSES:
        add(f"App/Interesse/{key}/Normal", chip(t("interests." + tk), icone, False), x=x, props={"Rótulo": "rótulo"})
        s.component(f"App/Interesse/{key}/Selecionado", chip(t("interests." + tk), icone, True), x=1500 + x,
                    y=y[0] + 50, props={"Rótulo": "rótulo"})
        x += 190
    linha(130)
    for i, sel in enumerate((False, True)):
        nome = "Selecionada" if sel else "Normal"
        add("App/Opção de ilha/" + nome, island_option("Santiago", "Praia · Tarrafal", sel), x=i * 200,
            props={"Nome": "nome", "Legenda": "legenda"})
        add("App/Opção de idioma/" + nome, language_option("PT", "Português", sel), x=420 + i * 360,
            props={"Código": "código", "Idioma": "idioma"})
    linha(110)
    for i in range(3):
        add(f"App/Cartão de ilha/Foto {i + 1}", island_card(FOTOS[i]), x=i * 150, props={"Ilha": "ilha", "Vila": "vila"})
    add("App/Botão de ícone", icon_button("heart"), x=480)
    add("App/Botão voltar", back_button(), x=540)
    add("App/Gostar/Normal", like_pill("1245", False), x=600, props={"Contagem": "contagem"})
    add("App/Gostar/Ativo", like_pill("1246", True), x=700, props={"Contagem": "contagem"})
    add("App/Barra de pesquisa", search_bar(), x=800, props={"Texto": "texto"})
    linha(170)
    for i in range(3):
        add(f"App/Cartão de experiência/Foto {i + 1}", experience_card(FOTOS[i]), x=i * 370,
            props={"Ilha": "ilha", "Nome": "nome", "Nota": "nota", "Dificuldade": "dificuldade", "Preço": "preço"})
    linha(120)
    add("App/Destaque", featured_pick("Em destaque em Santiago", "Cidade Velha", DESC_CV),
        props={"Sobretítulo": "sobretítulo", "Título": "título", "Descrição": "descrição"})
    linha(140)
    for i, (key, _, _) in enumerate(TABS):
        add(f"App/Barra de separadores/{key}", tab_bar(key), x=(i % 3) * 420)
        if i == 2:
            linha(120)
    linha(130)
    return y[0]


def guia(s: Session):
    def amostra(nome, hexa):
        return F(nome, [Rect("cor", 120, 72, "$app/" + nome, r=8, stroke="$app/border"),
                        T(nome, 12, 600, "$app/text"), T(hexa, 11, 400, "$app/neutral-500")], w=120, gap=4)

    base = [k for k in COR if not k.startswith(("neutral-", "accent-")) or k == "accent-soft"]
    rampa = lambda p: [k for k in COR if k.startswith(p + "-") and k[-1].isdigit()]

    def grupo(titulo, nomes):
        return F(titulo, [txt(titulo, "App/Sobretítulo", "$app/accent-400"),
                          F("amostras", [amostra(n, COR[n]) for n in nomes], row=True, w=1272, gap=24, wrap=True)],
                 gap=12)

    tipos = F("tipografia", [txt("Tipografia · Inter", "App/Sobretítulo", "$app/accent-400")] + [
        F(n, [T(f"{n[4:]}  ·  {v[0]}/{v[2]}  ·  {v[1]}", 12, 400, "$app/neutral-500", w=260),
              txt("Dez ilhas, um só oceano", n)], row=True, gap=24, cross="center") for n, v in ESTILOS.items()],
        gap=14)
    medidas = F("medidas", [
        txt("Espaçamento e raios", "App/Sobretítulo", "$app/accent-400"),
        F("espaços", [F(str(v), [Rect("bloco", v, v, "$app/accent", r=2), T(f"{n} {v}", 11, 400, "$app/neutral-500")],
                        gap=6, cross="center") for n, v in
                      (("xs", 4), ("sm", 8), ("md", 16), ("lg", 24), ("xl", 32), ("xxl", 48))], row=True, gap=32,
          cross="max"),
        F("raios", [F(n, [Rect("canto", 72, 48, "$app/surface", r=v, stroke="$app/accent"),
                          T(f"{n} {v}", 11, 400, "$app/neutral-500")], gap=6, cross="center")
                    for n, v in (("sm", 4), ("md", 8), ("lg", 14), ("full", 999))], row=True, gap=32)], gap=16)
    s.render(F("Fundamentos · Nocturne", [
        T("Krioltur · App móvel · sistema de design «Nocturne»", 28, 500, "$app/text"),
        grupo("Base", base), grupo("Neutros", rampa("neutral")), grupo("Acento", rampa("accent")), tipos, medidas],
        w=1368, pad=48, gap=40, fill="$app/bg", r=16), x=0, y=0)


def build(s: Session):
    s.page("App · Design system")
    s.variables("App · Nocturne", {"app/" + k: v for k, v in COR.items()})
    for nome, (tam, peso, lh, ls, caixa) in ESTILOS.items():
        s.text_style(nome, tam, peso, lh, ls, case=caixa)
    altura = componentes(s)
    s.render(F("fundo dos componentes", [T("COMPONENTES", 14, 700, "$app/accent-400", ls=2, x=40, y=24)], free=True,
               w=1320, h=altura + 100, fill="$app/bg", r=16), x=1460, y=-80)
    # o fundo vai para trás dos componentes
    ids = s.cmd("node.find", {"name": "fundo dos componentes"})["ids"]
    s.cmd("arrange.back", {"ids": ids})
    guia(s)

    s.page("App · Telemóvel")
    filas = [
        ("1 · Arranque e conta", "Primeiro arranque: idioma → iniciar sessão ou criar conta.",
         [idioma("pt-PT"), idioma("en"), idioma("fr"), login(), login(True), signup(), paises()]),
        ("2 · Primeiros passos", "Interesses e ilhas alimentam o feed. Ambos podem ser saltados.",
         [welcome(), ilhas("inicial"), ilhas("escolha"), ilhas("explorar")]),
        ("3 · Descobrir", "Saudação no idioma escolhido, ilhas e sugestões vindas do servidor.",
         [home(), home("carregar"), home("erro")]),
        ("4 · Pesquisa, ilha e lugar", "Pesquisa com pausa de 300 ms; detalhe com gostos.",
         [pesquisa("inicial"), pesquisa("resultados"), pesquisa("vazio"), ilha_detalhe(), ilha_detalhe(True),
          lugar_detalhe(False), lugar_detalhe(True), lugar_erro()]),
        ("5 · Separadores por construir", "Ilhas, Mapa, Viagem e Guia mostram «Brevemente».",
         [brevemente("islands", "compass", "a"), brevemente("map", "map-trifold", "b"),
          brevemente("trip", "path", "c"), brevemente("guide", "lifebuoy", "d")]),
    ]
    y = 0
    criados = []
    for titulo, desc, ecras in filas:
        s.render(F("título " + titulo, [T(titulo, 32, 700, "#161826"), T(desc, 16, 400, "#595D6C")], gap=8), x=0, y=y)
        maximo = H
        for i, e in enumerate(ecras):
            x = i * (W + 70)
            s.render(T(e.kw["name"], 14, 600, "#161826"), x=x, y=y + 100)
            nid = s.render(e, x=x, y=y + 130)
            info = s.call("get_node", {"id": nid, "depth": 0})
            info = info.get("node", info)
            maximo = max(maximo, info["height"])
            criados.append(nid)
        y += maximo + 300
    s.render(T("Fotografias: imagens locais do projeto (a app carrega as reais do servidor). Dados de exemplo "
               "tirados das sementes da base de dados.", 14, 400, "#595D6C"), x=0, y=y - 100)
    s.page_background("#E9EAF2")
    return criados


if __name__ == "__main__":
    import os
    s = Session()
    s.page("Ícones")
    ecras = build(s)
    s.save(DESIGN / "figcraft" / "_app-teste.figcraft")
    for i, nid in enumerate(ecras):
        s.shot([nid], f"{os.environ.get('SHOTS', str(DESIGN / 'figcraft' / 'export'))}/app{i:02d}.png", 900)
    s.page("App · Design system")
    s.shot(s.cmd("node.find", {"name": "Fundamentos · Nocturne"})["ids"], os.environ["SHOTS"] + "/ds.png", 1400)
    s.shot(s.cmd("node.find", {"name": "fundo dos componentes"})["ids"] +
           s.cmd("node.find", {"type": "component"})["ids"], os.environ["SHOTS"] + "/comp.png", 1500)
    s.close()
    print("ok", len(ecras))
