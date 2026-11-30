# Desenho

Os ecrãs e a identidade visual do Krioltur. Quase tudo aqui é gerado por código: uma alteração feita à mão num
ficheiro gerado perde-se na geração seguinte.

| Pasta | Conteúdo |
|---|---|
| [`marca/`](marca/README.md) | Identidade visual v1.0: logótipos, manuais em PDF, aplicações e pacote para o site |
| `figcraft/` | Ecrãs da app e do backoffice (`krioltur.figcraft`) e imagens exportadas |
| `tools/` | Código que gera o ficheiro FigCraft, e os ícones que usa |
| `fontes/` | Fraunces, DM Sans e Inter em ficheiros estáticos |

Os ecrãs do ficheiro FigCraft são anteriores aos separadores Ilhas, Mapa, Viagem e Guia: aí ainda aparecem como
«Brevemente». O backoffice mostra apenas pessoas e emails inventados.

## Voltar a gerar

Os originais `.vectorcraft` não estão no repositório, por serem pesados. Geram-se com os comandos do
[README da marca](marca/README.md).

Para o ficheiro FigCraft:

```bash
python3 design/tools/build.py
```

Os scripts foram escritos para uma máquina concreta: precisam do `figcraft-cli` e do `vectorcraft-cli` e têm caminhos
absolutos, que é preciso ajustar noutro computador. O backoffice é desenhado a partir do código de outro projeto, que
não está aqui.

## Licenças e créditos

- **Fontes:** Fraunces, DM Sans e Inter, sob [SIL Open Font License 1.1](fontes/OFL.txt).
- **Ícones:** [Phosphor](https://phosphoricons.com) (MIT) em `tools/icons/ph` e [Lucide](https://lucide.dev) (ISC) em
  `tools/icons/lu`.
- **Fotografias:** as três do projeto. A licença e o crédito ainda estão por confirmar.
- **Logótipo e identidade Krioltur:** são da marca. Estarem neste repositório não dá autorização para os usar.
