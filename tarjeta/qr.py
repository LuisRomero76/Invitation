"""Genera un código QR (modo byte, versiones 1-10) como SVG, sin dependencias.

Uso:  python qr.py <texto> <salida.svg> [L|M|Q|H]
Sigue el estándar ISO/IEC 18004 (misma lógica que la biblioteca de referencia de Nayuki).
"""
import sys

ECC_POR_BLOQUE = {  # índice = versión
    "L": [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18],
    "M": [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26],
    "Q": [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24],
    "H": [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28],
}
BLOQUES = {
    "L": [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4],
    "M": [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5],
    "Q": [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8],
    "H": [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8],
}
FORMATO = {"L": 1, "M": 0, "Q": 3, "H": 2}


def modulos_datos(ver):
    r = (16 * ver + 128) * ver + 64
    if ver >= 2:
        n = ver // 7 + 2
        r -= (25 * n - 10) * n - 55
        if ver >= 7:
            r -= 36
    return r


def codewords_datos(ver, ecc):
    return modulos_datos(ver) // 8 - ECC_POR_BLOQUE[ecc][ver] * BLOQUES[ecc][ver]


def gf_mul(x, y):
    z = 0
    for i in range(7, -1, -1):
        z = (z << 1) ^ ((z >> 7) * 0x11D)
        z ^= ((y >> i) & 1) * x
    return z


def rs_divisor(grado):
    r = [0] * (grado - 1) + [1]
    raiz = 1
    for _ in range(grado):
        for j in range(len(r)):
            r[j] = gf_mul(r[j], raiz)
            if j + 1 < len(r):
                r[j] ^= r[j + 1]
        raiz = gf_mul(raiz, 0x02)
    return r


def rs_resto(datos, divisor):
    r = [0] * len(divisor)
    for b in datos:
        f = b ^ r.pop(0)
        r.append(0)
        for i, c in enumerate(divisor):
            r[i] ^= gf_mul(c, f)
    return r


def posiciones_alineacion(ver):
    if ver == 1:
        return []
    n = ver // 7 + 2
    tam = ver * 4 + 17
    paso = (ver * 4 + n * 2 + 1) // (n * 2 - 2) * 2
    res = [6]
    pos = tam - 7
    while len(res) < n:
        res.insert(1, pos)
        pos -= paso
    return res


def bits_formato(ecc, mascara):
    d = FORMATO[ecc] << 3 | mascara
    r = d
    for _ in range(10):
        r = (r << 1) ^ ((r >> 9) * 0x537)
    return (d << 10 | r) ^ 0x5412


MASCARAS = [
    lambda x, y: (x + y) % 2 == 0,
    lambda x, y: y % 2 == 0,
    lambda x, y: x % 3 == 0,
    lambda x, y: (x + y) % 3 == 0,
    lambda x, y: (x // 3 + y // 2) % 2 == 0,
    lambda x, y: x * y % 2 + x * y % 3 == 0,
    lambda x, y: (x * y % 2 + x * y % 3) % 2 == 0,
    lambda x, y: ((x + y) % 2 + x * y % 3) % 2 == 0,
]


class QR:
    def __init__(self, ver, ecc):
        self.ver, self.ecc = ver, ecc
        self.tam = ver * 4 + 17
        self.m = [[False] * self.tam for _ in range(self.tam)]
        self.fun = [[False] * self.tam for _ in range(self.tam)]

    def fija(self, x, y, v):
        self.m[y][x] = v
        self.fun[y][x] = True

    def patrones(self):
        t = self.tam
        for i in range(t):
            self.fija(6, i, i % 2 == 0)
            self.fija(i, 6, i % 2 == 0)
        for cx, cy in ((3, 3), (t - 4, 3), (3, t - 4)):
            for dy in range(-4, 5):
                for dx in range(-4, 5):
                    x, y = cx + dx, cy + dy
                    if 0 <= x < t and 0 <= y < t:
                        self.fija(x, y, max(abs(dx), abs(dy)) not in (2, 4))
        al = posiciones_alineacion(self.ver)
        n = len(al)
        for i in range(n):
            for j in range(n):
                if (i, j) in ((0, 0), (0, n - 1), (n - 1, 0)):
                    continue
                for dy in range(-2, 3):
                    for dx in range(-2, 3):
                        self.fija(al[i] + dx, al[j] + dy, max(abs(dx), abs(dy)) != 1)
        self.formato(0)
        if self.ver >= 7:
            r = self.ver
            for _ in range(12):
                r = (r << 1) ^ ((r >> 11) * 0x1F25)
            bits = self.ver << 12 | r
            for i in range(18):
                b = (bits >> i) & 1 == 1
                a, c = t - 11 + i % 3, i // 3
                self.fija(a, c, b)
                self.fija(c, a, b)

    def formato(self, mascara):
        b = bits_formato(self.ecc, mascara)
        bit = lambda i: (b >> i) & 1 == 1
        t = self.tam
        for i in range(6):
            self.fija(8, i, bit(i))
        self.fija(8, 7, bit(6))
        self.fija(8, 8, bit(7))
        self.fija(7, 8, bit(8))
        for i in range(9, 15):
            self.fija(14 - i, 8, bit(i))
        for i in range(8):
            self.fija(t - 1 - i, 8, bit(i))
        for i in range(8, 15):
            self.fija(8, t - 15 + i, bit(i))
        self.fija(8, t - 8, True)

    def colocar(self, cw):
        t = self.tam
        i = 0
        der = t - 1
        while der >= 1:
            if der == 6:
                der = 5
            for v in range(t):
                for j in range(2):
                    x = der - j
                    arriba = ((der + 1) & 2) == 0
                    y = t - 1 - v if arriba else v
                    if not self.fun[y][x] and i < len(cw) * 8:
                        self.m[y][x] = (cw[i >> 3] >> (7 - (i & 7))) & 1 == 1
                        i += 1
            der -= 2

    def aplicar_mascara(self, k):
        f = MASCARAS[k]
        for y in range(self.tam):
            for x in range(self.tam):
                if not self.fun[y][x] and f(x, y):
                    self.m[y][x] = not self.m[y][x]

    def penalizacion(self):
        t, m, p = self.tam, self.m, 0
        for linea in [m[y] for y in range(t)] + [[m[y][x] for y in range(t)] for x in range(t)]:
            corrida, ant = 0, None
            for v in linea:
                if v == ant:
                    corrida += 1
                else:
                    if corrida >= 5:
                        p += corrida - 2
                    corrida, ant = 1, v
            if corrida >= 5:
                p += corrida - 2
            s = "".join("1" if v else "0" for v in linea)
            p += 40 * (s.count("1011101") and (s.count("10111010000") + s.count("00001011101")))
        for y in range(t - 1):
            for x in range(t - 1):
                if m[y][x] == m[y][x + 1] == m[y + 1][x] == m[y + 1][x + 1]:
                    p += 3
        oscuros = sum(v for fila in m for v in fila)
        p += abs(oscuros * 20 - t * t * 10) // (t * t) * 10
        return p


def codificar(texto, ecc="M"):
    datos = texto.encode("utf-8")
    for ver in range(1, 11):
        conteo = 8 if ver <= 9 else 16
        cap = codewords_datos(ver, ecc) * 8
        if 4 + conteo + len(datos) * 8 <= cap:
            break
    else:
        raise ValueError("Texto demasiado largo para versiones 1-10")

    bits = [0, 1, 0, 0] + [(len(datos) >> i) & 1 for i in range(conteo - 1, -1, -1)]
    for b in datos:
        bits += [(b >> i) & 1 for i in range(7, -1, -1)]
    bits += [0] * min(4, cap - len(bits))
    bits += [0] * (-len(bits) % 8)
    cw = [int("".join(map(str, bits[i:i + 8])), 2) for i in range(0, len(bits), 8)]
    relleno = 0xEC
    while len(cw) < cap // 8:
        cw.append(relleno)
        relleno ^= 0xEC ^ 0x11

    nb, ecl = BLOQUES[ecc][ver], ECC_POR_BLOQUE[ecc][ver]
    crudos = modulos_datos(ver) // 8
    cortos = nb - crudos % nb
    largo_corto = crudos // nb
    div = rs_divisor(ecl)
    bloques, k = [], 0
    for i in range(nb):
        n = largo_corto - ecl + (0 if i < cortos else 1)
        d = cw[k:k + n]
        k += n
        e = rs_resto(d, div)
        if i < cortos:
            d = d + [0]
        bloques.append(d + e)
    final = []
    for i in range(len(bloques[0])):
        for j, b in enumerate(bloques):
            if i != largo_corto - ecl or j >= cortos:
                final.append(b[i])

    mejor = None
    for k in range(8):
        q = QR(ver, ecc)
        q.patrones()
        q.colocar(final)
        q.aplicar_mascara(k)
        q.formato(k)
        pen = q.penalizacion()
        if mejor is None or pen < mejor[0]:
            mejor = (pen, q)
    return mejor[1]


def svg(q, borde=4, oscuro="#0B1620", claro="#F4EEE3"):
    t = q.tam + borde * 2
    trazos = "".join(
        f"M{x + borde},{y + borde}h1v1h-1z"
        for y in range(q.tam) for x in range(q.tam) if q.m[y][x]
    )
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {t} {t}" shape-rendering="crispEdges">'
            f'<rect width="{t}" height="{t}" fill="{claro}"/><path d="{trazos}" fill="{oscuro}"/></svg>\n')


if __name__ == "__main__":
    texto, salida = sys.argv[1], sys.argv[2]
    ecc = sys.argv[3] if len(sys.argv) > 3 else "M"
    q = codificar(texto, ecc)
    with open(salida, "w", encoding="utf-8") as fh:
        fh.write(svg(q))
    print(f"QR versión {q.ver}-{ecc}, {q.tam}x{q.tam} módulos -> {salida}")
