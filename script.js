(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var U = "https://images.unsplash.com/photo-";
  var Q = "?auto=format&fit=crop&w=800&q=75";

  /* ---------- если фото не загрузилось, остаётся цветная заглушка ---------- */
  function guard(img) {
    var hide = function () { img.classList.add("broken"); };
    img.addEventListener("error", hide);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) hide();
  }
  $$("img").forEach(guard);

  /* ---------- меню ---------- */
  var burger = $("#burger"), nav = $("#nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  }
  burger.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });

  /* ---------- калькулятор ---------- */
  var form = $("#calcForm");
  function val(name) { return parseFloat(form.elements[name].value) || 0; }
  function calc() {
    var age = val("age"), h = val("height"), w = val("weight");
    if (!age || !h || !w) return;
    var bmr = 10 * w + 6.25 * h - 5 * age + (form.elements.sex.value === "m" ? 5 : -161);
    var k = bmr * parseFloat(form.elements.activity.value);
    k *= { lose: 0.85, keep: 1, gain: 1.1 }[form.elements.goal.value];
    k = Math.round(k / 10) * 10;
    var prot = Math.round(w * 1.6);
    var fat = Math.round(k * 0.28 / 9);
    var carb = Math.max(0, Math.round((k - prot * 4 - fat * 9) / 4));
    $("#kcal").textContent = k.toLocaleString("ru-RU");
    $("#prot").textContent = prot + " г";
    $("#fat").textContent = fat + " г";
    $("#carb").textContent = carb + " г";
    $("#bProt").style.width = Math.min(100, prot * 4 / k * 100) + "%";
    $("#bFat").style.width = Math.min(100, fat * 9 / k * 100) + "%";
    $("#bCarb").style.width = Math.min(100, carb * 4 / k * 100) + "%";
    $("#waterNorm").textContent = (Math.round(w * 30 / 50) * 50 / 1000).toLocaleString("ru-RU") + " л";
    var bmi = w / Math.pow(h / 100, 2);
    var cat = bmi < 18.5 ? "ниже нормы" : bmi < 25 ? "норма" : bmi < 30 ? "выше нормы" : "ожирение";
    $("#bmi").textContent = bmi.toFixed(1).replace(".", ",") + " (" + cat + ")";
  }
  form.addEventListener("input", calc);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  calc();

  /* ---------- рецепты ---------- */
  var RECIPES = [
    { t: "Тост с авокадо и яйцом", c: "Завтрак", kcal: 360, min: 10, img: "1482049016688-2d3e1b311543", e: "🥑",
      ing: ["Цельнозерновой хлеб — 2 ломтика", "Авокадо — ½ шт.", "Яйцо — 1–2 шт.", "Лимонный сок, соль, перец"],
      steps: ["Подсушите хлеб на сухой сковороде или в тостере.", "Разомните авокадо вилкой с лимонным соком и солью.", "Сварите яйцо пашот или всмятку.", "Намажьте авокадо на хлеб и выложите яйцо."] },
    { t: "Смузи-боул с ягодами", c: "Завтрак", kcal: 310, min: 8, img: "1551183053-bf91a1d81141", e: "🍓",
      ing: ["Замороженные ягоды — 150 г", "Банан — 1 шт.", "Натуральный йогурт — 100 г", "Гранола и семена чиа — по 1 ст. ложке"],
      steps: ["Взбейте ягоды, банан и йогурт до густой массы.", "Переложите в миску.", "Посыпьте гранолой и семенами чиа."] },
    { t: "Боул с киноа и овощами", c: "Обед", kcal: 430, min: 25, img: "1512621776951-a57141f2eefd", e: "🥗",
      ing: ["Киноа — 80 г (сухой)", "Нут консервированный — 100 г", "Огурец, помидоры, шпинат", "Оливковое масло, лимон"],
      steps: ["Отварите киноа 12–15 минут и дайте остыть.", "Нарежьте овощи, смешайте с нутом.", "Заправьте маслом и лимонным соком, выложите на киноа."] },
    { t: "Салат с курицей и зеленью", c: "Обед", kcal: 380, min: 20, img: "1546069901-ba9599a7e63c", e: "🍗",
      ing: ["Куриная грудка — 150 г", "Листовой салат — большая горсть", "Помидоры черри — 6 шт.", "Йогурт, горчица, чеснок для заправки"],
      steps: ["Отварите или запеките грудку, нарежьте ломтиками.", "Смешайте йогурт, горчицу и чеснок.", "Соберите салат и полейте заправкой."] },
    { t: "Запечённый лосось с овощами", c: "Ужин", kcal: 470, min: 30, img: "1467003909585-2f8a72700288", e: "🐟",
      ing: ["Филе лосося — 150 г", "Брокколи — 150 г", "Лимон, укроп", "Оливковое масло — 1 ч. ложка"],
      steps: ["Разогрейте духовку до 200 °C.", "Выложите рыбу и брокколи на противень, сбрызните маслом.", "Запекайте 15–18 минут, подавайте с лимоном и укропом."] },
    { t: "Овощи гриль с зеленью", c: "Ужин", kcal: 260, min: 25, img: "1498837167922-ddd27525d352", e: "🥦",
      ing: ["Кабачок, перец, баклажан", "Оливковое масло", "Чеснок, базилик, соль"],
      steps: ["Нарежьте овощи крупными ломтиками.", "Смешайте с маслом и чесноком.", "Обжарьте на гриле или сковороде по 3–4 минуты с каждой стороны."] },
    { t: "Зелёный салат с яйцом", c: "Перекус", kcal: 190, min: 10, img: "1540189549336-e6e99c3679fe", e: "🥬",
      ing: ["Смесь салатов — 80 г", "Яйцо — 1 шт.", "Огурец", "Масло и лимон"],
      steps: ["Отварите яйцо вкрутую.", "Нарежьте огурец, смешайте с листьями.", "Добавьте яйцо и заправку."] },
    { t: "Тарелка свежих овощей и фруктов", c: "Перекус", kcal: 150, min: 5, img: "1490474418585-ba9bad8fd0ea", e: "🍎",
      ing: ["Морковь, огурец, сельдерей", "Яблоко или груша", "Хумус — 2 ст. ложки"],
      steps: ["Нарежьте овощи и фрукты палочками и дольками.", "Подавайте с хумусом."] }
  ];
  var cats = ["Все", "Завтрак", "Обед", "Ужин", "Перекус"], current = "Все";
  var filters = $("#filters"), grid = $("#grid");

  function renderFilters() {
    filters.innerHTML = "";
    cats.forEach(function (c) {
      var b = document.createElement("button");
      b.className = "f"; b.type = "button"; b.textContent = c;
      b.setAttribute("aria-pressed", c === current);
      b.addEventListener("click", function () { current = c; renderFilters(); renderGrid(); });
      filters.appendChild(b);
    });
  }
  function renderGrid() {
    grid.innerHTML = "";
    RECIPES.forEach(function (r, i) {
      if (current !== "Все" && r.c !== current) return;
      var b = document.createElement("button");
      b.className = "rc"; b.type = "button";
      b.innerHTML = '<div class="ph" data-e="' + r.e + '"><span class="tag">' + r.c + '</span><img loading="lazy" alt="' + r.t + '" src="' + U + r.img + Q + '"></div>' +
        "<h3>" + r.t + '</h3><p class="meta">' + r.min + " мин · " + r.kcal + " ккал</p>";
      guard($("img", b));
      b.addEventListener("click", function () { openModal(r); });
      grid.appendChild(b);
    });
  }
  renderFilters(); renderGrid();

  /* ---------- окно рецепта ---------- */
  var modal = $("#modal");
  function openModal(r) {
    var img = $("#mImg");
    img.classList.remove("broken");
    img.src = U + r.img + "?auto=format&fit=crop&w=1100&q=75";
    img.alt = r.t;
    guard(img);
    $("#mTitle").textContent = r.t;
    $("#mMeta").textContent = r.c + " · " + r.min + " мин · " + r.kcal + " ккал на порцию";
    $("#mIng").innerHTML = r.ing.map(function (x) { return "<li>" + x + "</li>"; }).join("");
    $("#mSteps").innerHTML = r.steps.map(function (x) { return "<li>" + x + "</li>"; }).join("");
    if (modal.showModal) modal.showModal(); else modal.setAttribute("open", "");
  }
  $("#mClose").addEventListener("click", function () { modal.close(); });
  modal.addEventListener("click", function (e) { if (e.target === modal) modal.close(); });

  /* ---------- тарелка ---------- */
  var PLATE = [
    { n: "Овощи и фрукты", p: 50, t: "Половина тарелки. Чем разнообразнее цвета, тем больше витаминов и клетчатки. Картофель сюда не входит." },
    { n: "Цельные злаки", p: 25, t: "Четверть тарелки. Гречка, бурый рис, киноа, цельнозерновой хлеб дают долгую энергию и чувство сытости." },
    { n: "Белок", p: 25, t: "Четверть тарелки. Рыба, птица, яйца, бобовые, творог и тофу. Белок нужен мышцам и помогает дольше не голодать." }
  ];
  var segs = $$(".seg-c"), tabs = $("#plateTabs");
  function pick(i) {
    segs.forEach(function (s, j) { s.classList.toggle("on", i === j); });
    $$(".tab", tabs).forEach(function (t, j) { t.setAttribute("aria-pressed", i === j); });
    $("#pPct").textContent = PLATE[i].p + "%";
    $("#pName").textContent = PLATE[i].n;
    $("#pText").textContent = PLATE[i].t;
  }
  PLATE.forEach(function (x, i) {
    var b = document.createElement("button");
    b.className = "tab"; b.type = "button"; b.textContent = x.n;
    b.addEventListener("click", function () { pick(i); });
    tabs.appendChild(b);
  });
  segs.forEach(function (s, i) {
    s.addEventListener("click", function () { pick(i); });
    s.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i); } });
  });
  pick(0);

  /* ---------- вода ---------- */
  var KEY = "svezho-water", box = $("#glasses"), count = 0;
  function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function readW() {
    try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.d === today()) return o.n | 0; } catch (e) {}
    return 0;
  }
  function saveW() { try { localStorage.setItem(KEY, JSON.stringify({ d: today(), n: count })); } catch (e) {} }
  function drawW() {
    $$(".g", box).forEach(function (g, i) {
      g.classList.toggle("full", i < count);
      g.setAttribute("aria-pressed", i < count);
    });
    $("#wMl").textContent = count * 250;
  }
  for (var i = 0; i < 8; i++) {
    (function (i) {
      var g = document.createElement("button");
      g.className = "g"; g.type = "button"; g.setAttribute("aria-label", "Стакан " + (i + 1));
      g.addEventListener("click", function () { count = (count === i + 1) ? i : i + 1; saveW(); drawW(); });
      box.appendChild(g);
    })(i);
  }
  count = readW(); drawW();
  $("#wReset").addEventListener("click", function () { count = 0; saveW(); drawW(); });

  /* ---------- мифы: открыт только один ---------- */
  var items = $$("#acc details");
  items.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) items.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });
})();
