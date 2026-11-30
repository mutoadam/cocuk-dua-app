// Uygulama içeriği. Sure metinleri quran.js dosyasından gelir (doğrulanmış kaynak).

const DEFAULT_CHILD_NAME = "Kahramanım";

// Teşvik sözleri. {ad} yerine çocuğun adı gelir.
// Ebeveyn ekranından her biri kendi sesinizle kaydedilebilir; kaydedilmezse telefonun Türkçe sesi okur.
const PRAISES = [
  { id: "p_bismillah", text: "Bismillah!", group: "dokunus" },
  { id: "p_masallah", text: "Maşallah!", group: "dokunus" },
  { id: "p_allahuekber", text: "Allahu Ekber!", group: "dokunus" },
  { id: "p_aferin", text: "Aferin {ad}!", group: "dokunus" },
  { id: "p_super", text: "Süpersin {ad}, maşallah!", group: "dokunus" },
  { id: "p_elhamdulillah", text: "Elhamdülillah!", group: "dokunus" },
  { id: "p_bitti", text: "Aferin {ad}, maşallah! Çok güzel boyadın. Haydi şimdi annene babana teşekkür et!", group: "bitti" },
  { id: "p_dinledi", text: "Maşallah {ad}! Çok güzel dinledin. Aferin sana!", group: "dinledi" },
  { id: "p_hikaye", text: "Maşallah {ad}! Hikâyeyi bitirdin. Aferin sana!", group: "hikaye" },
  { id: "p_sabah", text: "Hayırlı sabahlar {ad}!", group: "selam" },
  { id: "p_gun", text: "Hayırlı günler {ad}!", group: "selam" },
  { id: "p_aksam", text: "Hayırlı akşamlar {ad}!", group: "selam" },
  { id: "p_gece", text: "Hayırlı geceler {ad}!", group: "selam" },
  { id: "p_selam", text: "Esselâmü aleyküm {ad}!", group: "selam" },
  { id: "p_aleykum", text: "Ve aleykümüsselâm!", group: "selam" },
  { id: "p_tesekkur", text: "Annene babana teşekkür et, onlara sarıl!", group: "bitti" },
];

// Kısa sureler (Fatiha + Fil'den Nas'a)
const SURAHS = [
  { n: 1,   name: "Fâtiha",  emoji: "🌟", color: "#f59e0b", meaning: "Allah'a hamd ederiz, yalnız O'ndan yardım isteriz, bizi doğru yola ilet deriz." },
  { n: 105, name: "Fil",     emoji: "🐘", color: "#64748b", meaning: "Allah Kâbe'yi yıkmak isteyen fil ordusunu kuşlarla durdurdu." },
  { n: 106, name: "Kureyş",  emoji: "🐪", color: "#d97706", meaning: "Bize yiyecek ve güven veren Kâbe'nin Rabbine ibadet edelim." },
  { n: 107, name: "Mâûn",    emoji: "🍞", color: "#a16207", meaning: "Yetime ve yoksula iyi davranalım, küçük yardımları esirgemeyelim." },
  { n: 108, name: "Kevser",  emoji: "💧", color: "#0ea5e9", meaning: "Allah bize çok güzel şeyler verdi; namaz kılalım, şükredelim." },
  { n: 109, name: "Kâfirûn", emoji: "🕌", color: "#16a34a", meaning: "Biz yalnızca Allah'a ibadet ederiz." },
  { n: 110, name: "Nasr",    emoji: "🤝", color: "#7c3aed", meaning: "Allah'ın yardımı gelince O'nu överiz ve O'ndan af dileriz." },
  { n: 111, name: "Tebbet",  emoji: "🔥", color: "#dc2626", meaning: "Peygamberimize kötülük yapanlar kaybetti." },
  { n: 112, name: "İhlâs",   emoji: "☝️", color: "#059669", meaning: "Allah birdir. Hiçbir şey O'na benzemez." },
  { n: 113, name: "Felak",   emoji: "🌅", color: "#ea580c", meaning: "Her türlü kötülükten sabahın Rabbine sığınırız." },
  { n: 114, name: "Nâs",     emoji: "👨‍👩‍👦", color: "#2563eb", meaning: "İnsanların Rabbine, kötü vesveselerden sığınırız." },
];

// Dualar. ÖNEMLİ: Kullanmadan önce metni bir hocaya / kendiniz kontrol edin.
const DUAS = [
  { id: "d_besmele", name: "Besmele", emoji: "✨", color: "#16a34a",
    arabic: null /* QURAN_BESMELE kullanılır */,
    reading: "Bismillâhirrahmânirrahîm",
    meaning: "Rahmân ve Rahîm olan Allah'ın adıyla.",
    hafiz: [[1, 1]] },
  { id: "d_elhamdulillah", name: "Elhamdülillah", emoji: "🙏", color: "#0d9488",
    arabic: "اَلْحَمْدُ لِلّٰهِ",
    reading: "Elhamdülillâh",
    meaning: "Hamd Allah'a mahsustur. (Her şey için Allah'a şükür.)" },
  { id: "d_subhaneke", name: "Sübhaneke", emoji: "🌙", color: "#4f46e5",
    arabic: "سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالٰى جَدُّكَ وَلَا اِلٰهَ غَيْرُكَ",
    reading: "Sübhânekellâhümme ve bi hamdik ve tebârekesmük ve teâlâ ceddük ve lâ ilâhe ğayrük",
    meaning: "Allah'ım! Sen eksikliklerden uzaksın. Seni överim. Senin adın mübarektir. Senden başka ilah yoktur." },
  { id: "d_uyku", name: "Uyku Duası", emoji: "😴", color: "#1e3a8a",
    arabic: "بِاسْمِكَ اللّٰهُمَّ أَمُوتُ وَأَحْيَا",
    reading: "Bismikellâhümme emûtü ve ahyâ",
    meaning: "Allah'ım! Senin adınla uyur, senin adınla uyanırım." },
  { id: "d_uyanma", name: "Uyanma Duası", emoji: "☀️", color: "#f59e0b",
    arabic: "اَلْحَمْدُ لِلّٰهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
    reading: "Elhamdülillâhillezî ahyânâ ba'de mâ emâtenâ ve ileyhin-nüşûr",
    meaning: "Bizi uykudan sonra uyandıran Allah'a hamd olsun. Dönüş O'nadır." },
];

// Ek dualar ve adab konuları adab.js dosyasındadır.

// Elif Ba harfleri
const LETTERS = [
  ["ا", "Elif", "ألف"], ["ب", "Be", "باء"], ["ت", "Te", "تاء"], ["ث", "Se", "ثاء"],
  ["ج", "Cim", "جيم"], ["ح", "Ha", "حاء"], ["خ", "Hı", "خاء"], ["د", "Dal", "دال"],
  ["ذ", "Zel", "ذال"], ["ر", "Ra", "راء"], ["ز", "Ze", "زاي"], ["س", "Sin", "سين"],
  ["ش", "Şın", "شين"], ["ص", "Sad", "صاد"], ["ض", "Dad", "ضاد"], ["ط", "Tı", "طاء"],
  ["ظ", "Zı", "ظاء"], ["ع", "Ayn", "عين"], ["غ", "Gayn", "غين"], ["ف", "Fe", "فاء"],
  ["ق", "Kaf", "قاف"], ["ك", "Kef", "كاف"], ["ل", "Lam", "لام"], ["م", "Mim", "ميم"],
  ["ن", "Nun", "نون"], ["و", "Vav", "واو"], ["ه", "He", "هاء"], ["ي", "Ye", "ياء"],
].map(([ch, name, ar], i) => ({ id: "l_" + i, ch, name, ar }));

const LETTER_COLORS = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6"];

// Karakterler ve her birinin öğrettiği dersler (Ebeveyn ekranından değiştirilebilir).
// Ders kimlikleri: "elifba", "s_<sure no>", dua id'leri (d_...)
const DEFAULT_CHARACTERS = [
  { id: "orumcek", name: "Örümcek Adam",     emoji: "🕷️", color: "#dc2626", lessons: ["o_kapi", "a_yol", "a_kapi", "d_besmele", "s_1", "elifba"] },
  { id: "hulk",    name: "Hulk",             emoji: "💪", color: "#16a34a", lessons: ["a_konusma", "a_buyukler", "s_112", "s_113", "s_114"] },
  { id: "mcqueen", name: "Şimşek McQueen",   emoji: "🏎️", color: "#b91c1c", lessons: ["a_tasit", "a_evden", "d_evden", "s_108", "s_110"] },
  { id: "poli",    name: "Poli",             emoji: "🚓", color: "#2563eb", lessons: ["o_misafir", "a_selam", "a_misafir", "d_selam", "d_subhaneke", "s_105"] },
  { id: "amber",   name: "Amber",            emoji: "🚑", color: "#db2777", lessons: ["a_tuvalet", "a_abdest", "d_tuvalet_giris", "d_tuvalet_cikis", "d_sehadet", "s_106", "s_107"] },
  { id: "paw",     name: "Paw Patrol",       emoji: "🐶", color: "#0284c7", lessons: ["a_oyun", "s_109", "s_111"] },
  { id: "panda",   name: "Kung Fu Panda",    emoji: "🐼", color: "#7c3aed", lessons: ["o_yemek", "a_yemek", "a_ders", "d_besmele", "d_yemek_unutunca", "d_elhamdulillah"] },
  { id: "limon",   name: "Limon ile Zeytin", emoji: "🍋", color: "#ca8a04", lessons: ["a_yatma", "d_uyku", "d_ayetelkursi"] },
  { id: "sonic",   name: "Sonic",            emoji: "🦔", color: "#1d4ed8", lessons: ["a_kalkma", "a_giyinme", "d_uyanma", "s_1"] },
  { id: "chicky",  name: "Chicky",           emoji: "🐥", color: "#eab308", lessons: ["o_namaz", "a_cami", "d_elhamdulillah", "elifba"] },
];
// Hikâyelerdeki aile karakterleri. Adlar Ebeveyn ekranından değiştirilebilir (yalnızca telefonda saklanır).
// Metinlerde {amca}, {babaanne}, {kiz1}… yazınca bu adlar gelir.
const FAMILY_KINDS = { mom: "Anne", dad: "Baba", amca: "Amca", babaanne: "Babaanne", anneanne: "Anneanne", teyze: "Teyze", kiz1: "Küçük kız", kiz2: "1. abla", kiz3: "2. abla" };
const DEFAULT_FAMILY = { mom: "Anne", dad: "Baba", amca: "Ahmet amca", babaanne: "Babaanne", anneanne: "Anneanne", teyze: "Zehra teyze", kiz1: "Nur", kiz2: "Ayşe abla", kiz3: "Meryem abla" };

// Karaktere bağlı olmayan boyamalar (camiler vb.)
const GENERAL_ART = { id: "genel", name: "Camiler ve Diğerleri", emoji: "🕌", color: "#0f766e" };

// Boyama paleti (büyük, çocuk dostu renkler)
const PALETTE = ["#e11d2a", "#1d4ed8", "#111111", "#16a34a", "#facc15", "#f97316",
                 "#9333ea", "#ec4899", "#7c4a1e", "#38bdf8", "#9ca3af", "#ffffff"];

// Hafız kaydı (internet gerekir; ebeveyn ekranından indirilip internetsiz kullanılabilir)
const RECITERS = [
  { id: "Husary_Muallim_128kbps", name: "Mahmud Halil el-Husarî — öğretici (yavaş, tekrar için boşluklu)" },
  { id: "Husary_128kbps", name: "Mahmud Halil el-Husarî — normal" },
  { id: "Alafasy_128kbps", name: "Mişari Raşid el-Afâsî" },
  { id: "Minshawy_Murattal_128kbps", name: "Muhammed Sıddık el-Minşâvî" },
];
function hafizUrl(s, a, reciter = "Husary_Muallim_128kbps") {
  return "https://everyayah.com/data/" + reciter + "/" + String(s).padStart(3, "0") + String(a).padStart(3, "0") + ".mp3";
}
