"use strict";
// İlahiler bölümü. Videolar indirilmez: YouTube'un kendi oynatıcısıyla (izinli gömme) çalınır.
// "Klasör" = ebeveynin YouTube'daki oynatma listesi. Uygulama listeyi kendisi çeker, liste değiştikçe güncellenir.
// API anahtarı gerekmez: video listesi YouTube oynatıcısından, adları oEmbed'den alınır.
// Video üstü kapalıdır; çocuk YouTube'a geçemez, yalnızca büyük düğmeleri kullanır.

const ILAHI_SUGGESTIONS = [
  "Kâbe'de Hacılar Hu Der Allah", "İslam'ın Şartı Beştir", "Ben Bir Küçük Müslümanım",
  "Allah'ım Sen Büyüksün", "Peygamberimin Adı Muhammed", "Ramazan Geldi Hoş Geldi",
];
const ILAHI_COLORS = ["#16a34a", "#2563eb", "#db2777", "#ea580c", "#7c3aed", "#0891b2", "#ca8a04"];
const PLAYLIST_REFRESH_MS = 6 * 60 * 60 * 1000; // 6 saatte bir kendiliğinden güncelle

const Ilahi = {
  // Tek tek eklenenler (link ya da kendi sesimizle)
  list() { try { return JSON.parse(localStorage.getItem("ilahiler")) || []; } catch (e) { return []; } },
  save(l) { localStorage.setItem("ilahiler", JSON.stringify(l)); },
  // YouTube oynatma listesi (klasör)
  get playlist() { return localStorage.getItem("ilahiPlaylist") || ""; },
  set playlist(v) { localStorage.setItem("ilahiPlaylist", v); },
  cache() { try { return JSON.parse(localStorage.getItem("ilahiCache")) || { items: [], at: 0 }; } catch (e) { return { items: [], at: 0 }; } },
  saveCache(items) { localStorage.setItem("ilahiCache", JSON.stringify({ items, at: Date.now(), list: this.playlist })); },
  hidden() { try { return JSON.parse(localStorage.getItem("ilahiHidden")) || []; } catch (e) { return []; } },
  setHidden(l) { localStorage.setItem("ilahiHidden", JSON.stringify(l)); },
  // Çocuğun gördüğü tam liste: önce klasördekiler, sonra tek tek eklenenler
  all() {
    const c = this.cache();
    const hid = this.hidden();
    const fromList = c.list === this.playlist ? c.items.filter((x) => !hid.includes(x.videoId)).map((x) => ({ id: "yt_" + x.videoId, title: x.title, videoId: x.videoId, fromList: true })) : [];
    return [...fromList, ...this.list()];
  },
};

function youtubeId(text) {
  const s = String(text).trim();
  const m = s.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{11}$/.test(s) ? s : null;
}

function playlistId(text) {
  const s = String(text).trim();
  const m = s.match(/[?&]list=([A-Za-z0-9_-]{10,})/);
  if (m) return m[1];
  return /^(PL|OL|UU|FL)[A-Za-z0-9_-]{10,}$/.test(s) ? s : null;
}

let _ytReady;
function loadYouTubeApi() {
  if (_ytReady) return _ytReady;
  _ytReady = new Promise((res, rej) => {
    if (window.YT && window.YT.Player) return res();
    window.onYouTubeIframeAPIReady = () => res();
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => { _ytReady = null; rej(new Error("YouTube açılamadı")); };
    document.head.appendChild(s);
  });
  return _ytReady;
}

// Oynatma listesindeki video kimliklerini görünmez bir oynatıcıyla alır (anahtarsız)
async function fetchPlaylistIds(listId) {
  await loadYouTubeApi();
  return new Promise((resolve, reject) => {
    const box = document.createElement("div");
    box.style.cssText = "position:fixed;left:-9999px;top:0;width:320px;height:180px;";
    const slot = document.createElement("div");
    box.appendChild(slot);
    document.body.appendChild(box);
    let done = false, p;
    const finish = (v, err) => {
      if (done) return;
      done = true;
      try { p && p.destroy(); } catch (e) {}
      box.remove();
      err ? reject(err) : resolve(v);
    };
    p = new YT.Player(slot, {
      host: "https://www.youtube-nocookie.com",
      playerVars: { listType: "playlist", list: listId, controls: 0, mute: 1 },
      events: {
        onReady: () => {
          const tryGet = (n) => {
            const ids = p.getPlaylist && p.getPlaylist();
            if (ids && ids.length) finish(ids);
            else if (n > 0) setTimeout(() => tryGet(n - 1), 500);
            else finish(null, new Error("Liste boş ya da gizli. Listeyi 'Herkese açık' veya 'Liste dışı' yapın."));
          };
          tryGet(24);
        },
        onError: () => finish(null, new Error("Liste açılamadı. Linki ve listenin gizlilik ayarını kontrol edin.")),
      },
    });
    setTimeout(() => finish(null, new Error("YouTube cevap vermedi. İnterneti kontrol edin.")), 25000);
  });
}

async function videoTitle(id) {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent("https://www.youtube.com/watch?v=" + id)}&format=json`);
    if (r.ok) return (await r.json()).title;
  } catch (e) {}
  return null;
}

let _refreshing = null;
async function refreshPlaylist() {
  const list = Ilahi.playlist;
  if (!list) return null;
  if (_refreshing) return _refreshing;
  _refreshing = (async () => {
    try {
      const ids = await fetchPlaylistIds(list);
      const old = Object.fromEntries(Ilahi.cache().items.map((x) => [x.videoId, x.title]));
      const items = [];
      for (let i = 0; i < ids.length; i += 6) {
        const part = await Promise.all(ids.slice(i, i + 6).map(async (id, k) => ({ videoId: id, title: old[id] || (await videoTitle(id)) || `İlahi ${i + k + 1}` })));
        items.push(...part);
      }
      Ilahi.saveCache(items);
      return items;
    } finally { _refreshing = null; }
  })();
  return _refreshing;
}

/* ---------------- Çocuk ekranı ---------------- */
function ilahiList() {
  const app = screen("🎵 İlahiler", home);
  const grid = h(`<div class="ilahi-grid"></div>`);
  const status = h(`<div class="ilahi-status muted"></div>`);
  app.append(grid, status);

  const render = () => {
    const list = Ilahi.all();
    grid.innerHTML = "";
    if (!list.length) {
      grid.appendChild(h(`<div class="empty" style="grid-column:1/-1">🎵<br><small>${Ilahi.playlist ? "İlahiler yükleniyor…" : "Henüz ilahi eklenmedi.<br>⚙️ düğmesine 2 saniye basılı tutup Ebeveyn ekranından YouTube listenizi bağlayın."}</small></div>`));
      return;
    }
    list.forEach((it, i) => {
      const color = ILAHI_COLORS[i % ILAHI_COLORS.length];
      const pic = it.videoId ? `<img src="https://i.ytimg.com/vi/${it.videoId}/mqdefault.jpg" alt="" onerror="this.replaceWith(document.createTextNode('🎵'))">` : `<span>🎤</span>`;
      const t = h(`<button class="ilahi-tile" style="--c:${color}"><div class="ip">${pic}</div><div class="il">${esc(it.title)}</div></button>`);
      t.onclick = () => ilahiPlayer(it, color);
      grid.appendChild(t);
    });
  };
  render();

  // Klasör bağlıysa ve eskiyse arka planda güncelle
  const c = Ilahi.cache();
  if (Ilahi.playlist && navigator.onLine && (c.list !== Ilahi.playlist || Date.now() - c.at > PLAYLIST_REFRESH_MS)) {
    status.textContent = "Liste güncelleniyor…";
    refreshPlaylist().then(() => { if (document.body.contains(grid)) { render(); status.textContent = ""; } })
      .catch((e) => { if (document.body.contains(status)) status.textContent = e.message; });
  }
}

async function ilahiPlayer(it, color) {
  const app = screen(esc(it.title), ilahiList);
  const view = h(`<div class="ilahi-player" style="--c:${color}">
    <div class="yt-box"><div id="yt-slot"></div><div class="yt-shield"></div><div class="yt-msg"></div></div>
    <div class="controls">
      <button class="btn-round big again" aria-label="Baştan">⏮</button>
      <button class="btn-round big play" aria-label="Oynat">▶</button>
      <button class="btn-round big loop" aria-label="Tekrar">🔁</button>
    </div></div>`);
  app.appendChild(view);
  const playB = view.querySelector(".play"), loopB = view.querySelector(".loop"), againB = view.querySelector(".again");
  const msg = (t) => (view.querySelector(".yt-msg").textContent = t || "");
  let loop = false;
  loopB.onclick = () => { loop = !loop; loopB.classList.toggle("on", loop); };
  const tok = playToken;

  // Kendi sesimizle kaydedilmiş ilahi (internetsiz)
  const rec = await recordingUrl("i_" + it.id);
  if (rec || !it.videoId) {
    view.querySelector(".yt-box").innerHTML = `<div class="ilahi-mic">🎤<br><small>${rec ? "" : "Henüz kaydedilmedi"}</small></div>`;
    if (!rec) { playB.disabled = true; return; }
    const playRec = async () => {
      stopAll();
      const t = playToken;
      playB.textContent = "⏸"; view.classList.add("playing");
      do { if (!(await playUrl(rec, t))) break; } while (loop && t === playToken);
      if (t === playToken) { playB.textContent = "▶"; view.classList.remove("playing"); }
    };
    playB.onclick = () => (playB.textContent === "⏸" ? (stopAll(), (playB.textContent = "▶"), view.classList.remove("playing")) : playRec());
    againB.onclick = playRec;
    return;
  }

  if (!navigator.onLine) msg("İlahiler için internet gerekir.");
  try { await loadYouTubeApi(); } catch (e) { msg("Video açılamadı. İnternet bağlantısını kontrol edin."); return; }
  if (tok !== playToken) return;
  const player = new YT.Player("yt-slot", {
    host: "https://www.youtube-nocookie.com",
    videoId: it.videoId,
    playerVars: { controls: 0, disablekb: 1, fs: 0, rel: 0, modestbranding: 1, playsinline: 1, iv_load_policy: 3 },
    events: {
      onReady: () => msg(""),
      onStateChange: (e) => {
        if (e.data === YT.PlayerState.PLAYING) { playB.textContent = "⏸"; view.classList.add("playing"); }
        else if (e.data === YT.PlayerState.PAUSED) { playB.textContent = "▶"; view.classList.remove("playing"); }
        else if (e.data === YT.PlayerState.ENDED) {
          if (loop) { player.seekTo(0); player.playVideo(); return; }
          playB.textContent = "▶"; view.classList.remove("playing");
          confetti(); Settings.addStar();
          playPraise("p_dinledi", playToken);
        }
      },
      onError: () => msg("Bu video oynatılamıyor (sahibi gömmeyi kapatmış olabilir)."),
    },
  });
  playB.onclick = () => {
    stopAll();
    const st = player.getPlayerState && player.getPlayerState();
    if (st === YT.PlayerState.PLAYING) player.pauseVideo(); else player.playVideo();
  };
  againB.onclick = () => { player.seekTo(0); player.playVideo(); };
  const stopOnLeave = setInterval(() => {
    if (!document.body.contains(view)) { clearInterval(stopOnLeave); try { player.destroy(); } catch (e) {} }
  }, 500);
}

/* ---------------- Ebeveyn ekranı ---------------- */
function ilahiAdmin() {
  const sec = h(`<section><h2>🎵 İlahiler</h2>
    <h3 class="sub">1) YouTube klasörü (önerilen)</h3>
    <p class="muted">YouTube'da bir oynatma listesi açın (ör. "Çocuk İlahileri") ve gizliliğini <b>Liste dışı</b> ya da <b>Herkese açık</b> yapın. Beğendiğiniz ilahide <b>Kaydet → bu liste</b> deyin. Listenin linkini (Paylaş → Bağlantıyı kopyala) bir kez buraya yapıştırın; uygulama ilahileri kendisi çeker ve liste değiştikçe günceller. Video indirilmez, YouTube'un oynatıcısıyla çalınır; internet gerekir, YouTube reklam gösterebilir.</p>
    <div class="prow"><input class="name-in pl-link" placeholder="YouTube oynatma listesi linki" value="${esc(Ilahi.playlist ? "https://www.youtube.com/playlist?list=" + Ilahi.playlist : "")}"></div>
    <div class="prow"><button class="pbtn pl-save">Klasörü bağla / güncelle</button><button class="pbtn ghost pl-clear">Bağlantıyı kaldır</button><span class="pl-status muted"></span></div>
    <div class="pl-items"></div>
    <h3 class="sub">2) Tek tek ekle (link ya da kendi sesinizle)</h3>
    <div class="prow"><input class="name-in il-title" placeholder="İlahinin adı"></div>
    <div class="prow"><input class="name-in il-link" placeholder="YouTube video linki (kendi sesinizle ise boş bırakın)"></div>
    <div class="prow"><button class="pbtn il-add">+ Ekle</button></div>
    <p class="muted">Öneriler: ${ILAHI_SUGGESTIONS.join(" · ")}</p>
    <div class="il-items"></div></section>`);
  const plStatus = sec.querySelector(".pl-status");

  const renderPlaylist = () => {
    const box = sec.querySelector(".pl-items");
    box.innerHTML = "";
    const c = Ilahi.cache();
    if (!Ilahi.playlist || c.list !== Ilahi.playlist) return;
    const hid = Ilahi.hidden();
    box.appendChild(h(`<p class="muted">Klasörde ${c.items.length} ilahi var. Çocuğun görmesini istemediklerinizi gizleyebilirsiniz:</p>`));
    c.items.forEach((x) => {
      const off = hid.includes(x.videoId);
      const row = h(`<label class="prow ${off ? "dim" : ""}"><input type="checkbox" ${off ? "" : "checked"}> <img class="yt-mini" src="https://i.ytimg.com/vi/${x.videoId}/default.jpg" alt=""> <span>${esc(x.title)}</span></label>`);
      row.querySelector("input").onchange = (e) => {
        const l = Ilahi.hidden().filter((v) => v !== x.videoId);
        if (!e.target.checked) l.push(x.videoId);
        Ilahi.setHidden(l);
        row.classList.toggle("dim", !e.target.checked);
      };
      box.appendChild(row);
    });
  };

  sec.querySelector(".pl-save").onclick = async () => {
    const id = playlistId(sec.querySelector(".pl-link").value);
    if (!id) return toast("Oynatma listesi linki anlaşılamadı. Linkte 'list=' olmalı.");
    Ilahi.playlist = id;
    plStatus.textContent = "Liste çekiliyor…";
    try {
      const items = await refreshPlaylist();
      plStatus.textContent = `${items.length} ilahi bulundu ✓`;
    } catch (e) { plStatus.textContent = e.message; }
    renderPlaylist();
  };
  sec.querySelector(".pl-clear").onclick = () => {
    if (!confirm("YouTube klasör bağlantısı kaldırılsın mı?")) return;
    localStorage.removeItem("ilahiPlaylist"); localStorage.removeItem("ilahiCache");
    sec.querySelector(".pl-link").value = ""; plStatus.textContent = ""; renderPlaylist();
  };

  const render = () => {
    const box = sec.querySelector(".il-items");
    box.innerHTML = "";
    Ilahi.list().forEach((it, i) => {
      const row = h(`<div class="prow"><span>${it.videoId ? "▶️" : "🎤"} ${esc(it.title)}</span>
        <button class="pbtn ghost up">▲</button><button class="pbtn ghost down">▼</button><button class="pbtn ghost del">🗑</button></div>`);
      const move = (d) => { const l = Ilahi.list(); const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; Ilahi.save(l); render(); };
      row.querySelector(".up").onclick = () => move(-1);
      row.querySelector(".down").onclick = () => move(1);
      row.querySelector(".del").onclick = () => { if (confirm(`"${it.title}" silinsin mi?`)) { Ilahi.save(Ilahi.list().filter((x) => x.id !== it.id)); render(); } };
      box.appendChild(row);
      if (!it.videoId) box.appendChild(recRow({ id: "i_" + it.id, label: "🎤 " + it.title + " — kendi sesinizle" }));
    });
  };
  sec.querySelector(".il-add").onclick = () => {
    const title = sec.querySelector(".il-title").value.trim();
    const link = sec.querySelector(".il-link").value.trim();
    if (!title) return toast("İlahinin adını yazın");
    let videoId = null;
    if (link) { videoId = youtubeId(link); if (!videoId) return toast("YouTube linki anlaşılamadı"); }
    Ilahi.save([...Ilahi.list(), { id: Date.now().toString(36), title, videoId }]);
    sec.querySelector(".il-title").value = ""; sec.querySelector(".il-link").value = "";
    toast(videoId ? "Eklendi ✓" : "Eklendi. Aşağıdan ● ile kaydedin.");
    render();
  };
  renderPlaylist();
  render();
  return sec;
}
