"use strict";
// Ek bölümler: Günlük rutin kartları, Uyku vakti modu, Ekran süresi sınırı, Namaz hikâyesi.

/* ====================== Ortak ses yardımcıları ====================== */
async function playSurahOnce(n, tok) {
  const rec = await recordingUrl("s_" + n);
  if (rec) return playUrl(rec, tok);
  if (n !== 1 && !(await playHafiz(1, 1, tok))) return false;
  for (let a = 1; a <= QURAN[n].length; a++) {
    if (tok !== playToken) return false;
    if (!(await playHafiz(n, a, tok))) return false;
  }
  return true;
}
async function playDuaOnce(d, tok) {
  const rec = await recordingUrl(d.id);
  if (rec) return playUrl(rec, tok);
  if (d.hafiz) {
    for (const [s, a] of d.hafiz) if (!(await playHafiz(s, a, tok))) return false;
    return true;
  }
  return false; // kaydı olmayan dua atlanır
}
const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));

/* ====================== Günlük rutin kartları ====================== */
const ROUTINES = [
  { id: "r_sabah", name: "Sabah", emoji: "☀️", color: "#f59e0b", steps: [
    { e: "☀️", t: "Uyanma duasını okudum", link: "d_uyanma" },
    { e: "🚽", t: "Tuvalete duayla girdim", link: "d_tuvalet_giris" },
    { e: "💦", t: "Abdest aldım", link: "a_abdest" },
    { e: "🪥", t: "Dişlerimi fırçaladım" },
    { e: "👕", t: "Sağdan başlayarak giyindim" },
    { e: "🍳", t: "Kahvaltıya Bismillah ile başladım", link: "d_besmele" },
    { e: "👋", t: "Aileme selam verdim", link: "d_selam" },
  ]},
  { id: "r_aksam", name: "Akşam", emoji: "🌙", color: "#4338ca", steps: [
    { e: "🧸", t: "Oyuncaklarımı topladım" },
    { e: "🪥", t: "Dişlerimi fırçaladım" },
    { e: "💦", t: "Abdest aldım", link: "a_abdest" },
    { e: "👕", t: "Geceliklerimi giydim" },
    { e: "🤗", t: "Aileme iyi geceler dedim" },
    { e: "👑", t: "Âyete'l-Kürsî okudum", link: "d_ayetelkursi" },
    { e: "😴", t: "Uyku duasını okudum", link: "d_uyku" },
  ]},
];

const today = () => new Date().toISOString().slice(0, 10);
function routineDone(rid) {
  try {
    const s = JSON.parse(localStorage.getItem("routine_" + rid)) || {};
    return s.date === today() ? s.done || [] : [];
  } catch (e) { return []; }
}
function setRoutineDone(rid, done) { localStorage.setItem("routine_" + rid, JSON.stringify({ date: today(), done })); }

function routineHome() {
  const app = screen("🗓️ Günlük Rutin", home);
  const grid = h(`<div class="tile-grid"></div>`);
  ROUTINES.forEach((r) => {
    const n = routineDone(r.id).length;
    const t = h(`<button class="tile" style="--c:${r.color}"><span class="tile-emoji">${r.emoji}</span><span class="tile-label">${r.name}</span><span class="tile-sub">${n}/${r.steps.length} ⭐</span></button>`);
    t.onclick = () => routineScreen(r);
    grid.appendChild(t);
  });
  app.appendChild(grid);
}

function routineScreen(r) {
  const app = screen(r.emoji + " " + r.name, routineHome);
  const list = h(`<div class="routine" style="--c:${r.color}"></div>`);
  app.appendChild(list);
  let done = routineDone(r.id);
  r.steps.forEach((s, i) => {
    const on = done.includes(i);
    const card = h(`<div class="rcard ${on ? "on" : ""}">
      <button class="rmain"><span class="re">${s.e}</span><span class="rt">${esc(fillName(s.t))}</span><span class="rc">${on ? "✅" : "⬜"}</span></button>
      ${s.link ? `<button class="rlink" aria-label="Dinle">▶</button>` : ""}</div>`);
    card.querySelector(".rmain").onclick = async (e) => {
      stopAll();
      const nowOn = !card.classList.contains("on");
      card.classList.toggle("on", nowOn);
      card.querySelector(".rc").textContent = nowOn ? "✅" : "⬜";
      done = nowOn ? [...new Set([...done, i])] : done.filter((x) => x !== i);
      setRoutineDone(r.id, done);
      if (nowOn) {
        burst(e.clientX, e.clientY);
        const rec = await recordingUrl(`${r.id}_${i}`);
        const tok = playToken;
        if (rec) await playUrl(rec, tok); else await speak(fillName(s.t), "tr", tok);
        if (done.length === r.steps.length && tok === playToken) {
          playPraise("p_super", playToken);
          celebrate(() => routineScreen(r), routineHome);
        }
      }
    };
    if (s.link) card.querySelector(".rlink").onclick = () => openLesson(s.link, () => routineScreen(r), null);
    list.appendChild(card);
  });
}

/* ====================== Uyku vakti modu ====================== */
async function sleepMode() {
  stopAll();
  const tok = playToken;
  const ov = h(`<div class="sleep-ov"><div class="moon">🌙</div><div class="sleep-txt">İyi geceler ${esc(Settings.name)}</div>
    <div class="stars-bg">${"✦ ".repeat(30)}</div><button class="sleep-close" aria-label="Kapat">✕</button></div>`);
  document.body.appendChild(ov);
  const txt = ov.querySelector(".sleep-txt");
  let closed = false;
  const close = () => { closed = true; stopAll(); ov.remove(); home(); };
  setupLongPress(ov.querySelector(".sleep-close"), close); // çocuk yanlışlıkla kapatmasın: 2 sn basılı tut
  const step = async (label, fn) => {
    if (closed || tok !== playToken) throw new Error("stop");
    txt.textContent = label;
    await fn();
    await sleepMs(900);
  };
  try {
    await step("İyi geceler " + Settings.name, () => speak(fillName("Haydi {ad}, uyku vakti. Gözlerini kapat, birlikte dinleyelim."), "tr", tok));
    await step("Âyete'l-Kürsî", () => playDuaOnce(DUAS.find((d) => d.id === "d_ayetelkursi"), tok));
    for (const n of [112, 113, 114]) await step(SURAHS.find((s) => s.n === n).name + " Suresi", () => playSurahOnce(n, tok));
    await step("Uyku Duası", async () => {
      if (!(await playDuaOnce(DUAS.find((d) => d.id === "d_uyku"), tok))) await speak("Bismikellâhümme emûtü ve ahyâ", "tr", tok);
    });
    await step("İyi geceler", () => speak(fillName("Allah'a emanet ol {ad}. İyi geceler, güzel rüyalar."), "tr", tok));
    txt.textContent = "💤";
    ov.classList.add("dim");
  } catch (e) {}
}

/* ====================== Ekran süresi sınırı ====================== */
const ScreenTime = {
  get limitMin() { return +(localStorage.getItem("screenLimit") || 0); },
  set limitMin(v) { localStorage.setItem("screenLimit", v); },
  used() { try { const s = JSON.parse(localStorage.getItem("screenUsed")) || {}; return s.date === today() ? s.sec : 0; } catch (e) { return 0; } },
  add(sec) { localStorage.setItem("screenUsed", JSON.stringify({ date: today(), sec: this.used() + sec })); },
  bonus(min) { localStorage.setItem("screenUsed", JSON.stringify({ date: today(), sec: Math.max(0, this.used() - min * 60) })); },
};
let _lockShown = false;
function screenTimeTick() {
  if (document.visibilityState !== "visible" || document.querySelector(".sleep-ov")) return;
  ScreenTime.add(10);
  const lim = ScreenTime.limitMin;
  if (lim && ScreenTime.used() >= lim * 60 && !_lockShown) showTimeUp();
}
function showTimeUp() {
  _lockShown = true;
  stopAll();
  const ov = h(`<div class="timeup"><div class="tu-emoji">🌳</div>
    <div class="tu-t">Aferin ${esc(Settings.name)}!<br>Bugün çok güzel öğrendin.</div>
    <div class="tu-s">Haydi şimdi öğrendiklerimizi gerçek hayatta yapalım!</div>
    <button class="pbtn ghost tu-p">Ebeveyn (2 sn basılı tut)</button></div>`);
  document.body.appendChild(ov);
  speak(fillName("Aferin {ad}! Bugün çok güzel öğrendin. Haydi şimdi öğrendiklerimizi gerçek hayatta yapalım!"), "tr", playToken);
  setupLongPress(ov.querySelector(".tu-p"), () => {
    const m = prompt("Kaç dakika daha? (0 = bugünlük kilitli kalsın)", "10");
    if (m === null) return;
    ScreenTime.bonus(+m || 0);
    if (+m > 0) { ov.remove(); _lockShown = false; }
  });
}
setInterval(screenTimeTick, 10000);

function screenTimeAdmin() {
  const opts = [0, 10, 15, 20, 30, 45, 60];
  const sec = h(`<section><h2>⏱️ Ekran süresi</h2>
    <p class="muted">Günlük süre dolunca uygulama nazikçe "Haydi şimdi gerçek hayatta yapalım!" der ve kilitlenir. Uyku modu süreye sayılmaz. Bugün kullanılan: ${Math.round(ScreenTime.used() / 60)} dk.</p>
    <div class="prow"><select class="mode st-sel">${opts.map((o) => `<option value="${o}" ${o === ScreenTime.limitMin ? "selected" : ""}>${o ? o + " dakika" : "Sınır yok"}</option>`).join("")}</select>
    <button class="pbtn ghost st-reset">Bugünü sıfırla</button></div></section>`);
  sec.querySelector(".st-sel").onchange = (e) => { ScreenTime.limitMin = +e.target.value; toast("Kaydedildi"); };
  sec.querySelector(".st-reset").onclick = () => { localStorage.removeItem("screenUsed"); toast("Sıfırlandı"); };
  return sec;
}

/* ====================== Namaz öğreniyorum hikâyesi ====================== */
SCENES.push({
  id: "o_namaz", name: "Babamla Namaz", emoji: "🧎", color: "#047857",
  recap: [
    ["💦", "Namazdan önce abdest alırız."],
    ["🕋", "Kıbleye döneriz."],
    ["🙌", "Allahu Ekber diyerek namaza başlarız."],
    ["🙇", "Rükûda Sübhâne rabbiye'l-azîm deriz."],
    ["🧎", "Secdede Sübhâne rabbiye'l-a'lâ deriz."],
    ["👋", "Sağa ve sola selam vererek bitiririz."],
  ],
  async run(S) {
    S.bg("salon");
    const dad = S.actor("dad", 34);
    const kid = S.actor("kid", 56);
    const rug1 = S.prop("🟩", 34, 0, 12), rug2 = S.prop("🟩", 56, 0, 9);
    await S.narrate("Öğle ezanı okundu. {dad} ile {ad} birlikte namaz kılacak.");
    await S.say(dad, "Haydi oğlum, namaz vakti! Önce ne yapmalıyız?");
    await S.choice("Namaza durmadan önce ne yaparız?", [
      { icon: "💦", text: "Abdest alırız", ok: true, fb: "Maşallah! Namazdan önce abdest alırız." },
      { icon: "🎮", text: "Oyun oynarız", ok: false, fb: "Namazdan önce abdest alırız." },
    ]);
    await S.choice("Namazda hangi yöne döneriz?", [
      { icon: "🕋", text: "Kıbleye, Kâbe'ye doğru", ok: true, fb: "Doğru! Bütün Müslümanlar Kâbe'ye doğru namaz kılar." },
      { icon: "📺", text: "Televizyona doğru", ok: false, fb: "Namazda kıbleye, yani Kâbe'ye doğru döneriz." },
    ]);
    await S.choice("Namaza nasıl başlarız?", [
      { icon: "🙌", text: "Allahu Ekber deriz", ok: true, fb: "Aferin! Ellerimizi kaldırıp Allahu Ekber diyerek başlarız." },
      { icon: "👋", text: "Merhaba deriz", ok: false, fb: "Namaza Allahu Ekber diyerek başlarız." },
    ]);
    S.action(dad, "waving", 900); S.action(kid, "waving", 900);
    await S.say(kid, "Allahu Ekber!");
    await S.narrate("Ayakta dururken Fatiha Suresi'ni okuruz.");
    await S.narrate("— İkinci bölüm —");
    const pose = S.prop("🙇", 45, 62, 10);
    dad.classList.add("bow"); kid.classList.add("bow");
    await S.narrate("Şimdi eğilip rükûya gittik.");
    await S.choice("Rükûda ne deriz?", [
      { icon: "🙇", text: "Sübhâne rabbiye'l-azîm", ok: true, fb: "Maşallah! Rükûda üç kere Sübhâne rabbiye'l-azîm deriz." },
      { icon: "🤐", text: "Hiçbir şey demeyiz", ok: false, fb: "Rükûda Sübhâne rabbiye'l-azîm deriz." },
    ]);
    await S.say(kid, "Sübhâne rabbiye'l-azîm.");
    dad.classList.remove("bow"); kid.classList.remove("bow");
    dad.classList.add("prostrate"); kid.classList.add("prostrate");
    pose.textContent = "🧎";
    await S.narrate("Sonra secdeye kapandık. Alnımızı yere koyduk.");
    await S.choice("Secdede ne deriz?", [
      { icon: "🧎", text: "Sübhâne rabbiye'l-a'lâ", ok: true, fb: "Aferin! Secdede üç kere Sübhâne rabbiye'l-a'lâ deriz." },
      { icon: "🙇", text: "Sübhâne rabbiye'l-azîm", ok: false, fb: "O rükûda söylenir. Secdede Sübhâne rabbiye'l-a'lâ deriz." },
    ]);
    await S.say(kid, "Sübhâne rabbiye'l-a'lâ.");
    dad.classList.remove("prostrate"); kid.classList.remove("prostrate");
    pose.textContent = "🤲";
    await S.narrate("Namazın sonunda oturduk.");
    await S.choice("Namazı nasıl bitiririz?", [
      { icon: "👋", text: "Sağa ve sola selam veririz", ok: true, fb: "Maşallah! Esselâmü aleyküm ve rahmetullâh diyerek sağa, sonra sola selam veririz." },
      { icon: "🏃", text: "Kalkıp koşarız", ok: false, fb: "Namazı sağa ve sola selam vererek bitiririz." },
    ]);
    kid.classList.add("flip");
    await S.say(kid, "Esselâmü aleyküm ve rahmetullâh.");
    kid.classList.remove("flip");
    await S.say(kid, "Esselâmü aleyküm ve rahmetullâh.");
    pose.remove(); rug1.remove(); rug2.remove();
    await S.say(dad, "Maşallah oğlum! Allah namazımızı kabul etsin.");
    await S.say(kid, "Âmin babacığım!");
  },
});
