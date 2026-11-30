// Uygulamayla gelen örnek boyama resimleri (özgün çizimler).
// Kendi boyama sayfalarınızı Ebeveyn ekranından galeriden ekleyebilirsiniz.
const S = 'fill="#fff" stroke="#000" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"';
const svg = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="900" height="900"><rect width="600" height="600" fill="#fff"/><g ${S}>${inner}</g></svg>`;

const BUILTIN_ART = [
  {
    id: "art_cami", name: "Cami", charId: "genel",
    svg: svg(`
      <circle cx="510" cy="80" r="45"/>
      <path d="M40 120 q30 -40 70 -10 q30 -30 60 5 q30 0 25 30 h-150 q-30 -5 -5 -25z"/>
      <rect x="20" y="510" width="560" height="70"/>
      <rect x="160" y="310" width="280" height="200"/>
      <path d="M180 310 Q300 110 420 310 Z"/>
      <line x1="300" y1="160" x2="300" y2="120"/>
      <path d="M300 75 a22 22 0 1 0 18 38 a17 17 0 1 1 -18 -38z"/>
      <path d="M262 510 V440 Q300 390 338 440 V510 Z"/>
      <path d="M190 400 V360 Q212 330 234 360 V400 Z"/>
      <path d="M366 400 V360 Q388 330 410 360 V400 Z"/>
      <rect x="85" y="210" width="45" height="300"/>
      <rect x="470" y="210" width="45" height="300"/>
      <path d="M85 210 L107 130 L130 210 Z"/>
      <path d="M470 210 L492 130 L515 210 Z"/>
      <rect x="75" y="300" width="65" height="22"/>
      <rect x="460" y="300" width="65" height="22"/>
    `),
  },
  {
    id: "art_araba", name: "Yarış Arabası", charId: "genel",
    svg: svg(`
      <rect x="20" y="480" width="560" height="90"/>
      <path d="M60 400 Q60 330 140 320 L210 260 Q250 230 330 235 L420 245 Q470 255 500 300 L545 320 Q570 335 565 400 Z"/>
      <path d="M225 310 L262 268 Q285 255 320 258 L330 310 Z"/>
      <path d="M350 310 L345 260 L400 266 Q430 275 445 310 Z"/>
      <rect x="95" y="345" width="40" height="22" rx="8"/>
      <rect x="520" y="345" width="35" height="22" rx="8"/>
      <circle cx="350" cy="365" r="28"/>
      <circle cx="160" cy="410" r="62"/>
      <circle cx="160" cy="410" r="26"/>
      <circle cx="460" cy="410" r="62"/>
      <circle cx="460" cy="410" r="26"/>
      <path d="M40 80 h60 v60 h-60z M100 80 h60 v60 h-60z M40 140 h60 v60 h-60z M100 140 h60 v60 h-60z"/>
      <path d="M480 60 l20 40 l45 6 l-33 31 l8 44 l-40 -21 l-40 21 l8 -44 l-33 -31 l45 -6z"/>
    `),
  },
  {
    id: "art_roket", name: "Roket", charId: "genel",
    svg: svg(`
      <path d="M300 40 Q390 130 380 330 L220 330 Q210 130 300 40 Z"/>
      <path d="M220 330 L380 330 L370 420 L230 420 Z"/>
      <circle cx="300" cy="180" r="40"/>
      <circle cx="300" cy="180" r="22"/>
      <path d="M220 270 L150 360 L160 430 L230 380 Z"/>
      <path d="M380 270 L450 360 L440 430 L370 380 Z"/>
      <path d="M250 420 Q300 590 350 420 Z"/>
      <path d="M275 420 Q300 520 325 420 Z"/>
      <path d="M80 100 l12 24 l27 4 l-20 18 l5 26 l-24 -13 l-24 13 l5 -26 l-20 -18 l27 -4z"/>
      <path d="M500 180 l10 20 l22 3 l-16 15 l4 22 l-20 -11 l-20 11 l4 -22 l-16 -15 l22 -3z"/>
      <circle cx="110" cy="480" r="45"/>
      <path d="M500 430 a50 50 0 1 0 30 90 a40 40 0 1 1 -30 -90z"/>
    `),
  },
];
