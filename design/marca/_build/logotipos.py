"""Pranchetas-mestre do logótipo (uma por ficheiro exportado)."""
from kit import C, G, R, svg
from logo import colocar, logo

pages = []


def mestre(ficheiro, tipo, **kw):
    s, w, h = logo(tipo, **kw)
    k = 1000 / max(w, h) if tipo == "simbolo" else 1200 / max(w, h)
    margem = 0
    W_, H_ = round(w * k) + 2 * margem, round(h * k) + 2 * margem
    pages.append(dict(name=ficheiro, file=ficheiro, w=W_, h=H_, svg=svg(W_, H_, G(s, margem, margem, round(k, 6)))))


for tipo, nome in (("vertical", "vertical"), ("horizontal", "horizontal"),
                   ("horizontal-simples", "horizontal-simples")):
    mestre(f"krioltur-{nome}-cor", tipo)
    mestre(f"krioltur-{nome}-negativo", tipo, fundo="escuro")
    mestre(f"krioltur-{nome}-tinta", tipo, versao="mono", cor=C["tinta"])
    mestre(f"krioltur-{nome}-branco", tipo, versao="mono", cor=C["branco"], fundo="escuro")
    mestre(f"krioltur-{nome}-preto", tipo, versao="mono", cor=C["preto"])
for tipo, nome in (("palavra", "palavra"), ("palavra-assinatura", "palavra-assinatura")):
    mestre(f"krioltur-{nome}-tinta", tipo)
    mestre(f"krioltur-{nome}-branco", tipo, fundo="escuro")
mestre("krioltur-simbolo", "simbolo")
mestre("krioltur-simbolo-reduzido", "simbolo", versao="reduzido")
mestre("krioltur-simbolo-tinta", "simbolo", versao="mono", cor=C["tinta"])
mestre("krioltur-simbolo-branco", "simbolo", versao="mono", cor=C["branco"])


def quadrado(ficheiro, fundo, ocupa=0.70, **kw):
    """Ícone quadrado de 1024: símbolo centrado com a altura indicada."""
    inner = (R(0, 0, 1024, 1024, fundo) if fundo else "") + colocar(512, 512, altura=1024 * ocupa, tipo="simbolo",
                                                                    centro=True, **kw)
    pages.append(dict(name=ficheiro, file=ficheiro, w=1024, h=1024, svg=svg(1024, 1024, inner)))


quadrado("krioltur-app-icon", C["areia_2"])
quadrado("krioltur-app-icon-noite", C["noite"])
quadrado("krioltur-app-icon-azul", C["oceano"], versao="mono", cor=C["branco"])
quadrado("krioltur-android-frente", None, 0.58)        # ícone adaptativo: zona segura central
quadrado("krioltur-android-monocromatico", None, 0.58, versao="mono", cor=C["branco"])
quadrado("krioltur-splash", None, 0.86)
quadrado("krioltur-favicon", None, 0.98, versao="reduzido")
