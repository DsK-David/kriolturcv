"""Manual de normas Krioltur."""
from comum import *
from kit import CLIP, LOGO, UI, cmyk, contrast, rgb
from logo import ASS_CAP, ASS_W, PALAVRA_W, POSICOES, LETRAS, logo, palavra, palavra_d
from simbolo import D, TX, TY, curva

DOC = "Manual de normas"
TOTAL = 18
COTA = "#C2185B"  # cor das cotas: não pertence à marca, para não se confundir


def cab(num, sec, tit, **kw):
    return [moldura(DOC, num, TOTAL), titulo(sec, tit, tam=24, **kw)]


def cota_h(x1, x2, y, txt, acima=True):
    return (L(x1, y, x2, y, COTA, 0.6) + L(x1, y - 4, x1, y + 4, COTA, 0.6) + L(x2, y - 4, x2, y + 4, COTA, 0.6) +
            T(txt, (x1 + x2) / 2, y - 5 if acima else y + 12, 7.4, COTA, "dm", 700, 20, "middle"))


def cota_v(x, y1, y2, txt, direita=True):
    return (L(x, y1, x, y2, COTA, 0.6) + L(x - 4, y1, x + 4, y1, COTA, 0.6) + L(x - 4, y2, x + 4, y2, COTA, 0.6) +
            T(txt, x + 7 if direita else x - 7, (y1 + y2) / 2 + 2.6, 7.4, COTA, "dm", 700, 20,
              "start" if direita else "end"))


def guia(x1, y1, x2, y2):
    return L(x1, y1, x2, y2, COTA, 0.4, dash="3 3")


def notas(itens, x, y, w, passo=70):
    out = []
    for i, (t, d) in enumerate(itens):
        s, _ = bloco(t, d, x, y + i * passo, w, num=i + 1)
        out.append(s)
    return "".join(out)


def capa():
    c = [R(0, 0, W, H, C["noite"]), label("Manual de normas", M, 44, C["sol"], size=8.5),
         label(VERSAO, W - M, 44, "#9DB0C0", "end", 8.5),
         colocar(W / 2, 192, largura=520, tipo="horizontal", centro=True, fundo="escuro"),
         paisagem(0, 372, W, 202)]
    return pagina("01 Capa", "".join(c))


def construcao_simbolo():
    c = cab(2, "Construção", "O símbolo")
    s, cx, cy = 1.36, 300, 308
    px = lambda x, y: (cx + x * s, cy + y * s)
    c.append(G(simbolo(268), px(-100, -100)[0], px(-100, -100)[1], s, opacity=0.28))
    c.append(PATH(pino_d(cx, cy, s), "none", C["tinta"], 1.1))
    c.append(CIRC(cx, cy, 100 * s, "none", COTA, 0.6, dash="3 3"))
    tl, tr, tip = px(-TX, TY), px(TX, TY), px(0, D)
    for t in (tl, tr):
        c += [guia(cx, cy, *t), CIRC(*t, 2.6, COTA)]
    c += [guia(cx, cy - 160, cx, tip[1] + 14), guia(cx - 160, cy, cx + 160, cy), CIRC(cx, cy, 2.6, COTA),
          cota_h(*(px(-100, 0)[0], px(100, 0)[0]), cy - 170, "2R"),
          cota_v(cx + 178, cy - 100 * s, cy, "R"), cota_v(cx + 178, cy, tip[1], "1,68 R"),
          T("pontos de tangência", tl[0] - 8, tl[1] + 14, 7.4, COTA, "dm", 700, 20, "end")]
    c.append(notas([("Círculo", "Raio R. É a cabeça do pino e a referência de todas as medidas."),
                    ("Ponta", "No eixo vertical, a 1,68 R abaixo do centro."),
                    ("Tangentes", "Duas retas da ponta ao círculo. Tocam-no sem canto, a 53,5° do eixo."),
                    ("Proporção", "Largura 2 R, altura 2,68 R. Nunca esticar.")], 548, 150, 246, 80))
    return pagina("02 Construção do símbolo", "".join(c))


def construcao_ondas():
    c = cab(3, "Construção", "As ondas")
    s, cx, cy = 1.5, 360, 270
    c.append(G(simbolo(268), cx - 150, cy - 150, s))
    nomes = ["Céu", "Lagoa", "Maré", "Oceano", "Montanha", "Vale", "Rebento", "Vale"]
    hexes = {n_: h for n_, _, h in LOGO}
    alturas = [-86, -56, -22, 12, 30, 45, 72, 116]
    meias = [4, -30, -55, 62, -66, -8, 32, -4]
    for i, (nome, vy, vx) in enumerate(zip(nomes, alturas, meias)):
        y = 126 + i * 52
        a = (cx + vx * s, cy + vy * s)
        c += [L(a[0], a[1], 566, y - 3, C["tinta"], 0.45), CIRC(*a, 2.2, C["branco"], C["tinta"], 0.7),
              R(574, y - 13, 18, 18, hexes[nome], 4), T(f"{i + 1}. {nome}", 600, y, 11, C["tinta"], "fraunces", 600),
              T(hexes[nome], W - M, y, 8, C["suave"], "dm", 600, anchor="end")]
    c.append(corpo("Oito faixas de cima para baixo, sempre nesta ordem. O Vale repete-se no fim para firmar a "
                   "ponta. As curvas são suaves e contínuas: não acrescentar, retirar nem redesenhar faixas. Usar "
                   "os ficheiros-mestre.", M, 150, 144))
    return pagina("03 Construção das ondas", "".join(c))


def construcao_palavra():
    c = cab(4, "Construção", "A palavra")
    k, ox, oy = 1.06, (W - PALAVRA_W * 1.06) / 2, 240
    c.append(cartao(M, 170, W - 2 * M, 218, stroke=C["linha"]))
    for yy in (0, 47.5, 63, 100):
        c.append(guia(ox - 24, oy + yy * k, ox + PALAVRA_W * k + 24, oy + yy * k))
    for ch, x in POSICOES:
        w = LETRAS[ch][0]
        c += [guia(ox + x * k, oy - 26, ox + x * k, oy + 100 * k + 18),
              guia(ox + (x + w) * k, oy - 26, ox + (x + w) * k, oy + 100 * k + 18)]
    c.append(G("".join(PATH(d, C["tinta"], rule="evenodd", opacity=0.92) for d in palavra_d()), ox, oy, k))
    c += [cota_v(ox - 34, oy, oy + 100 * k, "C = 100", False), cota_h(ox, ox + 16 * k, oy - 34, "16"),
          cota_h(ox + 487 * k, ox + (487 + 79) * k, oy + 100 * k + 28, "79", False),
          cota_h(ox, ox + PALAVRA_W * k, oy + 100 * k + 54, "661", False)]
    for i, (t, d) in enumerate((("Desenhada, não composta", "Cada letra foi desenhada. Não substituir por uma "
                                 "fonte parecida."),
                                ("Traço", "Espessura constante de 16 para uma altura de 100."),
                                ("Cantos", "Terminações com raio 4. O O ultrapassa ligeiramente a linha, para "
                                 "parecer do mesmo tamanho."),
                                ("Espaçamento", "Ajustado a olho, par a par. Não alterar o espacejamento."))):
        s, _ = bloco(t, d, M + i * 189, 430, 175, num=None)
        c.append(s)
    return pagina("04 Construção da palavra", "".join(c))


def proporcoes_vertical():
    c = cab(5, "Composição", "Vertical")
    s, lw, lh = logo("vertical")
    k = 0.52
    x, y = 190, 124
    c.append(G(s, x, y, k))
    ph = 500 * k
    t0 = y + ph + 78 * k
    for yy in (y, y + ph, t0, t0 + 100 * k, t0 + 136 * k, t0 + (136 + ASS_CAP) * k):
        c.append(guia(x - 16, yy, x + lw * k + 16, yy))
    xr = x + lw * k + 30
    c += [cota_v(xr, y, y + ph, "500"), cota_v(xr, y + ph, t0, "78"), cota_v(xr, t0, t0 + 100 * k, "100"),
          cota_v(xr + 44, t0 + 100 * k, t0 + 136 * k, "36"), cota_v(xr, t0 + 136 * k, t0 + 163 * k, "27"),
          cota_h(x, x + lw * k, y + lh * k + 24, "661", False)]
    c.append(notas([("Unidade", "Todas as medidas em relação à altura das maiúsculas (C = 100)."),
                    ("Eixo", "Símbolo, palavra e assinatura centrados no mesmo eixo."),
                    ("Assinatura", "468 de largura, mais estreita do que a palavra. Altura das letras: 27."),
                    ("Quando usar", "Capas, cartazes, fachadas e peças ao alto.")], 590, 160, 204, 82))
    return pagina("05 Composição vertical", "".join(c))


def proporcoes_horizontal():
    c = cab(6, "Composição", "Horizontal")
    s, lw, lh = logo("horizontal")
    k = 0.66
    x, y = (W - lw * k) / 2, 190
    c += [cartao(M, 150, W - 2 * M, 230, stroke=C["linha"]), G(s, x, y, k)]
    pw = 216 * 200 / 268
    for xx in (x, x + pw * k, x + (pw + 56) * k, x + lw * k):
        c.append(guia(xx, y - 22, xx, y + lh * k + 22))
    c += [cota_h(x, x + pw * k, y - 28, f"{pw:.0f}"), cota_h(x + pw * k, x + (pw + 56) * k, y - 28, "56"),
          cota_h(x + (pw + 56) * k, x + lw * k, y - 28, "661"),
          cota_v(x - 22, y, y + lh * k, "216", False)]
    for i, (t, d) in enumerate((("Altura do símbolo", "216, um pouco mais alto do que o bloco de texto."),
                                ("Intervalo", "56 entre o símbolo e a palavra."),
                                ("Assinatura", "Aqui justifica-se à largura da palavra."),
                                ("Sem assinatura", "Símbolo a 150, intervalo 42, palavra centrada na cabeça."))):
        sv, _ = bloco(t, d, M + i * 189, 424, 175)
        c.append(sv)
    return pagina("06 Composição horizontal", "".join(c))


def area_protecao():
    c = cab(7, "Respiro", "Área de proteção")
    for i, (tipo, largura, bx) in enumerate((("vertical", 190, M), ("horizontal", 300, 380))):
        s, lw, lh = logo(tipo)
        k = largura / lw
        X = 100 * k
        bw = 308 if i == 0 else 414
        c.append(cartao(bx, 160, bw, 300, stroke=C["linha"]))
        x, y = bx + (bw - lw * k) / 2, 160 + (300 - lh * k) / 2
        c += [R(x - X, y - X, lw * k + 2 * X, lh * k + 2 * X, "#C2185B", 0, opacity=0.09),
              R(x, y, lw * k, lh * k, C["branco"]),
              PATH(rrect(x - X, y - X, lw * k + 2 * X, lh * k + 2 * X), "none", COTA, 0.6, dash="3 3"),
              PATH(rrect(x, y, lw * k, lh * k), "none", COTA, 0.4, dash="2 2"), G(s, x, y, k)]
        for qx, qy in ((x - X, y + lh * k / 2 - X / 2), (x + lw * k, y + lh * k / 2 - X / 2),
                       (x + lw * k / 2 - X / 2, y - X), (x + lw * k / 2 - X / 2, y + lh * k)):
            c += [PATH(rrect(qx, qy, X, X), "none", COTA, 0.6),
                  T("C", qx + X / 2, qy + X / 2 + 3, 8, COTA, "dm", 700, anchor="middle")]
    c.append(corpo("À volta do logótipo fica sempre livre, pelo menos, a altura de uma maiúscula (C). Nada entra "
                   "nessa zona: texto, margens, outros logótipos ou pormenores de fotografia. No símbolo sozinho, "
                   "a folga é de metade do raio.", M, 488, 600, tam=10))
    return pagina("07 Área de proteção", "".join(c))


def tamanhos():
    c = cab(8, "Legibilidade", "Tamanhos mínimos")
    itens = [("Vertical", dict(tipo="vertical"), 84, "25 mm", "96 px"),
             ("Horizontal", dict(tipo="horizontal"), 118, "40 mm", "160 px"),
             ("Sem assinatura", dict(tipo="horizontal-simples"), 96, "24 mm", "96 px"),
             ("Símbolo", dict(tipo="simbolo"), 36, "10 mm", "48 px"),
             ("Reduzido", dict(tipo="simbolo", versao="reduzido"), 18, "4 mm", "16 a 47 px")]
    for i, (nome, kw, pw, mm, px) in enumerate(itens):
        x = M + i * 151
        c += [cartao(x, 160, 139, 240, stroke=C["linha"]), colocar(x + 70, 268, largura=pw, centro=True, **kw),
              T(nome, x + 14, 360, 11.5, C["tinta"], "fraunces", 600),
              T(f"mínimo {mm}  ·  {px}", x + 14, 380, 8, C["oceano"], "dm", 700, 20)]
    c.append(corpo("As medidas referem-se à largura da composição (no símbolo, também à largura). Abaixo do mínimo "
                   "da composição com assinatura, passar para a versão sem assinatura; abaixo desta, usar só o "
                   "símbolo. Entre 16 e 47 px, o símbolo reduzido substitui o completo: com sete faixas deixaria de "
                   "se ler.", M, 436, 640, tam=10))
    x = M
    for tam in (48, 32, 24, 16):
        v = "cor" if tam >= 48 else "reduzido"
        c += [colocar(x + 24, 508, altura=tam * 0.75, tipo="simbolo", versao=v, centro=True),
              T(f"{tam} px", x + 24, 546, 7.4, C["suave"], "dm", 600, anchor="middle")]
        x += 74
    return pagina("08 Tamanhos mínimos", "".join(c))


def cores_valores():
    c = cab(9, "Cor", "Valores")
    cab_y = 136
    cols = [(M + 34, "NOME"), (232, "HEX"), (318, "RGB"), (432, "CMYK"), (566, "ONDE")]
    for x, t in cols:
        c.append(label(t, x, cab_y, C["suave"]))
    linhas = [(n_, h, "Símbolo e ondas") for n_, _, h in LOGO] + [(n_, h, u) for n_, _, h, u in UI]
    for i, (nome, hexa, uso) in enumerate(linhas):
        y = 158 + i * 20.4
        c += [L(M, y - 13.4, W - M, y - 13.4, C["linha"], 0.5),
              R(M, y - 10, 24, 14, hexa, 3, C["linha"] if hexa in ("#FBF6EE",) else None),
              T(nome, M + 34, y, 9.4, C["tinta"], "dm", 600), T(hexa, 232, y, 8.8, C["corpo"], "dm", 500),
              T("%d  %d  %d" % rgb(hexa), 318, y, 8.8, C["corpo"], "dm", 500),
              T("%d  %d  %d  %d" % cmyk(hexa), 432, y, 8.8, C["corpo"], "dm", 500),
              T(uso if len(uso) < 52 else uso[:uso.rfind(" ", 0, 50)] + "…", 566, y, 8, C["suave"])]
    c.append(T("Os CMYK são conversões matemáticas a partir do HEX: confirmar com prova de cor antes de imprimir.",
               M, H - 44, 8.6, C["por"], "dm", 600))
    return pagina("09 Cores · valores", "".join(c))


def contraste():
    c = cab(10, "Acessibilidade", "Contraste")
    textos = [("Tinta", C["tinta"]), ("Basalto", C["corpo"]), ("Bruma", C["suave"]), ("Azul", C["oceano"]),
              ("Branco", C["branco"]), ("Sol", C["sol"])]
    fundos = [("Branco", C["branco"]), ("Areia", C["areia"]), ("Duna", C["areia_2"]), ("Azul", C["oceano"]),
              ("Noite", C["noite"]), ("Sol", C["sol"])]
    x0, y0, cw, ch = 150, 156, 107, 52
    for j, (fn, _) in enumerate(fundos):
        c.append(T(f"sobre {fn}", x0 + j * cw + cw / 2, y0 - 10, 8.6, C["tinta"], "dm", 700, anchor="middle"))
    for i, (tn, tc) in enumerate(textos):
        c.append(T(tn, x0 - 14, y0 + i * ch + 30, 10, C["tinta"], "dm", 600, anchor="end"))
        for j, (_, fc) in enumerate(fundos):
            x, y = x0 + j * cw, y0 + i * ch
            r = contrast(tc, fc)
            c.append(R(x + 2, y + 2, cw - 4, ch - 4, fc, 8, C["linha"]))
            if r >= 3:
                c += [T("Ilha", x + 14, y + 32, 15, tc, "fraunces", 600),
                      T(f"{r:.1f}".replace(".", ","), x + cw - 14, y + 24, 10, tc, "dm", 700, anchor="end"),
                      T("AA" if r >= 4.5 else "só grande", x + cw - 14, y + 38, 7.4, tc, "dm", 600, anchor="end")]
            else:
                escuro = contrast(fc, C["branco"]) > 3
                c.append(T(f"{r:.1f}".replace(".", ",") + "  não usar", x + cw / 2, y + 30, 7.8,
                           "#C9D5DF" if escuro else C["suave"], "dm", 600, anchor="middle"))
    c.append(corpo("Rácios WCAG 2.1. AA: texto normal a partir de 4,5. «Só grande»: a partir de 3, apenas para "
                   "texto de 24 px ou mais (ou 19 px a negrito) e ícones. Abaixo de 3, não usar.",
                   M, 500, 700, tam=10))
    return pagina("10 Contraste", "".join(c))


def fundos():
    c = cab(11, "Uso", "Fundos permitidos")
    itens = [("Areia", C["areia"], dict()), ("Branco", C["branco"], dict()), ("Duna", C["areia_2"], dict()),
             ("Noite", C["noite"], dict(fundo="escuro")),
             ("Azul Krioltur · uma cor", C["oceano"], dict(versao="mono", cor=C["branco"], fundo="escuro")),
             ("Fotografia escurecida", None, dict(fundo="escuro"))]
    for i, (nome, fc, kw) in enumerate(itens):
        col, lin = i % 3, i // 3
        x, y = M + col * 252, 142 + lin * 188
        if fc:
            c.append(cartao(x, y, 240, 154, fc, C["linha"]))
        else:
            c += [PHOTO(FOTOS[0], x, y, 240, 154, rrect(x, y, 240, 154, 14), (0.5, 0.9)),
                  R(x, y, 240, 154, C["noite"], 14, opacity=0.4)]
        c += [colocar(x + 120, y + 77, largura=186, tipo="horizontal", centro=True, **kw),
              T(nome, x + 2, y + 170, 9, C["tinta"], "dm", 600)]
    return pagina("11 Fundos", "".join(c))


def uma_cor():
    c = cab(12, "Uso", "A uma cor")
    itens = [("Tinta sobre claro", C["branco"], C["tinta"]), ("Branco sobre escuro", C["noite"], C["branco"]),
             ("Preto (impressão a uma tinta)", C["branco"], C["preto"])]
    for i, (nome, fc, cor) in enumerate(itens):
        x = M + i * 252
        c += [cartao(x, 150, 240, 300, fc, C["linha"]),
              colocar(x + 120, 300, altura=220, tipo="vertical", centro=True, versao="mono", cor=cor),
              T(nome, x + 2, 470, 9.4, C["tinta"], "dm", 600)]
    c.append(corpo("A versão a uma cor usa o símbolo com as ondas abertas em negativo. Serve para carimbo, "
                   "gravação, bordado, recorte de vinil e impressão a uma tinta. Não criar versões em escala de "
                   "cinzentos.", M, 500, 640, tam=10))
    return pagina("12 Uma cor", "".join(c))


def incorretos():
    c = cab(13, "Uso", "O que não se faz")
    base = lambda x, y: colocar(x, y, largura=138, tipo="horizontal", centro=True)
    s, lw, lh = logo("horizontal")

    def esticado(x, y):
        k = 138 / lw
        return G(s, x - 84, y - lh * k * 0.35, 1, sx=round(k * 1.22, 5), sy=round(k * 0.7, 5))

    def rodado(x, y):
        k = 130 / lw
        return G(G(s, -lw * k / 2, -lh * k / 2, k), x, y, rotate=-14)

    def recolor(x, y):
        sim = "".join(PATH(d, col) for (d, col) in zip(
            [d for _, d in __import__("logo")._ler("simbolo")],
            ["#E0457B", "#8B5CF6", "#F59E0B", "#EF4444", "#4C1D95", "#DB2777", "#FBBF24"] * 3))
        h = 40
        return G(sim, x - 42, y - 6, h / 268) + palavra(15, x - 22, y - 8, "#8B5CF6")

    def fonte(x, y):
        return colocar(x - 50, y, altura=40, tipo="simbolo", centro=True) + T("Krioltur", x - 28, y + 8, 22,
                                                                              C["tinta"], "fraunces-it", 400)

    def sombra(x, y):
        k = 138 / lw
        return G(logo("horizontal", cor="#00000040", versao="mono")[0], x - lw * k / 2 + 4, y - lh * k / 2 + 5, k) + \
            base(x, y)

    def contorno(x, y):
        return base(x, y) + PATH(rrect(x - 78, y - 24, 156, 48, 6), "none", C["por"], 3)

    def fundo(x, y):
        return PHOTO(FOTOS[2], x - 76, y - 46, 152, 92) + base(x, y)

    def trocado(x, y):
        return palavra(15, x - 74, y - 8, C["tinta"]) + colocar(x + 54, y, altura=40, tipo="simbolo", centro=True)

    casos = [("Esticar ou comprimir", esticado), ("Rodar ou inclinar", rodado), ("Mudar as cores", recolor),
             ("Compor noutra fonte", fonte), ("Juntar sombras", sombra), ("Pôr caixas ou contornos", contorno),
             ("Assentar em fundo confuso", fundo), ("Trocar a ordem", trocado)]
    for i, (nome, f) in enumerate(casos):
        col, lin = i % 4, i // 4
        x, y = M + col * 189, 144 + lin * 190
        c += [cartao(x, y, 177, 150, stroke=C["linha"]), f(x + 88, y + 75),
              CIRC(x + 18, y + 18, 8, C["por"]),
              L(x + 15, y + 15, x + 21, y + 21, C["branco"], 1.6), L(x + 21, y + 15, x + 15, y + 21, C["branco"], 1.6),
              T(nome, x + 2, y + 167, 9, C["tinta"], "dm", 600)]
    return pagina("13 Usos incorretos", "".join(c))


def hierarquia():
    c = cab(14, "Tipografia", "Hierarquia no site")
    linhas = [("Display", "Fraunces 500", "44 a 92 px · 0,98", "fraunces", 500, 40, "Cabo Verde"),
              ("Título 2", "Fraunces 500", "32 a 52 px · 1,08", "fraunces", 500, 28, "Cada ilha é uma viagem"),
              ("Título 3", "Fraunces 500", "22 a 26 px · 1,2", "fraunces", 500, 19, "Descobre, vai lá, combina"),
              ("Cartão", "DM Sans 600", "19 px · 1,3", "dm", 600, 14.5, "Como chegar, sem sair da app"),
              ("Corpo", "DM Sans 400", "17 px · 1,75", "dm", 400, 12.5, "Do vulcão do Fogo às dunas da Boa Vista."),
              ("Nota", "DM Sans 400", "14 px · 1,55", "dm", 400, 10.5, "Ecrãs ilustrativos."),
              ("Etiqueta", "DM Sans 600", "12,5 px · +0,16 em", "dm", 600, 9, "PARA GUIAS LOCAIS")]
    y = 150
    for nome, f, m, font, wt, tam, ex in linhas:
        alt = max(40, tam + 22)
        c += [L(M, y - 14, W - M, y - 14, C["linha"], 0.5), T(nome, M, y + 12, 10, C["tinta"], "dm", 700),
              T(f, M + 88, y + 12, 9, C["corpo"]), T(m, M + 186, y + 12, 9, C["suave"]),
              T(ex, M + 330, y + 8 + tam * 0.45, tam, C["tinta"], font, wt, 140 if nome == "Etiqueta" else 0)]
        y += alt + 6
    c.append(corpo("Títulos com espacejamento ligeiramente apertado (-0,015 em) e linhas equilibradas. Largura de "
                   "leitura: 55 a 75 caracteres.", M, 522, 600))
    return pagina("14 Tipografia", "".join(c))


def interface():
    c = cab(15, "Interface", "Peças do site")
    c.append(cartao(M, 140, 240, 390, stroke=C["linha"]))
    c.append(label("Botões", M + 18, 166))
    y = 182
    for t, f, tc, st in (("Avisa-me do lançamento", C["oceano"], C["branco"], None),
                         ("Quero saber quando sai", C["sol"], C["tinta"], None),
                         ("Ver o que faz", None, C["tinta"], C["linha"])):
        b, _ = botao(M + 18, y, t, f, tc, 204, 34, st)
        c.append(b)
        y += 46
    c += [R(M + 12, y + 2, 216, 52, C["noite"], 12)]
    b, _ = botao(M + 18, y + 11, "Sobre escuro: contorno", None, C["branco"], 204, 34, "#52697C")
    c += [b, P("Forma de pílula. Texto SemiBold 15 px. Ao passar o cursor sobe 2 px; foco com contorno azul de "
               "2 px, afastado 3 px.", M + 18, y + 80, 204, 8.8)[0]]
    c += [cartao(300, 140, 240, 390, C["areia_2"]), label("Cartão", 318, 166),
          cartao(318, 180, 204, 150, C["areia"], C["linha"], 18), cartao(334, 196, 36, 36, C["branco"], r=11),
          PATH("M342 208l7-3 7 3 7-3v17l-7 3-7-3-7 3zM349 205v17M356 208v17", "none", C["oceano"], 1.3),
          T("Mapa de lugares", 334, 258, 12.5, C["tinta"], "dm", 600),
          P("Praias, montanhas, história, cultura e natureza no mapa.", 334, 276, 172, 9.2)[0],
          P("Raio 24 px. Contorno Linha de 1 px, sem sombra. Margem interior 28 px. Ícones de traço 1,7 sobre "
            "quadrado branco de 48 px.", 318, 354, 204, 8.8)[0]]
    c += [cartao(552, 140, 242, 390, stroke=C["linha"]), label("Medidas", 570, 166)]
    for i, (a, b_) in enumerate((("Largura máxima", "1440 px"), ("Margem lateral", "20 · 32 · 56 px"),
                                 ("Entre secções", "80 · 120 px"), ("Grelha de espaço", "múltiplos de 4"),
                                 ("Raio dos cartões", "24 px"), ("Raio do destaque", "32 px"),
                                 ("Raio dos botões", "pílula"), ("Alvo de toque", "44 px no mínimo"),
                                 ("Movimento", "0,2 a 0,8 s"), ("Curva", "0,2 · 0 · 0 · 1"))):
        yy = 192 + i * 25
        c += [L(570, yy + 8, 776, yy + 8, C["linha"], 0.5), T(a, 570, yy, 9.4, C["corpo"]),
              T(b_, 776, yy, 9.4, C["tinta"], "dm", 600, anchor="end")]
    c.append(P("Respeitar a preferência de reduzir movimento.", 570, 454, 200, 8.8)[0])
    return pagina("15 Interface", "".join(c))


def app_e_icones():
    c = cab(16, "App e ícones", "Dentro do telemóvel")
    c += [R(M, 146, 124, 124, C["areia_2"], 28), colocar(M + 62, 208, altura=90, tipo="simbolo", centro=True),
          R(M + 140, 146, 124, 124, C["noite"], 28),
          colocar(M + 202, 208, altura=90, tipo="simbolo", centro=True),
          R(M + 280, 146, 124, 124, C["oceano"], 28),
          colocar(M + 342, 208, altura=90, tipo="simbolo", versao="mono", cor=C["branco"], centro=True)]
    for i, t in enumerate(("Principal", "Alternativo", "Monocromático")):
        c.append(T(t, M + 62 + i * 140, 290, 9, C["tinta"], "dm", 600, anchor="middle"))
    s1, _ = bloco("Ícone da app", "Símbolo centrado, com 70% da altura do quadrado. Sem palavra e sem sombras. "
                  "Exportar a 1024 px sem cantos arredondados: o sistema recorta.", 480, 164, 314)
    s2, _ = bloco("Ícones de interface", "Phosphor: contorno quando inativo, preenchido quando ativo. No site, "
                  "traço de 1,7 px com pontas redondas. Não misturar famílias no mesmo ecrã.", 480, 246, 314)
    c += [s1, s2, cartao(M, 330, W - 2 * M, 190, C["noite"]), label("Estado atual", M + 22, 356, C["sol"])]
    s3, _ = bloco("A app usa o tema «Nocturne»", "Hoje a aplicação móvel é escura, com acento violeta (#9184D9) e "
                  "a fonte Inter; o backoffice usa azul #3B82F6 sobre ardósia. Este manual define a marca. A "
                  "passagem da app e do backoffice para estas cores é uma decisão à parte, ainda por tomar: até lá, "
                  "o logótipo entra neles na versão para fundo escuro.", M + 22, 384, 440, True, tam=9.6)
    c.append(s3)
    for i, (n_, h) in enumerate((("Nocturne", "#161826"), ("Violeta", "#9184D9"), ("Backoffice", "#020617"),
                                 ("Azul admin", "#3B82F6"))):
        x = 536 + i * 62
        c += [R(x, 400, 50, 50, h, 10, "#2B3F51"), T(n_, x + 25, 468, 7.4, "#C9D5DF", "dm", 600, anchor="middle")]
    return pagina("16 App e ícones", "".join(c))


def parcerias():
    c = cab(17, "Parcerias", "Ao lado de outras marcas")
    c += [cartao(M, 150, W - 2 * M, 170, stroke=C["linha"]),
          colocar(250, 235, largura=260, tipo="horizontal-simples", centro=True),
          L(421, 195, 421, 275, C["linha"], 1)]
    for i in range(2):
        x = 462 + i * 150
        c += [PATH(rrect(x, 208, 122, 54, 8), "none", C["suave"], 0.8, dash="4 4"),
              T("Parceiro", x + 61, 240, 10, C["suave"], "dm", 600, anchor="middle")]
    c += [cartao(M, 336, W - 2 * M, 110, C["noite"]),
          colocar(M + 40, 372, altura=38, tipo="horizontal-simples", fundo="escuro"),
          T("Um produto da Tenniva", W - M - 40, 398, 12, "#C9D5DF", "dm", 500, anchor="end")]
    for i, (t, d) in enumerate((("Equilíbrio", "Os logótipos dos parceiros igualam a altura visual da palavra "
                                 "KRIOLTUR, nunca a do pino."),
                                ("Separação", "Um fio vertical e, de cada lado, pelo menos 2 C de folga."),
                                ("Assinatura da empresa", "«Um produto da Tenniva» no rodapé, em texto, à "
                                 "direita."))):
        s, _ = bloco(t, d, M + i * 252, 478, 236)
        c.append(s)
    return pagina("17 Parcerias", "".join(c))


def ficheiros():
    c = cab(18, "Produção", "Ficheiros")
    linhas = [("logos/svg", "Todas as composições em vetor. Para o site e para a app."),
              ("logos/pdf", "As mesmas, para gráfica."),
              ("logos/png", "Fundo transparente, 1x, 2x e 4x, para quem não abre vetor."),
              ("logos/app-icons", "Ícones a 1024, 512, 192 e 180 px."),
              ("logos/favicon", "Favicon em SVG e PNG de 16 a 96 px, com o símbolo reduzido."),
              ("web/", "Pacote para o site: logótipos, ícones, imagem de partilha e variáveis CSS."),
              ("*.vectorcraft", "Originais editáveis: logótipos, manuais e aplicações."),
              ("_build/", "O código que gera tudo. Alterar à mão perde-se na geração seguinte.")]
    for i, (f, d) in enumerate(linhas):
        y = 152 + i * 30
        c += [L(M, y - 18, 520, y - 18, C["linha"], 0.5), T(f, M, y, 10, C["oceano"], "dm", 700),
              T(d, M + 122, y, 9.2, C["corpo"])]
    c += [cartao(544, 134, 250, 340, C["areia_2"])]
    c.append(notas([("Vetor sempre", "SVG ou PDF. Nunca ampliar um PNG nem copiar o logótipo de uma captura."),
                    ("Sangria", "3 mm em peças impressas; 5 mm de margem de segurança."),
                    ("Cor", "Pedir prova antes de uma tiragem. Ajustar o CMYK ao papel."),
                    ("Dúvidas", "Se um caso não estiver aqui, a escolha mais simples costuma ser a certa.")],
                   560, 162, 220, 76))
    return pagina("18 Ficheiros", "".join(c))


pages = [capa(), construcao_simbolo(), construcao_ondas(), construcao_palavra(), proporcoes_vertical(),
         proporcoes_horizontal(), area_protecao(), tamanhos(), cores_valores(), contraste(), fundos(), uma_cor(),
         incorretos(), hierarquia(), interface(), app_e_icones(), parcerias(), ficheiros()]
assert len(pages) == TOTAL
