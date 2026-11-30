"use strict";

/* ====================== Depolama ====================== */
const DB = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open("cocuk-dua", 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      ["audio", "images", "art"].forEach((s) => d.objectStoreNames.contains(s) || d.createObjectStore(s));
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const tx = async (store, mode, fn) => {
    const d = await open();
    return new Promise((res, rej) => {
      const t = d.transaction(store, mode);
      const req = fn(t.objectStore(store));
      t.oncomplete = () => res(req ? req.result : undefined);
      t.onerror = () => rej(t.error);
    });
  };
  return {
    get: (st, k) => tx(st, "readonly", (s) => s.get(k)),
    set: (st, k, v) => tx(st, "readwrite", (s) => s.put(v, k)),
    del: (st, k) => tx(st, "readwrite", (s) => s.delete(k)),
    keys: (st) => tx(st, "readonly", (s) => s.getAllKeys()),
    all: (st) => tx(st, "readonly", (s) => s.getAll()),
  };
})();

const Settings = {
  get name() { return localStorage.getItem("childName") || DEFAULT_CHILD_NAME; },
  set name(v) { localStorage.setItem("childName", v); },
  get stars() { return +(localStorage.getItem("stars") || 0); },
  get voice() { return localStorage.getItem("voice") || "family"; }, // "family" | "hafiz"
  set voice(v) { localStorage.setItem("voice", v); },
  get reciter() { return localStorage.getItem("reciter") || "Husary_Muallim_128kbps"; },
  set reciter(v) { localStorage.setItem("reciter", v); },
  addStar() { localStorage.setItem("stars", this.stars + 1); updateStars(); },
};

/* ====================== Karakterler ====================== */
const Chars = {
  list() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem("characters")); } catch (e) {}
    if (!Array.isArray(s)) return DEFAULT_CHARACTERS.map((c) => ({ ...c, lessons: [...c.lessons] }));
    // Kaldırılmış ders kimliklerini temizle (ör. eski adab konuları)
    s.forEach((c) => (c.lessons = (c.lessons || []).filter((id) => lessonInfo(id))));
    // Uygulamaya sonradan eklenen varsayılan karakterleri de göster (ebeveyn silmediyse)
    const removed = this.removed();
    for (const d of DEFAULT_CHARACTERS) if (!s.some((c) => c.id === d.id) && !removed.includes(d.id)) s.push({ ...d, lessons: [...d.lessons] });
    return s;
  },
  removed() { try { return JSON.parse(localStorage.getItem("removedChars")) || []; } catch (e) { return []; } },
  save(list) { localStorage.setItem("characters", JSON.stringify(list)); },
  get(id) { return id === "genel" ? GENERAL_ART : this.list().find((c) => c.id === id); },
  update(id, patch) { this.save(this.list().map((c) => (c.id === id ? { ...c, ...patch } : c))); },
  add(c) { this.save([...this.list(), c]); },
  remove(id) {
    localStorage.setItem("removedChars", JSON.stringify([...this.removed(), id]));
    this.save(this.list().filter((c) => c.id !== id));
  },
};

// Tüm dersler tek yerde
function lessonInfo(id) {
  if (id === "elifba") return { id, kind: "elifba", name: "Elif Ba", emoji: "ا", color: "#f59e0b" };
  if (id.startsWith("o_")) {
    const sc = SCENES.find((x) => x.id === id);
    return sc && { id, kind: "scene", name: sc.name, emoji: "🎬", color: sc.color, ref: sc };
  }
  if (id.startsWith("a_")) {
    const a = ADAB.find((x) => x.id === id);
    return a && { id, kind: "adab", name: a.name, emoji: a.emoji, color: a.color, ref: a };
  }
  if (id.startsWith("s_")) {
    const s = SURAHS.find((x) => "s_" + x.n === id);
    return s && { id, kind: "surah", name: s.name, emoji: s.emoji, color: s.color, ref: s };
  }
  const d = DUAS.find((x) => x.id === id);
  return d && { id, kind: "dua", name: d.name, emoji: d.emoji, color: d.color, ref: d };
}
const ALL_LESSON_IDS = [...SCENES.map((s) => s.id), ...ADAB.map((a) => a.id), "elifba", ...DUAS.map((d) => d.id), ...SURAHS.map((s) => "s_" + s.n)];

function openLesson(id, back, charId) {
  const L = lessonInfo(id);
  if (!L) return;
  if (L.kind === "elifba") return elifBa(back);
  if (L.kind === "adab") return adabPlayer(L.ref, back, charId);
  if (L.kind === "scene") return scenePlayer(L.ref, back, charId);
  if (L.kind === "surah") return surahPlayer(L.ref, back, charId);
  return duaPlayer(L.ref, back, charId);
}

/* ====================== Ses ====================== */
const Audio1 = new Audio();
let playToken = 0;
const recordedSet = new Set();
const urlCache = new Map();

async function refreshRecorded() {
  recordedSet.clear();
  (await DB.keys("audio")).forEach((k) => recordedSet.add(k));
}

function stopAll() {
  playToken++;
  Audio1.pause();
  try { speechSynthesis.cancel(); } catch (e) {}
}

function playUrl(url, token) {
  return new Promise((res) => {
    if (token !== playToken) return res(false);
    Audio1.onended = () => res(true);
    Audio1.onerror = () => res(false);
    Audio1.src = url;
    Audio1.play().catch(() => res(false));
    const watch = setInterval(() => {
      if (token !== playToken) { clearInterval(watch); res(false); }
      else if (Audio1.ended || Audio1.error) clearInterval(watch);
    }, 200);
  });
}

async function recordingUrl(id) {
  if (!recordedSet.has(id)) return null;
  if (urlCache.has(id)) return urlCache.get(id);
  const blob = await DB.get("audio", id);
  if (!blob) return null;
  const u = URL.createObjectURL(blob);
  urlCache.set(id, u);
  return u;
}

// Erkek ses tercih edilir. Ebeveyn ekranından telefondaki seslerden biri seçilebilir.
const MALE_HINT = /male|erkek|man\b|tolga|ahmet|mehmet|yusuf|emre|kerem|-tmc|-tmd|#male/i;
const FEMALE_HINT = /female|kadın|woman|seda|yelda|filiz|zeynep|emel|-tmb|-tmf|#female/i;
function pickVoice(lang) {
  const vs = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith(lang));
  const chosen = localStorage.getItem("voiceName_" + lang);
  return vs.find((v) => v.name === chosen) ||
         vs.find((v) => MALE_HINT.test(v.name) && !FEMALE_HINT.test(v.name)) ||
         vs.find((v) => /google/i.test(v.name)) || vs[0];
}

function speak(text, lang = "tr", token = playToken) {
  return new Promise((res) => {
    if (!("speechSynthesis" in window) || token !== playToken) return res(false);
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(lang);
    if (v) u.voice = v;
    u.lang = lang === "tr" ? "tr-TR" : "ar-SA";
    u.rate = lang === "tr" ? 0.95 : 0.7;
    // Erkek ses yoksa sesi kalınlaştır
    u.pitch = v && MALE_HINT.test(v.name) && !FEMALE_HINT.test(v.name) ? 1 : +(localStorage.getItem("voicePitch") || 0.8);
    u.onend = () => res(true);
    u.onerror = () => res(false);
    speechSynthesis.speak(u);
    setTimeout(() => res(false), 15000);
  });
}

function familyAll() {
  try { return { ...DEFAULT_FAMILY, ...(JSON.parse(localStorage.getItem("family")) || {}) }; }
  catch (e) { return { ...DEFAULT_FAMILY }; }
}
const familyName = (k) => familyAll()[k] || "";
// Bir cümlenin kalıcı kimliği: ses kaydı bu kimlikle eşleşir (ses listesi ile aynı formül)
function txId(t) {
  let h = 5381;
  for (const ch of String(t).trim()) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0;
  return "tx_" + h.toString(36);
}
async function sayRec(template, token = playToken) {
  const u = await recordingUrl(txId(template));
  if (u) return playUrl(u, token);
  return speak(fillName(template), "tr", token);
}
const fillName = (t) => {
  const f = familyAll();
  return t.replace(/\{ad\}/g, Settings.name).replace(/\{(\w+)\}/g, (m, k) => (k in f ? f[k] : m));
};

async function playPraise(id, token = playToken) {
  const p = PRAISES.find((x) => x.id === id);
  const u = await recordingUrl(id);
  if (u) return playUrl(u, token);
  return speak(fillName(p.text), "tr", token);
}

async function hafizBlobUrl(url) {
  if (urlCache.has(url)) return urlCache.get(url);
  let resp;
  try {
    const c = await caches.open("hafiz");
    resp = await c.match(url);
    if (!resp) {
      resp = await fetch(url, { mode: "cors" });
      if (resp.ok) await c.put(url, resp.clone());
    }
  } catch (e) {
    resp = await fetch(url).catch(() => null);
  }
  if (!resp || !resp.ok) return null;
  const u = URL.createObjectURL(await resp.blob());
  urlCache.set(url, u);
  return u;
}

async function playHafiz(s, a, token) {
  const u = await hafizBlobUrl(hafizUrl(s, a, Settings.reciter));
  if (!u) return false;
  return playUrl(u, token);
}

/* ====================== Yardımcılar ====================== */
const $app = () => document.getElementById("app");
const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function updateStars() {
  document.querySelectorAll(".stars-count").forEach((e) => (e.textContent = Settings.stars));
}

const imgUrlCache = new Map();
async function imageUrl(key) {
  if (imgUrlCache.has(key)) return imgUrlCache.get(key);
  const b = await DB.get("images", key);
  const u = b ? URL.createObjectURL(b) : null;
  imgUrlCache.set(key, u);
  return u;
}
function forgetImage(key) { imgUrlCache.delete(key); }

function screen(title, back) {
  stopAll();
  const app = $app();
  app.classList.remove("home-mode");
  app.innerHTML = "";
  const bar = h(`<div class="topbar">
    <button class="btn-round home-btn" aria-label="Geri">${back === home ? "🏠" : "⬅️"}</button>
    <div class="title">${title || ""}</div>
    <div class="stars">⭐ <span class="stars-count">${Settings.stars}</span></div></div>`);
  bar.querySelector(".home-btn").onclick = () => { stopAll(); back(); };
  app.appendChild(bar);
  window.scrollTo(0, 0);
  return app;
}

function confetti() {
  const box = h(`<div class="confetti"></div>`);
  const cols = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#a855f7", "#ec4899"];
  for (let i = 0; i < 80; i++) {
    const p = document.createElement("i");
    p.style.left = Math.random() * 100 + "%";
    p.style.background = cols[i % cols.length];
    p.style.animationDelay = Math.random() * 0.8 + "s";
    p.style.animationDuration = 2 + Math.random() * 2 + "s";
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 5000);
}

function burst(x, y, emoji = "⭐") {
  const e = h(`<div class="burst" style="left:${x}px;top:${y}px">${emoji}</div>`);
  document.body.appendChild(e);
  setTimeout(() => e.remove(), 900);
}

function celebrate(onAgain, onBack) {
  confetti();
  Settings.addStar();
  const ov = h(`<div class="overlay"><svg class="big-star" viewBox="0 0 100 100"><path d="M50 5 L62 37 L96 38 L69 59 L79 92 L50 72 L21 92 L31 59 L4 38 L38 37 Z" fill="#facc15" stroke="#f59e0b" stroke-width="4" stroke-linejoin="round"/></svg>
    <div class="ov-name">Aferin ${esc(Settings.name)}!</div>
    <div class="ov-btns"><button class="btn-round big">🔁</button><button class="btn-round big">⬅️</button></div></div>`);
  const [again, backB] = ov.querySelectorAll("button");
  again.onclick = () => { ov.remove(); stopAll(); onAgain && onAgain(); };
  backB.onclick = () => { ov.remove(); stopAll(); (onBack || home)(); };
  document.body.appendChild(ov);
}

function charPic(c, url, cls = "") {
  return url ? `<img class="${cls}" src="${url}" alt="">` : `<span class="char-emoji ${cls}">${c.emoji}</span>`;
}

/* ====================== Ana sayfa: karakterler ====================== */
function timeGreetingId() {
  const hr = new Date().getHours();
  return hr >= 5 && hr < 11 ? "p_sabah" : hr < 17 && hr >= 11 ? "p_gun" : hr >= 17 && hr < 21 ? "p_aksam" : "p_gece";
}
let _greeted = false;
const HOME_SECTIONS = [
  { k: "sure", icon: "📖", title: "Sureler", sub: () => SURAHS.length + " sure", c1: "#22c55e", c2: "#15803d", go: () => surahList() },
  { k: "dua", icon: "🤲", title: "Dualar", sub: () => DUAS.length + " dua", c1: "#60a5fa", c2: "#1d4ed8", go: () => duaList() },
  { k: "elif", icon: "ا", ar: true, title: "Elif Ba", sub: () => LETTERS.length + " harf", c1: "#fbbf24", c2: "#d97706", go: () => elifBa(home) },
  { k: "adab", icon: "🌟", title: "Adab ve Sünnet", sub: () => ADAB.length + " konu", c1: "#f472b6", c2: "#be185d", go: () => adabList() },
  { k: "hikaye", icon: "🎬", title: "Hikâyeler", sub: () => SCENES.length + " hikâye", c1: "#a78bfa", c2: "#6d28d9", go: () => sceneList() },
  { k: "boya", icon: "🎨", title: "Boyama", sub: () => "Boya, öğren", c1: "#fb7185", c2: "#e11d48", go: () => coloringAll() },
  { k: "ilahi", icon: "🎵", title: "İlahiler", sub: () => "Dinle, söyle", c1: "#2dd4bf", c2: "#0f766e", go: () => ilahiList() },
  { k: "rutin", icon: "🗓️", title: "Günlük Rutin", sub: () => "Sabah ve akşam", c1: "#fb923c", c2: "#c2410c", go: () => routineHome() },
];

async function home() {
  stopAll();
  const app = $app();
  app.innerHTML = "";
  app.classList.add("home-mode");
  const greet = fillName(PRAISES.find((p) => p.id === timeGreetingId()).text);
  const top = h(`<header class="home-head">
    <button class="gear" aria-label="Ebeveyn">⚙️<svg class="ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/></svg></button>
    <div class="hh-text"><div class="hh-greet hello">${esc(greet)}</div><div class="hh-sub">Bugün ne öğrenelim?</div></div>
    <div class="stars">⭐ <span class="stars-count">${Settings.stars}</span></div></header>`);
  setupLongPress(top.querySelector(".gear"), parentScreen);
  app.appendChild(top);
  top.querySelector(".hello").onclick = () => { stopAll(); playPraise(timeGreetingId()); };
  if (!_greeted) { _greeted = true; setTimeout(() => playPraise(timeGreetingId()), 400); }

  // Öğrenelim: büyük konu kartları
  app.appendChild(h(`<h2 class="home-title">Öğrenelim</h2>`));
  const grid = h(`<div class="sec-grid"></div>`);
  HOME_SECTIONS.forEach((s) => {
    const b = h(`<button class="sec-card" style="--c1:${s.c1};--c2:${s.c2}">
      <span class="sec-icon ${s.ar ? "ar" : ""}">${s.icon}</span>
      <span class="sec-title">${s.title}</span><span class="sec-sub">${s.sub()}</span></button>`);
    b.onclick = () => { stopAll(); s.go(); };
    grid.appendChild(b);
  });
  app.appendChild(grid);

  // Mıknatıs blokları: geniş kart
  const blk = h(`<button class="sleep-card blocks-card"><span class="sc-moon">🧲</span><span><span class="sec-title">Mıknatıs Blokları</span><span class="sec-sub">Kare ve üçgenlerle ev, cami, roket yap</span></span></button>`);
  blk.onclick = () => blocksHome();
  app.appendChild(blk);

  // Uyku vakti: geniş kart
  const sleep = h(`<button class="sleep-card"><span class="sc-moon">🌙</span><span><span class="sec-title">Uyku Vakti</span><span class="sec-sub">Âyete'l-Kürsî, üç Kul ve uyku duası</span></span></button>`);
  sleep.onclick = () => sleepMode();
  app.appendChild(sleep);

  // Kahramanlarım: yatay kaydırmalı karakterler
  app.appendChild(h(`<h2 class="home-title">Kahramanlarım</h2>`));
  const row = h(`<div class="hero-row"></div>`);
  for (const c of Chars.list()) {
    const url = await imageUrl("card_" + c.id);
    const card = h(`<button class="hero" style="--c:${c.color}"><div class="hero-pic">${charPic(c, url)}</div><div class="hero-name">${esc(c.name)}</div></button>`);
    card.onclick = () => charPage(c.id);
    row.appendChild(card);
  }
  app.appendChild(row);
}

function sceneList() {
  const app = screen("🎬 Hikâyeler", home);
  const grid = h(`<div class="tile-grid"></div>`);
  SCENES.forEach((sc) => {
    const t = h(`<button class="tile scene-tile" style="--c:${sc.color}"><span class="tile-emoji">${sc.emoji}</span><span class="tile-label">${sc.name}</span></button>`);
    t.onclick = () => scenePlayer(sc, sceneList, null);
    grid.appendChild(t);
  });
  app.appendChild(grid);
}

function setupLongPress(el, fn) {
  let t;
  const start = (e) => { e.preventDefault(); el.classList.add("pressing"); t = setTimeout(() => { el.classList.remove("pressing"); fn(); }, 2000); };
  const end = () => { clearTimeout(t); el.classList.remove("pressing"); };
  el.addEventListener("pointerdown", start);
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => el.addEventListener(ev, end));
  el.addEventListener("contextmenu", (e) => e.preventDefault());
}

/* ====================== Karakter sayfası ====================== */
async function charPage(charId) {
  const c = Chars.get(charId);
  if (!c) return home();
  const app = screen(esc(c.name), home);
  const url = await imageUrl("card_" + c.id);
  const head = h(`<div class="char-head" style="--c:${c.color}"><div class="char-big">${charPic(c, url)}</div></div>`);
  app.appendChild(head);

  // Karakter selamı (kaydedildiyse ebeveyn sesi, yoksa telefon sesi)
  const greet = async () => {
    stopAll();
    const tok = playToken;
    const text = `Esselâmü aleyküm ${Settings.name}! Ben ${c.name}. Haydi birlikte öğrenelim!`;
    head.querySelector(".bubble")?.remove();
    head.appendChild(h(`<div class="bubble">${esc(text)}</div>`));
    head.classList.add("talking");
    const rec = await recordingUrl("g_" + c.id);
    if (rec) await playUrl(rec, tok);
    else await speak(text, "tr", tok);
    if (tok === playToken) setTimeout(() => { head.classList.remove("talking"); head.querySelector(".bubble")?.remove(); }, 400);
  };
  head.onclick = greet;
  greet();

  const grid = h(`<div class="tile-grid"></div>`);
  const arts = await artsFor(c.id);
  const boya = h(`<button class="tile" style="--c:#ef4444"><span class="tile-emoji">🎨</span><span class="tile-label">Boya</span></button>`);
  if (arts.length) {
    const u = URL.createObjectURL(arts[0].blob);
    boya.querySelector(".tile-emoji").outerHTML = `<img class="tile-img" src="${u}" alt="">`;
  }
  boya.onclick = () => coloringList(c.id);
  grid.appendChild(boya);

  const shown = [];
  for (const id of c.lessons || []) {
    const sid = id.startsWith("a_") ? "o_" + id.slice(2) : null;
    if (sid && lessonInfo(sid) && !shown.includes(sid) && !(c.lessons || []).includes(sid)) shown.push(sid);
    if (!shown.includes(id)) shown.push(id);
  }
  for (const id of shown) {
    const L = lessonInfo(id);
    if (!L) continue;
    const t = h(`<button class="tile" style="--c:${L.color}"><span class="tile-emoji ${L.kind === "elifba" ? "ar" : ""}">${L.emoji}</span><span class="tile-label">${esc(L.name)}</span></button>`);
    t.onclick = () => openLesson(id, () => charPage(c.id), c.id);
    grid.appendChild(t);
  }
  app.appendChild(grid);
}

/* ====================== Boyama ====================== */
// Kayıt biçimi: art deposu -> { blob, ref?, charId }
async function userArts() {
  const keys = await DB.keys("art");
  const vals = await DB.all("art");
  return keys.map((k, i) => {
    const v = vals[i];
    return v instanceof Blob ? { id: k, user: true, blob: v, charId: "genel" } : { id: k, user: true, ...v };
  });
}
async function artsFor(charId) {
  const list = (await userArts()).filter((a) => a.charId === charId);
  if (charId === "genel") BUILTIN_ART.forEach((a) => list.push({ ...a, blob: new Blob([a.svg], { type: "image/svg+xml" }) }));
  return list;
}

function artGrid(arts, back) {
  const grid = h(`<div class="art-grid"></div>`);
  for (const art of arts) {
    const b = h(`<button class="art-thumb"><img src="${URL.createObjectURL(art.blob)}" alt=""></button>`);
    b.onclick = () => coloring(art, back);
    grid.appendChild(b);
  }
  return grid;
}

async function coloringList(charId) {
  const c = Chars.get(charId);
  const back = () => charPage(charId);
  const app = screen("🎨 " + esc(c.name), back);
  const arts = await artsFor(charId);
  if (!arts.length) {
    app.appendChild(h(`<div class="empty">${c.emoji}<br><small>Bu karakterin boyama resmi henüz yok.<br>Şimdilik bunları boyayalım:</small></div>`));
    app.appendChild(artGrid(await artsFor("genel"), () => coloringList(charId)));
    return;
  }
  app.appendChild(artGrid(arts, () => coloringList(charId)));
}

async function coloringAll() {
  const app = screen("🎨", home);
  for (const c of [...Chars.list(), GENERAL_ART]) {
    const arts = await artsFor(c.id);
    if (!arts.length) continue;
    app.appendChild(h(`<h3 class="sec-title" style="--c:${c.color}">${c.emoji} ${esc(c.name)}</h3>`));
    app.appendChild(artGrid(arts, coloringAll));
  }
}

async function coloring(art, back) {
  const app = screen("", back);
  const wrap = h(`<div class="color-wrap"><canvas class="paint"></canvas></div>`);
  const pal = h(`<div class="palette"></div>`);
  const tools = h(`<div class="tools"><button class="btn-round undo" aria-label="Geri al">↶</button></div>`);
  app.append(wrap, pal, tools);
  if (art.ref) {
    const ref = h(`<button class="ref-thumb"><img src="${URL.createObjectURL(art.ref)}" alt=""></button>`);
    ref.onclick = () => ref.classList.toggle("big");
    wrap.appendChild(ref);
  }

  let current = PALETTE[0];
  PALETTE.forEach((c, i) => {
    const b = h(`<button class="swatch ${i === 0 ? "sel" : ""}" style="background:${c}"></button>`);
    b.onclick = () => { current = c; pal.querySelectorAll(".swatch").forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); };
    pal.appendChild(b);
  });

  const img = await loadImage(art.blob);

  const MAX = 1000;
  const sc = Math.min(MAX / img.naturalWidth, MAX / img.naturalHeight, 2);
  const W = Math.round(img.naturalWidth * sc), H = Math.round(img.naturalHeight * sc);
  const cv = wrap.querySelector("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(img, 0, 0, W, H);
  const imgData = ctx.getImageData(0, 0, W, H);
  const px = imgData.data;
  const N = W * H;

  const lum = new Uint8Array(N);
  for (let i = 0; i < N; i++) lum[i] = (px[i * 4] * 299 + px[i * 4 + 1] * 587 + px[i * 4 + 2] * 114) / 1000;
  const WALL = 140;
  const label = new Int32Array(N).fill(-1);
  const regions = [];
  const stack = new Int32Array(N);
  for (let i = 0; i < N; i++) {
    if (label[i] !== -1 || lum[i] < WALL) continue;
    const id = regions.length;
    let sp = 0, area = 0, border = false;
    stack[sp++] = i; label[i] = id;
    while (sp) {
      const p = stack[--sp]; area++;
      const x = p % W, y = (p / W) | 0;
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) border = true;
      if (x > 0) { const q = p - 1; if (label[q] === -1 && lum[q] >= WALL) { label[q] = id; stack[sp++] = q; } }
      if (x < W - 1) { const q = p + 1; if (label[q] === -1 && lum[q] >= WALL) { label[q] = id; stack[sp++] = q; } }
      if (y > 0) { const q = p - W; if (label[q] === -1 && lum[q] >= WALL) { label[q] = id; stack[sp++] = q; } }
      if (y < H - 1) { const q = p + W; if (label[q] === -1 && lum[q] >= WALL) { label[q] = id; stack[sp++] = q; } }
    }
    regions.push({ area, border });
  }
  const R = regions.length;
  const start = new Int32Array(R + 1);
  for (let i = 0; i < N; i++) if (label[i] >= 0) start[label[i] + 1]++;
  for (let r = 0; r < R; r++) start[r + 1] += start[r];
  const order = new Int32Array(start[R]);
  const fillPos = start.slice(0, R);
  for (let i = 0; i < N; i++) if (label[i] >= 0) order[fillPos[label[i]]++] = i;

  const minArea = N * 0.0006;
  const counted = regions.map((r) => !r.border && r.area >= minArea);
  const totalCounted = regions.reduce((s, r, i) => s + (counted[i] ? r.area : 0), 0) || 1;
  const regionColor = new Array(R).fill(null);
  const undo = [];
  let done = false;

  function paintRegion(r, color) {
    const [cr, cg, cb] = color ? hexRgb(color) : [255, 255, 255];
    for (let k = start[r]; k < start[r + 1]; k++) {
      const i = order[k], l = lum[i] / 255;
      px[i * 4] = cr * l; px[i * 4 + 1] = cg * l; px[i * 4 + 2] = cb * l;
    }
    regionColor[r] = color;
    ctx.putImageData(imgData, 0, 0);
  }

  function coloredRatio() {
    let s = 0;
    for (let r = 0; r < R; r++) if (counted[r] && regionColor[r] && regionColor[r] !== "#ffffff") s += regions[r].area;
    return s / totalCounted;
  }

  function findRegion(x, y) {
    for (let rad = 0; rad <= 10; rad++) {
      for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const l = label[yy * W + xx];
        if (l >= 0) return l;
      }
    }
    return -1;
  }

  let lastPraise = 0, praiseIdx = 0;
  const tapPraises = PRAISES.filter((p) => p.group === "dokunus").map((p) => p.id);

  cv.addEventListener("pointerdown", (e) => {
    const rect = cv.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * W);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * H);
    const r = findRegion(x, y);
    if (r < 0 || regionColor[r] === current) return;
    undo.push([r, regionColor[r]]);
    paintRegion(r, current);
    burst(e.clientX, e.clientY, current === "#ffffff" ? "🧽" : "⭐");
    const now = Date.now();
    if (now - lastPraise > 1800 && current !== "#ffffff") {
      lastPraise = now;
      stopAll();
      playPraise(tapPraises[praiseIdx++ % tapPraises.length]);
    }
    if (!done && coloredRatio() >= 0.7) {
      done = true;
      setTimeout(() => {
        stopAll();
        playPraise("p_bitti", playToken);
        celebrate(() => coloring(art, back), back);
      }, 600);
    }
  });

  tools.querySelector(".undo").onclick = () => {
    const u = undo.pop();
    if (u) paintRegion(u[0], u[1]);
  };
}

function hexRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/* ====== Renkli resmi boyama sayfasına çevirme ====== */
function loadImage(blob) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error("Resim açılamadı"));
    img.src = URL.createObjectURL(blob);
  });
}

function drawScaled(img, max) {
  const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
  const x = c.getContext("2d", { willReadFrequently: true });
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

const toBlob = (c, type = "image/png", q) => new Promise((r) => c.toBlob(r, type, q));

function isColorful(data) {
  let n = 0, col = 0;
  for (let i = 0; i < data.length; i += 4 * 7) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    n++;
    if (mx > 60 && (mx - mn) / mx > 0.3) col++;
  }
  return col / n > 0.08;
}

function lineArtFrom(canvas) {
  const W = canvas.width, H = canvas.height, N = W * H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const d = ctx.getImageData(0, 0, W, H).data;
  const edge = new Uint8Array(N);
  const TH = 80;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, p = i * 4;
    const l = (d[p] * 299 + d[p + 1] * 587 + d[p + 2] * 114) / 1000;
    if (l < 35) { edge[i] = 1; continue; } // yalnızca gerçek siyah çizgiler; koyu mavi/yeşil alanlar boyanabilir kalsın
    if (x < W - 1) {
      const q = p + 4;
      if (Math.abs(d[p] - d[q]) + Math.abs(d[p + 1] - d[q + 1]) + Math.abs(d[p + 2] - d[q + 2]) > TH) { edge[i] = 1; continue; }
    }
    if (y < H - 1) {
      const q = p + W * 4;
      if (Math.abs(d[p] - d[q]) + Math.abs(d[p + 1] - d[q + 1]) + Math.abs(d[p + 2] - d[q + 2]) > TH) edge[i] = 1;
    }
  }
  // Tek kalmış gürültü noktalarını temizle
  const clean = new Uint8Array(N);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    if (!edge[i]) continue;
    let n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) n += edge[i + dy * W + dx];
    if (n >= 3) clean[i] = 1;
  }
  // Çizgileri biraz kalınlaştır
  const out = ctx.createImageData(W, H);
  const o = out.data;
  const R = Math.max(1, Math.round(Math.max(W, H) / 500));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let on = 0;
    for (let dy = -R; dy <= R && !on; dy++) for (let dx = -R; dx <= R; dx++) {
      const yy = y + dy, xx = x + dx;
      if (yy >= 0 && xx >= 0 && yy < H && xx < W && clean[yy * W + xx]) { on = 1; break; }
    }
    const p = (y * W + x) * 4, v = on ? 0 : 255;
    o[p] = o[p + 1] = o[p + 2] = v; o[p + 3] = 255;
  }
  const c2 = document.createElement("canvas");
  c2.width = W; c2.height = H;
  c2.getContext("2d").putImageData(out, 0, 0);
  return c2;
}

// Bir resmi boyama kaydına çevirir: renkliyse çizgi resmine dönüştürür, aslını örnek olarak saklar
async function prepareArt(blob, charId, mode = "auto") {
  const img = await loadImage(blob);
  const c = drawScaled(img, 1000);
  const data = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  const convert = mode === "convert" || (mode === "auto" && isColorful(data));
  if (!convert) return { blob: await toBlob(c), charId };
  const line = lineArtFrom(c);
  return { blob: await toBlob(line), ref: await toBlob(drawScaled(img, 500), "image/jpeg", 0.85), charId };
}

/* ====================== Sureler / Dualar ====================== */
function surahList() {
  const app = screen("📖", home);
  const grid = h(`<div class="tile-grid"></div>`);
  SURAHS.forEach((s) => {
    const t = h(`<button class="tile" style="--c:${s.color}"><span class="tile-emoji">${s.emoji}</span><span class="tile-label">${s.name}</span></button>`);
    t.onclick = () => surahPlayer(s, surahList, null);
    grid.appendChild(t);
  });
  app.appendChild(grid);
}

function duaList() {
  const app = screen("🤲", home);
  const grid = h(`<div class="tile-grid"></div>`);
  DUAS.forEach((d) => {
    const t = h(`<button class="tile" style="--c:${d.color}"><span class="tile-emoji">${d.emoji}</span><span class="tile-label">${d.name}</span></button>`);
    t.onclick = () => duaPlayer(d, duaList, null);
    grid.appendChild(t);
  });
  app.appendChild(grid);
}

// Dersi hangi karakter öğretiyor? Verilmediyse bu dersi listesinde taşıyan ilk karakter.
function teacherFor(lessonId, charId) {
  if (charId) return Chars.get(charId);
  return Chars.list().find((c) => (c.lessons || []).includes(lessonId)) || null;
}

async function playerShell(title, back, color, emoji, teacher) {
  const app = screen(title, back);
  const view = h(`<div class="player" style="--c:${color}">
    <div class="player-pic"><span>${emoji}</span></div>
    <div class="your-turn-badge">🗣️ Şimdi sen söyle!</div>
    <div class="arabic"></div>
    <div class="controls">
      <button class="btn-round big play">▶</button>
      <button class="btn-round repeat" aria-label="Tekrar">🔁</button>
    </div>
    <details class="parent-info"><summary>Okunuş ve anlam (ebeveyn için)</summary><div class="info"></div></details>
  </div>`);
  if (teacher) {
    const img = await imageUrl("card_" + teacher.id);
    view.querySelector(".player-pic").innerHTML = charPic(teacher, img);
    view.querySelector(".player-pic").style.borderColor = teacher.color;
  }
  app.appendChild(view);
  return view;
}

function wirePlayer(view, runOnce) {
  const playB = view.querySelector(".play"), repB = view.querySelector(".repeat");
  let repeat = false, playing = false;
  repB.onclick = () => { repeat = !repeat; repB.classList.toggle("on", repeat); };
  playB.onclick = async () => {
    if (playing) { stopAll(); return; }
    stopAll();
    const tok = playToken;
    playing = true; playB.textContent = "⏸"; view.classList.add("playing");
    const times = repeat ? 3 : 1;
    let ok = true;
    for (let i = 0; i < times && tok === playToken; i++) ok = (await runOnce(tok)) && ok;
    const finished = tok === playToken && ok;
    playing = false; playB.textContent = "▶"; view.classList.remove("playing");
    view.querySelectorAll(".ayah").forEach((e) => e.classList.remove("cur"));
    if (finished) {
      confetti();
      Settings.addStar();
      await playPraise("p_dinledi", tok);
    }
  };
}

async function surahPlayer(s, back, charId) {
  const view = await playerShell(s.name, back, s.color, s.emoji, teacherFor("s_" + s.n, charId));
  const ar = view.querySelector(".arabic");
  const ayahs = QURAN[s.n];
  if (s.n !== 1) ar.appendChild(h(`<div class="besmele ayah" data-a="0">${QURAN_BESMELE}</div>`));
  const body = h(`<div class="ayahs"></div>`);
  ayahs.forEach((t, i) => body.appendChild(h(`<span class="ayah" data-a="${i + 1}">${t} <span class="num">﴿${toArNum(i + 1)}﴾</span> </span>`)));
  ar.appendChild(body);
  view.querySelector(".info").innerHTML = `<p><b>Anlamı:</b> ${s.meaning}</p>
    <p class="muted">Sesler: ${recordedSet.has("s_" + s.n) ? "Ailenin kaydı ve hoca" : "Hoca (internet ya da önceden indirme gerekir)"}. Hoca: ${(RECITERS.find((r) => r.id === Settings.reciter) || RECITERS[0]).name}</p>`;

  const mark = (a) => {
    view.querySelectorAll(".ayah").forEach((e) => e.classList.toggle("cur", +e.dataset.a === a));
    const cur = view.querySelector(`.ayah[data-a="${a}"]`);
    cur && cur.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  let echo = false;
  const echoB = h(`<button class="btn-round echo" aria-label="Dinle, tekrar et">🗣️</button>`);
  echoB.onclick = () => {
    echo = !echo; echoB.classList.toggle("on", echo);
    if (echo) speak("Dinle ve tekrar et. Hafız okuyunca sen de tekrar et.", "tr");
  };
  view.querySelector(".controls").appendChild(echoB);

  const hasRec = recordedSet.has("s_" + s.n);
  if (hasRec) {
    const vs = h(`<div class="voice-pick"><button data-v="hafiz">🕌 Hoca</button><button data-v="family">👨‍👩‍👦 Ailemin sesi</button></div>`);
    const mark2 = () => vs.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.v === Settings.voice));
    vs.querySelectorAll("button").forEach((b) => (b.onclick = () => {
      stopAll(); Settings.voice = b.dataset.v; mark2();
      echoB.style.display = Settings.voice === "hafiz" ? "" : "none";
    }));
    mark2();
    view.querySelector(".controls").before(vs);
    echoB.style.display = Settings.voice === "hafiz" ? "" : "none";
  }
  wirePlayer(view, async (tok) => {
    const rec = Settings.voice === "family" ? await recordingUrl("s_" + s.n) : null;
    if (rec) return playUrl(rec, tok);
    if (s.n !== 1) { mark(0); if (!(await playHafiz(1, 1, tok))) return tok === playToken ? offline() : false; }
    for (let a = 1; a <= ayahs.length; a++) {
      if (tok !== playToken) return false;
      mark(a);
      for (let k = 0; k < (echo ? 3 : 1); k++) {
        if (!(await playHafiz(s.n, a, tok))) return tok === playToken ? offline() : false;
        if (echo) {
          const d = (Audio1.duration || 3) * 1000;
          view.classList.add("your-turn");
          await new Promise((r) => setTimeout(r, Math.min(15000, d * 1.2 + 600)));
          view.classList.remove("your-turn");
          if (tok !== playToken) return false;
        }
      }
    }
    return true;
  });
}

function offline() {
  toast("Ses açılamadı. İnternete bağlanın ya da Ebeveyn ekranından sesleri indirin / kaydedin.");
  return false;
}

async function duaPlayer(d, back, charId) {
  const view = await playerShell(d.name, back, d.color, d.emoji, teacherFor(d.id, charId));
  const text = d.arabic || (d.quran ? QURAN_EXTRA[d.quran] : QURAN_BESMELE);
  view.querySelector(".arabic").appendChild(h(`<div class="ayah dua-text" data-a="1">${text}</div>`));
  view.querySelector(".info").innerHTML = `<p><b>Okunuşu:</b> ${d.reading}</p><p><b>Anlamı:</b> ${d.meaning}</p>
    <p class="muted">Ses: ${recordedSet.has(d.id) ? "Sizin kaydınız" : d.hafiz ? "Hafız" : "Henüz kaydedilmedi — Ebeveyn ekranından kaydedin"}</p>`;
  wirePlayer(view, async (tok) => {
    view.querySelector(".ayah").classList.add("cur");
    const rec = await recordingUrl(d.id);
    if (rec) return playUrl(rec, tok);
    if (d.hafiz) {
      for (const [s, a] of d.hafiz) if (!(await playHafiz(s, a, tok))) return tok === playToken ? offline() : false;
      return true;
    }
    toast("Bu dua henüz kaydedilmedi. ⚙️ düğmesine 2 saniye basılı tutup kaydedebilirsiniz.");
    return false;
  });
}

function toArNum(n) { return String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]); }

/* ====================== Adab ====================== */
function adabList() {
  const app = screen("🌟 Adab", home);
  app.appendChild(h(`<h3 class="sec-title" style="--c:#a16207">🎬 Hikâyeler</h3>`));
  const sg = h(`<div class="tile-grid"></div>`);
  SCENES.forEach((sc) => {
    const t = h(`<button class="tile scene-tile" style="--c:${sc.color}"><span class="tile-emoji">${sc.emoji}</span><span class="tile-label">${sc.name}</span></button>`);
    t.onclick = () => scenePlayer(sc, adabList, null);
    sg.appendChild(t);
  });
  app.appendChild(sg);
  app.appendChild(h(`<h3 class="sec-title" style="--c:#db2777">🌟 Adab Kartları</h3>`));
  const grid = h(`<div class="tile-grid"></div>`);
  ADAB.forEach((a) => {
    const t = h(`<button class="tile" style="--c:${a.color}"><span class="tile-emoji">${a.emoji}</span><span class="tile-label">${a.name}</span></button>`);
    t.onclick = () => adabPlayer(a, adabList, null);
    grid.appendChild(t);
  });
  app.appendChild(grid);
}

async function adabPlayer(a, back, charId, startAt = 0) {
  const teacher = teacherFor(a.id, charId);
  const app = screen(a.name, back);
  const view = h(`<div class="adab" style="--c:${a.color}">
    <div class="adab-teacher"></div>
    <div class="adab-scene"></div>
    <div class="adab-card"><div class="adab-emoji"></div><div class="adab-text"></div><div class="adab-links"></div></div>
    <div class="adab-dots"></div>
    <div class="adab-nav"><button class="btn-round big prev">◀</button><button class="btn-round big again">🔊</button><button class="btn-round big next">▶</button></div>
  </div>`);
  app.appendChild(view);
  if (teacher) {
    const img = await imageUrl("card_" + teacher.id);
    view.querySelector(".adab-teacher").innerHTML = `<div class="mini-teacher" style="border-color:${teacher.color}">${charPic(teacher, img)}</div>`;
  }
  const sc = SCENES.find((x) => x.id === "o_" + a.id.slice(2));
  if (sc) {
    const sb = h(`<button class="link-btn" style="--c:${sc.color}">🎬 Hikâyesini oyna: ${esc(sc.name)}</button>`);
    sb.onclick = () => scenePlayer(sc, () => adabPlayer(a, back, charId), charId);
    view.querySelector(".adab-scene").appendChild(sb);
  }
  const dots = view.querySelector(".adab-dots");
  a.steps.forEach(() => dots.appendChild(h(`<i></i>`)));
  let i = startAt;

  const say = async () => {
    stopAll();
    const tok = playToken;
    view.classList.add("talking");
    const rec = await recordingUrl(`${a.id}_${i}`);
    if (rec) await playUrl(rec, tok); else await speak(fillName(a.steps[i].t), "tr", tok);
    if (tok === playToken) view.classList.remove("talking");
  };

  const show = () => {
    const s = a.steps[i];
    const card = view.querySelector(".adab-card");
    card.classList.remove("in"); void card.offsetWidth; card.classList.add("in");
    view.querySelector(".adab-emoji").textContent = s.e;
    view.querySelector(".adab-text").textContent = fillName(s.t);
    const links = view.querySelector(".adab-links");
    links.innerHTML = "";
    (s.links || []).forEach((id) => {
      const L = lessonInfo(id);
      const b = h(`<button class="link-btn" style="--c:${L.color}">${L.emoji} ${esc(L.name)} ▶</button>`);
      const step = i;
      b.onclick = () => openLesson(id, () => adabPlayer(a, back, charId, step), teacher && teacher.id);
      links.appendChild(b);
    });
    dots.querySelectorAll("i").forEach((d, k) => d.classList.toggle("on", k <= i));
    view.querySelector(".prev").style.visibility = i === 0 ? "hidden" : "visible";
    view.querySelector(".next").textContent = i === a.steps.length - 1 ? "⭐" : "▶";
    say();
  };

  view.querySelector(".prev").onclick = () => { if (i > 0) { i--; show(); } };
  view.querySelector(".again").onclick = say;
  view.querySelector(".next").onclick = () => {
    if (i < a.steps.length - 1) { i++; show(); return; }
    stopAll();
    playPraise("p_dinledi", playToken);
    celebrate(() => adabPlayer(a, back, charId), back);
  };
  show();
}

/* ====================== Elif Ba ====================== */
function elifBa(back = home) {
  const app = screen("ا ب ت", back);
  const grid = h(`<div class="letter-grid" dir="rtl"></div>`);
  const tapped = new Set();
  let rewarded = false;
  LETTERS.forEach((L, i) => {
    const b = h(`<button class="letter" style="--c:${LETTER_COLORS[i % LETTER_COLORS.length]}"><span>${L.ch}</span></button>`);
    b.onclick = async (e) => {
      b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
      burst(e.clientX, e.clientY);
      stopAll();
      const tok = playToken;
      const rec = await recordingUrl(L.id);
      if (rec) await playUrl(rec, tok);
      else await speak(L.ar, "ar", tok);
      tapped.add(i);
      if (tapped.size === LETTERS.length && !rewarded) {
        rewarded = true;
        confetti(); Settings.addStar();
        playPraise("p_super", playToken);
      }
    };
    grid.appendChild(b);
  });
  app.appendChild(grid);
}

/* ====================== Ebeveyn ekranı ====================== */
let mediaRec = null;

async function parentScreen() {
  await refreshRecorded();
  const app = screen("Ebeveyn Ayarları", home);
  const p = h(`<div class="parent"></div>`);
  app.appendChild(p);

  // İsim
  const nameBox = h(`<section><h2>Çocuğun adı</h2>
    <input class="name-in" value="${esc(Settings.name)}"><button class="pbtn save-name">Kaydet</button>
    <p class="muted">Teşviklerde kullanılır: "Aferin ${esc(Settings.name)}!"</p></section>`);
  nameBox.appendChild(voiceAdmin());
  nameBox.querySelector(".save-name").onclick = () => {
    const v = nameBox.querySelector(".name-in").value.trim();
    if (v) { Settings.name = v; toast("Kaydedildi"); parentScreen(); }
  };
  p.appendChild(nameBox);

  // Aile (hikâyelerdeki kişiler)
  const fam = h(`<section><h2>Aile (hikâyelerdeki kişiler)</h2><div class="fam"></div>
    <button class="pbtn save-fam">Kaydet</button></section>`);
  const fv = familyAll();
  for (const [k, label] of Object.entries(FAMILY_KINDS)) {
    fam.querySelector(".fam").appendChild(h(`<label class="prow"><span>${label}</span><input class="name-in" data-k="${k}" value="${esc(fv[k])}"></label>`));
  }
  fam.querySelector(".save-fam").onclick = () => {
    const o = {};
    fam.querySelectorAll("input").forEach((i) => (o[i.dataset.k] = i.value.trim() || DEFAULT_FAMILY[i.dataset.k]));
    localStorage.setItem("family", JSON.stringify(o));
    toast("Kaydedildi");
  };
  p.appendChild(fam);

  // Karakterler
  const chars = h(`<section><h2>Karakterler</h2>
    <p class="muted">Her karakterin resmini, boyama sayfalarını ve öğrettiği dersleri buradan ayarlayın. Renkli resim eklerseniz otomatik boyama sayfasına çevrilir.</p>
    <div class="char-admin"></div>
    <button class="pbtn add-char">+ Yeni karakter</button></section>`);
  const adminBox = chars.querySelector(".char-admin");
  const allArts = await userArts();
  for (const c of [...Chars.list(), GENERAL_ART]) adminBox.appendChild(await charAdmin(c, allArts.filter((a) => a.charId === c.id)));
  chars.querySelector(".add-char").onclick = () => {
    const name = prompt("Karakterin adı:");
    if (!name) return;
    const colors = ["#dc2626", "#2563eb", "#16a34a", "#9333ea", "#ea580c", "#0891b2", "#db2777"];
    Chars.add({ id: "c" + Date.now().toString(36), name: name.trim(), emoji: "⭐", color: colors[Chars.list().length % colors.length], lessons: ["d_besmele"] });
    parentScreen();
  };
  p.appendChild(chars);

  // Ses kayıtları
  const rec = h(`<section><h2>Ses kayıtları</h2>
    <p class="muted">● ile kaydı başlatın, ■ ile bitirin. Kayıt yoksa: teşvikleri ve selamları telefonun Türkçe sesi okur, sureleri hafız okur.</p></section>`);
  const groups = [
    ["Teşvik sözleri", PRAISES.map((x) => ({ id: x.id, label: fillName(x.text) }))],
    ["Karakter selamları", Chars.list().map((c) => ({ id: "g_" + c.id, label: `${c.name}: "Esselâmü aleyküm ${Settings.name}! Ben ${c.name}…"` }))],
    ...ROUTINES.map((r) => ["Rutin: " + r.name, r.steps.map((s, k) => ({ id: `${r.id}_${k}`, label: `${k + 1}. ${s.t}` }))]),
    ...ADAB.map((a) => ["Adab: " + a.name, a.steps.map((s, k) => ({ id: `${a.id}_${k}`, label: `${k + 1}. ${fillName(s.t)}` }))]),
    ["Dualar", DUAS.map((d) => ({ id: d.id, label: d.name + " — " + d.reading }))],
    ["Sureler", SURAHS.map((s) => ({ id: "s_" + s.n, label: s.name + " Suresi" }))],
    ["Elif Ba harfleri", LETTERS.map((l) => ({ id: l.id, label: l.ch + "  " + l.name }))],
  ];
  for (const [g, items] of groups) {
    const det = h(`<details><summary>${g}</summary></details>`);
    items.forEach((it) => det.appendChild(recRow(it)));
    rec.appendChild(det);
  }
  p.appendChild(rec);

  // İlahiler
  p.appendChild(ilahiAdmin());

  // Ekran süresi
  p.appendChild(screenTimeAdmin());

  // Hoca seçimi
  const rc = h(`<section><h2>🕌 Surelerdeki hoca sesi</h2>
    <p class="muted">Sureleri iki ses okuyabilir: sizin kaydınız ve hoca. Çocuk sure ekranında ikisi arasında seçer. Kayıtlar everyayah.com'un ücretsiz sunduğu kayıtlardır (yazılı bir lisans metni yoktur; kişisel kullanım içindir).</p>
    <div class="prow"><select class="mode rc-sel">${RECITERS.map((r) => `<option value="${r.id}" ${r.id === Settings.reciter ? "selected" : ""}>${r.name}</option>`).join("")}</select></div></section>`);
  rc.querySelector(".rc-sel").onchange = (e) => { Settings.reciter = e.target.value; urlCache.clear(); toast("Kaydedildi. İnternetsiz kullanım için sesleri yeniden indirin."); };
  p.appendChild(rc);

  // İnternetsiz
  const off = h(`<section><h2>İnternetsiz kullanım</h2>
    <p class="muted">Hafız seslerini telefona indirir (yaklaşık 10 MB). Bir kez yapmanız yeterli.</p>
    <button class="pbtn dl">Hafız seslerini indir</button> <span class="dl-status muted"></span></section>`);
  off.querySelector(".dl").onclick = async () => {
    const list = [[1, 1], ...SURAHS.flatMap((s) => QURAN[s.n].map((_, i) => [s.n, i + 1]))];
    const st = off.querySelector(".dl-status");
    let n = 0, fail = 0;
    for (const [s, a] of list) {
      if (!(await hafizBlobUrl(hafizUrl(s, a, Settings.reciter)))) fail++;
      st.textContent = `${++n} / ${list.length}`;
    }
    st.textContent = fail ? `Bitti, ${fail} dosya inmedi. Tekrar deneyin.` : "Tamamlandı ✓";
  };
  p.appendChild(off);

  // Yedek / paket
  const bk = h(`<section><h2>Yedek ve paket</h2>
    <p class="muted">"Yedek al" tüm karakterleri, resimleri ve ses kayıtlarını tek dosyaya kaydeder. Bilgisayarda hazırlanan karakter paketini de "Dosyadan yükle" ile ekleyebilirsiniz.</p>
    <button class="pbtn exp">Yedek al</button>
    <label class="pbtn">Dosyadan yükle<input type="file" accept=".json,application/json" hidden></label>
    <span class="bk-status muted"></span></section>`);
  bk.querySelector(".exp").onclick = exportBackup;
  bk.querySelector("input").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const st = bk.querySelector(".bk-status");
    try { await importPackage(JSON.parse(await f.text()), (m) => (st.textContent = m)); toast("Yüklendi ✓"); parentScreen(); }
    catch (err) { st.textContent = "Dosya okunamadı: " + err.message; }
  };
  p.appendChild(bk);

  p.appendChild(h(`<section><h2>Bilgi</h2><p class="muted">Sure metinleri Tanzil (Osmanî hat) kaynağındandır. Dua metinlerini kullanmadan önce kontrol etmenizi öneririz. Tüm resim ve kayıtlar yalnızca bu telefonda saklanır.</p>
    <button class="pbtn ghost reset-stars">Yıldızları sıfırla</button></section>`));
  p.querySelector(".reset-stars").onclick = () => { if (confirm("Yıldızlar sıfırlansın mı?")) { localStorage.setItem("stars", 0); updateStars(); } };
}

function voiceAdmin() {
  const box = h(`<div><h2 style="margin-top:14px">🔊 Konuşma sesi</h2>
    <p class="muted">Kaydı olmayan cümleleri telefonun Türkçe sesi okur. Erkek ses tercih edilir; telefonunuzda birden çok ses varsa buradan seçin. Listede erkek ses yoksa Android Ayarlar → Metin okuma (Google) → Türkçe sesler bölümünden erkek sesi indirebilirsiniz.</p>
    <div class="prow"><select class="mode v-sel"></select><button class="pbtn ghost v-test">▶ Dene</button></div>
    <div class="prow"><span>Ses kalınlığı</span><input class="v-pitch" type="range" min="0.6" max="1.2" step="0.05"></div></div>`);
  const sel = box.querySelector(".v-sel"), pitch = box.querySelector(".v-pitch");
  pitch.value = localStorage.getItem("voicePitch") || 0.8;
  const fill = () => {
    const vs = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith("tr"));
    const cur = pickVoice("tr");
    sel.innerHTML = vs.length ? vs.map((v) => `<option ${cur && v.name === cur.name ? "selected" : ""}>${esc(v.name)}</option>`).join("") : "<option>Türkçe ses bulunamadı</option>";
  };
  fill();
  try { speechSynthesis.addEventListener("voiceschanged", fill); } catch (e) {}
  sel.onchange = () => localStorage.setItem("voiceName_tr", sel.value);
  pitch.oninput = () => localStorage.setItem("voicePitch", pitch.value);
  box.querySelector(".v-test").onclick = () => { stopAll(); speak(fillName("Esselâmü aleyküm {ad}! Haydi birlikte öğrenelim."), "tr"); };
  return box;
}

async function charAdmin(c, arts) {
  const isGeneral = c.id === "genel";
  const url = isGeneral ? null : await imageUrl("card_" + c.id);
  const box = h(`<details class="char-box" style="--c:${c.color}">
    <summary><span class="mini">${charPic(c, url)}</span> ${esc(c.name)} <small class="muted">(${arts.length} boyama${isGeneral ? "" : ", " + (c.lessons || []).length + " ders"})</small></summary>
    <div class="cb-body"></div></details>`);
  const body = box.querySelector(".cb-body");

  if (!isGeneral) {
    const row = h(`<div class="prow"><a class="pbtn ghost" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(c.name)}">🔎 Resim ara</a><label class="pbtn">Karakter resmi seç<input type="file" accept="image/*" hidden></label>
      <button class="pbtn ghost rm-pic">Resmi kaldır</button>
      <button class="pbtn ghost rename">Adını değiştir</button>
      <button class="pbtn ghost del-char">Karakteri sil</button></div>`);
    row.querySelector("input").onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      await DB.set("images", "card_" + c.id, await toBlob(drawScaled(await loadImage(f), 900), "image/jpeg", 0.9));
      forgetImage("card_" + c.id); toast("Resim kaydedildi"); parentScreen();
    };
    row.querySelector(".rm-pic").onclick = async () => { await DB.del("images", "card_" + c.id); forgetImage("card_" + c.id); parentScreen(); };
    row.querySelector(".rename").onclick = () => { const n = prompt("Yeni ad:", c.name); if (n) { Chars.update(c.id, { name: n.trim() }); parentScreen(); } };
    row.querySelector(".del-char").onclick = async () => {
      if (!confirm(`"${c.name}" silinsin mi? Resmi ve boyamaları da silinir.`)) return;
      for (const a of arts) await DB.del("art", a.id);
      await DB.del("images", "card_" + c.id);
      Chars.remove(c.id); parentScreen();
    };
    body.appendChild(row);

    const les = h(`<div class="lessons"><b>Öğrettiği dersler:</b><div class="chips"></div></div>`);
    for (const id of ALL_LESSON_IDS) {
      const L = lessonInfo(id);
      const on = (c.lessons || []).includes(id);
      const chip = h(`<label class="chip ${on ? "on" : ""}"><input type="checkbox" ${on ? "checked" : ""}> ${L.emoji} ${L.name}</label>`);
      chip.querySelector("input").onchange = (e) => {
        const cur = Chars.get(c.id).lessons || [];
        const next = e.target.checked ? [...cur, id] : cur.filter((x) => x !== id);
        Chars.update(c.id, { lessons: next });
        chip.classList.toggle("on", e.target.checked);
      };
      les.querySelector(".chips").appendChild(chip);
    }
    body.appendChild(les);
  }

  const artBox = h(`<div><b>Boyama sayfaları:</b>
    <div class="prow"><a class="pbtn ghost" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent((isGeneral ? "cami" : c.name) + " boyama sayfası")}">🔎 Boyama sayfası ara</a><label class="pbtn">+ Galeriden ekle<input type="file" accept="image/*" multiple hidden></label>
    <select class="mode"><option value="auto">Otomatik (renkliyse çevir)</option><option value="convert">Her zaman çizgiye çevir</option><option value="keep">Olduğu gibi (zaten boyama sayfası)</option></select></div>
    <div class="art-admin"></div></div>`);
  artBox.querySelector("input").onchange = async (e) => {
    const mode = artBox.querySelector(".mode").value;
    const files = [...e.target.files];
    for (let i = 0; i < files.length; i++) {
      toast(`Hazırlanıyor ${i + 1}/${files.length}…`);
      await DB.set("art", "user_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6), await prepareArt(files[i], c.id, mode));
    }
    toast("Eklendi ✓"); parentScreen();
  };
  for (const a of arts) {
    const it = h(`<div class="art-item"><img src="${URL.createObjectURL(a.blob)}"><button class="pbtn ghost">Sil</button></div>`);
    it.querySelector("button").onclick = async () => { if (confirm("Bu boyama silinsin mi?")) { await DB.del("art", a.id); parentScreen(); } };
    artBox.querySelector(".art-admin").appendChild(it);
  }
  body.appendChild(artBox);
  return box;
}

function recRow(it) {
  const row = h(`<div class="prow rec-row"><span class="rlabel">${esc(it.label)}</span>
    <span class="rstat">${recordedSet.has(it.id) ? "✅" : "—"}</span>
    <button class="pbtn rec" aria-label="Kaydet">●</button>
    <button class="pbtn ghost listen" aria-label="Dinle">▶</button>
    <button class="pbtn ghost del" aria-label="Sil">🗑</button></div>`);
  const recB = row.querySelector(".rec");
  const setStat = () => (row.querySelector(".rstat").textContent = recordedSet.has(it.id) ? "✅" : "—");
  recB.onclick = async () => {
    if (mediaRec && mediaRec.state === "recording") {
      if (mediaRec._id === it.id) mediaRec.stop();
      return;
    }
    stopAll();
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { toast("Mikrofon izni verilmedi."); return; }
    const chunks = [];
    mediaRec = new MediaRecorder(stream);
    mediaRec._id = it.id;
    mediaRec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    mediaRec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      recB.textContent = "●"; recB.classList.remove("recording");
      const blob = new Blob(chunks, { type: mediaRec.mimeType || "audio/webm" });
      await DB.set("audio", it.id, blob);
      if (urlCache.has(it.id)) { URL.revokeObjectURL(urlCache.get(it.id)); urlCache.delete(it.id); }
      recordedSet.add(it.id); setStat();
      toast("Kaydedildi ✓");
    };
    mediaRec.start();
    recB.textContent = "■"; recB.classList.add("recording");
  };
  row.querySelector(".listen").onclick = async () => {
    stopAll();
    const u = await recordingUrl(it.id);
    if (u) playUrl(u, playToken); else toast("Henüz kayıt yok");
  };
  row.querySelector(".del").onclick = async () => {
    if (!recordedSet.has(it.id) || !confirm("Bu kayıt silinsin mi?")) return;
    await DB.del("audio", it.id); recordedSet.delete(it.id); urlCache.delete(it.id); setStat();
  };
  return row;
}

/* ====== Yedek / paket ====== */
const blobToDataUrl = (b) => new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
const dataUrlToBlob = async (u) => (await fetch(u)).blob();

async function exportBackup() {
  toast("Yedek hazırlanıyor…");
  const pack = { app: "cocuk-dua", version: 1, characters: Chars.list(), childName: Settings.name, family: familyAll(), ilahiler: Ilahi.list(), ilahiPlaylist: Ilahi.playlist, ilahiHidden: Ilahi.hidden(), images: {}, art: [], audio: {} };
  const ik = await DB.keys("images"), iv = await DB.all("images");
  for (let i = 0; i < ik.length; i++) pack.images[ik[i]] = await blobToDataUrl(iv[i]);
  for (const a of await userArts()) pack.art.push({ id: a.id, charId: a.charId, image: await blobToDataUrl(a.blob), ref: a.ref ? await blobToDataUrl(a.ref) : undefined, ready: true });
  const ak = await DB.keys("audio"), av = await DB.all("audio");
  for (let i = 0; i < ak.length; i++) pack.audio[ak[i]] = await blobToDataUrl(av[i]);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(pack)], { type: "application/json" }));
  a.download = `cocuk-dua-yedek-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
}

// Paket biçimi: { characters?, images?{key:dataUrl}, art?[{charId, image, ref?, ready?, mode?}], audio?{id:dataUrl} }
async function importPackage(pack, progress = () => {}) {
  if (!pack || pack.app !== "cocuk-dua") throw new Error("Bu dosya bu uygulamaya ait değil");
  if (Array.isArray(pack.characters)) {
    // Var olan karakterleri koru, yenilerini ekle; aynı id gelirse ad/resim/ders güncellenir
    const cur = Chars.list();
    for (const c of pack.characters) {
      const i = cur.findIndex((x) => x.id === c.id);
      if (i >= 0) cur[i] = { ...cur[i], ...c, lessons: c.lessons || cur[i].lessons };
      else cur.push({ emoji: "⭐", color: "#2563eb", lessons: ["d_besmele"], ...c });
    }
    Chars.save(cur);
  }
  if (pack.childName) Settings.name = pack.childName;
  if (Array.isArray(pack.ilahiler)) { const cur = Ilahi.list(); pack.ilahiler.forEach((x) => cur.some((y) => y.id === x.id) || cur.push(x)); Ilahi.save(cur); }
  if (pack.ilahiPlaylist) Ilahi.playlist = pack.ilahiPlaylist;
  if (Array.isArray(pack.ilahiHidden)) Ilahi.setHidden(pack.ilahiHidden);
  if (pack.family) localStorage.setItem("family", JSON.stringify({ ...familyAll(), ...pack.family }));
  for (const [k, v] of Object.entries(pack.images || {})) {
    await DB.set("images", k, await dataUrlToBlob(v)); forgetImage(k);
  }
  const arts = pack.art || [];
  for (let i = 0; i < arts.length; i++) {
    const a = arts[i];
    progress(`Boyama ${i + 1}/${arts.length} hazırlanıyor…`);
    const key = a.id || "user_" + Date.now() + "_" + i;
    if (a.ready) await DB.set("art", key, { blob: await dataUrlToBlob(a.image), ref: a.ref ? await dataUrlToBlob(a.ref) : undefined, charId: a.charId });
    else await DB.set("art", key, await prepareArt(await dataUrlToBlob(a.image), a.charId, a.mode || "auto"));
  }
  for (const [k, v] of Object.entries(pack.audio || {})) await DB.set("audio", k, await dataUrlToBlob(v));
  urlCache.clear();
  await refreshRecorded();
  progress("Tamamlandı ✓");
}

function toast(msg) {
  document.querySelectorAll(".toast").forEach((t) => t.remove());
  const t = h(`<div class="toast">${msg}</div>`);
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

/* ====================== Başlat ====================== */
// Kurulum linki: #kurulum=<base64 JSON {childName, family}>. "#" sonrası sunucuya gitmez.
function applySetupLink() {
  const m = location.hash.match(/kurulum=([^&]+)/);
  if (!m) return false;
  try {
    const json = decodeURIComponent(escape(atob(decodeURIComponent(m[1]).replace(/-/g, "+").replace(/_/g, "/"))));
    const o = JSON.parse(json);
    if (o.childName) Settings.name = o.childName;
    if (o.family) localStorage.setItem("family", JSON.stringify({ ...familyAll(), ...o.family }));
    localStorage.setItem("setupDone", "1");
  } catch (e) { console.warn("kurulum linki okunamadı", e); }
  history.replaceState(null, "", location.pathname + location.search);
  return true;
}
function firstRunSetup() {
  return new Promise((res) => {
    if (localStorage.getItem("setupDone") || localStorage.getItem("childName")) return res();
    const ov = h(`<div class="setup"><div class="setup-card"><div class="setup-icon">🌟</div>
      <h2>Hoş geldiniz!</h2><p>Uygulama çocuğunuza adıyla seslenecek. Çocuğunuzun adı nedir?</p>
      <input class="name-in setup-name" placeholder="Çocuğunuzun adı" autocomplete="off">
      <button class="pbtn setup-ok">Başla</button>
      <p class="muted">Aile adlarını (anne, baba, amca…) daha sonra ⚙️ Ebeveyn ekranından girebilirsiniz.</p></div></div>`);
    document.body.appendChild(ov);
    ov.querySelector(".setup-ok").onclick = () => {
      const v = ov.querySelector(".setup-name").value.trim();
      if (!v) return toast("Lütfen adı yazın");
      Settings.name = v; localStorage.setItem("setupDone", "1"); ov.remove(); res();
    };
  });
}

(async function init() {
  applySetupLink();
  if ("speechSynthesis" in window) speechSynthesis.getVoices();
  await refreshRecorded();
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  await firstRunSetup();
  home();
})();
