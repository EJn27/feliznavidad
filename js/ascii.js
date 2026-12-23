"use strict";

// Tamaño local de las plantillas del gato, la esfera y la caligrafía.
const SIZE = 1000;
const span = (time, from, to) => ease(clamp((time - from) / (to - from)));
const pulse = (t, a, b, c, d) => span(t, a, b) * (1 - span(t, c, d));
const TAU = Math.PI * 2;

function withPivot(ctx, x, y, angle, paint, sx = 1, sy = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(sx, sy);
  ctx.translate(-x, -y);
  paint();
  ctx.restore();
}

// Las curvas y los degradados son plantillas de luz. Solo se muestran
// después de convertirlos en una matriz de caracteres.
class Brush {
  constructor(ctx) { this.c = ctx; }
  stops(g, colors) {
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  linear(x, y, u, v, ...colors) {
    return this.stops(this.c.createLinearGradient(x, y, u, v), colors);
  }
  radial(x, y, r, ...colors) {
    return this.stops(this.c.createRadialGradient(x, y, 0, x, y, r), colors);
  }
  shape(color, path) {
    this.c.fillStyle = color;
    this.c.fill(new Path2D(path));
  }
  line(color, w, path) {
    this.c.strokeStyle = color;
    this.c.lineWidth = w;
    this.c.lineJoin = this.c.lineCap = "round";
    this.c.stroke(new Path2D(path));
  }
  rect(color, x, y, w, h) {
    this.c.fillStyle = color;
    this.c.fillRect(x, y, w, h);
  }
  oval(color, x, y, w, h = w, angle = 0) {
    this.c.beginPath();
    this.c.ellipse(x, y, w, h, angle, 0, TAU);
    this.c.fillStyle = color;
    this.c.fill();
  }
  clip(path, paint) {
    this.c.save();
    this.c.clip(new Path2D(path));
    paint();
    this.c.restore();
  }
  mirror(x, paint) {
    paint();
    withPivot(this.c, x, 0, 0, paint, -1);
  }
}

// Estos lienzos se usan solo para preparar y leer las matrices. Mantenerlos
// en memoria local evita sincronizar la GPU por cada capa que se muestrea.
function matrixSurface(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  return canvas.getContext("2d", { willReadFrequently: true });
}

// Cada capa se muestrea una sola vez. El atlas permite reutilizar la forma de
// los glifos aunque cada celda tenga un color de luz y una sombra diferentes.
class AsciiRenderer {
  constructor() {
    this.ramp = ".,:;-~=+^/\\oxX*O#WM%8@";
    const ctx = matrixSurface(10 * this.ramp.length, 16);
    ctx.font = "bold 16px " + mono;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    [...this.ramp].forEach((char, i) => ctx.fillText(char, i * 10 + 5, 8.5, 10));
    // Muestreo del atlas una sola vez en la resolución final de cada celda.
    const sample = matrixSurface(9, 15);
    this.glyphs = [...this.ramp].map((_, i) => {
      sample.clearRect(0, 0, 9, 15);
      sample.drawImage(ctx.canvas, i * 10, 0, 10, 16, 0, 0, 9, 15);
      const data = sample.getImageData(0, 0, 9, 15).data;
      return Float32Array.from({length: 9 * 15}, (_, j) => data[j * 4 + 3] / 255);
    });
  }

  layer(x, y, width, height, draw, cell = 4, tint = .22) {
    const source = matrixSurface(width, height);
    source.translate(-x, -y);
    draw(new Brush(source));
    const cols = Math.ceil(width / cell), rows = Math.ceil(height / (cell * 1.62));
    const sample = matrixSurface(cols, rows);
    sample.imageSmoothingQuality = "high";
    sample.drawImage(source.canvas, 0, 0, cols, rows);
    const pixels = sample.getImageData(0, 0, cols, rows);
    const data = pixels.data;
    const random = randomSource(59471);
    // Se escribe la textura RGBA de una vez. El negro entre letras mantiene
    // opacos los objetos y solo el borde conserva la transparencia original.
    const ink = matrixSurface(cols * 9, rows * 15);
    const bitmap = ink.createImageData(cols * 9, rows * 15);
    const output = bitmap.data;
    for (let i = 0; i < cols * rows; i++) {
      const k = i * 4;
      if (data[k + 3] < 48) continue;
      const brightness = (data[k] * .28 + data[k + 1] * .57 + data[k + 2] * .15) / 255;
      const chroma = Math.max(data[k], data[k + 1], data[k + 2]) / 255;
      const level = clamp(.5 * brightness + .36 * chroma + .42 * random() - .09);
      const glyph = this.glyphs[Math.floor(level * (this.glyphs.length - 1))];
      const base = tint + (tint < .34 ? Math.max(0, brightness - .75) * .75 * (1 - tint) : 0);
      const alpha = Math.min(255, data[k + 3] * 1.4);
      const shade = (.93 + random() * .19) * alpha / 255;
      const r = data[k] * shade, g = data[k + 1] * shade, b = data[k + 2] * shade;
      let row = (Math.floor(i / cols) * 15 * bitmap.width + i % cols * 9) * 4;
      for (let dy = 0; dy < 15; dy++, row += bitmap.width * 4) {
        for (let dx = 0; dx < 9; dx++) {
          const pos = row + dx * 4;
          const light = base + (1 - base) * glyph[dy * 9 + dx];
          output[pos] = r * light;
          output[pos + 1] = g * light;
          output[pos + 2] = b * light;
          output[pos + 3] = alpha;
        }
      }
    }
    ink.putImageData(bitmap, 0, 0);
    return ctx => ctx.drawImage(ink.canvas, x, y, width, height);
  }
}

const glints = new Map();
function glow(ctx, x, y, size, color, strength = 1) {
  if (strength <= 0) return;
  if (!glints.has(color)) {
    const lamp = surface(96, 96);
    halo(lamp, 48, 48, 48, color, 1);
    glints.set(color, lamp.canvas);
  }
  const alpha = ctx.globalAlpha;
  ctx.globalAlpha *= clamp(strength);
  ctx.drawImage(glints.get(color), x - size, y - size, size * 2, size * 2);
  ctx.globalAlpha = alpha;
}

const sparks = new Map();
function glimmer(ctx, x, y, r, color, power = 1) {
  if (power < .02) return;
  if (!sparks.has(color)) {
    const c = surface(100,100);
    glow(c,50,50,50,color,.54);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = color;
    c.font = "bold 28px " + mono;
    c.fillText("@",50,50);
    c.fillStyle = "#fffde2";
    c.fillText("*",50,52);
    sparks.set(color,c.canvas);
  }
  const alpha = ctx.globalAlpha, radius = r * 4.3;
  ctx.globalAlpha *= clamp(power);
  ctx.drawImage(sparks.get(color),x-radius,y-radius,2*radius,2*radius);
  ctx.globalAlpha = alpha;
}

// Se aplanan segmentos lineales, cuadráticos y cúbicos en coordenadas absolutas.
// Un segundo paso remuestrea por longitud de arco para que la partícula avance
// a velocidad constante incluso al rodear una oreja o cambiar de trazo.
function samplePath(path, step = 3) {
  const tokens = path.match(/[MLQC]|-?\d*\.?\d+/g);
  let i = 0, x = 0, y = 0, pending = 0;
  const points = [];
  const number = () => Number(tokens[i++]);
  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (cmd === "M") {
      x = number(); y = number();
      pending = 0;
      continue;
    }
    const ax = x, ay = y;
    const bx = number(), by = number();
    const cx = cmd === "L" ? bx : number(), cy = cmd === "L" ? by : number();
    const dx = cmd === "C" ? number() : cx, dy = cmd === "C" ? number() : cy;
    const count = cmd === "L" ? 1 : 60;
    for (let j = 1; j <= count; j++) {
      const t = j / count, s = 1 - t;
      const curve = (a, b, c, d) => cmd === "L" ? d : cmd === "Q" ?
        s*s*a + 2*s*t*b + t*t*c : s*s*s*a + 3*s*s*t*b + 3*s*t*t*c + t*t*t*d;
      const nx = curve(ax, bx, cx, dx), ny = curve(ay, by, cy, dy);
      const distance = Math.hypot(nx - x, ny - y);
      while (pending < distance) {
        const amount = pending / distance;
        points.push([x + (nx - x) * amount, y + (ny - y) * amount]);
        pending += step;
      }
      pending -= distance;
      x = nx; y = ny;
    }
  }
  return points;
}
