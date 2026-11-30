# Krioltur — identidade visual v1.0 (novembro 2026)

**Conceito.** Um lugar no mapa que é uma paisagem: o pino diz «é aqui»; dentro estão o mar que liga as ilhas e os
montes. O logótipo é o original, redesenhado em vetor (círculo + duas tangentes, ondas contínuas, palavra desenhada
letra a letra). Assinatura: **Explore Cabo Verde**.

## Ficheiros

| Ficheiro | Conteúdo |
|---|---|
| `Krioltur - Logotipos.vectorcraft` | 30 pranchetas-mestre: vertical, horizontal, sem assinatura, palavra, símbolo, reduzido, uma cor, ícones |
| `Krioltur - Manual da marca.vectorcraft` / `.pdf` | 16 páginas: essência, público, personalidade, símbolo, logótipo, cor, tipografia, elementos, fotografia, voz |
| `Krioltur - Manual de normas.vectorcraft` / `.pdf` | 18 páginas: construção, composições, área de proteção, tamanhos mínimos, valores de cor, contraste, fundos, usos incorretos, tipografia, interface, parcerias, produção |
| `Krioltur - Aplicacoes.vectorcraft`, `aplicacoes/` | 14 peças: partilha, publicações, história, cartaz A3, cartão, autocolante, t-shirt, roll-up, assinatura, capa, saco, ícone |
| `logos/` | SVG, PDF, PNG (1x, 2x, 4x), ícones de app e favicon |
| `web/` | Pacote para o site |

Os textos nos ficheiros estão em curvas: não é preciso instalar fontes para os abrir.

Os quatro ficheiros `.vectorcraft` não estão no repositório, por serem pesados: [volta a gerá-los](#regenerar).

## No site (`krioltur-site`)

A identidade já está aplicada: `web/img/*` em `public/img/`, `web/app/*` em `src/app/`, as variáveis de
`web/tokens.css` em `src/app/globals.css` e `img/og.png` como imagem de partilha. Depois de regenerar este pacote,
volta a copiar os ficheiros que mudarem.

No site, os fundos são branco e azul muito claro: a **Areia** não é usada como fundo, ao contrário do que o manual
indica.

## Por confirmar

- Os valores CMYK são conversões matemáticas: pedir prova de cor antes de imprimir. Não há referências Pantone.
- As fotografias são as três que o projeto já tinha: confirmar licença e crédito antes de publicar.
- A app (tema «Nocturne», violeta) e o backoffice (azul) ainda não usam estas cores.
- Cartão e assinatura de e-mail têm dados de exemplo (`Nome Apelido`, `+238 000 00 00`, `nome@krioltur.cv`).

## Regenerar

```bash
cd design/marca/_build && /usr/local/bin/python3.9 simbolo.py && /usr/local/bin/python3.9 montar.py logotipos marca normas aplicacoes && /usr/local/bin/python3.9 exportar.py
```

Precisa do `vectorcraft-cli` (0.24.1), de Python 3.9 com `fontTools` e `Pillow`, e das fontes em `design/fontes/`
(geradas por `design/tools/fontes.py`). Uma alteração feita à mão nos `.vectorcraft` perde-se na geração seguinte.
