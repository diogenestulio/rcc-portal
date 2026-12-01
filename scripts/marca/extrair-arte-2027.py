"""Extrai, em VETOR, a Arte da Palavra Norteadora 2027 do "Manual de Aplicação — Arte da Palavra Norteadora 2027"
(RCCBRASIL), sem redesenhar nada: copia os caminhos do PDF oficial e só recorta a região da arte.

  - p. 1 (capa, metade direita): versão colorida oficial (símbolo + escrita "Amamos, porque Deus nos amou primeiro"
    + referência "(cf. 1 Jo 4,19)"), sobre fundo transparente (a aquarela da capa NÃO entra).
  - Cores: as do próprio PDF, que coincidem com a p. 8 do manual (#84142C, #AE1D46, #CF3C66, #F86618, #FF9100).
  - p. 11 (área de proteção): margem X em volta da arte; aplicamos a margem no viewBox.
  - p. 12 (redução): mínimo de 300 px de altura em meio digital, com a escrita legível. Quem usa o arquivo garante.
  - p. 7: imagem e texto formam um conjunto; nunca separar, deformar ou achatar.

Uso: python scripts/marca/extrair-arte-2027.py <caminho do PDF do manual>
Gera public/marca/palavra-norteadora-2027.svg (colorida) e palavra-norteadora-2027-negativo.svg (branca, para o bordô)
"""
import os
import sys

from pypdf import PdfReader
from pypdf.generic import ContentStream

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SAIDA = os.path.join(RAIZ, "public", "marca", "palavra-norteadora-2027.svg")
TITULO = "Arte da Palavra Norteadora 2027 da RCCBRASIL: “Amamos, porque Deus nos amou primeiro” (cf. 1Jo 4,19)"
X_MIN_ARTE = 236.9  # a capa é dividida em x=236,8: à esquerda, título do manual; à direita, a arte


def hx(rgb):
    return "#%02X%02X%02X" % tuple(round(float(v) * 255) for v in rgb)


def mul(a, b):
    return [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2],
            a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]]


def extrair(pdf, n_pagina=1, caixa=(X_MIN_ARTE, 0, 9999, 9999), so_cor=None, saida=SAIDA, titulo=TITULO):
    """Copia os preenchimentos cujo contorno cabe inteiro em `caixa` (x0, y0, x1, y1, em pontos, origem no topo)."""
    r = PdfReader(pdf)
    pagina = r.pages[n_pagina - 1]
    altura = float(pagina.mediabox.height)
    ops = ContentStream(pagina.get_contents(), r).operations
    ctm, pilha, cor = [1, 0, 0, 1, 0, 0], [], "#000000"
    d, pts, caminhos = [], [], []

    def pt(x, y):
        x, y = float(x), float(y)
        X = ctm[0] * x + ctm[2] * y + ctm[4]
        Y = altura - (ctm[1] * x + ctm[3] * y + ctm[5])
        pts.append((X, Y))
        return f"{X:.2f} {Y:.2f}"

    for args, op in ops:
        op = op.decode() if isinstance(op, bytes) else op
        if op == "q": pilha.append((ctm[:], cor))
        elif op == "Q": ctm, cor = pilha.pop()
        elif op == "cm": ctm = mul([float(a) for a in args], ctm)
        elif op == "scn" and len(args) == 3: cor = hx(args)
        elif op == "m": d.append("M" + pt(*args))
        elif op == "l": d.append("L" + pt(*args))
        elif op == "c": d.append("C" + " ".join(pt(*args[i:i + 2]) for i in (0, 2, 4)))
        elif op == "h": d.append("Z")
        elif op == "re":
            x, y, w, h = (float(a) for a in args)
            d.append(f"M{pt(x, y)}L{pt(x + w, y)}L{pt(x + w, y + h)}L{pt(x, y + h)}Z")
        elif op in ("f", "f*", "n", "W*", "W"):
            dentro = d and caixa[0] <= min(p[0] for p in pts) and max(p[0] for p in pts) <= caixa[2]                 and caixa[1] <= min(p[1] for p in pts) and max(p[1] for p in pts) <= caixa[3]
            if op in ("f", "f*") and dentro and (so_cor is None or cor == so_cor):
                regra = ' fill-rule="evenodd"' if op == "f*" else ""
                caminhos.append((cor, "".join(d), regra, pts[:]))
            if op in ("f", "f*", "n"): d, pts = [], []
    todos = [p for c in caminhos for p in c[3]]
    x0, x1 = min(p[0] for p in todos), max(p[0] for p in todos)
    y0, y1 = min(p[1] for p in todos), max(p[1] for p in todos)
    m = round((x1 - x0) * 0.07, 2)  # margem X (p. 11): ~largura da cabeça da figura central, 7% da largura da arte
    vb = (x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m)
    corpo = "".join(f'<path fill="{c}"{regra} d="{dd}"/>' for c, dd, regra, _ in caminhos)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]:.2f} {vb[1]:.2f} {vb[2]:.2f} {vb[3]:.2f}" '
           f'width="{vb[2]:.2f}" height="{vb[3]:.2f}" role="img" aria-label="{titulo}"><title>{titulo}</title>{corpo}</svg>')
    os.makedirs(os.path.dirname(saida), exist_ok=True)
    open(saida, "w", encoding="utf-8").write(svg)
    cores = sorted({c for c, *_ in caminhos})
    print(f"{saida}: {len(caminhos)} caminhos, {vb[2]:.1f} x {vb[3]:.1f} (proporção {vb[2] / vb[3]:.3f}), cores {cores}, {len(svg) // 1024} KB")


if __name__ == "__main__":
    extrair(sys.argv[1])  # versão colorida (capa)
    # versão em negativo (p. 13): a arte em branco sobre o quadrado bordô #84142C ("fundo aceito")
    extrair(sys.argv[1], n_pagina=13, caixa=(216, 41, 304, 130), so_cor="#FFFFFF",
            saida=os.path.join(RAIZ, "public", "marca", "palavra-norteadora-2027-negativo.svg"), titulo=TITULO)
