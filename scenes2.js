"use strict";
// Adab hikâyeleri (2. kısım). Her hikâye iki bölüm: temel kurallar + bir sürpriz durum.
// Sonunda "Bugün neler öğrendik?" özeti (recap) ve tebrik gelir.

SCENES.find((s) => s.id === "o_kapi").recap = [
  ["🙋", "Kapı çalınınca kendimiz açmayız, büyüğümüzü çağırırız."],
  ["❓", "Kapıyı açmadan önce Kim o diye sorarız."],
  ["🗣️", "Kapıda ben demeyiz, adımızı söyleriz."],
  ["👋", "Selam verilince Ve aleykümüsselâm deriz."],
];
SCENES.find((s) => s.id === "o_yemek").recap = [
  ["🧼", "Yemekten önce ellerimizi yıkarız."],
  ["✨", "Bismillah diyerek başlarız."],
  ["🫱", "Sağ elimizle yer, sağ elimizle içeriz."],
  ["🙏", "Bitince Elhamdülillah deriz, annemize teşekkür ederiz."],
];
SCENES.find((s) => s.id === "o_misafir").recap = [
  ["👋", "Misafirliğe girince güler yüzle selam veririz."],
  ["🤗", "Büyüklerimizin hatırını sorarız."],
  ["🙏", "Başkasının oyuncağını izin alarak oynarız, paylaşırız."],
  ["🧊", "İzinsiz buzdolabı açmayız."],
  ["🧺", "Giderken oyuncakları yerine bırakırız."],
];

SCENES.push(
  /* ---------------- Yataktan kalkma ---------------- */
  { id: "o_kalkma", name: "Hayırlı Sabahlar!", emoji: "🌅", color: "#f59e0b", recap: [
      ["☀️", "Uyanınca uyanma duasını okuruz."],
      ["🛏️", "Annemiz uyandırınca hemen kalkarız."],
      ["🧺", "Geceliklerimizi katlayıp yerine koyarız."],
      ["💦", "Tuvaletten sonra abdest alırız."],
      ["👋", "Ailemize selam verip hayırlı sabahlar deriz."],
    ], async run(S) {
    S.bg("bedroom");
    const kid = S.actor("kid", 79);
    S.lieDown(kid);
    const quilt = S.blanket();
    const mom = S.actor("mom", -15);
    await S.narrate("{ad} yatağında mışıl mışıl uyuyordu. Güneş doğdu.");
    await S.walk(mom, 50);
    await S.say(mom, "Hayırlı sabahlar {ad}! Haydi uyan, sabah oldu.");
    await S.choice("Gözlerimizi açtık. İlk ne deriz?", [
      { icon: "☀️", text: "Uyanma duasını okuruz", ok: true, fb: "Maşallah! Bizi uyandıran Allah'a hamd ederiz." },
      { icon: "😴", text: "Hiçbir şey demeyiz", ok: false, fb: "Uyanınca önce Allah'a şükrederiz, uyanma duasını okuruz." },
    ]);
    await S.say(kid, "Elhamdülillâhillezî ahyânâ ba'de mâ emâtenâ ve ileyhin-nüşûr.");
    await S.choice("Annemiz bizi uyandırdı. Ne yaparız?", [
      { icon: "🛏️", text: "Hemen kalkarız", ok: true, fb: "Aferin! Annemiz uyandırınca hemen yataktan kalkarız." },
      { icon: "🙈", text: "Yorganı başımıza çekeriz", ok: false, fb: "Annemizi bekletmeyiz, hemen kalkarız." },
    ]);
    quilt.remove();
    S.getUp(kid);
    kid.style.left = "64%";
    await S.wait(400);
    await S.narrate("{ad} gecelikleriyle yataktan kalktı.");
    await S.choice("Geceliklerimizi çıkardık. Ne yaparız?", [
      { icon: "🧺", text: "Katlayıp yerine koyarız", ok: true, fb: "Ne güzel! Odamızı düzenli tutarız." },
      { icon: "🌪️", text: "Yere atarız", ok: false, fb: "Eşyalarımızı yere atmayız, katlayıp yerine koyarız." },
    ]);
    S.prop("👕", 47, 30, 6);
    await S.narrate("— İkinci bölüm —");
    await S.say(mom, "Tuvalete gidip geldin. Şimdi ne yapıyoruz?");
    await S.choice("Tuvaletten çıktık. Sonra ne yaparız?", [
      { icon: "💦", text: "Güzelce abdest alırız", ok: true, fb: "Maşallah! Güne abdestle başlarız." },
      { icon: "🎮", text: "Hemen oyuna başlarız", ok: false, fb: "Önce abdestimizi alırız, sonra güne başlarız." },
    ]);
    await S.walk(mom, 30);
    const dad = S.actor("dad", -15);
    await S.walk(dad, 16);
    await S.choice("Babamız odaya geldi. Ne deriz?", [
      { icon: "👋", text: "Esselâmü aleyküm babacığım!", ok: true, fb: "Aferin! Sabah ailemize selam verip hayırlı sabahlar deriz." },
      { icon: "😶", text: "Hiçbir şey demeyiz", ok: false, fb: "Ailemizi görünce selam veririz." },
    ]);
    S.action(kid, "waving", 1500);
    await S.say(kid, "Esselâmü aleyküm babacığım, hayırlı sabahlar!");
    await S.say(dad, "Ve aleykümüsselâm aslanım, hayırlı sabahlar! Maşallah.");
  }},

  /* ---------------- Giyinme ---------------- */
  { id: "o_giyinme", name: "Bayramlık Elbise", emoji: "👕", color: "#0ea5e9", recap: [
      ["👉", "Giyinmeye sağ taraftan başlarız."],
      ["👟", "Ayakkabıyı önce sağ ayağa giyeriz."],
      ["🎁", "Yeni elbise giyince Elhamdülillah der, teşekkür ederiz."],
      ["🧼", "Elbiselerimizi temiz tutarız."],
    ], async run(S) {
    S.bg("bedroom");
    const kid = S.actor("kid", 40);
    const dad = S.actor("dad", -15);
    await S.narrate("Bugün bayram! {ad} bayram namazına gidecek.");
    await S.walk(dad, 20);
    await S.say(dad, "{ad}, sana yeni bir bayramlık aldım!");
    const gift = S.prop("🎁", 30, 30, 8);
    await S.choice("Babamız yeni elbise aldı. Ne deriz?", [
      { icon: "🙏", text: "Elhamdülillah, teşekkürler babacığım", ok: true, fb: "Maşallah! Allah'a şükreder, babamıza teşekkür ederiz." },
      { icon: "😒", text: "Bunu beğenmedim", ok: false, fb: "Bize verilen hediyeye teşekkür ederiz, kusur bulmayız." },
    ]);
    await S.say(kid, "Elhamdülillah! Çok teşekkür ederim babacığım.");
    gift.textContent = "👕";
    await S.choice("Gömleği giyiyoruz. Hangi kolumuzdan başlarız?", [
      { icon: "👉", text: "Sağ kolumuzdan", ok: true, fb: "Doğru! Giyinmeye sağ taraftan başlarız." },
      { icon: "👈", text: "Sol kolumuzdan", ok: false, fb: "Peygamberimiz giyinmeye sağdan başlardı." },
    ]);
    gift.remove();
    await S.action(kid, "waving", 1000);
    await S.choice("Ayakkabımızı giyiyoruz. Önce hangi ayağımıza?", [
      { icon: "🦶", text: "Sağ ayağımıza", ok: true, fb: "Aferin! Önce sağ ayağa giyeriz, çıkarırken önce soldan çıkarırız." },
      { icon: "🦵", text: "Sol ayağımıza", ok: false, fb: "Ayakkabıyı önce sağ ayağımıza giyeriz." },
    ]);
    S.prop("👟", 40, 2, 6);
    await S.narrate("— İkinci bölüm —");
    const mom = S.actor("mom", 110);
    await S.walk(mom, 70);
    await S.say(mom, "Maşallah, ne kadar güzel olmuşsun! Kahvaltıya gel.");
    await S.walk(kid, 56);
    S.prop("🧃", 62, 30, 6);
    await S.narrate("Eyvah! Meyve suyu bayramlığın üstüne döküldü.");
    await S.choice("Elbisemiz kirlendi. Ne yaparız?", [
      { icon: "🧽", text: "Annemize söyler, temizleriz", ok: true, fb: "Çok güzel! Elbiselerimizi temiz tutarız." },
      { icon: "🤷", text: "Kirli kirli gezeriz", ok: false, fb: "Kirli gezmeyiz. Temizliğe dikkat ederiz." },
    ]);
    await S.say(mom, "Söylediğin için aferin. Hemen temizleyelim, artık daha dikkatli olalım.");
  }},

  /* ---------------- Abdest ---------------- */
  { id: "o_abdest", name: "Babamla Abdest", emoji: "💧", color: "#0284c7", recap: [
      ["✨", "Abdeste Bismillah ile başlarız."],
      ["👐", "Önce ellerimizi yıkarız."],
      ["😊", "Ağız, burun, yüz, kollar, baş, kulaklar ve ayaklar sırayla gelir."],
      ["🚰", "Suyu israf etmeyiz."],
      ["☝️", "Abdestten sonra Kelime-i Şehadet getiririz."],
    ], async run(S) {
    S.bg("bathroom");
    const dad = S.actor("dad", 34);
    const kid = S.actor("kid", 55);
    await S.narrate("Öğle namazı vakti geldi. {dad} oğluna abdest almayı öğretiyor.");
    await S.say(dad, "Haydi oğlum, birlikte abdest alalım.");
    await S.choice("Abdeste nasıl başlarız?", [
      { icon: "✨", text: "Bismillah deriz", ok: true, fb: "Evet! Abdeste Bismillah diyerek başlarız." },
      { icon: "🤐", text: "Hiçbir şey demeyiz", ok: false, fb: "Her güzel işe Bismillah ile başlarız." },
    ]);
    await S.walk(kid, 18);
    S.prop("💧", 14, 50, 6).classList.add("drip");
    await S.choice("İlk önce neremizi yıkarız?", [
      { icon: "👐", text: "Ellerimizi", ok: true, fb: "Doğru! Ellerimizi üç kere yıkarız." },
      { icon: "🦶", text: "Ayaklarımızı", ok: false, fb: "Ayaklar en sona kalır. Önce ellerimizi yıkarız." },
    ]);
    await S.narrate("Sonra ağzımıza ve burnumuza üçer kere su verdik. Yüzümüzü üç kere yıkadık.");
    await S.choice("Yüzümüzden sonra neyi yıkarız?", [
      { icon: "💪", text: "Kollarımızı", ok: true, fb: "Aferin! Önce sağ, sonra sol kolumuzu dirseklerimizle yıkarız." },
      { icon: "👂", text: "Kulaklarımızı", ok: false, fb: "Yüzden sonra kollarımızı yıkarız. Kulaklar sonra gelir." },
    ]);
    await S.narrate("— İkinci bölüm —");
    await S.narrate("Başımızı ve kulaklarımızı meshettik. Ama dikkat! Musluk açık kaldı, su boşa akıyor.");
    await S.choice("Su boşa akıyor. Ne yaparız?", [
      { icon: "🚰", text: "Musluğu kısarız", ok: true, fb: "Maşallah! Suyu israf etmeyiz. Su Allah'ın nimetidir." },
      { icon: "🌊", text: "Aksın, ne olacak", ok: false, fb: "Abdest alırken bile suyu israf etmeyiz." },
    ]);
    await S.say(dad, "Şimdi ayaklarımızı yıkayalım. Önce sağ, sonra sol.");
    await S.choice("Abdest bitti. Ne okuruz?", [
      { icon: "☝️", text: "Kelime-i Şehadet", ok: true, fb: "Evet! Abdestten sonra Kelime-i Şehadet getiririz." },
      { icon: "🏃", text: "Hemen koşarız", ok: false, fb: "Abdestten sonra Kelime-i Şehadet getiririz." },
    ]);
    S.el.querySelectorAll(".drip").forEach((d) => d.remove());
    await S.walk(kid, 50);
    await S.say(kid, "Eşhedü en lâ ilâhe illallâh, ve eşhedü enne Muhammeden abdühû ve rasûlüh.");
    await S.say(dad, "Maşallah oğlum, abdestin tertemiz oldu!");
  }},

  /* ---------------- Tuvalet ---------------- */
  { id: "o_tuvalet", name: "Tuvalet Zamanı", emoji: "🚽", color: "#0891b2", recap: [
      ["🚪", "Tuvalete girerken duamızı okur, sol ayakla gireriz."],
      ["🤫", "Tuvalette konuşmayız."],
      ["🌊", "Sifonu çeker, tuvaleti temiz bırakırız."],
      ["🦶", "Sağ ayakla çıkar, Gufrâneke deriz."],
      ["🧼", "Ellerimizi sabunla yıkarız."],
    ], async run(S) {
    S.bg("room");
    const door = S.door(80);
    const kid = S.actor("kid", 30);
    await S.narrate("{ad} tuvalete gitmek istedi. Tuvaletin kapısına geldi.");
    await S.walk(kid, 62);
    await S.choice("Tuvalete girmeden önce ne yaparız?", [
      { icon: "🤲", text: "Tuvalet duasını okuruz", ok: true, fb: "Aferin! Kötü şeylerden Allah'a sığınırız." },
      { icon: "🏃", text: "Koşarak gireriz", ok: false, fb: "Girmeden önce duamızı okuruz." },
    ]);
    await S.say(kid, "Bismillâh, Allâhümme innî eûzü bike mine'l-hubsi ve'l-habâis.");
    await S.choice("Hangi ayağımızla gireriz?", [
      { icon: "🦵", text: "Sol ayağımızla", ok: true, fb: "Doğru! Tuvalete sol ayakla gireriz." },
      { icon: "🦶", text: "Sağ ayağımızla", ok: false, fb: "Tuvalete sol ayakla girer, sağ ayakla çıkarız." },
    ]);
    await S.openDoor(door);
    await S.walk(kid, 82);
    kid.style.opacity = "0";
    door.classList.remove("open");
    await S.wait(500);
    const kiz1 = S.actor("kiz1", -10);
    await S.walk(kiz1, 55);
    S.knock(door);
    await S.say(kiz1, "{ad}, orada mısın? Benimle konuşsana!");
    await S.choice("Tuvaletteyiz ve {kiz1} bizimle konuşmak istiyor. Ne yaparız?", [
      { icon: "🤫", text: "Konuşmayız, çıkınca konuşuruz", ok: true, fb: "Aferin! Tuvalette konuşmayız." },
      { icon: "🗣️", text: "Uzun uzun sohbet ederiz", ok: false, fb: "Tuvalette konuşmayız. İşimizi bitirip hemen çıkarız." },
    ]);
    await S.walk(kiz1, 30);
    await S.narrate("— İkinci bölüm —");
    await S.narrate("{ad} sol eliyle, suyla ve kâğıtla güzelce temizlendi.");
    await S.choice("İşimiz bitti. Ne yaparız?", [
      { icon: "🌊", text: "Sifonu çeker, temiz bırakırız", ok: true, fb: "Maşallah! Tuvaleti hiç kirli bırakmayız." },
      { icon: "🚶", text: "Öylece çıkarız", ok: false, fb: "Arkamızdan giren için tuvaleti temiz bırakırız." },
    ]);
    await S.choice("Çıkarken ne yaparız?", [
      { icon: "🦶", text: "Sağ ayakla çıkar, Gufrâneke deriz", ok: true, fb: "Evet! Allah'tan bağışlanma dileriz." },
      { icon: "🦵", text: "Sol ayakla çıkarız", ok: false, fb: "Tuvaletten sağ ayakla çıkar, Gufrâneke deriz." },
    ]);
    await S.openDoor(door);
    kid.style.opacity = "1";
    await S.walk(kid, 64);
    await S.say(kid, "Gufrâneke.");
    await S.choice("Tuvaletten çıktık. Şimdi ne yaparız?", [
      { icon: "🧼", text: "Ellerimizi sabunla yıkarız", ok: true, fb: "Aferin! Ellerimizi sabunla güzelce yıkarız." },
      { icon: "🍪", text: "Hemen kurabiye yeriz", ok: false, fb: "Önce ellerimizi sabunla yıkarız." },
    ]);
    await S.say(kiz1, "Maşallah {ad}, ellerin tertemiz! Şimdi oynayabiliriz.");
  }},

  /* ---------------- Evden çıkma ---------------- */
  { id: "o_evden", name: "Evden Çıkıyoruz", emoji: "🏠", color: "#65a30d", recap: [
      ["👨‍👩‍👦", "Çıkmadan önce evdekilere haber veririz."],
      ["👟", "Ayakkabılarımızı temizleriz."],
      ["👋", "Selam verip Allah'a ısmarladık deriz."],
      ["🤲", "Evden çıkma duasını okuruz."],
    ], async run(S) {
    S.bg("room");
    const door = S.door(84);
    const mom = S.actor("mom", 20);
    const dad = S.actor("dad", 50);
    const kid = S.actor("kid", 36);
    await S.narrate("{dad} ile {ad}, {amca}yı ziyarete gidecek.");
    await S.say(dad, "Haydi {ad}, çıkıyoruz!");
    await S.choice("Evden çıkmadan önce ne yaparız?", [
      { icon: "🗣️", text: "Annemize haber veririz", ok: true, fb: "Aferin! Evden çıkmadan önce büyüklerimize haber veririz." },
      { icon: "🤫", text: "Kimseye söylemeden çıkarız", ok: false, fb: "Annemiz merak eder. Her zaman haber veririz." },
    ]);
    await S.say(kid, "Anneciğim, babamla {amca}ya gidiyoruz!");
    await S.say(mom, "Haber verdiğin için aferin oğlum.");
    S.prop("👟", 62, 2, 6);
    await S.walk(kid, 62);
    await S.narrate("Ama ayakkabılar çamurlu!");
    await S.choice("Ayakkabılarımız çamurlu. Ne yaparız?", [
      { icon: "🧽", text: "Güzelce temizleriz", ok: true, fb: "Maşallah! Temiz ayakkabıyla çıkarız." },
      { icon: "🤷", text: "Böyle gideriz", ok: false, fb: "Ayakkabılarımızı temizleyip öyle çıkarız." },
    ]);
    await S.narrate("— İkinci bölüm —");
    await S.walk(dad, 74);
    await S.choice("Kapıdan çıkarken evdekilere ne deriz?", [
      { icon: "👋", text: "Allah'a ısmarladık", ok: true, fb: "Evet! Selam verip Allah'a ısmarladık deriz." },
      { icon: "🏃", text: "Koşarak çıkarız", ok: false, fb: "Giderken evdekilere selam verir, veda ederiz." },
    ]);
    S.action(kid, "waving", 1500);
    await S.say(kid, "Allah'a ısmarladık anneciğim!");
    await S.say(mom, "Güle güle, Allah'a emanet olun!");
    await S.openDoor(door);
    await S.choice("Kapıdan çıkarken hangi duayı okuruz?", [
      { icon: "🤲", text: "Bismillâhi tevekkeltü alellâh", ok: true, fb: "Maşallah! Allah'ın adıyla çıkar, O'na güveniriz." },
      { icon: "😶", text: "Dua okumayız", ok: false, fb: "Evden çıkarken duamızı okuruz." },
    ]);
    await S.say(kid, "Bismillâhi tevekkeltü alellâhi ve lâ havle ve lâ kuvvete illâ billâh.");
    await S.say(dad, "Aferin oğlum! Allah bizi korusun. Haydi gidelim.");
    await Promise.all([S.walk(dad, 115), S.walk(kid, 112)]);
  }},

  /* ---------------- Yolda yürüme ---------------- */
  { id: "o_yol", name: "Yolda Yürüyoruz", emoji: "🚶", color: "#16a34a", recap: [
      ["🤝", "Yolda büyüklerimizden ayrılmayız."],
      ["🍦", "Gördüğümüz her şeyi istemeyiz."],
      ["💧", "Su birikintisinin yanından dikkatlice geçeriz."],
      ["👋", "Tanıdıklara selam veririz."],
      ["↔️", "Yol daralınca büyüklere yol veririz."],
    ], async run(S) {
    S.bg("street");
    const dad = S.actor("dad", -12);
    const kid = S.actor("kid", -22);
    await S.narrate("{ad} babasıyla markete gidiyor.");
    await Promise.all([S.walk(dad, 30), S.walk(kid, 20)]);
    await S.choice("Yolda yürürken ne yaparız?", [
      { icon: "🤝", text: "Babamızın elini tutarız", ok: true, fb: "Aferin! Yolda büyüklerimizden hiç ayrılmayız." },
      { icon: "🏃", text: "Önden koşarız", ok: false, fb: "Yolda koşmayız, büyüklerimizden ayrılmayız." },
    ]);
    await Promise.all([S.walk(dad, 48), S.walk(kid, 38)]);
    const ice = S.prop("🍦", 70, 30, 8);
    await S.narrate("Bir dondurmacı gördük. Çok güzel görünüyor!");
    await S.choice("Dondurma istiyoruz ama babamız şimdi olmaz dedi. Ne yaparız?", [
      { icon: "🙂", text: "Tamam deriz, ısrar etmeyiz", ok: true, fb: "Maşallah! Gördüğümüz her şeyi istemeyiz, ısrar etmeyiz." },
      { icon: "😭", text: "Ağlayıp tuttururuz", ok: false, fb: "Ağlayıp tutturmayız. Babamız en iyisini bilir." },
    ]);
    await S.say(dad, "Ne kadar anlayışlısın! İnşallah dönüşte birlikte yeriz.");
    ice.remove();
    await S.narrate("— İkinci bölüm —");
    const puddle = S.prop("💧", 66, 0, 9);
    await S.narrate("Önümüzde kocaman bir su birikintisi var!");
    await S.choice("Su birikintisine geldik. Ne yaparız?", [
      { icon: "👀", text: "Yanından dikkatlice geçeriz", ok: true, fb: "Doğru! Çukurların ve suyun yanından dikkatlice geçeriz." },
      { icon: "🤸", text: "İçine zıplarız", ok: false, fb: "İçine zıplarsak üstümüz kirlenir, düşebiliriz." },
    ]);
    await Promise.all([S.walk(dad, 58), S.walk(kid, 50)]);
    puddle.remove();
    const amca = S.actor("amca", 112);
    await S.walk(amca, 82);
    await S.choice("Karşıdan {amca} geliyor. Ne yaparız?", [
      { icon: "👋", text: "Selam veririz", ok: true, fb: "Aferin! Karşılaştığımız kişilere selam veririz." },
      { icon: "🙈", text: "Görmezden geliriz", ok: false, fb: "Tanıdığımızı görünce selam veririz." },
    ]);
    await S.say(kid, "Esselâmü aleyküm {amca}!");
    await S.say(amca, "Ve aleykümüsselâm {ad}! Maşallah, babanın elini hiç bırakmıyorsun.");
    await S.walk(amca, 115);
    const nine = S.actor("anneanne", 112);
    await S.walk(nine, 86);
    await S.narrate("Kaldırım daraldı. {anneanne} bastonuyla geliyor.");
    await S.choice("Yol dar ve {anneanne} geliyor. Ne yaparız?", [
      { icon: "↔️", text: "Kenara çekilip yol veririz", ok: true, fb: "Maşallah! Büyüklerimize yol veririz." },
      { icon: "💨", text: "Hızlıca önünden geçeriz", ok: false, fb: "Yol daralınca büyüklerimize önce yol veririz." },
    ]);
    await S.say(nine, "Allah razı olsun yavrum, ne kadar edeplisin!");
  }},

  /* ---------------- Otobüs / araba ---------------- */
  { id: "o_tasit", name: "Otobüsteyiz", emoji: "🚌", color: "#b91c1c", recap: [
      ["✨", "Araca binerken Bismillah deriz."],
      ["🚪", "Önce inenlere yol veririz."],
      ["💺", "Büyüklere ve hastalara yerimizi veririz."],
      ["🎒", "Çantamızı boş koltuğa koymayız."],
      ["🔇", "Yüksek sesle konuşmayız."],
    ], async run(S) {
    S.bg("street");
    const mom = S.actor("mom", 30);
    const kid = S.actor("kid", 44);
    S.prop("🚏", 12, 4, 10);
    await S.narrate("{ad} annesiyle otobüs durağında bekliyor.");
    await S.choice("Durakta nasıl bekleriz?", [
      { icon: "🧍", text: "Annemizin yanında sakince", ok: true, fb: "Aferin! Durakta sağa sola koşmadan bekleriz." },
      { icon: "🏃", text: "Yolda koşarak", ok: false, fb: "Durakta koşmayız, annemizin yanında bekleriz." },
    ]);
    const bus = S.prop("🚌", 120, 4, 30);
    bus.style.transition = "left 1.5s ease-out";
    await S.wait(50);
    bus.style.left = "78%";
    await S.wait(1600);
    await S.narrate("Otobüs geldi. Kapıdan inen yolcular var.");
    await S.choice("Otobüsün kapısı açıldı. Ne yaparız?", [
      { icon: "🚪", text: "Önce inenleri bekleriz", ok: true, fb: "Doğru! Önce inenlere yol veririz." },
      { icon: "💥", text: "İtişerek bineriz", ok: false, fb: "İtişmeyiz. Önce inenler iner, sonra biz bineriz." },
    ]);
    await S.choice("Otobüse binerken ne deriz?", [
      { icon: "✨", text: "Bismillah", ok: true, fb: "Maşallah! Araca binerken Bismillah deriz." },
      { icon: "🤐", text: "Hiçbir şey", ok: false, fb: "Bir araca binerken Bismillah deriz." },
    ]);
    await S.narrate("— İkinci bölüm —");
    S.el.querySelectorAll(".actor, .prop").forEach((e) => e.remove());
    S.el.querySelector(".bgsvg").remove();
    S.bg("bus");
    const mom2 = S.actor("mom", 20);
    const kid2 = S.actor("kid", 82);
    const bag = S.prop("🎒", 66, 22, 7);
    await S.narrate("{ad} koltuğa oturdu. Çantasını yanındaki boş koltuğa koydu.");
    await S.choice("Çantamız boş koltukta. Ne yaparız?", [
      { icon: "🎒", text: "Kucağımıza alırız", ok: true, fb: "Aferin! Çantamızla başkalarının yerini kapatmayız." },
      { icon: "🪑", text: "Orada kalsın", ok: false, fb: "Boş koltuğa çanta koyarsak başkaları oturamaz." },
    ]);
    bag.style.left = "82%";
    const nine = S.actor("babaanne", 112);
    await S.walk(nine, 64);
    await S.narrate("Sıradaki durakta {babaanne} bindi. Oturacak yer yok, ayakta kaldı.");
    await S.choice("{babaanne} ayakta kaldı. Ne yaparız?", [
      { icon: "💺", text: "Kalkıp yerimizi veririz", ok: true, fb: "Maşallah! Büyüklere, hastalara yerimizi veririz." },
      { icon: "🙈", text: "Görmezden geliriz", ok: false, fb: "Yaşlılara ve büyüklere yerimizi veririz." },
    ]);
    await S.walk(kid2, 50);
    await S.say(kid2, "Buyurun {babaanne}ciğim, buraya oturun.");
    await S.say(nine, "Allah senden razı olsun yavrum!");
    await S.choice("Otobüste annemizle konuşacağız. Nasıl konuşuruz?", [
      { icon: "🤫", text: "Yavaş sesle", ok: true, fb: "Aferin! Kimseyi rahatsız etmeyiz." },
      { icon: "📢", text: "Bağırarak", ok: false, fb: "Otobüste yüksek sesle konuşmayız, kimseyi rahatsız etmeyiz." },
    ]);
    await S.say(mom2, "Seninle gurur duyuyorum {ad}, maşallah!");
  }},

  /* ---------------- Cami ---------------- */
  { id: "o_cami", name: "Camiye Gidiyoruz", emoji: "🕌", color: "#0f766e", recap: [
      ["👟", "Ayakkabılarımızı ayakkabılığa koyarız."],
      ["🦶", "Camiye sağ ayakla girer, sol ayakla çıkarız."],
      ["🤫", "Camide koşmayız, sessiz oluruz."],
      ["🚫", "Namaz kılanın önünden geçmeyiz."],
      ["📿", "Namazı beklerken Allah'ı anarız."],
    ], async run(S) {
    S.bg("mosque");
    const dad = S.actor("dad", -12);
    const kid = S.actor("kid", -22);
    await S.narrate("Cuma günü. {ad} babasıyla camiye geldi.");
    await Promise.all([S.walk(dad, 16), S.walk(kid, 28)]);
    await S.choice("Camiye girmeden önce ayakkabılarımızı ne yaparız?", [
      { icon: "👟", text: "Ayakkabılığa koyarız", ok: true, fb: "Aferin! Ayakkabılarımızı çıkarıp ayakkabılığa koyarız." },
      { icon: "🌪️", text: "Kapının önüne atarız", ok: false, fb: "Ayakkabılarımızı düzgünce ayakkabılığa koyarız." },
    ]);
    await S.choice("Camiye hangi ayağımızla gireriz?", [
      { icon: "🦶", text: "Sağ ayağımızla", ok: true, fb: "Doğru! Camiye sağ ayakla girer, sol ayakla çıkarız." },
      { icon: "🦵", text: "Sol ayağımızla", ok: false, fb: "Camiye sağ ayakla gireriz." },
    ]);
    await S.narrate("İçerisi kocaman ve halısı yemyeşil!");
    await S.choice("Cami çok büyük. Koşup oynayalım mı?", [
      { icon: "🤫", text: "Hayır, sessiz dururuz", ok: true, fb: "Maşallah! Cami Allah'ın evidir, orada koşmayız." },
      { icon: "🏃", text: "Evet, koşalım", ok: false, fb: "Cami oyun yeri değildir. Saygıyla, sessizce dururuz." },
    ]);
    await S.narrate("— İkinci bölüm —");
    const amca = S.actor("amca", 60);
    await S.narrate("{amca} namaz kılıyor. {ad} babasının yanına gitmek istiyor.");
    await S.choice("{amca} namaz kılıyor. Önünden geçelim mi?", [
      { icon: "🔄", text: "Hayır, arkasından dolaşırız", ok: true, fb: "Aferin! Namaz kılanın önünden asla geçmeyiz." },
      { icon: "➡️", text: "Evet, önünden geçeriz", ok: false, fb: "Namaz kılan birinin önünden geçmeyiz." },
    ]);
    await S.walk(kid, 22);
    await S.choice("Namazı beklerken ne yaparız?", [
      { icon: "📿", text: "Sübhanallah, Elhamdülillah deriz", ok: true, fb: "Maşallah! Namazı beklerken Allah'ı anarız." },
      { icon: "📱", text: "Telefonla oynarız", ok: false, fb: "Camide boş durmayız, Allah'ı anar, dua ederiz." },
    ]);
    await S.say(kid, "Sübhanallah, Elhamdülillah, Allahu Ekber.");
    await S.walk(amca, 40);
    await S.say(amca, "Maşallah {ad}, camide ne kadar edeplisin!");
    await S.choice("Namaz bitti, çıkıyoruz. Hangi ayakla çıkarız?", [
      { icon: "🦵", text: "Sol ayağımızla", ok: true, fb: "Evet! Camiden sol ayakla çıkarız." },
      { icon: "🦶", text: "Sağ ayağımızla", ok: false, fb: "Camiye sağ ayakla girer, sol ayakla çıkarız." },
    ]);
  }},

  /* ---------------- Konuşma ---------------- */
  { id: "o_konusma", name: "Güzel Konuşalım", emoji: "🗣️", color: "#ea580c", recap: [
      ["🙂", "Nasılsın denince Elhamdülillah iyiyim deriz."],
      ["👀", "Konuşanın sözünü kesmeyiz."],
      ["🙏", "Bir şey isterken rica ederiz."],
      ["🌱", "Yapacağımız işe inşallah deriz."],
      ["😌", "Kızınca bağırmayız, sakin oluruz."],
    ], async run(S) {
    S.bg("salon");
    const nine = S.actor("babaanne", 78);
    const kid = S.actor("kid", 50);
    const kiz2 = S.actor("kiz2", 30);
    await S.say(nine, "{ad}, nasılsın yavrum?");
    await S.choice("{babaanne} nasılsın diye sordu. Ne deriz?", [
      { icon: "🙂", text: "Elhamdülillah iyiyim, siz nasılsınız?", ok: true, fb: "Maşallah! Allah'a şükreder, biz de hatırını sorarız." },
      { icon: "😐", text: "İyiyim, o kadar", ok: false, fb: "Elhamdülillah iyiyim, siz nasılsınız deriz." },
    ]);
    await S.say(kid, "Elhamdülillah iyiyim {babaanne}ciğim, siz nasılsınız?");
    await S.say(kiz2, "Bugün okulda çok güzel bir şey oldu, anlatayım...");
    await S.choice("{kiz2} bir şey anlatıyor. Biz de konuşmak istiyoruz. Ne yaparız?", [
      { icon: "👂", text: "Sözünü bitirmesini bekleriz", ok: true, fb: "Aferin! Konuşanın sözünü kesmeyiz." },
      { icon: "🗣️", text: "Araya gireriz", ok: false, fb: "Konuşan birinin sözünü kesmeyiz, sıramızı bekleriz." },
    ]);
    await S.choice("{kiz2}dan su isteyeceğiz. Nasıl isteriz?", [
      { icon: "🙏", text: "Bana su verir misin abla?", ok: true, fb: "Ne güzel! Bir şey isterken rica ederiz." },
      { icon: "😠", text: "Su ver!", ok: false, fb: "Emreder gibi konuşmayız, verir misin diye rica ederiz." },
    ]);
    await S.say(kiz2, "Tabii canım, buyur! Ne kadar kibar konuşuyorsun.");
    await S.narrate("— İkinci bölüm —");
    const kiz3 = S.actor("kiz3", 12);
    await S.say(kiz3, "Yarın parka gidelim mi {ad}?");
    await S.choice("Yarın parka gideceğiz. Ne deriz?", [
      { icon: "🌱", text: "İnşallah gideriz", ok: true, fb: "Maşallah! Yapacağımız işlere inşallah deriz." },
      { icon: "💯", text: "Kesin gideceğiz", ok: false, fb: "Yarın ne olacağını Allah bilir. İnşallah gideriz deriz." },
    ]);
    const kiz1 = S.actor("kiz1", -10);
    await S.walk(kiz1, 64);
    S.prop("🧸", 64, 30, 6);
    await S.narrate("{kiz1} gelip oyuncak ayıyı kaptı. {ad} birden çok kızdı!");
    await S.choice("Çok kızdık. Ne yaparız?", [
      { icon: "😌", text: "Sakin olur, güzelce isteriz", ok: true, fb: "Maşallah! Gerçek güçlü, öfkelenince kendini tutandır." },
      { icon: "😡", text: "Bağırırız", ok: false, fb: "Bağırmayız. Sakin olur, güzel sözle konuşuruz." },
    ]);
    await S.say(kid, "{kiz1}, oyuncağımı geri verir misin? İstersen birlikte oynayalım.");
    await S.say(kiz1, "Özür dilerim {ad}, al. Hadi birlikte oynayalım!");
    await S.say(nine, "Maşallah, ne kadar güzel konuşuyorsunuz!");
  }},

  /* ---------------- Ders ---------------- */
  { id: "o_ders", name: "Kuran Kursunda", emoji: "📚", color: "#4f46e5", recap: [
      ["⏰", "Derse geç kalmayız."],
      ["✋", "Konuşmak için parmak kaldırırız."],
      ["🤫", "Derste arkadaşlarımızla konuşmayız."],
      ["✏️", "Arkadaşımızın eşyasını izinsiz almayız."],
      ["❓", "Anlamadığımızı hocamıza sorarız."],
    ], async run(S) {
    S.bg("classroom");
    const hoca = S.actor("hoca", 80, "Hocamız");
    const kiz1 = S.actor("kiz1", 24);
    const kid = S.actor("kid", -10);
    await S.narrate("{ad} Kuran kursuna geldi. Ders başlamak üzere.");
    await S.walk(kid, 40);
    await S.choice("Ders başlamak üzere. Ne yaparız?", [
      { icon: "🪑", text: "Yerimize oturup bekleriz", ok: true, fb: "Aferin! Hocamız gelmeden yerimize otururuz." },
      { icon: "🏃", text: "Sınıfta koşarız", ok: false, fb: "Derse hazır bir şekilde yerimizde bekleriz." },
    ]);
    await S.say(hoca, "Esselâmü aleyküm çocuklar! Bugün Elif Ba öğreneceğiz.");
    await S.choice("Hocamıza bir şey söylemek istiyoruz. Ne yaparız?", [
      { icon: "✋", text: "Parmak kaldırırız", ok: true, fb: "Maşallah! Konuşmak için parmak kaldırıp izin isteriz." },
      { icon: "📢", text: "Bağırarak söyleriz", ok: false, fb: "Derste bağırmayız, parmak kaldırırız." },
    ]);
    S.action(kid, "waving", 1200);
    await S.say(hoca, "Buyur {ad}.");
    await S.say(kid, "Hocam, Elif harfini çok seviyorum!");
    await S.narrate("— İkinci bölüm —");
    await S.say(kiz1, "Psst {ad}! Bak ne buldum!");
    await S.choice("Hocamız anlatırken {kiz1} bizimle konuşmak istiyor. Ne yaparız?", [
      { icon: "🤫", text: "Ders bitince konuşuruz", ok: true, fb: "Aferin! Derste arkadaşlarımızla konuşmayız." },
      { icon: "💬", text: "Hemen konuşuruz", ok: false, fb: "Hocamız anlatırken onu dinleriz, sonra konuşuruz." },
    ]);
    S.prop("✏️", 24, 32, 5);
    await S.narrate("Eyvah, kalemimiz kırıldı! {kiz1}'un masasında bir kalem var.");
    await S.choice("Kalemimiz kırıldı. Ne yaparız?", [
      { icon: "🙏", text: "{kiz1}'a sorarız", ok: true, fb: "Doğru! Arkadaşlarımızın eşyalarını izinsiz almayız." },
      { icon: "✋", text: "Sormadan alırız", ok: false, fb: "Arkadaşımızın eşyasını izin almadan almayız." },
    ]);
    await S.say(kiz1, "Tabii, al {ad}!");
    await S.choice("Hocamızın anlattığı bir şeyi anlamadık. Ne yaparız?", [
      { icon: "❓", text: "Hocamıza sorarız", ok: true, fb: "Maşallah! Anlamadığımızı hocamıza sorarız." },
      { icon: "🤐", text: "Hiç sormayız", ok: false, fb: "Anlamadığımızı sormaktan çekinmeyiz." },
    ]);
    await S.say(hoca, "Ne güzel bir soru {ad}! Böyle öğrenciler çok severim.");
  }},

  /* ---------------- Selamlaşma ---------------- */
  { id: "o_selam", name: "Selam Verelim", emoji: "👋", color: "#9333ea", recap: [
      ["🚶", "Yürüyen, oturana önce selam verir."],
      ["🙂", "Selamı gülümseyerek, yüzüne bakarak veririz."],
      ["⭐", "Selamı aynısıyla ya da daha güzeliyle alırız."],
      ["👥", "Bir topluluğa gelince önce biz selam veririz."],
      ["🚗", "Araçtaki, yürüyene önce selam verir."],
    ], async run(S) {
    S.bg("street");
    const mom = S.actor("mom", -12);
    const kid = S.actor("kid", -22);
    const amca = S.actor("amca", 74);
    S.prop("🪑", 74, 2, 10);
    await S.narrate("{ad} annesiyle yürüyor. {amca} bankta oturuyor.");
    await Promise.all([S.walk(mom, 36), S.walk(kid, 50)]);
    await S.choice("Biz yürüyoruz, {amca} oturuyor. Kim önce selam verir?", [
      { icon: "🚶", text: "Biz veririz", ok: true, fb: "Aferin! Yürüyen, oturana önce selam verir." },
      { icon: "🪑", text: "{amca} verir", ok: false, fb: "Yürüyen kişi oturana önce selam verir. Yani biz!" },
    ]);
    await S.choice("Selamı nasıl veririz?", [
      { icon: "😊", text: "Gülümseyip yüzüne bakarak", ok: true, fb: "Maşallah! Güler yüzle selam veririz." },
      { icon: "🙄", text: "Başka yere bakarak", ok: false, fb: "Selamı yüzüne bakarak, gülümseyerek veririz." },
    ]);
    await S.say(kid, "Esselâmü aleyküm {amca}!");
    await S.say(amca, "Ve aleykümüsselâm ve rahmetullâh {ad}!");
    await S.narrate("{amca} selamı daha güzeliyle aldı. Biz de öyle yapabiliriz.");
    await S.narrate("— İkinci bölüm —");
    S.el.querySelectorAll(".actor, .prop").forEach((e) => e.remove());
    S.el.querySelector(".bgsvg").remove();
    S.bg("salon");
    S.actor("babaanne", 60);
    S.actor("anneanne", 74);
    S.actor("teyze", 88);
    const kid2 = S.actor("kid", -10);
    await S.narrate("{babaanne}, {anneanne} ve {teyze} salonda oturuyor.");
    await S.walk(kid2, 30);
    await S.choice("Kalabalık bir odaya girdik. Kim önce selam verir?", [
      { icon: "👥", text: "Biz veririz", ok: true, fb: "Doğru! Yeni gelen, oradakilere önce selam verir." },
      { icon: "⏳", text: "Onların vermesini bekleriz", ok: false, fb: "Yeni gelen kişi önce selam verir." },
    ]);
    await S.say(kid2, "Esselâmü aleyküm ve rahmetullâhi ve berakâtüh!");
    await S.narrate("Hep birlikte: Ve aleykümüsselâm ve rahmetullâhi ve berakâtüh!");
    await S.choice("Babamız arabayla geldi, biz yürüyoruz. Kim önce selam verir?", [
      { icon: "🚗", text: "Arabadaki babamız", ok: true, fb: "Evet! Araçtaki kişi, yürüyene önce selam verir." },
      { icon: "🚶", text: "Yürüyen biz", ok: false, fb: "Araçtaki kişi, yürüyene önce selam verir." },
    ]);
    await S.narrate("Selam, Müslümanların birbirine en güzel hediyesidir.");
  }},

  /* ---------------- Büyüklere saygı ---------------- */
  { id: "o_buyukler", name: "Büyüklerimiz", emoji: "👴", color: "#7c3aed", recap: [
      ["🧍", "Büyükler gelince toparlanır, yer veririz."],
      ["🦵", "Yanlarında edeple otururuz."],
      ["🏃", "İstediklerini hemen yaparız."],
      ["🙏", "Hata yapınca özür dileriz."],
      ["🤫", "Büyüklerle tartışmayız."],
    ], async run(S) {
    S.bg("salon");
    const kid = S.actor("kid", 70);
    await S.narrate("{ad} salonda koltuğa uzanmış dinleniyordu.");
    const nine = S.actor("anneanne", -12);
    await S.walk(nine, 30);
    await S.choice("{anneanne} odaya girdi. Ne yaparız?", [
      { icon: "🧍", text: "Toparlanır, yer veririz", ok: true, fb: "Maşallah! Büyüklerimiz gelince toparlanır, onlara yer veririz." },
      { icon: "🛋️", text: "Uzanmaya devam ederiz", ok: false, fb: "Büyüklerimiz gelince hemen toparlanırız." },
    ]);
    await S.say(kid, "Buyurun {anneanne}ciğim, buraya oturun.");
    await S.walk(nine, 66);
    await S.walk(kid, 44);
    await S.choice("Büyüklerin yanında nasıl otururuz?", [
      { icon: "🧘", text: "Edeple, düzgünce", ok: true, fb: "Aferin! Ayaklarımızı uzatmaz, edeple otururuz." },
      { icon: "🦵", text: "Ayak ayak üstüne atarak", ok: false, fb: "Büyüklerin yanında ayaklarımızı uzatmaz, edeple otururuz." },
    ]);
    await S.say(nine, "{ad}, bana bir bardak su getirir misin?");
    await S.choice("{anneanne} su istedi. Ne yaparız?", [
      { icon: "🏃", text: "Hemen getiririz", ok: true, fb: "Maşallah! Büyüklerimizin istediğini hemen yaparız." },
      { icon: "⏳", text: "Sonra getiririz", ok: false, fb: "Büyüklerimizi bekletmeyiz." },
    ]);
    await S.walk(kid, 10);
    const cup = S.prop("🥛", 14, 30, 5);
    await S.narrate("— İkinci bölüm —");
    await S.narrate("Eyvah! Bardak elinden kaydı ve kırıldı!");
    cup.textContent = "💥";
    await S.choice("Bardağı kırdık. Ne yaparız?", [
      { icon: "🙏", text: "Özür dileriz", ok: true, fb: "Aferin! Hata yapınca pişman olur, özür dileriz." },
      { icon: "🙈", text: "Saklarız", ok: false, fb: "Hatamızı saklamayız, doğruyu söyleyip özür dileriz." },
    ]);
    cup.remove();
    await S.walk(kid, 48);
    await S.say(kid, "{anneanne}ciğim, bardağı kırdım. Özür dilerim.");
    await S.say(nine, "Önemli değil yavrum, doğruyu söylediğin için aferin sana.");
    await S.say(nine, "Ama artık çok geç oldu, uyku vakti geldi.");
    await S.choice("Daha oynamak istiyoruz ama {anneanne} uyku vakti dedi. Ne yaparız?", [
      { icon: "🙂", text: "Peki deriz, tartışmayız", ok: true, fb: "Maşallah! Büyüklerimizle tartışmayız." },
      { icon: "😤", text: "Hayır diye tartışırız", ok: false, fb: "Büyüklerimize karşılık vermeyiz, güzelce peki deriz." },
    ]);
    await S.say(nine, "Allah senden razı olsun {ad}. Seni çok seviyorum!");
  }},

  /* ---------------- Oyun ---------------- */
  { id: "o_oyun", name: "Oyun Zamanı", emoji: "🧸", color: "#0d9488", recap: [
      ["🤝", "Oyuncaklarımızı paylaşırız."],
      ["🤕", "Oynarken kimseye zarar vermeyiz."],
      ["📣", "Büyüklerimiz çağırınca hemen gideriz."],
      ["💔", "Oyuncak kırılınca ağlamayız."],
      ["🧺", "Oyun bitince oyuncakları toplarız."],
    ], async run(S) {
    S.bg("salon");
    const kid = S.actor("kid", 40);
    const kiz1 = S.actor("kiz1", 62);
    const blocks = S.prop("🧱", 51, 2, 8);
    await S.narrate("{ad} ile {kiz1} küplerle kule yapıyor.");
    await S.say(kiz1, "{ad}, senin arabanla da oynayabilir miyim?");
    await S.choice("{kiz1} arabamızla oynamak istiyor. Ne yaparız?", [
      { icon: "🤝", text: "Paylaşırız", ok: true, fb: "Maşallah! Allah paylaşanları sever." },
      { icon: "🙅", text: "Vermeyiz", ok: false, fb: "Oyuncaklarımızı arkadaşlarımızla paylaşırız." },
    ]);
    S.prop("🚗", 62, 2, 6);
    await S.narrate("{kiz1} kuleyi yanlışlıkla devirdi. {ad} çok sinirlendi!");
    blocks.textContent = "🧩";
    await S.choice("Kule yıkıldı. Ne yaparız?", [
      { icon: "🤗", text: "Olsun deriz, yeniden yaparız", ok: true, fb: "Aferin! Oynarken arkadaşımıza zarar vermeyiz." },
      { icon: "👊", text: "{kiz1}'u iteriz", ok: false, fb: "Arkadaşımıza asla zarar vermeyiz. Sakin oluruz." },
    ]);
    const dad = S.actor("dad", -12);
    await S.walk(dad, 16);
    await S.say(dad, "{ad}, gelip bana yardım eder misin?");
    await S.choice("Babamız çağırıyor. Ne yaparız?", [
      { icon: "📣", text: "Oyuna ara verip gideriz", ok: true, fb: "Maşallah! Büyüklerimiz çağırınca hemen gideriz." },
      { icon: "🧸", text: "Duymazdan geliriz", ok: false, fb: "Büyüklerimiz bir şey isteyince oyuna ara veririz." },
    ]);
    await S.walk(kid, 26);
    await S.say(dad, "Teşekkürler oğlum! Şimdi oyununa dönebilirsin.");
    await S.walk(dad, -14);
    await S.narrate("— İkinci bölüm —");
    const car = S.prop("💔", 62, 2, 6);
    await S.narrate("Eyvah! En sevdiğimiz oyuncak araba kırıldı.");
    await S.choice("Oyuncağımız kırıldı. Ne yaparız?", [
      { icon: "🤲", text: "Önce Allah'tan, sonra babamızdan isteriz", ok: true, fb: "Aferin! Ağlamayız, önce Allah'tan sonra babamızdan isteriz." },
      { icon: "😭", text: "Bağıra bağıra ağlarız", ok: false, fb: "Ağlayıp bağırmayız. Allah'tan isteriz, sonra babamıza söyleriz." },
    ]);
    car.remove();
    await S.say(kid, "Allah'ım bana yeni bir araba ver. Babacığıma da söyleyeceğim.");
    await S.narrate("Oyun bitti, akşam oldu. Odada oyuncaklar her yerde!");
    await S.choice("Oyun bitti. Ne yaparız?", [
      { icon: "🧺", text: "Oyuncakları toplarız", ok: true, fb: "Maşallah! Oyun bitince oyuncakları güzelce toplarız." },
      { icon: "🛋️", text: "Öyle bırakırız", ok: false, fb: "Oyuncakları dağınık bırakmayız, toplarız." },
    ]);
    S.el.querySelectorAll(".prop").forEach((p) => p.remove());
    await S.say(kiz1, "Ne güzel oynadık {ad}, odamız da tertemiz oldu!");
  }},

  /* ---------------- Yatma ---------------- */
  { id: "o_yatma", name: "Hayırlı Geceler", emoji: "🌙", color: "#1e3a8a", recap: [
      ["⏰", "Annemiz söyleyince hemen yatmaya hazırlanırız."],
      ["🪥", "Dişlerimizi fırçalar, abdest alırız."],
      ["👑", "Âyete'l-Kürsî ve İhlas, Felak, Nas okuruz."],
      ["👉", "Sağ tarafımıza yatar, uyku duasını okuruz."],
      ["🚪", "Gece anne babamızın odasına kapıyı çalarak gireriz."],
    ], async run(S) {
    S.bg("bedroomNight");
    const mom = S.actor("mom", 20);
    const kid = S.actor("kid", 44);
    await S.narrate("Akşam oldu. Gökyüzünde ay ve yıldızlar parlıyor.");
    await S.say(mom, "{ad}, yatma vakti geldi.");
    await S.choice("Annemiz yatma vakti dedi. Ne yaparız?", [
      { icon: "🛏️", text: "Hemen hazırlanırız", ok: true, fb: "Aferin! Annemiz söyleyince hemen hazırlanırız." },
      { icon: "🎮", text: "Biraz daha oynarız", ok: false, fb: "Geç saatlere kalmayız, hemen hazırlanırız." },
    ]);
    await S.choice("Yatmadan önce ne yaparız?", [
      { icon: "🪥", text: "Dişlerimizi fırçalarız", ok: true, fb: "Maşallah! Dişlerimizi mutlaka fırçalarız." },
      { icon: "🍬", text: "Şeker yeriz", ok: false, fb: "Yatmadan önce dişlerimizi fırçalarız." },
    ]);
    await S.narrate("{ad} dişlerini fırçaladı ve abdest aldı.");
    const dad = S.actor("dad", -12);
    await S.walk(dad, 10);
    await S.choice("Babamıza ne deriz?", [
      { icon: "🤗", text: "Hayırlı geceler der, öperiz", ok: true, fb: "Ne güzel! Büyüklerimize hayırlı geceler der, onları öperiz." },
      { icon: "😶", text: "Hiçbir şey demeyiz", ok: false, fb: "Yatmadan önce ailemize hayırlı geceler deriz." },
    ]);
    await S.say(kid, "Hayırlı geceler babacığım, hayırlı geceler anneciğim!");
    await S.say(dad, "Hayırlı geceler aslanım, Allah'a emanet ol.");
    S.lieDown(kid);
    const quilt = S.blanket();
    await S.choice("Yatağa girdik. Ne okuruz?", [
      { icon: "👑", text: "Âyete'l-Kürsî ve İhlas, Felak, Nas", ok: true, fb: "Maşallah! Okuyup ellerimize üfler, vücudumuza süreriz." },
      { icon: "📺", text: "Hiçbir şey okumayız", ok: false, fb: "Yatarken Âyete'l-Kürsî ve üç İhlas, Felak, Nas okuruz." },
    ]);
    await S.choice("Hangi tarafımıza yatarız?", [
      { icon: "👉", text: "Sağ tarafımıza", ok: true, fb: "Doğru! Sağ tarafımıza dönerek yatarız." },
      { icon: "👈", text: "Sol tarafımıza", ok: false, fb: "Peygamberimiz sağ tarafına yatardı." },
    ]);
    await S.say(kid, "Bismikellâhümme emûtü ve ahyâ.");
    await Promise.all([S.walk(mom, -15), S.walk(dad, -15)]);
    await S.narrate("— İkinci bölüm —");
    await S.narrate("Gece yarısı {ad} korkunç bir rüya gördü ve uyandı.");
    await S.choice("Kötü bir rüya gördük. Ne yaparız?", [
      { icon: "🤲", text: "Allah'a sığınırız", ok: true, fb: "Aferin! Korkmayız, Allah'a sığınırız. Kötü rüyayı kimseye anlatmayız." },
      { icon: "😱", text: "Bağırıp ağlarız", ok: false, fb: "Korkmayız. Allah'a sığınırız, O bizi korur." },
    ]);
    quilt.remove();
    S.getUp(kid);
    kid.style.left = "60%";
    const door = S.door(18);
    await S.walk(kid, 34);
    await S.choice("Annemizin yanına gitmek istiyoruz. Kapıları kapalı. Ne yaparız?", [
      { icon: "🚪", text: "Kapıyı çalıp izin isteriz", ok: true, fb: "Maşallah! Anne babamızın odasına kapıyı çalmadan girmeyiz." },
      { icon: "💨", text: "Hemen dalarız", ok: false, fb: "Gece anne babamızın odasına izin isteyerek gireriz." },
    ]);
    S.knock(door);
    await S.openDoor(door);
    const mom2 = S.actor("mom", 18);
    await S.say(mom2, "Kapıyı çaldığın için aferin. Gel yavrum, korkma. Allah seni korur.");
    await S.say(kid, "Teşekkürler anneciğim. Euzü billahi mineşşeytanirracim.");
    await S.say(mom2, "Hayırlı geceler {ad}. Allah'a emanet ol.");
  }},
);
