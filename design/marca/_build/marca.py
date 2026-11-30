"""Manual da marca Krioltur."""
from comum import *
from kit import UI, contrast

DOC = "Manual da marca"
TOTAL = 16


def capa():
    c = [R(0, 0, W, H, C["areia"]), colocar(W / 2, 176, altura=250, centro=True),
         paisagem(0, 372, W, 202),
         label("Manual da marca", M, 44, C["oceano"], size=8.5),
         label(VERSAO, W - M, 44, C["suave"], "end", 8.5)]
    return pagina("01 Capa", "".join(c))


def indice():
    c = [moldura(DOC, 2, TOTAL), titulo("Neste manual", "Quem somos,\ne como nos vemos.")]
    itens = [("Essência", 3), ("Para quem", 4), ("Personalidade", 5), ("O símbolo", 6), ("O logótipo", 7),
             ("Família de versões", 8), ("Cores do símbolo", 9), ("Cores da marca", 10), ("Tipografia", 11),
             ("Elementos gráficos", 12), ("Fotografia", 13), ("Voz", 14), ("A marca em ação", 15)]
    for i, (t, p) in enumerate(itens):
        col, lin = divmod(i, 7)
        x, y = 360 + col * 222, 110 + lin * 50
        c += [L(x, y - 20, x + 196, y - 20, C["linha"]), T(t, x, y, 13, C["tinta"], "fraunces", 500),
              T(f"{p:02d}", x + 196, y, 9, C["oceano"], "dm", 700, anchor="end")]
    c.append(corpo("Este manual explica a ideia por trás do Krioltur e como ela se mostra. As medidas exatas, os "
                   "valores de cor e o que não se pode fazer estão no Manual de normas, que o acompanha.",
                   M, 200, 250))
    c.append(simbolo(190, M, 320))
    return pagina("02 Índice", "".join(c))


def essencia():
    c = [moldura(DOC, 3, TOTAL, escuro=True), titulo("Essência", "Cabo Verde,\nà tua maneira.", escuro=True, tam=44),
         corpo("O Krioltur é o guia de bolso para descobrir as ilhas. Junta num só sítio o que vale a pena ver, "
               "ajuda a lá chegar e aproxima quem visita de quem conhece.", M, 232, 300, True, 11)]
    for i, (t, d) in enumerate([
        ("Propósito", "Ajudar quem chega e quem cá vive a descobrir Cabo Verde, ilha a ilha."),
        ("Promessa", "Cada pessoa constrói a sua viagem: pelo que gosta e pelas ilhas que quer conhecer."),
        ("Morabeza", "Recebemos bem. A marca fala como quem acolhe em casa: com calma, calor e sem cerimónias."),
        ("Verdade", "Só mostramos o que existe. Lugares reais, informação confirmada, nada inventado para encher."),
    ]):
        y = 108 + i * 104
        c.append(cartao(432, y - 24, 362, 88, "#1B2D3C", r=14))
        s, _ = bloco(t, d, 450, y, 326, True, i + 1, 9.6)
        c.append(s)
    c.append(CLIP_(rrect(M, 330, 346, 190, 14), paisagem(M - 20, 350, 390, 150)))
    return pagina("03 Essência", "".join(c))


def publico():
    c = [moldura(DOC, 4, TOTAL), titulo("Para quem", "Quatro pessoas,\no mesmo arquipélago.")]
    dados = [("Quem visita", "Tem poucos dias e quer escolher bem. Precisa de perceber depressa o que há em cada "
              "ilha.", "O que vale a pena?"),
             ("A diáspora", "Volta para a família e para as raízes. Quer rever e quer descobrir o que nunca viu.",
              "Onde começou a minha história?"),
             ("Quem cá vive", "Procura o passeio do fim de semana e redescobre a própria ilha.",
              "O que ainda não conheço?"),
             ("Guias locais", "Conhecem o terreno. Querem ser encontrados por quem precisa deles.",
              "Como é que me encontram?")]
    for i, (t, d, q) in enumerate(dados):
        x = M + i * 189
        c += [cartao(x, 172, 177, 340, stroke=C["linha"]), PHOTO(FOTOS[i % 3], x + 10, 182, 157, 150,
              rrect(x + 10, 182, 157, 150, 8), focus=(0.2 + 0.2 * i, 0.5))]
        s, _ = bloco(t, d, x + 16, 358, 145)
        c.append(s)
        c.append(P(f"«{q}»", x + 16, 456, 145, 11.5, C["oceano"], "fraunces", 400, 1.3)[0])
    return pagina("04 Para quem", "".join(c))


def personalidade():
    c = [moldura(DOC, 5, TOTAL), titulo("Personalidade", "Um amigo\nque é de cá.")]
    c.append(corpo("Quando houver dúvida sobre uma frase, uma imagem ou um botão, pergunta: um amigo que conhece "
                   "bem as ilhas faria assim?", M, 200, 230))
    pares = [("Acolhedor", "Efusivo", "Recebe bem sem gritar. Poucos pontos de exclamação."),
             ("Conhecedor", "Professoral", "Dá o pormenor útil: a hora, o preço, o caminho."),
             ("Simples", "Simplista", "Frases curtas, sem perder o que importa."),
             ("Cabo-verdiano", "Folclórico", "O crioulo e a cultura aparecem com naturalidade, não como enfeite."),
             ("Otimista", "Publicitário", "Mostra o lugar como é. Nada de «paraíso imperdível».")]
    c += [label("Somos", 330, 100, C["monte"]), label("Não somos", 484, 100, C["por"]), label("Na prática", 624, 100)]
    for i, (a, b, d) in enumerate(pares):
        y = 142 + i * 78
        c += [L(330, y - 26, W - M, y - 26, C["linha"]), T(a, 330, y, 17, C["tinta"], "fraunces", 600),
              T(b, 484, y, 17, C["suave"], "fraunces", 400),
              P(d, 624, y - 8, 170, 9.2)[0]]
    return pagina("05 Personalidade", "".join(c))


def o_simbolo():
    c = [moldura(DOC, 6, TOTAL), titulo("O símbolo", "Um lugar no mapa\nque é uma paisagem.")]
    c.append(corpo("O pino diz «é aqui». Dentro dele está o que se encontra ao chegar: o mar que liga as ilhas e os "
                   "montes que as levantam do oceano.", M, 190, 240))
    topo, alt = 120, 376
    s = alt / 268
    cx = 468
    c.append(simbolo(alt, cx - 100 * s, topo))
    notas = [(-62, "O pino", "Um círculo e duas tangentes. A ponta assinala o sítio exato.", "dir", -86),
             (-30, "O mar", "Quatro tons, do Céu ao Oceano: o horizonte, a lagoa, a maré e o fundo.", "dir", -20),
             (30, "Os montes", "Montanha, Vale e Rebento: o Pico, as ribeiras e o verde depois da chuva.", "dir", 48)]
    ys = [140, 250, 372]
    for (vy, t, d, _, vx), y in zip(notas, ys):
        px, py = cx + 45 * s, topo + (100 + vy) * s
        c += [L(px, py, 616, y - 4, C["tinta"], 0.5), CIRC(px, py, 2.6, C["branco"], C["tinta"], 0.8)]
        sv, _ = bloco(t, d, 626, y, 168)
        c.append(sv)
    c.append(corpo("O desenho original mantém-se. Foi redesenhado em vetor: geometria exata, ondas contínuas e "
                   "nitidez em qualquer tamanho.", 626, 468, 168, tam=8.6))
    return pagina("06 O símbolo", "".join(c))


def o_logotipo():
    c = [moldura(DOC, 7, TOTAL), titulo("O logótipo", "Duas formas,\numa só marca.")]
    c += [cartao(M, 172, 360, 346, stroke=C["linha"]), colocar(M + 180, 326, altura=226, centro=True),
          label("Principal · vertical", M + 18, 500, C["suave"]),
          cartao(420, 172, 374, 167, stroke=C["linha"]), colocar(607, 248, largura=300, tipo="horizontal", centro=True),
          label("Horizontal", 438, 321, C["suave"]),
          cartao(420, 351, 374, 167, C["noite"]),
          colocar(607, 427, largura=300, tipo="horizontal", centro=True, fundo="escuro"),
          label("Sobre escuro", 438, 500, "#9DB0C0")]
    c.append(P("A vertical é para capas e peças com espaço. A horizontal é para cabeçalhos, o site e tudo o que é "
               "largo e baixo.", 330, 104, 440, 9.6)[0])
    return pagina("07 O logótipo", "".join(c))


def versoes():
    c = [moldura(DOC, 8, TOTAL), titulo("Família de versões", "Uma para cada sítio.")]
    itens = [("Sem assinatura", "Quando a assinatura ficaria ilegível.", dict(tipo="horizontal-simples")),
             ("Palavra e assinatura", "Quando o símbolo já está perto.", dict(tipo="palavra-assinatura")),
             ("Só palavra", "Texto corrido, bordados, peças estreitas.", dict(tipo="palavra")),
             ("Símbolo", "Ícone, avatar, marca no mapa.", dict(tipo="simbolo")),
             ("Símbolo reduzido", "Abaixo de 48 px: quatro planos.", dict(tipo="simbolo", versao="reduzido")),
             ("Uma cor", "Carimbo, gravação, impressão a uma tinta.", dict(tipo="simbolo", versao="mono"))]
    for i, (t, d, kw) in enumerate(itens):
        col, lin = i % 3, i // 3
        x, y = M + col * 252, 156 + lin * 190
        c.append(cartao(x, y, 240, 130, stroke=C["linha"]))
        if kw["tipo"] == "simbolo":
            c.append(colocar(x + 120, y + 65, altura=94, centro=True, **kw))
        else:
            c.append(colocar(x + 120, y + 65, largura=186, centro=True, **kw))
        c += [T(t, x + 2, y + 148, 11, C["tinta"], "fraunces", 600), T(d, x + 2, y + 163, 8.4, C["suave"])]
    return pagina("08 Versões", "".join(c))


def cores_simbolo():
    c = [moldura(DOC, 9, TOTAL), titulo("Cores do símbolo", "Do céu ao vale.")]
    c.append(corpo("São sete, medidas no logótipo original. Vivem dentro do símbolo e nas ondas da marca. Não são "
                   "cores de texto.", 330, 104, 440))
    for i, (nome, _, hexa) in enumerate(LOGO):
        x = M + i * 107.4
        c.append(amostra(x, 156, 101, 362, hexa, nome, (hexa, "RGB %d %d %d" % rgb_(hexa))))
    return pagina("09 Cores do símbolo", "".join(c))


def rgb_(h):
    from kit import rgb
    return rgb(h)


def cores_marca():
    c = [moldura(DOC, 10, TOTAL), titulo("Cores da marca", "Oceano, areia\ne pôr do sol.")]
    c.append(corpo("São as cores do site e das peças de comunicação. A areia dá o calor, a tinta dá a leitura e o "
                   "azul diz onde carregar.", 330, 104, 440))
    prim = [("areia", 168), ("tinta", 132), ("oceano", 132), ("noite", 100), ("sol", 100), ("monte", 100)]
    x = M
    nomes = {k: (nm, hx) for nm, k, hx, _ in UI}
    larg = [186, 140, 140, 94, 82, 80]
    for (k, _), w in zip(prim, larg):
        nm, hx = nomes[k]
        c.append(amostra(x, 176, w - 5, 168, hx, nm, (hx,)))
        x += w
    resto = ["oceano_escuro", "corpo", "suave", "areia_2", "linha", "por"]
    for i, k in enumerate(resto):
        nm, hx = nomes[k]
        c.append(amostra(M + i * 125, 354, 119, 76, hx, nm, (hx,)))
    c.append(label("Proporção numa peça típica", M, 460, C["suave"]))
    x = M
    for k, pct in (("areia", 55), ("tinta", 18), ("oceano", 15), ("noite", 6), ("sol", 4), ("monte", 2)):
        w = (W - 2 * M) * pct / 100
        c.append(R(x, 472, w, 26, C[k], 0, C["linha"] if k == "areia" else None))
        c.append(T(f"{pct}%", x + 3, 514, 7.4, C["suave"], "dm", 600))
        x += w
    return pagina("10 Cores da marca", "".join(c))


def tipografia():
    c = [moldura(DOC, 11, TOTAL), titulo("Tipografia", "Uma voz com serifa,\numa leitura limpa.")]
    c += [cartao(M, 180, 366, 338, stroke=C["linha"]), cartao(428, 180, 366, 338, stroke=C["linha"])]
    c += [label("Títulos", M + 20, 206), T("Fraunces", M + 20, 252, 38, C["tinta"], "fraunces", 500),
          T("Aa", M + 20, 360, 96, C["oceano"], "fraunces", 500),
          T("à tua maneira.", M + 160, 358, 22, C["por"], "fraunces-it", 400),
          T("ABCDEFGHIJKLMNOPQRSTUVWXYZ", M + 20, 396, 13.5, C["tinta"], "fraunces", 400),
          T("abcdefghijklmnopqrstuvwxyz 0123456789", M + 20, 418, 13.5, C["tinta"], "fraunces", 400),
          P("Medium nos títulos. O itálico guarda-se para a parte da frase que queremos que se ouça. Alternativa "
            "de sistema: Georgia.", M + 20, 456, 322, 9.2)[0]]
    c += [label("Texto e interface", 448, 206), T("DM Sans", 448, 252, 38, C["tinta"], "dm", 500),
          T("Aa", 448, 360, 96, C["oceano"], "dm", 500),
          T("Regular 400", 590, 308, 15, C["tinta"], "dm", 400), T("Medium 500", 590, 332, 15, C["tinta"], "dm", 500),
          T("SemiBold 600", 590, 356, 15, C["tinta"], "dm", 600),
          T("ABCDEFGHIJKLMNOPQRSTUVWXYZ", 448, 396, 13.5, C["tinta"], "dm", 400),
          T("abcdefghijklmnopqrstuvwxyz 0123456789", 448, 418, 13.5, C["tinta"], "dm", 400),
          P("Para tudo o que se lê: parágrafos, botões, etiquetas e legendas. Alternativa de sistema: a sans do "
            "sistema operativo.", 448, 456, 322, 9.2)[0]]
    c.append(P("Ambas são de licença aberta (SIL OFL) e são as que o site usa. O logótipo não é composto em "
               "nenhuma fonte: é desenhado.", 360, 104, 420, 9.6)[0])
    return pagina("11 Tipografia", "".join(c))


def elementos():
    c = [moldura(DOC, 12, TOTAL), titulo("Elementos gráficos", "Três peças que\ncontinuam o símbolo.")]
    xs = [M, 303, 558]
    for x in xs:
        c.append(cartao(x, 180, 236, 252, stroke=C["linha"]))
    # ondas
    c.append(CLIP_(rrect(M, 180, 236, 252, 14), paisagem(M - 40, 236, 320, 190)))
    # pino-moldura
    c.append(pino_foto(FOTOS[2], 303 + 118, 194, 224, focus=(0.55, 0.5)))
    # rota
    rota = "M586 400C620 330 690 410 700 320C708 262 760 290 768 244"
    c += [PATH(rota, "none", C["oceano"], 2.4, dash="1 7", cap="round"), CIRC(586, 400, 6, C["monte"]),
          colocar(768, 222, altura=38, tipo="simbolo", versao="reduzido", centro=True)]
    for x, t, d in zip(xs, ("A paisagem", "O pino-moldura", "A rota"), (
            "As ondas abertas na horizontal fecham capas, rodapés e embalagens. Sempre na ordem do símbolo.",
            "Uma fotografia dentro do pino diz «este lugar». Uma por peça, nunca em grelha.",
            "Um tracejado de pontos liga a partida ao pino. Para mapas, percursos e passos.")):
        s, _ = bloco(t, d, x + 2, 458, 230)
        c.append(s)
    return pagina("12 Elementos", "".join(c))


def CLIP_(d, inner):
    from kit import CLIP
    return CLIP(d, inner)


def fotografia():
    c = [moldura(DOC, 13, TOTAL), titulo("Fotografia", "Luz de verdade,\ngente à escala.")]
    c += [PHOTO(FOTOS[0], M, 180, 452, 250, rrect(M, 180, 452, 250, 14), (0.5, 0.65)),
          PHOTO(FOTOS[1], 512, 180, 282, 119, rrect(512, 180, 282, 119, 14)),
          PHOTO(FOTOS[2], 512, 311, 282, 119, rrect(512, 311, 282, 119, 14), (0.6, 0.55))]
    for i, (t, d) in enumerate([("Hora dourada", "Manhã cedo e fim de tarde. Cores quentes, sem filtros pesados."),
                                ("Pessoas", "Presentes e à escala do lugar. Com autorização de quem aparece."),
                                ("O lugar real", "Fotografias de Cabo Verde, identificadas. Nunca bancos genéricos."),
                                ("Espaço para texto", "Deixar céu ou mar calmo onde o título vai assentar.")]):
        s, _ = bloco(t, d, M + i * 189, 458, 175)
        c.append(s)
    c.append(P("A fotografia é metade da marca. Confirmar sempre a licença e o crédito de cada imagem antes de "
               "publicar.", 360, 104, 420, 9.6)[0])
    return pagina("13 Fotografia", "".join(c))


def voz():
    c = [moldura(DOC, 14, TOTAL), titulo("Voz", "Falamos por tu,\ncom crioulo.")]
    c.append(corpo("Português claro, tratamento por «tu», frases curtas. O crioulo entra em saudações e "
                   "expressões, com a tradução por perto.", M, 190, 230))
    c += [label("Escrevemos", 322, 100, C["monte"]), label("Evitamos", 566, 100, C["por"])]
    pares = [("Que ilhas queres conhecer?", "Seleccione os destinos pretendidos."),
             ("Dez ilhas, um só oceano.", "O destino paradisíaco número um!!!"),
             ("Não foi possível carregar este lugar. Tenta outra vez daqui a pouco.", "Erro 500: falha inesperada."),
             ("Ainda não há lugares listados para esta ilha.", "Sem dados."),
             ("Abre das 08:00 às 18:00. Entrada: 500 CVE.", "Consulte as condições no local.")]
    for i, (a, b) in enumerate(pares):
        y = 130 + i * 62
        c += [cartao(322, y - 16, 232, 52, stroke=C["linha"], r=10), P(a, 336, y + 4, 206, 9.6, C["tinta"], "dm", 500)[0],
              cartao(566, y - 16, 228, 52, C["areia_2"], r=10), P(b, 580, y + 4, 202, 9.6, C["suave"])[0]]
    c.append(R(M, 458, W - 2 * M, 66, C["noite"], 14))
    for i, (k, p) in enumerate((("Bo bem-bindu", "Bem-vindo"), ("Modi ki bu sta?", "Como estás?"),
                                ("Kantu ki e?", "Quanto custa?"), ("Txiga di leve", "Com calma"),
                                ("Djunta-mó", "Juntar as mãos"))):
        x = M + 22 + i * 148
        c += [T(k, x, 488, 13.5, C["sol"], "fraunces", 500), T(p, x, 508, 8.4, "#C9D5DF")]
    return pagina("14 Voz", "".join(c))


def em_acao():
    c = [moldura(DOC, 15, TOTAL), titulo("A marca em ação", "Do ecrã à rua.", tam=26)]
    # site
    x, y, w, h = M, 142, 470, 292
    c += [cartao(x, y, w, h, C["areia"], C["linha"], 12),
          PHOTO(FOTOS[0], x + 8, y + 8, w - 16, h - 16, rrect(x + 8, y + 8, w - 16, h - 16, 8), (0.5, 0.7)),
          R(x + 8, y + 8, w - 16, h - 16, C["noite"], 8, opacity=0.38),
          colocar(x + 26, y + 24, altura=24, tipo="horizontal-simples", fundo="escuro"),
          T("Cabo Verde,", x + 26, y + 164, 36, C["branco"], "fraunces", 500),
          T("à tua maneira.", x + 26, y + 202, 36, C["sol"], "fraunces-it", 400),
          T("Os lugares no mapa, o caminho até lá e quem conhece a ilha.", x + 26, y + 224, 9.6, C["branco"])]
    b, bw = botao(x + 26, y + 238, "Quero saber quando sai", C["sol"], C["tinta"], h=26, tam=9)
    c.append(b)
    # ícone + post
    c += [R(534, 142, 124, 124, C["areia_2"], 28), colocar(596, 204, altura=92, tipo="simbolo", centro=True),
          R(670, 142, 124, 124, C["noite"], 28), colocar(732, 204, altura=92, tipo="simbolo", centro=True),
          cartao(534, 278, 260, 156, C["oceano"], r=14)]
    c.append(CLIP_(rrect(534, 278, 260, 156, 14), paisagem(500, 372, 330, 80)))
    c += [T("Dez ilhas,", 552, 314, 22, C["branco"], "fraunces", 500),
          T("um só oceano.", 552, 340, 22, C["branco"], "fraunces-it", 400),
          colocar(776, 296, altura=14, tipo="palavra", centro=False, cor=C["branco"]) if False else ""]
    for i, (t, d) in enumerate((("Site", "Areia como base, fotografia grande no topo, azul para agir."),
                                ("Ícone da app", "O símbolo sozinho, com folga, sobre Duna ou Noite."),
                                ("Redes sociais", "Uma frase em Fraunces e a paisagem a fechar."))):
        s, _ = bloco(t, d, M + i * 252, 466, 236)
        c.append(s)
    return pagina("15 Em ação", "".join(c))


def contracapa():
    c = [R(0, 0, W, H, C["noite"]), colocar(W / 2, 220, altura=210, centro=True, fundo="escuro"),
         paisagem(0, 392, W, 170),
         T("Txiga di leve.", W / 2, 372, 18, C["sol"], "fraunces", 400, anchor="middle")]
    return pagina("16 Contracapa", "".join(c))


pages = [capa(), indice(), essencia(), publico(), personalidade(), o_simbolo(), o_logotipo(), versoes(),
         cores_simbolo(), cores_marca(), tipografia(), elementos(), fotografia(), voz(), em_acao(), contracapa()]
assert len(pages) == TOTAL
