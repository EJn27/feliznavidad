"use strict";

const $ = id => document.getElementById(id);
const mono = 'Consolas, "Liberation Mono", "Courier New", monospace';
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const small = matchMedia("(max-width: 650px) and (orientation: portrait)");
const clamp = n => Math.max(0, Math.min(n, 1));
const ease = n => n * n * (3 - 2 * n);

// Una semilla fija mantiene los mismos caracteres al redimensionar la ventana.
function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function surface(w, h, scale = 1, canvas = document.createElement("canvas")) {
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  return ctx;
}

/**
 * Matriz de celdas { char, color }. Se puede cargar una plantilla, por ejemplo
 * AsciiMatrix.fromText(" * \n***", { "*": "#ffdb70" }).render(5, 9)
 * devuelve un canvas transparente que se puede dibujar con drawImage.
 */
class AsciiMatrix {
  constructor(cols, rows) {
    this.cols = cols;
    this.rows = rows;
    this.cells = Array.from({ length: rows }, () => Array(cols));
  }

  put(x, y, char, color) {
    if (x >= 0 && x < this.cols && y >= 0 && y < this.rows) {
      this.cells[y][x] = { char, color };
    }
  }

  static fromText(text, palette = {}) {
    const lines = text.replace(/\r/g, "").split("\n").map(line => [...line]);
    const grid = new AsciiMatrix(Math.max(...lines.map(row => row.length)), lines.length);
    lines.forEach((row, y) => row.forEach((char, x) => {
      if (char !== " ") grid.put(x, y, char, palette[char] || "#fff");
    }));
    return grid;
  }

  // El lienzo de muestreo tiene exactamente un píxel por celda de texto.
  static fromCanvas(canvas, cols, rows, ramp = ".:;+=xX#%@", makeSample = surface) {
    const sample = makeSample(cols, rows);
    sample.drawImage(canvas, 0, 0, cols, rows);
    const data = sample.getImageData(0, 0, cols, rows).data;
    const grid = new AsciiMatrix(cols, rows);
    const random = randomSource(4787);
    for (let i = 0; i < cols * rows; i++) {
      const j = i * 4;
      if (data[j + 3] < 96) continue;
      const r = data[j], g = data[j + 1], b = data[j + 2];
      const value = (r * .3 + g * .59 + b * .11) / 255;
      const index = Math.floor(clamp(.67 * value + random() * .44 - .05) * (ramp.length - 1));
      grid.put(i % cols, Math.floor(i / cols), ramp[index], "rgb(" + [r, g, b] + ")");
    }
    return grid;
  }

  render(cw, ch, scale = 2, weight = 700, destination) {
    const ctx = surface(this.cols * cw, this.rows * ch, scale, destination);
    ctx.font = weight + " " + ch * 1.12 + "px " + mono;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    this.cells.forEach((row, y) => row.forEach(({ char, color }, x) => {
      ctx.fillStyle = color;
      const px = (x + .5) * cw, py = (y + .53) * ch;
      ctx.fillText(char, px, py, cw * 1.22);
      if (weight === 900) {
        ctx.strokeStyle = color;
        ctx.lineWidth = ch * .035;
        ctx.strokeText(char, px, py, cw * 1.22);
      }
    }));
    return ctx.canvas;
  }
}

// Tipografía de la portada, dibujada en píxeles enteros para conservar los escalones.
function pixelTitle() {
  const font = {
    "¡": ["11","11","00","11","11","11","11","11","11"],
    F: ["1111111","1111111","1100000","1111110","1111110","1100000","1100000","1100000","1100000"],
    e: ["0000000","0000000","0111110","1100011","1111111","1111111","1100000","1100011","0111110"],
    l: ["1100","1100","1100","1100","1100","1100","1100","1100","0111"],
    i: ["11","00","11","11","11","11","11","11","11"],
    z: ["000000","000000","111111","111111","000110","001100","011000","111111","111111"],
    " ": Array(9).fill("0000"),
    N: ["1100011","1110011","1110011","1111011","1101111","1100111","1100111","1100011","1100011"],
    a: ["0000000","0000000","0111110","0000011","0111111","1100011","1100011","1100111","0111011"],
    v: ["0000000","0000000","1100011","1100011","1100011","1100011","0110110","0110110","0011100"],
    d: ["0000011","0000011","0111011","1100111","1100011","1100011","1100011","1100111","0111011"],
    "!": ["11","11","11","11","11","11","00","11","11"]
  };
  const glyphs = [...$("heading").textContent.trim()].map(c => font[c]);
  const width = glyphs.reduce((sum, g) => sum + g[0].length + 1.35, -1.35);
  const ctx = surface(width, 9.5, 12, $("title"));
  let pos = 0;
  for (const glyph of glyphs) {
    for (const offset of [.5, 0]) {
      ctx.fillStyle = offset ? "#b7acaa" : "#fffaf0";
      glyph.forEach((row, y) => [...row].forEach((pixel, x) => {
        if (pixel === "1") ctx.fillRect(Math.round(pos * 12) / 12 + x, y + offset, 1, 1);
      }));
    }
    pos += glyph[0].length + 1.35;
  }
}

// El dibujo original solo se usa como plantilla. En pantalla se pintan sus caracteres.
function makeCat() {
  const width = 360, height = 280;
  const ctx = surface(width, height, 2);
  ctx.translate(width / 2, 0);
  function shape(color, path) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  }
  function line(color, width, path) {
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(path));
  }
  function oval(color, x, y, w, h) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function both(draw) {
    ctx.save();
    draw();
    ctx.scale(-1, 1);
    draw();
    ctx.restore();
  }

  oval("#a6bedf", 0, 225, 104, 44);

  // Orejas, mejillas y la sombra azulada del pelaje.
  both(() => {
    shape("#dbecff", "M-2 51 Q26 49 56 58 Q83 26 113 13 Q122 9 124 23 Q131 61 122 109 Q149 154 120 185 Q89 222 -2 220Z");
    shape("#ffffff", "M-3 53 Q26 51 59 63 Q85 33 115 19 Q121 18 120 32 L116 110 Q143 148 114 179 Q77 213 -3 211Z");
    shape("#ff98a9", "M73 69 Q89 47 109 38 Q115 62 107 94 Q91 77 73 69");
    shape("#ffc1c2", "M80 72 Q97 54 106 52 L102 88Z");
  });
  // Flequillo y bigotes.
  shape("#fff", "M-32 56 L-48 41 L-17 49 L-28 34 Q-4 35 14 52 L30 58Z");
  both(() => {
    line("#f8f8ff", 6.2, "M98 141 L163 125 M106 155 L174 156 M97 169 L157 187");
    oval("#ff99ad", 81, 160, 18, 9);
    oval("#03050a", 53, 129, 15.5, 20);
    oval("#fff", 49, 122, 6, 7);
    oval("#a1bbe2", 58, 137, 3, 3);
    line("#121421", 6.8, "M0 153 C2 172 23 174 29 157");
  });
  shape("#ff7188", "M-11 146 Q-11 141 -6 141 H6 Q12 141 11 147 L3 155 Q0 158 -4 154Z");

  // Moño con pliegues y dos patitas por delante.
  both(() => {
    shape("#cb1136", "M0 225 Q46 185 62 198 Q77 213 65 254 Q59 266 37 255 L50 277 L24 267 L13 279Z");
    shape("#ff344c", "M4 223 Q47 190 59 201 Q70 210 62 248 Q55 260 4 234Z");
    shape("#ff6971", "M13 220 Q53 190 59 205 Q44 202 13 226Z");
    shape("#b00931", "M6 229 Q29 215 44 223 L28 226 L44 237 Q28 230 6 233Z");
    oval("#bacde9", 99, 243, 35, 29);
    oval("#fff", 99, 239, 33, 26);
    line("#9bb1d3", 4, "M89 265 L89 253 M107 265 L107 253");
  });
  oval("#a30827", 0, 230, 21, 21);
  oval("#ff3647", 0, 227, 18, 18);
  oval("#ff8180", -4, 219, 8, 4);
  const cols = Math.round(width / 3.75), rows = Math.round(height / 6.4);
  const art = AsciiMatrix.fromCanvas(ctx.canvas, cols, rows, "+=x$%#&MW8@%")
    .render(width / cols, height / rows, 3, 900);
  return art;
}

const bulbs = ["#ff394e", "#ffd447", "#36eaa0", "#69acff", "#ff606d", "#ffe670"];

function halo(ctx, x, y, radius, color, power) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(.38, color + "5a");
  gradient.addColorStop(.75, color + "0c");
  gradient.addColorStop(1, color + "00");
  ctx.save();
  ctx.globalAlpha *= power;
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

// Todas las bombillas del mismo color reutilizan una textura. Durante el
// parpadeo solo cambian la posición, la escala y la intensidad.
function makeBulb(color) {
  const ctx = surface(76, 76, 3);
  ctx.translate(38, 38);
  halo(ctx, 0, 0, 37, color, .64);
  ctx.font = "bold 10px " + mono;
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.fillText("##", 0, -1);
  ctx.fillText("#@#", 0, 5);
  ctx.fillText("%%", 0, 11);
  ctx.fillStyle = "#fff9dc";
  ctx.fillText("*", -1, 6);
  return ctx.canvas;
}

const bulbArt = new Map(bulbs.map(color => [color, makeBulb(color)]));
function light(ctx, x, y, color, size, power) {
  const r = size * 3.8;
  const alpha = ctx.globalAlpha;
  ctx.globalAlpha = alpha * power;
  ctx.drawImage(bulbArt.get(color), x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = alpha;
}

// Una guirnalda de caracteres. Las bombillas se animan independientemente del cable.
function garland(width) {
  const ctx = surface(width, 294, 2);
  const lights = [];
  function wire(x) {
    const part = Math.abs(x / (width / 2));
    return 245 - 45 * part ** 6 + 9 * Math.sin(part * 11.4 - 1);
  }
  ctx.font = "bold 11px " + mono;
  ctx.textAlign = "center";
  ctx.fillStyle = "#87a19b";
  for (let x = -width / 2 + 8; x < width / 2 - 6; x += 5) {
    const slope = wire(x + 5) - wire(x);
    ctx.fillText(slope < -2 ? "/" : slope > 2 ? "\\" : "~", width / 2 + x, wire(x));
  }
  for (const side of [-1, 1]) {
    const count = Math.round((width / 2 - 118) / 42);
    for (let i = 0; i < count; i++) {
      const dist = 148 + i * (width / 2 - 186) / (count - 1);
      const x = width / 2 + dist * side, y = wire(dist);
      ctx.fillText("|", x, y + 5);
      lights.push({ x, y: y + 12, color: bulbs[(i + (side > 0 ? 2 : 0)) % bulbs.length] });
    }
  }
  return { wire: ctx.canvas, lights };
}

// La ciudad ocupa toda la base. Los edificios bajos dejan libre el centro.
function drawCity() {
  const canvas = $("city");
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const cols = Math.ceil(width / (small.matches ? 3.4 : 5));
  const rows = Math.ceil(height / (small.matches ? 6 : 8));
  const city = new AsciiMatrix(cols, rows);
  const random = randomSource(655);
  const walls = ["#1b2440", "#263554", "#354562"];
  const edges = ["#2b3656", "#425679", "#6581a0"];
  const windows = ["#ffcc76", "#f7a957", "#728ec3", "#ffd891", "#93b5dc"];

  for (let layer = 0; layer < 3; layer++) {
    let left = -3;
    while (left < cols) {
      const w = 6 + Math.floor(random() * 9);
      const edge = Math.abs((left + w / 2) / cols * 2 - 1);
      const max = .29 + .63 * edge ** 1.5;
      const h = Math.floor(rows * max * (.43 + .56 * random()) * (1 - layer * .24));
      const roof = rows - h;
      const ink = walls[layer], rim = edges[layer];
      const mid = left + Math.floor(w / 2);
      if (h > 5 && random() > .48) {
        for (let x = mid - 2; x <= mid + 2; x++) {
          city.put(x, roof - 1, "#", ink);
          city.put(x, roof - 2, "=", rim);
        }
        for (let y = 3; y <= 5; y++) city.put(mid, roof - y, "|", rim);
        city.put(mid, roof - 6, "*", random() < .65 ? "#ff445b" : "#90b3de");
      }
      for (let x = left; x < left + w; x++) {
        for (let y = roof; y < rows; y++) {
          const column = x - left;
          const side = column === 0 || column === w - 1;
          const lit = !side && column % 2 && (y - roof) % 2 && random() < .34;
          let char = side ? "|" : random() > .66 ? "+" : ":";
          let color = ink;
          if (y === roof) { char = "="; color = rim; }
          else if (lit) {
            char = random() < .45 ? "#" : "H";
            color = windows[Math.floor(random() * windows.length)];
          }
          city.put(x, y, char, color);
        }
      }
      left += w + Math.floor(random() * 4);
    }
  }
  const ctx = surface(width, height, Math.min(devicePixelRatio, 2), canvas);
  ctx.drawImage(city.render(width / cols, height / rows), 0, 0, width, height);
}

function sparkle(ctx, x, y, size, color) {
  const unit = Math.max(1, Math.round(size / 5));
  x = Math.round(x);
  y = Math.round(y);
  ctx.fillStyle = color;
  ctx.fillRect(x - unit, y - 4 * unit, unit * 2, unit * 8);
  ctx.fillRect(x - 3 * unit, y - unit, unit * 6, unit * 2);
  ctx.fillRect(x - 2 * unit, y - 2 * unit, unit * 4, unit * 4);
}

function winterSky() {
  const w = innerWidth, h = innerHeight;
  const ctx = surface(w, h, Math.min(2, devicePixelRatio), $("sky"));
  const random = randomSource(73735);
  const flakes = Array.from({ length: Math.round(w * h / 6200) }, (_, i) => ({
    x: random() * w, y: random() * h, speed: 3 + random() * 13,
    size: random() * 1.7 + 1, star: i % 9 === 0, phase: random() * 6.28
  }));
  return time => {
    ctx.clearRect(0, 0, w, h);
    for (const flake of flakes) {
      const x = Math.round(flake.x + Math.sin(time * .45 + flake.phase) * 9);
      const y = Math.round((flake.y + time * flake.speed) % h);
      const dim = Math.abs(x / w - .5) < .24 && Math.abs(y / h - .5) < .34;
      ctx.globalAlpha = (.57 + .31 * Math.sin(time * 1.3 + flake.phase)) * (dim ? .27 : 1);
      ctx.fillStyle = flake.speed > 9 ? "#e4efff" : "#889ec4";
      const s = Math.round(flake.size);
      if (flake.star) {
        ctx.fillRect(x - 3, y, 7, 1);
        ctx.fillRect(x, y - 3, 1, 7);
      } else ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = 1;
  };
}

const cat = makeCat();

function drawBulbs(ctx, lights, time) {
  lights.forEach(({ x, y, color }, i) => {
    light(ctx, x, y, color, 11, .84 + .16 * Math.sin(time * 2.5 + i * 1.8));
  });
}

function coverArt() {
  const w = small.matches ? 486 : 660;
  const ctx = surface(w, 294, 3, $("kitten"));
  const strand = garland(w);
  const stars = [
    [-201, 83, 16], [-159, 28, 6], [-238, 154, 6], [-267, 112, 5],
    [177, 51, 11], [223, 123, 18], [266, 78, 6], [184, 190, 5]
  ];
  return time => {
    ctx.clearRect(0, 0, w, 294);
    stars.forEach(([x, y, size], i) => {
      const color = i % 3 === 1 ? "#c1e4ff" : "#ffda65";
      const px = w / 2 + x * (small.matches ? .84 : 1);
      ctx.globalAlpha = .82 + .18 * Math.sin(time * 2 + i);
      if (size > 8) halo(ctx, px, y, size * 1.8, color, .22);
      sparkle(ctx, px, y, size, color);
    });
    ctx.globalAlpha = 1;
    ctx.drawImage(strand.wire, 0, 0, w, 294);
    ctx.drawImage(cat, w / 2 - 180, 0, 360, 280);
    drawBulbs(ctx, strand.lights, time);
  };
}

// Para el nombre se muestrea la tipografía del dispositivo. Así se conservan
// los acentos y la ñ, sin tener que mantener un alfabeto ASCII por idioma.
function nameArt(name) {
  const label = name.toLocaleUpperCase("es").normalize("NFC");
  const lines = [label];
  const font = '900 94px "Arial Black", Arial, sans-serif';
  const probe = surface(1, 1);
  probe.font = font;
  probe.letterSpacing = "6px";
  const measure = line => probe.measureText(line).width;
  const slot = $("dedication");
  // Se prueba primero una línea por su anchura real. Si las letras resultarían
  // demasiado pequeñas, se busca el corte entre palabras más equilibrado.
  const available = slot.clientWidth;
  const minHeight = Math.min(28, slot.clientHeight * .54);
  if (measure(label) * minHeight > available * 103) {
    const chars = [...label];
    let best = Infinity;
    for (let i = 1; i < chars.length; i++) {
      const left = chars.slice(0, i).join("").trim();
      const right = chars.slice(i).join("").trim();
      const penalty = chars[i] === " " ? 1 : 1.48;
      const score = Math.max(measure(left), measure(right)) * penalty;
      if (score < best) {
        lines[0] = left;
        lines[1] = right;
        best = score;
      }
    }
  }
  slot.dataset.lines = lines.length;
  const width = Math.ceil(Math.max(...lines.map(line => probe.measureText(line).width))) + 24;
  const height = 110 * lines.length;
  const ctx = matrixSurface(width, height);
  ctx.font = font;
  ctx.letterSpacing = "6px";
  ctx.textAlign = "center";
  ctx.lineWidth = 3;
  lines.forEach((line, i) => {
    const base = (i + 1) * 110 - 14;
    const gold = ctx.createLinearGradient(0, base - 84, 0, base);
    gold.addColorStop(0, "#fff9df");
    gold.addColorStop(1, "#ffc143");
    ctx.fillStyle = ctx.strokeStyle = gold;
    ctx.fillText(line, width / 2, base);
    ctx.strokeText(line, width / 2, base);
  });
  const grid = AsciiMatrix.fromCanvas(ctx.canvas, Math.round(width / 4), lines.length * 16, "xo8#%M@", matrixSurface);
  grid.render(4, 7, 2, 900, $("letters"));
}

// Un único controlador mantiene la selección, el nombre y el reloj de la
// secuencia. Las pistas pertenecen a la postal, no a cada personaje.
const audioManager = new AudioManager();
const selector = new PetSelector();
const interactions = new PetInteractionManager();
let paintScene = null;
let startedAt = 0;
let previous = 0;
let finished = false;
let recipient = "";
let frame, lastPaint = 0;
let coverNeedsResize = false;
let resizeFrame;

function finish() {
  if (finished) return;
  finished = true;
  $("ending").inert = false;
  $("ending").setAttribute("aria-hidden", "false");
  if (document.activeElement === $("skip")) $("back").focus({preventScroll:true});
  $("skip").hidden = true;
  interactions.enable();
}

function render(now) {
  audioManager.tick(now);
  const t = motion.matches ? 0 : now / 1000;
  if (!paintScene) {
    if (!motion.matches || !lastPaint) {
      paintSky(t);
      paintCover(t);
      selector.preview(t);
    }
    return;
  }
  if (selector.modal.open) selector.preview(t);
  // Descontar bloqueos de carga para no saltar los trazos del contorno.
  if (!finished && lastPaint && now - lastPaint > 250) startedAt += now-lastPaint-33;
  const duration = paintScene.duration;
  const elapsed = motion.matches ? duration : Math.max(previous,(now-startedAt)/1000);
  if (elapsed >= duration) finish();
  else paintScene.sounds(previous, elapsed);
  if (!motion.matches || !lastPaint || interactions.active(now) || reducedReaction) {
    paintScene(elapsed, lastPaint ? now-lastPaint : 0, now);
    reducedReaction = motion.matches && interactions.active(now);
  }
  previous = elapsed;
}

let reducedReaction = false;
function animate(now) {
  const building = paintScene && !finished;
  if (!lastPaint || now-lastPaint >= (building ? 15 : 32)) {
    render(now);
    lastPaint = now;
  }
  if (!motion.matches || reducedReaction || !audioManager.music.paused) {
    frame = requestAnimationFrame(animate);
  }
}

function refresh() {
  cancelAnimationFrame(frame);
  lastPaint = 0;
  if (!document.hidden) animate(performance.now());
}

function begin(transition = 0) {
  finished = reducedReaction = false;
  interactions.reset();
  $("ending").inert = true;
  $("ending").setAttribute("aria-hidden","true");
  $("skip").hidden = false;
  $("skip").focus({preventScroll:true});
  $("status").textContent = $("scene").getAttribute("aria-label");
  previous = -transition;
  startedAt = performance.now()+transition*1000;
  refresh();
}

function changePet(mode) {
  if (!paintScene || !finished || selector.mode === mode) return;
  audioManager.quiet();
  paintScene.change(mode,previous);
  begin(1.4);
}

$("sound").addEventListener("click", () => {
  audioManager.toggle();
  refresh();
});

async function copyLink(url) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      return true;
    } catch { /* Intentar también la copia por selección. */ }
  }
  const field = document.createElement("textarea");
  field.value = url;
  field.readOnly = true;
  field.className = "sr-only";
  document.body.append(field);
  try {
    field.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    $("share").focus({preventScroll:true});
  }
}

$("share").addEventListener("click", async () => {
  if (!finished) return;
  // Usar siempre el enlace público, incluso al abrir el archivo localmente.
  const url = document.querySelector('link[rel="canonical"]').href;
  const text = "🎄 ¡Tengo una pequeña sorpresa navideña para ti! 🎁";
  if (navigator.share) {
    try {
      await navigator.share({text, url});
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  const copied = await copyLink(url);
  if (!finished) return;
  const message = copied ? "Enlace copiado" : "Selecciona y copia el enlace";
  interactions.showHint(copied ? message : url, copied ? 2600 : 12000, !copied);
  $("status").textContent = message;
});

const field = $("name");
field.addEventListener("input", () => field.setCustomValidity(""));
$("form").addEventListener("submit", event => {
  event.preventDefault();
  recipient = field.value.trim().replace(/\s+/g," ");
  if (!recipient) {
    field.setCustomValidity("Escribe tu nombre para abrir la postal.");
    field.reportValidity();
    return;
  }
  field.blur();
  selector.choose(selector.value);
  $("recipient").textContent = "¡Feliz Navidad, " + recipient + "!";
  $("welcome").hidden = true;
  $("postcard").hidden = false;
  nameArt(recipient);
  paintScene = buildScene();
  audioManager.open();
  begin();
});

$("skip").addEventListener("click", () => {
  if (!paintScene || finished) return;
  audioManager.quiet();
  previous = paintScene.duration;
  startedAt = performance.now()-previous*1000;
  finish();
  refresh();
});

$("back").addEventListener("click", () => {
  audioManager.close();
  interactions.reset();
  paintScene.dispose();
  paintScene = null;
  finished = reducedReaction = false;
  $("postcard").hidden = true;
  $("welcome").hidden = false;
  $("ending").inert = true;
  $("ending").setAttribute("aria-hidden","true");
  $("status").textContent = "";
  $("dedication").style.opacity = "0";
  if (coverNeedsResize) resizeCover();
  field.focus({preventScroll:true});
  field.select();
  refresh();
});

function resizeCover() {
  drawCity();
  paintSky = winterSky();
  paintCover = coverArt();
  coverNeedsResize = false;
}

function resizeViews() {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => {
    if (paintScene) {
      coverNeedsResize = true;
      // El coste de volver a muestrear la habitación al girar el dispositivo
      // no debe hacer que se salten gestos o trazos de la introducción.
      const before = performance.now();
      if (paintScene.resize()) {
        nameArt(recipient);
        startedAt += performance.now() - before;
      }
    } else {
      resizeCover();
    }
    refresh();
  });
}

window.addEventListener("resize", resizeViews);
const sceneObserver = new ResizeObserver(() => {
  if (paintScene) resizeViews();
});
sceneObserver.observe($("scene"));

// Un solo reloj. Una pestaña oculta no consume fotogramas ni pierde la historia.
let hiddenAt;
document.addEventListener("visibilitychange", () => {
  audioManager.visibility(document.hidden);
  if (document.hidden) {
    hiddenAt = performance.now();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(resizeFrame);
  } else {
    if (paintScene && hiddenAt != null) {
      const pause = performance.now() - hiddenAt;
      startedAt += pause;
      interactions.resume(pause);
    }
    hiddenAt = null;
    refresh();
  }
});
pixelTitle();
drawCity();
let paintSky = winterSky();
let paintCover = coverArt();
motion.addEventListener("change", refresh);
refresh();
