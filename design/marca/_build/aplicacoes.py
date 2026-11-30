"""Aplicações da marca à escala (pixéis para digital, pontos para impressão)."""
from comum import *
from kit import CLIP, contrast

pages = []
mm = 72 / 25.4


def peca(nome, w, h, conteudo):
    pages.append(pagina(nome, conteudo, w, h))


def frase(x, y, a, b, tam, cor_a, cor_b, anchor="start"):
    return (T(a, x, y, tam, cor_a, "fraunces", 500, anchor=anchor) +
            T(b, x, y + tam * 1.06, tam, cor_b, "fraunces-it", 400, anchor=anchor))


# 01 imagem de partilha (Open Graph)
peca("01 Partilha 1200x630", 1200, 630,
     PHOTO(FOTOS[0], 0, 0, 1200, 630, focus=(0.5, 0.7)) + R(0, 0, 1200, 630, C["noite"], opacity=0.45) +
     colocar(72, 60, altura=58, tipo="horizontal-simples", fundo="escuro") +
     frase(72, 390, "Cabo Verde,", "à tua maneira.", 100, C["branco"], C["sol"]) +
     T("Lugares, caminhos e quem conhece as ilhas.", 74, 560, 28, C["branco"], "dm", 500))

# 02 publicação
peca("02 Publicação 1080", 1080, 1080,
     R(0, 0, 1080, 1080, C["oceano"]) + colocar(80, 84, altura=60, tipo="horizontal-simples", cor=C["branco"],
                                                versao="mono", fundo="escuro") +
     frase(80, 360, "Dez ilhas,", "um só oceano.", 130, C["branco"], C["branco"]) +
     P("Qual é a próxima que queres conhecer?", 82, 590, 640, 34, C["branco"], "dm", 400)[0] +
     paisagem(0, 720, 1080, 330))

# 03 publicação com fotografia
peca("03 Publicação de lugar", 1080, 1080,
     R(0, 0, 1080, 1080, C["areia"]) + pino_foto(FOTOS[2], 540, 70, 700, focus=(0.6, 0.5)) +
     T("SÃO VICENTE", 540, 850, 26, C["oceano"], "dm", 700, 160, "middle") +
     T("Baía do Mindelo", 540, 930, 72, C["tinta"], "fraunces", 500, anchor="middle") +
     colocar(540, 1010, altura=40, tipo="horizontal-simples", centro=True))

# 04 história
peca("04 História 1080x1920", 1080, 1920,
     PHOTO(FOTOS[0], 0, 0, 1080, 1920, focus=(0.5, 0.5)) + R(0, 0, 1080, 1920, C["noite"], opacity=0.42) +
     colocar(540, 260, altura=300, tipo="vertical", centro=True, fundo="escuro") +
     frase(540, 1440, "Txiga di leve.", "A ilha espera por ti.", 84, C["branco"], C["sol"], "middle") +
     botao(360, 1660, "Quero saber quando sai", C["sol"], C["tinta"], 360, 84, tam=28)[0])

# 05 cartaz A3
a3w, a3h = 297 * mm, 420 * mm
peca("05 Cartaz A3", a3w, a3h,
     R(0, 0, a3w, a3h, C["areia"]) + colocar(56, 52, altura=44, tipo="horizontal-simples") +
     frase(56, 190, "Cada ilha é", "uma viagem.", 80, C["tinta"], C["oceano"]) +
     P("Do vulcão do Fogo às dunas da Boa Vista, das ruas do Mindelo à Cidade Velha.", 58, 330, 520, 19,
       C["corpo"])[0] +
     PHOTO(FOTOS[1], 56, 410, a3w - 112, 460, rrect(56, 410, a3w - 112, 460, 24)) +
     paisagem(0, 950, a3w, 200) +
     R(0, a3h - 70, a3w, 70, C["noite"]) + T("krioltur.cv", 56, a3h - 28, 20, C["branco"], "dm", 600) +
     T("Em breve para iPhone e Android", a3w - 56, a3h - 28, 16, C["sol"], "dm", 500, anchor="end"))

# 06 / 07 cartão de visita 85 x 55 mm
cw, ch = 85 * mm, 55 * mm
peca("06 Cartão · frente", cw, ch,
     R(0, 0, cw, ch, C["areia"]) + colocar(cw / 2, ch * 0.42, altura=92, tipo="vertical", centro=True) +
     paisagem(0, ch - 22, cw, 22))
peca("07 Cartão · verso", cw, ch,
     R(0, 0, cw, ch, C["noite"]) + T("Nome Apelido", 18, 36, 13, C["branco"], "fraunces", 600) +
     T("Função", 18, 51, 7.6, C["sol"], "dm", 600) +
     T("nome@krioltur.cv", 18, 104, 7.6, C["branco"], "dm", 400) +
     T("+238 000 00 00", 18, 117, 7.6, C["branco"], "dm", 400) +
     T("krioltur.cv", 18, 130, 7.6, C["branco"], "dm", 400) +
     colocar(cw - 38, ch - 44, altura=48, tipo="simbolo", centro=True))

# 08 autocolante redondo
peca("08 Autocolante 80 mm", 80 * mm, 80 * mm,
     CIRC(40 * mm, 40 * mm, 40 * mm, C["noite"]) +
     colocar(40 * mm, 34 * mm, altura=118, tipo="simbolo", centro=True) +
     T("N sta dretu!", 40 * mm, 66 * mm, 17, C["sol"], "fraunces", 600, anchor="middle"))

# 09 t-shirt (maquete)
tx = "M200 60L150 80L60 140L110 230L165 200V540H435V200L490 230L540 140L450 80L400 60C380 100 340 112 300 112C260 112 220 100 200 60Z"
peca("09 T-shirt", 600, 600,
     R(0, 0, 600, 600, C["areia_2"]) + PATH(tx, C["branco"], C["linha"], 1.5) +
     colocar(300, 270, altura=190, tipo="vertical", centro=True))

# 10 roll-up 85 x 200 cm (escala 1:5)
rw, rh = 170 * mm, 400 * mm
peca("10 Roll-up (1:5)", rw, rh,
     R(0, 0, rw, rh, C["areia"]) + colocar(rw / 2, 180, altura=240, tipo="vertical", centro=True) +
     frase(rw / 2, 400, "Cabo Verde,", "à tua maneira.", 52, C["tinta"], C["oceano"], "middle") +
     pino_foto(FOTOS[0], rw / 2, 520, 380, focus=(0.5, 0.7)) + paisagem(0, rh - 200, rw, 180))

# 11 assinatura de e-mail
peca("11 Assinatura de e-mail", 600, 160,
     R(0, 0, 600, 160, C["branco"]) + colocar(24, 28, altura=104, tipo="simbolo") +
     L(134, 28, 134, 132, C["linha"], 1) + T("Nome Apelido", 156, 52, 18, C["tinta"], "fraunces", 600) +
     T("Função · Krioltur", 156, 74, 12, C["oceano"], "dm", 600) +
     T("nome@krioltur.cv  ·  krioltur.cv", 156, 98, 12, C["corpo"], "dm", 400) +
     colocar(156, 112, altura=20, tipo="palavra"))

# 12 capa para redes (16:5)
peca("12 Capa 1584x496", 1584, 496,
     R(0, 0, 1584, 496, C["noite"]) + paisagem(0, 300, 1584, 180) +
     colocar(792, 160, altura=130, tipo="horizontal", centro=True, fundo="escuro"))

# 13 saco de pano
peca("13 Saco", 600, 700,
     R(0, 0, 600, 700, C["areia_2"]) +
     PATH("M210 230C210 60 390 60 390 230", "none", "#CDB99B", 20) +
     R(110, 200, 380, 440, "#EDE0C8", 6) +
     colocar(300, 400, altura=240, tipo="simbolo", versao="mono", cor=C["tinta"], centro=True) +
     colocar(300, 575, largura=260, tipo="palavra", centro=True))

# 14 ícone no ecrã do telemóvel
apps = [R(0, 0, 390, 420, C["noite"]), paisagem(0, 250, 390, 180)]
apps += [R(139, 80, 112, 112, C["areia_2"], 26), colocar(195, 136, altura=80, tipo="simbolo", centro=True),
         T("Krioltur", 195, 218, 15, C["branco"], "dm", 500, anchor="middle")]
peca("14 Ícone no telemóvel", 390, 420, "".join(apps))
