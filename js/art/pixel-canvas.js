/**
 * PixelCanvas — mini "aseprite" em código.
 * Rasteriza formas SEM anti-aliasing em um buffer, para tudo sair em pixel art
 * de verdade. As coordenadas passam por origem + escala (ver `at`), o que
 * permite desenhar o mesmo personagem como sprite pequeno ou retrato grande.
 */
(function (E) {
  'use strict';

  const cache = new Map();
  /** '#rrggbb' -> inteiro ABGR usado no buffer. */
  function color(hex) {
    if (typeof hex === 'number') return hex;
    let c = cache.get(hex);
    if (c === undefined) {
      const n = parseInt(hex.slice(1), 16);
      c = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | (n >> 16)) >>> 0;
      cache.set(hex, c);
    }
    return c;
  }

  /** Mistura duas cores '#rrggbb'. t=0 devolve a, t=1 devolve b. */
  function mix(a, b, t) {
    const x = parseInt(a.slice(1), 16);
    const y = parseInt(b.slice(1), 16);
    const ch = (s) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t);
    return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

  /** Gerador pseudoaleatório com semente: a arte sai sempre igual. */
  function random(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  class PixelCanvas {
    constructor(w, h) {
      this.w = w;
      this.h = h;
      this.buf = new Uint32Array(w * h);
      this.stamp = new Uint32Array(w * h);
      this.stampId = 0;
      this.at(0, 0, 1);
    }

    /** Define origem e escala das próximas formas. */
    at(ox, oy, s = 1) {
      this.ox = ox;
      this.oy = oy;
      this.s = s;
      return this;
    }

    /* ---------- pixels crus (coordenadas da tela, sem escala) ---------- */

    px(x, y, c) {
      x |= 0; y |= 0;
      if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.buf[y * this.w + x] = color(c);
      return this;
    }

    rect(x, y, w, h, c) {
      const v = color(c);
      const x0 = Math.max(0, Math.round(x)), x1 = Math.min(this.w, Math.round(x + w));
      const y0 = Math.max(0, Math.round(y)), y1 = Math.min(this.h, Math.round(y + h));
      for (let j = y0; j < y1; j++) this.buf.fill(v, j * this.w + x0, Math.max(j * this.w + x0, j * this.w + x1));
      return this;
    }

    /** Retângulo com contorno de 1px e, se pedido, luz em cima / sombra embaixo. */
    box(x, y, w, h, fill, line, light, dark) {
      this.rect(x, y, w, h, line);
      this.rect(x + 1, y + 1, w - 2, h - 2, fill);
      if (light) this.rect(x + 1, y + 1, w - 2, 1, light);
      if (dark) this.rect(x + 1, y + h - 2, w - 2, 1, dark);
      return this;
    }

    line(x0, y0, x1, y1, c, thick = 1) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) {
        this.rect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), thick, thick, c);
      }
      return this;
    }

    /** Degradê vertical com dithering entre as cores dadas. */
    gradient(x, y, w, h, colors) {
      const cs = colors.map(color);
      for (let j = 0; j < h; j++) {
        const t = (j / h) * (cs.length - 1);
        const k = Math.floor(t), f = t - k;
        for (let i = 0; i < w; i++) {
          const X = x + i, Y = y + j;
          if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue;
          this.buf[Y * this.w + X] = f > BAYER[(Y & 3) * 4 + (X & 3)] ? cs[Math.min(k + 1, cs.length - 1)] : cs[k];
        }
      }
      return this;
    }

    /** Salpica pixels aleatórios (textura de grama, parede, asfalto...). */
    speckle(x, y, w, h, c, density, seed = 1, size = 1) {
      const r = random(seed);
      const n = Math.round(w * h * density);
      for (let i = 0; i < n; i++) this.rect(x + Math.floor(r() * w), y + Math.floor(r() * h), size, 1, c);
      return this;
    }

    /** Mini-desenho a partir de linhas de texto e um mapa letra -> cor. */
    pattern(x, y, rows, palette, scale = 1) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const c = palette[row[i]];
          if (c) this.rect(x + i * scale, y + j * scale, scale, scale, c);
        }
      });
      return this;
    }

    /* ---------- formas (coordenadas em unidades, com origem e escala) ---------- */

    /**
     * Preenche um polígono.
     * opts.line: cor do contorno interno; opts.only: só pinta sobre essas cores;
     * opts.alpha + opts.over: mistura translúcida em vez de cor chapada.
     */
    poly(points, fill, opts = {}) {
      const { ox, oy, s, w, h, buf, stamp } = this;
      const P = points.map(([x, y]) => [ox + x * s, oy + y * s]);
      let minY = Infinity, maxY = -Infinity;
      for (const p of P) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
      const id = ++this.stampId;
      const hits = [];
      for (let y = Math.max(0, Math.floor(minY)); y < Math.min(h, Math.ceil(maxY)); y++) {
        const cy = y + 0.5;
        const xs = [];
        for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
          const a = P[j], b = P[i];
          if (a[1] <= cy !== b[1] <= cy) xs.push(a[0] + ((cy - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const x0 = Math.max(0, Math.ceil(xs[k] - 0.5)), x1 = Math.min(w - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
          for (let x = x0; x <= x1; x++) { const i = y * w + x; stamp[i] = id; hits.push(i); }
        }
      }
      const only = opts.only && new Set(opts.only.map(color));
      const c = color(fill);
      const line = opts.line && color(opts.line);
      const a = opts.alpha;
      for (const i of hits) {
        if (only && !only.has(buf[i])) continue;
        if (a !== undefined) {
          const b = buf[i];
          if (!(b >>> 24)) continue;
          const m = (sh) => Math.round(((b >> sh) & 255) * (1 - a) + ((c >> sh) & 255) * a);
          buf[i] = ((255 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)) >>> 0;
        } else if (line !== undefined && line !== false &&
          (stamp[i - 1] !== id || stamp[i + 1] !== id || stamp[i - w] !== id || stamp[i + w] !== id)) {
          buf[i] = line;
        } else buf[i] = c;
      }
      return this;
    }

    /** Curva fechada suave passando pelos pontos (Catmull-Rom). */
    blob(points, fill, opts) {
      const out = [], n = points.length;
      for (let i = 0; i < n; i++) {
        const p0 = points[(i + n - 1) % n], p1 = points[i], p2 = points[(i + 1) % n], p3 = points[(i + 2) % n];
        for (let k = 0; k < 6; k++) {
          const t = k / 6, t2 = t * t, t3 = t2 * t;
          out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t +
            (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3)));
        }
      }
      return this.poly(out, fill, opts);
    }

    ellipse(x, y, rx, ry, fill, opts) {
      const pts = [];
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        pts.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]);
      }
      return this.poly(pts, fill, opts);
    }

    /** Membro arredondado: braço, perna, tronco de árvore... */
    capsule(x0, y0, x1, y1, r0, r1, fill, opts) {
      const a = Math.atan2(y1 - y0, x1 - x0), pts = [];
      for (let i = 0; i <= 8; i++) { const t = a + Math.PI / 2 + (i / 8) * Math.PI; pts.push([x0 + Math.cos(t) * r0, y0 + Math.sin(t) * r0]); }
      for (let i = 0; i <= 8; i++) { const t = a - Math.PI / 2 + (i / 8) * Math.PI; pts.push([x1 + Math.cos(t) * r1, y1 + Math.sin(t) * r1]); }
      return this.poly(pts, fill, opts);
    }

    /** Contorno externo automático, escurecendo a cor vizinha. */
    outline(amount = 0.72, ink = '#1a1426') {
      const { w, h, buf } = this;
      const src = buf.slice();
      const k = color(ink);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (src[i] >>> 24) continue;
        const n = (x > 0 && src[i - 1]) || (x < w - 1 && src[i + 1]) || (y > 0 && src[i - w]) || (y < h - 1 && src[i + w]);
        if (!n) continue;
        const m = (sh) => Math.round(((n >> sh) & 255) * (1 - amount) + ((k >> sh) & 255) * amount);
        buf[i] = ((255 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)) >>> 0;
      }
      return this;
    }

    /** Copia outro PixelCanvas (com corte, escala inteira e espelho opcionais). */
    blit(src, dx, dy, { sx = 0, sy = 0, sw = src.w, sh = src.h, scale = 1, flip = false, tint } = {}) {
      for (let j = 0; j < sh * scale; j++) for (let i = 0; i < sw * scale; i++) {
        const X = dx + i, Y = dy + j;
        if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue;
        const u = Math.floor(i / scale), v = Math.floor(j / scale);
        const c = src.buf[(sy + v) * src.w + sx + (flip ? sw - 1 - u : u)];
        if (c >>> 24) this.buf[Y * this.w + X] = tint ? color(tint) : c;
      }
      return this;
    }

    toCanvas() {
      const el = document.createElement('canvas');
      el.width = this.w;
      el.height = this.h;
      el.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(this.buf.buffer), this.w, this.h), 0, 0);
      return el;
    }
  }

  E.art = { PixelCanvas, mix, random };
})(window.Escolares);
