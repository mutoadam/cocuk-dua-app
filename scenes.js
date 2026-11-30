"use strict";
// Etkileşimli hikâye sahneleri: animasyon akar, karar anında durur, çocuk seçer.
// Karakterler özgün çizimdir (yüzsüz, takkeli, sevimli tarz).

/* ====================== Çizimler ====================== */
const SKIN = "#f3d2b5";

function figureSVG(kind) {
  const shoe = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="6" fill="#374151"/>`;
  const blush = (y) => `<circle cx="36" cy="${y}" r="4.5" fill="#f9a8a8" opacity=".55"/><circle cx="64" cy="${y}" r="4.5" fill="#f9a8a8" opacity=".55"/>`;
  const KIDS = { kid: { shirt: "#7dd3fc", pants: "#6b4f3a" } };
  const GIRLS = { kiz1: { dress: "#6ee7b7", scarf: "#10b981" }, kiz2: { dress: "#f9a8d4", scarf: "#ec4899" }, kiz3: { dress: "#fde68a", scarf: "#f59e0b" } };
  const WOMEN = {
    mom: { robe: "#c4b5fd", hijab: "#f9a8d4" },
    teyze: { robe: "#99f6e4", hijab: "#0d9488" },
    babaanne: { robe: "#a8a29e", hijab: "#f5f5f4", cane: true },
    anneanne: { robe: "#93c5fd", hijab: "#e0e7ff", cane: true },
  };
  const MEN = {
    dad: { robe: "#e7d8bf", cap: "#fff", beard: "#5b3a24", legs: "#a8a29e" },
    amca: { robe: "#86efac", cap: "#d6d3d1", beard: "#3f2a1d", legs: "#78716c" },
    hoca: { robe: "#f8fafc", cap: "#fff", beard: "#9ca3af", legs: "#64748b" },
  };
  if (KIDS[kind]) {
    const { shirt, pants } = KIDS[kind];
    return `<svg viewBox="0 0 100 200" class="fig">
      <g class="leg leg-l"><rect x="36" y="138" width="12" height="48" rx="5" fill="${pants}"/>${shoe(40, 188)}</g>
      <g class="leg leg-r"><rect x="52" y="138" width="12" height="48" rx="5" fill="${pants}"/>${shoe(60, 188)}</g>
      <g class="arm arm-l"><rect x="20" y="92" width="11" height="42" rx="5" fill="${shirt}"/><circle cx="25.5" cy="136" r="6" fill="${SKIN}"/></g>
      <rect x="28" y="86" width="44" height="60" rx="14" fill="${shirt}"/>
      <g class="arm arm-r"><rect x="69" y="92" width="11" height="42" rx="5" fill="${shirt}"/><circle cx="74.5" cy="136" r="6" fill="${SKIN}"/></g>
      <g class="head"><circle cx="50" cy="56" r="30" fill="${SKIN}"/>${blush(66)}
        <path d="M20 48 Q22 22 50 22 Q78 22 80 48 Q50 40 20 48Z" fill="#fff" stroke="#d1d5db" stroke-width="1.5"/>
        <path d="M30 40 Q50 33 70 40" fill="none" stroke="#bae6fd" stroke-width="2" stroke-dasharray="3 3"/></g>
    </svg>`;
  }
  if (GIRLS[kind]) {
    const { dress, scarf } = GIRLS[kind];
    return `<svg viewBox="0 0 100 200" class="fig">
      <g class="leg leg-l"><rect x="38" y="150" width="10" height="36" rx="4" fill="#e5e7eb"/>${shoe(42, 188)}</g>
      <g class="leg leg-r"><rect x="52" y="150" width="10" height="36" rx="4" fill="#e5e7eb"/>${shoe(58, 188)}</g>
      <g class="arm arm-l"><rect x="19" y="94" width="11" height="42" rx="5" fill="${dress}"/><circle cx="24.5" cy="138" r="6" fill="${SKIN}"/></g>
      <path d="M32 86 Q27 125 20 166 L80 166 Q73 125 68 86 Z" fill="${dress}"/>
      <g class="arm arm-r"><rect x="70" y="94" width="11" height="42" rx="5" fill="${dress}"/><circle cx="75.5" cy="138" r="6" fill="${SKIN}"/></g>
      <g class="head"><path d="M17 56 Q17 18 50 18 Q83 18 83 56 Q87 86 74 94 L26 94 Q13 86 17 56Z" fill="${scarf}"/>
        <ellipse cx="50" cy="58" rx="21" ry="24" fill="${SKIN}"/>${blush(66)}</g>
    </svg>`;
  }
  const arms = (c) => `<g class="arm arm-l"><rect x="15" y="70" width="13" height="72" rx="6" fill="${c}"/><circle cx="21.5" cy="144" r="7" fill="${SKIN}"/></g>
      <g class="arm arm-r"><rect x="72" y="70" width="13" height="72" rx="6" fill="${c}"/><circle cx="78.5" cy="144" r="7" fill="${SKIN}"/></g>`;
  if (WOMEN[kind]) {
    const P = WOMEN[kind];
    return `<svg viewBox="0 0 100 240" class="fig">
      <g class="leg leg-l">${shoe(40, 232)}</g><g class="leg leg-r">${shoe(60, 232)}</g>
      <path d="M26 66 Q22 150 20 228 L80 228 Q78 150 74 66 Z" fill="${P.robe}"/>
      ${arms(P.robe)}
      ${P.cane ? `<path d="M80 146 L88 232" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><path d="M80 146 q-2 -10 -9 -6" fill="none" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>` : ""}
      <g class="head"><path d="M24 44 Q24 12 50 12 Q76 12 76 44 Q80 70 72 80 L28 80 Q20 70 24 44Z" fill="${P.hijab}" stroke="#0001"/>
        <ellipse cx="50" cy="42" rx="15" ry="18" fill="${SKIN}"/></g>
    </svg>`;
  }
  const P = MEN[kind];
  return `<svg viewBox="0 0 100 240" class="fig">
      <g class="leg leg-l"><rect x="36" y="170" width="12" height="56" rx="5" fill="${P.legs}"/>${shoe(40, 230)}</g>
      <g class="leg leg-r"><rect x="52" y="170" width="12" height="56" rx="5" fill="${P.legs}"/>${shoe(60, 230)}</g>
      <rect x="24" y="62" width="52" height="128" rx="16" fill="${P.robe}"/>
      ${arms(P.robe)}
      <g class="head"><circle cx="50" cy="38" r="22" fill="${SKIN}"/>
        <path d="M30 42 Q50 80 70 42 Q50 56 30 42Z" fill="${P.beard}"/>
        <path d="M28 33 Q30 12 50 12 Q70 12 72 33 Q50 27 28 33Z" fill="${P.cap}" stroke="#d1d5db" stroke-width="1.5"/></g>
    </svg>`;
}

const SMALL_FIGURES = ["kid", "kiz1"];
const MID_FIGURES = ["kiz2", "kiz3"]; // ablalar biraz daha uzun

const BACKGROUNDS = {
  room: `<svg viewBox="0 0 400 300" preserveAspectRatio="none" class="bgsvg">
    <defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fef3c7"/><stop offset="1" stop-color="#fde68a"/></linearGradient></defs>
    <rect width="400" height="300" fill="url(#wall)"/>
    <rect y="228" width="400" height="72" fill="#d6a77a"/><rect y="228" width="400" height="6" fill="#b7835a"/>
    <rect x="60" y="60" width="90" height="80" rx="6" fill="#bae6fd" stroke="#fff" stroke-width="8"/>
    <line x1="105" y1="60" x2="105" y2="140" stroke="#fff" stroke-width="6"/><circle cx="130" cy="82" r="9" fill="#fde047"/>
    <rect x="190" y="70" width="50" height="40" rx="4" fill="#fff" stroke="#a16207" stroke-width="4"/>
    <path d="M212 80 a10 10 0 1 0 9 15 a8 8 0 1 1 -9 -15z" fill="#16a34a"/>
    <ellipse cx="150" cy="262" rx="110" ry="18" fill="#dc2626" opacity=".55"/>
  </svg>`,
  salon: `<svg viewBox="0 0 400 300" preserveAspectRatio="none" class="bgsvg">
    <rect width="400" height="300" fill="#fdf2f8"/>
    <g opacity=".25" fill="#f9a8d4">${Array.from({ length: 8 }, (_, i) => `<circle cx="${25 + i * 50}" cy="30" r="6"/>`).join("")}</g>
    <rect y="228" width="400" height="72" fill="#c08457"/><rect y="228" width="400" height="6" fill="#9a6a44"/>
    <rect x="250" y="55" width="100" height="75" rx="6" fill="#bae6fd" stroke="#fff" stroke-width="8"/>
    <rect x="215" y="160" width="185" height="50" rx="14" fill="#9f1239" opacity=".85"/><rect x="215" y="195" width="185" height="33" rx="8" fill="#881337"/>
    <ellipse cx="170" cy="262" rx="150" ry="20" fill="#b45309" opacity=".45"/>
    <rect x="110" y="70" width="70" height="50" rx="4" fill="#fff" stroke="#a16207" stroke-width="4"/>
    <path d="M137 82 a12 12 0 1 0 11 18 a10 10 0 1 1 -11 -18z" fill="#16a34a"/>
  </svg>`,
  bedroom: `<svg viewBox="0 0 400 300" preserveAspectRatio="none" class="bgsvg">
    <rect width="400" height="300" fill="#e0f2fe"/>
    <rect y="228" width="400" height="72" fill="#d6a77a"/><rect y="228" width="400" height="6" fill="#b7835a"/>
    <rect x="40" y="55" width="80" height="70" rx="6" fill="#fef9c3" stroke="#fff" stroke-width="8"/><circle cx="95" cy="80" r="12" fill="#facc15"/>
    <rect x="226" y="150" width="14" height="80" rx="4" fill="#92400e"/>
    <rect x="236" y="182" width="160" height="34" rx="8" fill="#fde68a"/><rect x="236" y="214" width="160" height="16" fill="#b45309"/>
    <rect x="244" y="168" width="44" height="22" rx="10" fill="#fff"/>
    <rect x="150" y="190" width="40" height="38" rx="4" fill="#a16207"/>
  </svg>`,
  bedroomNight: `<svg viewBox="0 0 400 300" preserveAspectRatio="none" class="bgsvg">
    <rect width="400" height="300" fill="#312e81"/>
    <rect y="228" width="400" height="72" fill="#6b4f3a"/><rect y="228" width="400" height="6" fill="#57402f"/>
    <rect x="40" y="55" width="80" height="70" rx="6" fill="#1e1b4b" stroke="#c7d2fe" stroke-width="8"/>
    <path d="M92 70 a12 12 0 1 0 10 20 a9 9 0 1 1 -10 -20z" fill="#fde68a"/><circle cx="60" cy="75" r="2" fill="#fff"/><circle cx="70" cy="105" r="2" fill="#fff"/>
    <rect x="226" y="150" width="14" height="80" rx="4" fill="#78350f"/>
    <rect x="236" y="182" width="160" height="34" rx="8" fill="#a5b4fc"/><rect x="236" y="214" width="160" height="16" fill="#78350f"/>
    <rect x="244" y="168" width="44" height="22" rx="10" fill="#e0e7ff"/>
    <circle cx="170" cy="170" r="10" fill="#fde68a" opacity=".8"/><rect x="160" y="180" width="20" height="48" fill="#a16207"/>
  </svg>`,
  bathroom: `<svg viewBox="0 0 400 300" preserveAspectRatio="none" class="bgsvg">
    <rect width="400" height="300" fill="#f0f9ff"/>
    <g stroke="#bae6fd" opacity=".7"><line x1="0" y1="40" x2="400" y2="40"/><line x1="0" y1="80" x2="400" y2="80"/><line x1="0" y1="120" x2="400" y2="120"/><line x1="0" y1="160" x2="400" y2="160"/><line x1="0" y1="200" x2="400" y2="200"/><line x1="80" y1="0" x2="80" y2="228"/><line x1="160" y1="0" x2="160" y2="228"/><line x1="240" y1="0" x2="240" y2="228"/><line x1="320" y1="0" x2="320" y2="228"/></g>
    <rect y="228" width="400" height="72" fill="#e2e8f0"/><rect y="228" width="400" height="6" fill="#94a3b8"/>
    <rect x="20" y="70" width="70" height="70" rx="8" fill="#e0f2fe" stroke="#94a3b8" stroke-width="4"/>
    <rect x="10" y="150" width="90" height="78" fill="#fff" stroke="#94a3b8" stroke-width="3"/><rect x="22" y="150" width="66" height="14" rx="4" fill="#cbd5e1"/>
    <path d="M55 150 V128 H70 V134" fill="none" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
  </svg>`,
  street: `<svg viewBox="0 0 400 300" preserveAspectRatio="none" class="bgsvg">
    <rect width="400" height="300" fill="#bae6fd"/>
    <circle cx="350" cy="45" r="22" fill="#fde047"/>
    <rect x="10" y="60" width="90" height="170" fill="#fca5a5"/><rect x="110" y="90" width="80" height="140" fill="#fde68a"/><rect x="200" y="40" width="70" height="190" fill="#c4b5fd"/><rect x="280" y="100" width="110" height="130" fill="#86efac"/>
    <g fill="#fff" opacity=".8"><rect x="25" y="110" width="18" height="22" rx="3"/><rect x="60" y="150" width="18" height="22" rx="3"/><rect x="125" y="110" width="18" height="22" rx="3"/><rect x="155" y="150" width="18" height="22" rx="3"/><rect x="215" y="110" width="18" height="22" rx="3"/><rect x="240" y="150" width="18" height="22" rx="3"/><rect x="300" y="110" width="18" height="22" rx="3"/><rect x="345" y="150" width="18" height="22" rx="3"/></g>
    <rect y="228" width="400" height="30" fill="#d4d4d8"/><rect y="258" width="400" height="42" fill="#52525b"/>
    <g fill="#fff"><rect x="8" y="276" width="28" height="5"/><rect x="60" y="276" width="28" height="5"/><rect x="112" y="276" width="28" height="5"/><rect x="164" y="276" width="28" height="5"/><rect x="216" y="276" width="28" height="5"/><rect x="268" y="276" width="28" height="5"/><rect x="320" y="276" width="28" height="5"/><rect x="372" y="276" width="28" height="5"/></g>
  </svg>`,
  bus: `<svg viewBox="0 0 400 300" preserveAspectRatio="none" class="bgsvg">
    <rect width="400" height="300" fill="#fef3c7"/>
    <rect x="0" y="40" width="400" height="100" fill="#bae6fd"/>
    <g fill="#fef3c7"><rect x="75" y="40" width="12" height="100"/><rect x="160" y="40" width="12" height="100"/><rect x="245" y="40" width="12" height="100"/><rect x="330" y="40" width="12" height="100"/></g>
    <rect x="0" y="20" width="400" height="8" fill="#a1a1aa"/>
    <g fill="#facc15"><rect x="20" y="28" width="4" height="40"/><rect x="90" y="28" width="4" height="40"/><rect x="160" y="28" width="4" height="40"/><rect x="230" y="28" width="4" height="40"/><rect x="300" y="28" width="4" height="40"/><rect x="370" y="28" width="4" height="40"/></g>
    <rect y="228" width="400" height="72" fill="#71717a"/>
    <rect x="300" y="160" width="70" height="68" rx="10" fill="#2563eb"/><rect x="300" y="140" width="70" height="30" rx="8" fill="#1d4ed8"/>
  </svg>`,
  mosque: `<svg viewBox="0 0 400 300" preserveAspectRatio="none" class="bgsvg">
    <rect width="400" height="300" fill="#fffbeb"/>
    <path d="M160 228 V110 Q200 40 240 110 V228Z" fill="#fde68a" stroke="#d97706" stroke-width="5"/>
    <path d="M178 228 V125 Q200 82 222 125 V228Z" fill="#fef3c7"/>
    <g fill="#bae6fd" stroke="#d97706" stroke-width="3"><path d="M40 170 V110 Q70 70 100 110 V170Z"/><path d="M300 170 V110 Q330 70 360 110 V170Z"/></g>
    <line x1="200" y1="0" x2="200" y2="30" stroke="#a16207" stroke-width="2"/><ellipse cx="200" cy="38" rx="40" ry="10" fill="#fcd34d"/>
    <rect y="228" width="400" height="72" fill="#15803d"/>
    <g stroke="#166534" stroke-width="3"><line x1="50" y1="228" x2="50" y2="300"/><line x1="100" y1="228" x2="100" y2="300"/><line x1="150" y1="228" x2="150" y2="300"/><line x1="200" y1="228" x2="200" y2="300"/><line x1="250" y1="228" x2="250" y2="300"/><line x1="300" y1="228" x2="300" y2="300"/><line x1="350" y1="228" x2="350" y2="300"/></g>
  </svg>`,
  classroom: `<svg viewBox="0 0 400 300" preserveAspectRatio="none" class="bgsvg">
    <rect width="400" height="300" fill="#fefce8"/>
    <rect x="110" y="40" width="200" height="110" rx="6" fill="#166534" stroke="#a16207" stroke-width="8"/>
    <text x="210" y="108" text-anchor="middle" font-size="40" fill="#fff" font-family="serif">ا ب ت</text>
    <rect y="228" width="400" height="72" fill="#d6a77a"/>
    <rect x="330" y="60" width="50" height="50" rx="25" fill="#fff" stroke="#64748b" stroke-width="4"/><line x1="355" y1="85" x2="355" y2="70" stroke="#111" stroke-width="3"/><line x1="355" y1="85" x2="366" y2="85" stroke="#111" stroke-width="3"/>
  </svg>`,
  kitchen: `<svg viewBox="0 0 400 300" preserveAspectRatio="none" class="bgsvg">
    <rect width="400" height="300" fill="#ecfdf5"/>
    <g opacity=".35" stroke="#6ee7b7">${Array.from({ length: 10 }, (_, i) => `<line x1="${i * 40}" y1="0" x2="${i * 40}" y2="228"/>`).join("")}${Array.from({ length: 6 }, (_, i) => `<line x1="0" y1="${i * 40}" x2="400" y2="${i * 40}"/>`).join("")}</g>
    <rect y="228" width="400" height="72" fill="#cbd5e1"/><rect y="228" width="400" height="6" fill="#94a3b8"/>
    <rect x="10" y="150" width="90" height="78" fill="#f1f5f9" stroke="#94a3b8" stroke-width="3"/>
    <rect x="22" y="150" width="66" height="14" rx="4" fill="#cbd5e1"/>
    <path d="M55 150 V120 H72 V128" fill="none" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
    <rect x="300" y="50" width="70" height="60" rx="6" fill="#bae6fd" stroke="#fff" stroke-width="6"/>
  </svg>`,
};

/* ====================== Ses efektleri ====================== */
let _ac;
function sfx(name) {
  try {
    const a = _ac || (_ac = new (window.AudioContext || window.webkitAudioContext)());
    if (a.state === "suspended") a.resume();
    const tone = (f, t0, dur, type = "sine", vol = 0.25) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(vol, a.currentTime + t0);
      g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + t0 + dur);
      o.connect(g).connect(a.destination);
      o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05);
    };
    if (name === "knock") [0, 0.28, 0.56].forEach((t) => { tone(95, t, 0.12, "triangle", 0.6); tone(180, t, 0.05, "square", 0.08); });
    if (name === "ok") [523, 659, 784].forEach((f, i) => tone(f, i * 0.11, 0.25, "sine", 0.22));
    if (name === "no") tone(200, 0, 0.35, "triangle", 0.3);
    if (name === "water") for (let i = 0; i < 8; i++) tone(900 + Math.random() * 600, i * 0.09, 0.06, "sine", 0.06);
  } catch (e) {}
}

/* ====================== Sahne motoru ====================== */
class Abort extends Error {}

class Stage {
  constructor(root, stageEl, captionEl, choicesEl) {
    this.root = root; this.el = stageEl; this.cap = captionEl; this.ch = choicesEl;
    this.token = playToken; this.mistakes = 0;
  }
  check() { if (this.token !== playToken) throw new Abort(); }
  async wait(ms) { await new Promise((r) => setTimeout(r, ms)); this.check(); }
  bg(name) { this.el.insertAdjacentHTML("afterbegin", BACKGROUNDS[name]); }

  actor(kind, x, label) {
    const name = label || (FAMILY_KINDS[kind] ? familyName(kind) : "");
    const tag = name ? `<div class="ntag">${esc(fillName(name))}</div>` : "";
    const a = h(`<div class="actor ${SMALL_FIGURES.includes(kind) ? "small" : MID_FIGURES.includes(kind) ? "mid" : "big"}" style="left:${x}%">${figureSVG(kind)}${tag}</div>`);
    this.el.appendChild(a);
    return a;
  }
  prop(emoji, x, bottom, size) {
    const p = h(`<div class="prop" style="left:${x}%;bottom:${bottom}%;font-size:${size}cqw">${emoji}</div>`);
    this.el.appendChild(p);
    return p;
  }
  table(x) {
    const t = h(`<div class="table" style="left:${x}%"><svg viewBox="0 0 120 70"><rect x="0" y="0" width="120" height="12" rx="4" fill="#a16207"/><rect x="10" y="12" width="10" height="58" fill="#854d0e"/><rect x="100" y="12" width="10" height="58" fill="#854d0e"/></svg></div>`);
    this.el.appendChild(t);
    return t;
  }
  door(x) {
    const d = h(`<div class="door" style="left:${x}%"><div class="door-frame"></div><div class="door-panel"><i class="knob"></i></div></div>`);
    this.el.appendChild(d);
    return d;
  }
  async knock(door) { sfx("knock"); door.classList.remove("knocking"); void door.offsetWidth; door.classList.add("knocking"); }
  async openDoor(door) { door.classList.add("open"); await this.wait(700); }

  async walk(actor, x, msPerPct = 28) {
    this.check();
    const cur = parseFloat(actor.style.left);
    const ms = Math.max(400, Math.abs(x - cur) * msPerPct);
    actor.classList.toggle("flip", x < cur);
    actor.classList.add("walking");
    actor.style.transition = `left ${ms}ms linear`;
    actor.style.left = x + "%";
    await this.wait(ms);
    actor.classList.remove("walking");
  }

  async speakText(text) {
    const t = fillName(text);
    const rec = await recordingUrl(txId(text));
    if (rec) await playUrl(rec, this.token);
    else await Promise.all([speak(t, "tr", this.token), new Promise((r) => setTimeout(r, 700 + t.length * 45))]);
    this.check();
  }
  async narrate(text) {
    this.cap.textContent = fillName(text);
    this.cap.classList.add("show");
    await this.speakText(text);
  }
  async say(actor, text) {
    const b = h(`<div class="sbubble">${esc(fillName(text))}</div>`);
    const left = parseFloat(actor.style.left);
    b.style.left = Math.min(78, Math.max(22, left)) + "%";
    b.style.bottom = actor.classList.contains("big") ? "82%" : actor.classList.contains("mid") ? "70%" : "62%";
    this.el.appendChild(b);
    actor.classList.add("talking");
    try { await this.speakText(text); }
    finally { actor.classList.remove("talking"); b.remove(); }
  }
  lieDown(actor, x = 79) { actor.style.transition = "none"; actor.style.left = x + "%"; actor.classList.add("lying"); }
  getUp(actor) { actor.classList.remove("lying"); }
  blanket(x = 84) { const b = h(`<div class="blanket" style="left:${x}%"></div>`); this.el.appendChild(b); return b; }
  // Hikâye sonu: "Bugün neler öğrendik?" özeti
  async finale(items) {
    this.check();
    this.cap.classList.remove("show");
    this.ch.innerHTML = `<div class="recap"><div class="rt">⭐ Bugün neler öğrendik?</div></div>`;
    this.ch.classList.add("show");
    const box = this.ch.querySelector(".recap");
    await this.speakText("Bugün neler öğrendik?");
    for (const [icon, text] of items) {
      box.appendChild(h(`<div class="ri"><span>${icon}</span>${esc(fillName(text))}</div>`));
      await this.speakText(text);
    }
    await this.wait(500);
  }
  async action(actor, cls, ms = 1200) { actor.classList.add(cls); await this.wait(ms); actor.classList.remove(cls); }

  // Seçim: doğru seçilene kadar bekler. Seçenek sırası her seferinde karışır.
  async choice(question, options) {
    this.check();
    const opts = [...options].sort(() => Math.random() - 0.5);
    this.ch.innerHTML = `<div class="q">${esc(fillName(question))}</div>`;
    const grid = h(`<div class="opts"></div>`);
    const btns = opts.map((o) => {
      const b = h(`<button class="opt"><span class="oi">${o.icon}</span><span class="ot">${esc(fillName(o.text))}</span></button>`);
      grid.appendChild(b);
      return b;
    });
    this.ch.appendChild(grid);
    this.ch.classList.add("show");

    let answered = null;
    const picked = new Promise((resolve) => {
      btns.forEach((b, i) => (b.onclick = () => resolve(i)));
      this._resolvePick = resolve;
    });
    // Soruyu ve seçenekleri sesli oku (çocuk okuma bilmiyor)
    (async () => {
      try {
        await this.speakText(question);
        for (let i = 0; i < btns.length && answered === null; i++) {
          btns[i].classList.add("reading");
          await this.speakText(opts[i].text);
          btns[i].classList.remove("reading");
        }
      } catch (e) {}
    })();

    let wrongs = 0;
    for (;;) {
      const i = await (answered === null ? picked : new Promise((r) => btns.forEach((b, k) => (b.onclick = () => r(k)))));
      answered = i;
      stopAllSpeechOnly();
      this.check();
      btns.forEach((b) => b.classList.remove("reading"));
      const o = opts[i];
      if (o.ok) {
        sfx("ok");
        btns[i].classList.add("right");
        const r = btns[i].getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2);
        await this.speakText(o.fb);
        this.ch.classList.remove("show");
        return wrongs === 0;
      }
      wrongs++; this.mistakes++;
      sfx("no");
      btns[i].classList.add("wrong");
      btns[i].disabled = true;
      await this.speakText(o.fb);
      await this.speakText("Haydi tekrar seçelim.");
    }
  }
}

function stopAllSpeechOnly() { try { speechSynthesis.cancel(); } catch (e) {} }

/* ====================== Hikâyeler ====================== */
const SCENES = [
  { id: "o_kapi", name: "Kapı Çalındı!", emoji: "🚪", color: "#a16207", async run(S) {
    S.bg("room");
    const door = S.door(80);
    S.prop("🧸", 14, 9, 9);
    const kid = S.actor("kid", 24);
    const dad = S.actor("dad", -20);
    await S.narrate("{ad} evde oyuncaklarıyla oynuyordu.");
    S.knock(door);
    await S.narrate("Tak tak tak! Kapı çalındı.");
    await S.walk(kid, 62);
    await S.say(kid, "Kapı çalınıyor!");
    await S.choice("Kapı çalındı. Ne yapalım?", [
      { icon: "🚪", text: "Hemen kapıyı açalım", ok: false, fb: "Hayır! Kapıyı kendimiz hiç açmayız. Dışarıda tanımadığımız biri olabilir." },
      { icon: "🙋", text: "Babamızı çağıralım", ok: true, fb: "Aferin {ad}! Kapı çalınınca hemen büyüğümüzü çağırırız." },
    ]);
    await S.say(kid, "Babacığım! Kapı çalınıyor!");
    await Promise.all([S.walk(kid, 34), S.walk(dad, 56)]);
    await S.say(dad, "Aferin oğlum, beni çağırdın. Kapıyı biz büyükler açarız.");
    await S.choice("Babamız kapıyı açmadan önce ne der?", [
      { icon: "❓", text: "Kim o?", ok: true, fb: "Evet! Önce kim olduğunu sorarız." },
      { icon: "🤐", text: "Hiçbir şey demez, açar", ok: false, fb: "Kapıyı açmadan önce mutlaka kim olduğunu sorarız." },
    ]);
    await S.walk(dad, 66);
    await S.say(dad, "Kim o?");
    S.knock(door);
    await S.narrate("Dışarıdan bir ses: Benim, {amca}!");
    await S.narrate("{amca} ben demedi, adını söyledi. Biz de kapıda adımızı söyleriz.");
    await S.openDoor(door);
    await S.walk(dad, 54);
    const amca = S.actor("amca", 92);
    await S.walk(amca, 78, 40);
    await S.say(amca, "Esselâmü aleyküm!");
    await S.choice("{amca} selam verdi. Biz ne deriz?", [
      { icon: "👋", text: "Ve aleykümüsselâm", ok: true, fb: "Maşallah! Selam verilince güzelce cevap veririz." },
      { icon: "🙈", text: "Hiçbir şey demeyiz", ok: false, fb: "Bize selam verilince mutlaka cevap veririz." },
    ]);
    S.action(kid, "waving", 1500);
    await S.say(kid, "Ve aleykümüsselâm {amca}!");
    await S.say(amca, "Maşallah {ad}, ne kadar edepli bir çocuksun!");
  }},

  { id: "o_yemek", name: "Yemek Hazır!", emoji: "🍲", color: "#c2410c", async run(S) {
    S.bg("kitchen");
    S.table(56);
    const bowl = S.prop("🍲", 62, 27, 8);
    S.prop("🥖", 72, 27, 7);
    const mom = S.actor("mom", 89);
    const nine = S.actor("anneanne", 76);
    const kid = S.actor("kid", 34);
    await S.narrate("Annemiz çok güzel bir çorba yaptı.");
    await S.say(mom, "Haydi {ad}, yemek hazır!");
    await S.walk(kid, 48);
    await S.choice("Yemekten önce ne yaparız?", [
      { icon: "🧼", text: "Ellerimizi yıkarız", ok: true, fb: "Aferin! Önce ellerimizi sabunla yıkarız." },
      { icon: "🍲", text: "Hemen yemeğe başlarız", ok: false, fb: "Önce ellerimizi yıkamalıyız. Ellerimizde mikrop olabilir." },
    ]);
    await S.walk(kid, 14);
    sfx("water");
    const drops = S.prop("💧", 14, 50, 6);
    drops.classList.add("drip");
    await S.say(kid, "Şırıl şırıl! Ellerimi sabunla yıkıyorum.");
    drops.remove();
    await S.walk(kid, 48);
    await S.choice("Yemeğe başlarken ne deriz?", [
      { icon: "✨", text: "Bismillah", ok: true, fb: "Evet! Yemeğe Bismillah diyerek başlarız." },
      { icon: "🤐", text: "Hiçbir şey demeyiz", ok: false, fb: "Yemeğe başlarken Bismillah demeyi unutmayız." },
    ]);
    await S.say(kid, "Bismillâhirrahmânirrahîm.");
    await S.choice("Hangi elimizle yeriz?", [
      { icon: "🫱", text: "Sağ elimizle", ok: true, fb: "Doğru! Sağ elimizle yer, sağ elimizle içeriz." },
      { icon: "🫲", text: "Sol elimizle", ok: false, fb: "Yemeği sağ elimizle yeriz." },
    ]);
    await S.action(kid, "eating", 1800);
    bowl.textContent = "🥣";
    await S.narrate("Mmm! Çorba çok lezzetliydi. Tabak bomboş!");
    await S.choice("Yemek bitti. Ne deriz?", [
      { icon: "🙏", text: "Elhamdülillah", ok: true, fb: "Maşallah! Yemek bitince Allah'a şükreder, Elhamdülillah deriz." },
      { icon: "🏃", text: "Hemen kalkıp gideriz", ok: false, fb: "Önce Allah'a şükreder, Elhamdülillah deriz." },
    ]);
    await S.say(kid, "Elhamdülillah!");
    await S.choice("Yemeği hazırlayan annemize ne deriz?", [
      { icon: "💐", text: "Ellerine sağlık anneciğim", ok: true, fb: "Ne güzel! Annemize teşekkür ederiz." },
      { icon: "😶", text: "Hiçbir şey demeyiz", ok: false, fb: "Bize yemek yapan annemize teşekkür ederiz." },
    ]);
    await S.say(kid, "Ellerine sağlık anneciğim!");
    await S.say(mom, "Afiyet olsun {ad}, maşallah sana!");
    await S.say(nine, "Maşallah {ad}! Sofra adabını ne güzel biliyorsun.");
  }},
  { id: "o_misafir", name: "Babaanneye Misafirlik", emoji: "🏡", color: "#db2777", async run(S) {
    S.bg("salon");
    const nine = S.actor("babaanne", 75);
    const teyze = S.actor("teyze", 89);
    const kiz2 = S.actor("kiz2", 58);
    const araba = S.prop("🚗", 50, 5, 7);
    const dad = S.actor("dad", -24);
    const kid = S.actor("kid", -10);
    await S.narrate("{ad} babasıyla {babaanne}ye misafirliğe geldi.");
    await Promise.all([S.walk(dad, 14), S.walk(kid, 28)]);
    await S.choice("İçeri girince ilk ne yaparız?", [
      { icon: "👋", text: "Güler yüzle selam veririz", ok: true, fb: "Aferin! Yeni gelen önce selam verir." },
      { icon: "🏃", text: "Koşup oyuncaklara gideriz", ok: false, fb: "Önce evdekilere güler yüzle selam veririz." },
    ]);
    S.action(kid, "waving", 1500);
    await S.say(kid, "Esselâmü aleyküm!");
    await S.say(nine, "Ve aleykümüsselâm yavrum, hoş geldin!");
    await S.walk(kid, 62);
    await S.choice("{babaanne}nin yanına geldik. Ne yaparız?", [
      { icon: "🤗", text: "Elini öper, nasılsınız deriz", ok: true, fb: "Maşallah! Büyüklerimizin elini öper, hatırlarını sorarız." },
      { icon: "🙈", text: "Hiç bakmadan oyuna gideriz", ok: false, fb: "Önce büyüklerimizin hatırını sorarız." },
    ]);
    await S.say(kid, "Nasılsınız {babaanne}ciğim?");
    await S.say(nine, "Elhamdülillah iyiyim, sen nasılsın {ad}?");
    await S.say(kid, "Elhamdülillah iyiyim!");
    await S.walk(dad, -24);
    await S.walk(kid, 42);
    await S.say(kiz2, "Bak {ad}, benim bir arabam var!");
    await S.choice("{kiz2}nın arabasıyla oynamak istiyoruz. Ne yaparız?", [
      { icon: "🙏", text: "Oynayabilir miyim diye sorarız", ok: true, fb: "Çok güzel! Arkadaşımızın oyuncağını izin alarak oynarız." },
      { icon: "✋", text: "Elinden alırız", ok: false, fb: "Arkadaşımızın oyuncağını izinsiz almayız. Önce sorarız." },
    ]);
    await S.say(kid, "{kiz2}, arabanla oynayabilir miyim?");
    await S.say(kiz2, "Tabii canım, sorduğun için aferin! Birlikte oynayalım.");
    const kiz3 = S.actor("kiz3", -10);
    await S.walk(kiz3, 25);
    await S.say(kiz3, "Ben de oynayabilir miyim?");
    await S.choice("{kiz3} da oynamak istiyor. Ne yaparız?", [
      { icon: "🤝", text: "Paylaşırız", ok: true, fb: "Aferin! Allah paylaşanları çok sever." },
      { icon: "🙅", text: "Vermeyiz", ok: false, fb: "Oyuncaklarımızı paylaşırız. Allah paylaşanları sever." },
    ]);
    await S.say(kid, "Gel {kiz3}, hep birlikte oynayalım!");
    await S.say(kiz3, "Ne kadar paylaşımcısın {ad}, maşallah!");
    const kiz1 = S.actor("kiz1", -10);
    await S.walk(kiz1, 8);
    await S.say(kiz1, "Buzdolabında dondurma var, hadi açalım!");
    await S.choice("{kiz1} buzdolabını açalım diyor. Ne yaparız?", [
      { icon: "🙋", text: "Önce {teyze}ye sorarız", ok: true, fb: "Maşallah! Gittiğimiz evde izinsiz buzdolabını açmayız." },
      { icon: "🧊", text: "Hemen açarız", ok: false, fb: "Misafirlikte buzdolabını izinsiz açmayız. Önce sorarız." },
    ]);
    await S.say(kid, "{teyze}, dondurma yiyebilir miyiz?");
    await S.say(teyze, "Sorduğunuz için aferin size! Buyurun, dondurmalar benden.");
    [10, 22, 40, 58].forEach((x) => S.prop("🍦", x, 46, 5));
    await S.wait(1200);
    await S.walk(dad, 8);
    await S.say(dad, "{ad}, eve gitme vakti geldi.");
    await S.choice("{kiz2}nın arabası çok güzel. Giderken ne yaparız?", [
      { icon: "🧺", text: "Yerine bırakırız", ok: true, fb: "Aferin! Oyuncakları aldığımız yere bırakırız, yanımızda götürmeyiz." },
      { icon: "🎒", text: "Çantamıza koyarız", ok: false, fb: "Başkasının oyuncağını yanımızda götürmeyiz." },
    ]);
    araba.style.transition = "left .8s"; araba.style.left = "50%";
    await S.choice("Kapıdan çıkarken ne deriz?", [
      { icon: "👋", text: "Allah'a ısmarladık", ok: true, fb: "Evet! Çıkarken selam verip Allah'a ısmarladık deriz." },
      { icon: "😶", text: "Hiçbir şey demeyiz", ok: false, fb: "Giderken evdekilere güzelce veda ederiz." },
    ]);
    S.action(kid, "waving", 1500);
    await S.say(kid, "Allah'a ısmarladık {babaanne}ciğim!");
    await S.say(nine, "Güle güle {ad}, Allah'a emanet ol!");
  }},
];

async function scenePlayer(sc, back, charId) {
  const app = screen(sc.name, back);
  const teacher = teacherFor(sc.id, charId);
  const view = h(`<div class="scene-wrap">
    <div class="stage"></div>
    <div class="caption"></div>
    <div class="choices"></div>
    <div class="scene-start"><button class="btn-round big start">▶</button></div>
  </div>`);
  app.appendChild(view);
  const stageEl = view.querySelector(".stage");
  if (teacher) {
    const img = await imageUrl("card_" + teacher.id);
    stageEl.insertAdjacentHTML("beforeend", `<div class="scene-teacher" style="border-color:${teacher.color}">${charPic(teacher, img)}</div>`);
  }
  // Tarayıcılar sesi ancak bir dokunuştan sonra açar: başlat düğmesi
  view.querySelector(".start").onclick = async () => {
    view.querySelector(".scene-start").remove();
    stopAll();
    const S = new Stage(view, stageEl, view.querySelector(".caption"), view.querySelector(".choices"));
    try {
      await sc.run(S);
      if (sc.recap) await S.finale(sc.recap);
      S.check();
      playPraise("p_hikaye", playToken);
      celebrate(() => scenePlayer(sc, back, charId), back);
    } catch (e) {
      if (!(e instanceof Abort)) console.error(e);
    }
  };
}
