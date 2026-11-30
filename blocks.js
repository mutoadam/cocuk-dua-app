"use strict";
// 🧲 Mıknatıs Blokları: şeffaf renkli kare ve üçgen parçalarla model yapma ve serbest oyun.
// Magly 72 parça setindeki gibi: 40 kare, 16 eşkenar üçgen, 8 dik üçgen, 8 ikizkenar (uzun) üçgen.
// Parça türleri: sq (kare), eq (eşkenar üçgen), rt (dik üçgen; dik açının köşesi: bl, br, tl, tr), is (uzun ikizkenar üçgen)
const SET_COUNTS = { sq: 40, eq: 16, rt: 8, is: 8 };

const TILE_COLORS = {
  red: { fill: "#ef4444", rim: "#b91c1c", name: "Kırmızı" },
  blue: { fill: "#3b82f6", rim: "#1d4ed8", name: "Mavi" },
  yellow: { fill: "#facc15", rim: "#ca8a04", name: "Sarı" },
  green: { fill: "#22c55e", rim: "#15803d", name: "Yeşil" },
  orange: { fill: "#fb923c", rim: "#c2410c", name: "Turuncu" },
  purple: { fill: "#a855f7", rim: "#7e22ce", name: "Mor" },
  black: { fill: "#334155", rim: "#0f172a", name: "Siyah" },
};
const SHAPE_NAMES = { sq: "kare", eq: "üçgen", rt: "dik üçgen", is: "uzun üçgen" };

// Modeller: x soldan, y alttan (0 = en alt satır)
const sq = (x, y, c) => ({ x, y, s: "sq", c });
const eq = (x, y, c) => ({ x, y, s: "eq", c });
const rt = (x, y, r, c) => ({ x, y, s: "rt", r, c });
const is = (x, y, c) => ({ x, y, s: "is", c });
const BLOCK_MODELS = [
  { id: "ev", name: "Ev", emoji: "🏠", anim: "light", say: "Maşallah {ad}! Çok güzel bir ev yaptın!",
    pieces: [sq(1, 0, "red"), sq(2, 0, "red"), sq(1, 1, "yellow"), sq(2, 1, "yellow"), rt(1, 2, "br", "blue"), rt(2, 2, "bl", "blue")] },
  { id: "kule", name: "Kule", emoji: "🗼", anim: "bounce", say: "Maşallah {ad}! Kocaman bir kule yaptın!",
    pieces: [sq(1, 0, "red"), sq(1, 1, "red"), sq(1, 2, "yellow"), sq(1, 3, "red"), is(1, 4, "blue")] },
  { id: "araba", name: "Araba", emoji: "🚗", anim: "drive", say: "Maşallah {ad}! Arabayı yaptın, haydi yola çıksın!",
    pieces: [sq(0, 0, "red"), sq(1, 0, "red"), sq(2, 0, "red"), sq(3, 0, "red"), rt(1, 1, "br", "blue"), rt(2, 1, "bl", "blue")] },
  { id: "roket", name: "Roket", emoji: "🚀", anim: "launch", say: "Maşallah {ad}! Roket hazır, üç, iki, bir, uç!",
    pieces: [rt(0, 0, "br", "yellow"), sq(1, 0, "orange"), rt(2, 0, "bl", "yellow"), sq(1, 1, "orange"), sq(1, 2, "blue"), is(1, 3, "red")] },
  { id: "agac", name: "Ağaç", emoji: "🌳", anim: "bounce", say: "Maşallah {ad}! Ne güzel bir ağaç yaptın!",
    pieces: [sq(1, 0, "orange"), sq(0, 1, "green"), sq(1, 1, "green"), sq(2, 1, "green"), rt(0, 2, "br", "green"), sq(1, 2, "green"), rt(2, 2, "bl", "green"), eq(1, 3, "green")] },
  { id: "kopru", name: "Köprü", emoji: "🌉", anim: "bounce", say: "Maşallah {ad}! Kocaman bir köprü yaptın!",
    pieces: [sq(0, 0, "blue"), sq(4, 0, "blue"), sq(0, 1, "green"), sq(1, 1, "yellow"), sq(2, 1, "red"), sq(3, 1, "yellow"), sq(4, 1, "green"), rt(1, 0, "tl", "orange"), rt(3, 0, "tr", "orange")] },
  { id: "kabe", name: "Kâbe", emoji: "🕋", anim: "glow", say: "Maşallah {ad}! Kâbe'yi yaptın. Bütün Müslümanlar Kâbe'ye doğru namaz kılar.",
    pieces: [sq(0, 0, "black"), sq(1, 0, "black"), sq(2, 0, "black"), sq(0, 1, "black"), sq(1, 1, "black"), sq(2, 1, "black")] },
  { id: "cami", name: "Cami", emoji: "🕌", anim: "glow", say: "Maşallah {ad}! Kocaman bir cami yaptın!",
    pieces: [sq(1, 0, "green"), sq(2, 0, "green"), sq(3, 0, "green"), rt(1, 1, "br", "yellow"), sq(2, 1, "yellow"), rt(3, 1, "bl", "yellow"), eq(2, 2, "yellow"),
             sq(0, 0, "purple"), sq(0, 1, "purple"), sq(0, 2, "purple"), is(0, 3, "purple"), sq(4, 0, "purple"), sq(4, 1, "purple"), sq(4, 2, "purple"), is(4, 3, "purple")] },
];

/* ---------- Parça çizimi ---------- */
function tilePoints(p, s) {
  if (p.s === "sq") return [[0, 0], [s, 0], [s, s], [0, s]];
  if (p.s === "eq") return [[s / 2, 0], [s, s], [0, s]];
  if (p.s === "is") return [[s / 2, -s * 0.6], [s, s], [0, s]];
  const corners = { bl: [0, s], br: [s, s], tl: [0, 0], tr: [s, 0] };
  const all = [[0, 0], [s, 0], [s, s], [0, s]];
  const opposite = { bl: [s, 0], br: [0, 0], tl: [s, s], tr: [0, s] }[p.r];
  return all.filter((q) => !(q[0] === opposite[0] && q[1] === opposite[1]));
}
function tileSVG(p, s, ghost = false) {
  const col = TILE_COLORS[p.c] || TILE_COLORS.red;
  const pts = tilePoints(p, s);
  const poly = pts.map((q) => q.join(",")).join(" ");
  const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length;
  const inner = pts.map((q) => [cx + (q[0] - cx) * 0.78, cy + (q[1] - cy) * 0.78].join(",")).join(" ");
  const rays = pts.map((q) => `<line x1="${cx}" y1="${cy}" x2="${q[0]}" y2="${q[1]}"/>`).join("");
  if (ghost) return `<svg viewBox="0 0 ${s} ${s}" class="tile-svg ghost" overflow="visible"><polygon points="${poly}" fill="${col.fill}" fill-opacity=".12" stroke="${col.rim}" stroke-width="3" stroke-dasharray="7 5" stroke-linejoin="round"/></svg>`;
  return `<svg viewBox="0 0 ${s} ${s}" class="tile-svg" overflow="visible"><polygon points="${poly}" fill="${col.fill}" fill-opacity=".78" stroke="${col.rim}" stroke-width="5" stroke-linejoin="round"/>
    <polygon points="${inner}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>
    <g stroke="#fff" stroke-opacity=".35" stroke-width="2">${rays}</g><circle cx="${cx}" cy="${cy}" r="${s * 0.04}" fill="#fff" fill-opacity=".6"/></svg>`;
}
const pieceKey = (p) => `${p.s}|${p.r || ""}|${p.c}`;
const pieceName = (p) => `${TILE_COLORS[p.c].name} ${SHAPE_NAMES[p.s]}`;

function sfxClick() {
  try {
    const a = _ac || (_ac = new (window.AudioContext || window.webkitAudioContext)());
    const o = a.createOscillator(), g = a.createGain();
    o.type = "square"; o.frequency.value = 1400;
    g.gain.setValueAtTime(0.15, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.06);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + 0.07);
  } catch (e) {}
}

/* ---------- Menü ---------- */
function blocksHome() {
  const app = screen("🧲 Mıknatıs Blokları", home);
  app.appendChild(h(`<h3 class="sec-title" style="--c:#2563eb">Model yapalım</h3>`));
  const grid = h(`<div class="tile-grid"></div>`);
  const doneList = JSON.parse(localStorage.getItem("blocksDone") || "[]");
  BLOCK_MODELS.forEach((m) => {
    const t = h(`<button class="tile block-tile"><span class="tile-emoji">${m.emoji}</span><span class="tile-label">${m.name}</span><span class="tile-sub">${m.pieces.length} parça ${doneList.includes(m.id) ? "⭐" : ""}</span></button>`);
    t.onclick = () => blockModel(m);
    grid.appendChild(t);
  });
  app.appendChild(grid);
  const free = h(`<button class="sleep-card free-card"><span class="sc-moon">🧲</span><span><span class="sec-title">Serbest yap</span><span class="sec-sub">İstediğin şeyi kendin tasarla</span></span></button>`);
  free.onclick = () => blockFree();
  app.appendChild(free);
}

/* ---------- Model modu ---------- */
function blockModel(m) {
  const app = screen(m.emoji + " " + m.name, blocksHome);
  const cols = Math.max(...m.pieces.map((p) => p.x)) + 1, rows = Math.max(...m.pieces.map((p) => p.y)) + 1;
  const wrap = h(`<div class="blk-wrap"><div class="blk-board"></div><div class="blk-anim"></div></div>`);
  const tray = h(`<div class="blk-tray"></div>`);
  app.append(wrap, tray);
  const board = wrap.querySelector(".blk-board");
  const maxW = Math.min(app.clientWidth - 52, 420), maxH = Math.min(window.innerHeight * 0.45, 360);
  const s = Math.floor(Math.min(maxW / cols, maxH / rows, 110));
  board.style.width = cols * s + "px"; board.style.height = rows * s + "px";
  if (m.pieces.some((p) => p.s === "is")) board.style.marginTop = Math.round(s * 0.65) + "px";

  // Yerleşme sırası: alttan yukarı, soldan sağa
  const slots = m.pieces.map((p, i) => ({ ...p, i, filled: false })).sort((a, b) => a.y - b.y || a.x - b.x);
  slots.forEach((sl) => {
    const el = h(`<div class="blk-slot" style="left:${sl.x * s}px;bottom:${sl.y * s}px;width:${s}px;height:${s}px">${tileSVG(sl, 100, true)}</div>`);
    board.appendChild(el); sl.el = el;
  });

  const types = {};
  slots.forEach((sl) => { const k = pieceKey(sl); (types[k] = types[k] || { p: sl, n: 0 }).n++; });
  Object.values(types).forEach((t) => {
    const b = h(`<button class="blk-piece">${tileSVG(t.p, 100)}<span class="blk-count">${t.n}</span></button>`);
    t.btn = b;
    b.onclick = () => placeNext(t);
    tray.appendChild(b);
  });

  let left = slots.length, busy = false;
  function placeNext(t) {
    if (busy) return;
    const sl = slots.find((x) => !x.filled && pieceKey(x) === pieceKey(t.p));
    if (!sl) return;
    busy = true;
    sl.filled = true;
    stopAll(); speak(pieceName(t.p), "tr");
    // Parçayı tepsiden yerine uçur
    const from = t.btn.getBoundingClientRect(), to = sl.el.getBoundingClientRect();
    const fly = h(`<div class="blk-fly" style="left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px">${tileSVG(t.p, 100)}</div>`);
    document.body.appendChild(fly);
    requestAnimationFrame(() => {
      fly.style.left = to.left + "px"; fly.style.top = to.top + "px";
      fly.style.width = to.width + "px"; fly.style.height = to.height + "px";
    });
    setTimeout(() => {
      fly.remove();
      sl.el.innerHTML = tileSVG(sl, 100);
      sl.el.classList.add("snap");
      sfxClick();
      busy = false;
      t.n--; t.btn.querySelector(".blk-count").textContent = t.n;
      if (t.n === 0) t.btn.classList.add("empty");
      if (--left === 0) finish();
    }, 480);
  }

  function finish() {
    const done = JSON.parse(localStorage.getItem("blocksDone") || "[]");
    if (!done.includes(m.id)) localStorage.setItem("blocksDone", JSON.stringify([...done, m.id]));
    wrap.classList.add("done-" + m.anim);
    const extra = wrap.querySelector(".blk-anim");
    if (m.anim === "drive") extra.innerHTML = `<span class="wheel" style="left:${0.6 * s}px">⚫</span><span class="wheel" style="left:${2.9 * s}px">⚫</span>`;
    if (m.anim === "light") extra.innerHTML = `<span class="lamp" style="left:${1.5 * s}px;bottom:${1.2 * s}px">💡</span>`;
    if (m.anim === "launch") extra.innerHTML = `<span class="flame" style="left:${1.25 * s}px">🔥</span>`;
    setTimeout(() => {
      stopAll();
      sayRec(m.say, playToken);
      celebrate(() => blockModel(m), blocksHome);
    }, 1300);
  }
}

/* ---------- Serbest mod ---------- */
function blockFree() {
  const app = screen("🧲 Serbest yap", blocksHome);
  const COLS = 8, ROWS = 8;
  const maxW = Math.min(app.clientWidth - 52, 420);
  const s = Math.floor(Math.min(maxW / COLS, (window.innerHeight * 0.48) / ROWS));
  const board = h(`<div class="blk-board free" style="width:${COLS * s}px;height:${ROWS * s}px;background-size:${s}px ${s}px"></div>`);
  const shapes = [{ s: "sq" }, { s: "eq" }, { s: "is" }, { s: "rt", r: "br" }, { s: "rt", r: "bl" }];
  const left = { ...SET_COUNTS };
  const colors = ["red", "blue", "yellow", "green", "orange", "purple"];
  let cur = { s: "sq", c: "red" };
  const shapeBar = h(`<div class="blk-tray small"></div>`), colorBar = h(`<div class="palette"></div>`);
  const tools = h(`<div class="tools"><button class="btn-round erase" aria-label="Sil">🧽</button><button class="btn-round clear" aria-label="Temizle">🗑️</button></div>`);
  app.append(h(`<div class="blk-wrap">`).appendChild(board).parentNode, shapeBar, colorBar, tools);
  let erase = false;
  const drawShapes = () => {
    shapeBar.innerHTML = "";
    shapes.forEach((sh) => {
      const p = { ...sh, c: cur.c };
      const b = h(`<button class="blk-piece ${sh.s === cur.s && sh.r === cur.r && !erase ? "sel" : ""} ${left[sh.s] ? "" : "empty"}">${tileSVG(p, 100)}<span class="blk-count">${left[sh.s]}</span></button>`);
      b.onclick = () => { erase = false; cur = { ...sh, c: cur.c }; drawShapes(); stopAll(); speak(pieceName(p), "tr"); };
      shapeBar.appendChild(b);
    });
  };
  colors.forEach((c, i) => {
    const b = h(`<button class="swatch ${i === 0 ? "sel" : ""}" style="background:${TILE_COLORS[c].fill}"></button>`);
    b.onclick = () => { cur.c = c; colorBar.querySelectorAll(".swatch").forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); drawShapes(); stopAll(); speak(TILE_COLORS[c].name, "tr"); };
    colorBar.appendChild(b);
  });
  drawShapes();
  const placed = {};
  const ROT = ["bl", "br", "tr", "tl"];
  board.addEventListener("pointerdown", (e) => {
    const r = board.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) / s), y = ROWS - 1 - Math.floor((e.clientY - r.top) / s);
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
    const k = x + "," + y;
    if (erase) { if (placed[k]) { left[placed[k].p.s]++; placed[k].el.remove(); delete placed[k]; drawShapes(); } return; }
    if (placed[k] && placed[k].p.s === "rt" && cur.s === "rt") { // aynı yere dik üçgen: döndür
      const p = placed[k].p; p.r = ROT[(ROT.indexOf(p.r) + 1) % 4];
      placed[k].el.innerHTML = tileSVG(p, 100); sfxClick(); return;
    }
    if (!left[cur.s]) { stopAll(); sayRec("Bu parça bitti. Başka bir parça seçelim.", playToken); return; }
    if (placed[k]) { left[placed[k].p.s]++; placed[k].el.remove(); }
    left[cur.s]--;
    drawShapes();
    const p = { ...cur, x, y };
    const el = h(`<div class="blk-slot snap" style="left:${x * s}px;bottom:${y * s}px;width:${s}px;height:${s}px">${tileSVG(p, 100)}</div>`);
    board.appendChild(el);
    placed[k] = { p, el };
    sfxClick();
    burst(e.clientX, e.clientY, "✨");
  });
  tools.querySelector(".erase").onclick = (e) => { erase = !erase; e.currentTarget.classList.toggle("on", erase); drawShapes(); };
  tools.querySelector(".clear").onclick = () => { if (!Object.keys(placed).length) return; Object.values(placed).forEach((v) => v.el.remove()); Object.keys(placed).forEach((k) => delete placed[k]); Object.assign(left, SET_COUNTS); drawShapes(); };
}
