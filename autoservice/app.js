/* «Ось»: калькулятор работ и запись на ТО по пробегу */
(() => {
  "use strict";
  const { $, $$ } = window.FX;
  const fmt = (n) => Math.round(n).toLocaleString("ru-RU").replace(/ /g, " ");
  const tween = (el, to) => {
    const from = Number(el.dataset.v || 0); el.dataset.v = to;
    if (!window.gsap || window.FX.reduce) { el.textContent = fmt(to); return; }
    const o = { v: from }; gsap.to(o, { v: to, duration: .6, ease: "power2.out", onUpdate: () => { el.textContent = fmt(o.v); } });
  };

  /* ближайшее окно */
  const now = new Date(); const slot = $("#slot-now");
  if (slot) slot.textContent = now.getHours() < 17 ? `сегодня, ${Math.max(now.getHours() + 2, 10)}:00` : "завтра, 10:00";

  /* ---------- калькулятор ---------- */
  const cls = $("#car-class"), jobs = $("#jobs"), parts = $("#parts");
  const total = $("#c-total"), hours = $("#c-hours"), count = $("#c-count"), note = $("#c-note");
  const notes = { our: "Подберём оригинал и проверенный аналог — пришлём обе цены, выберете сами.", own: "Привозите свои: поставим, но гарантия будет только на работу, не на детали." };
  const calc = () => {
    const k = Number($(".is-on", cls).dataset.k);
    const checked = $$("input:checked", jobs);
    const sum = checked.reduce((s, c) => s + Number(c.value), 0) * k;
    const h = checked.reduce((s, c) => s + Number(c.dataset.h), 0);
    tween(total, Math.round(sum / 50) * 50);
    hours.textContent = (h ? h.toLocaleString("ru-RU") : "0") + " ч";
    count.textContent = checked.length;
    note.textContent = notes[$(".is-on", parts).dataset.v];
  };
  const seg = (box) => box.addEventListener("click", (e) => {
    const b = e.target.closest(".seg__b"); if (!b) return;
    $$(".seg__b", box).forEach((x) => { const on = x === b; x.classList.toggle("is-on", on); if (x.hasAttribute("aria-checked")) x.setAttribute("aria-checked", String(on)); });
    calc();
  });
  seg(cls); seg(parts); jobs.addEventListener("change", calc); calc();

  /* ---------- ТО по пробегу ---------- */
  const range = $("#range"), km = $("#km"), km2 = $("#km2"), list = $("#to-list"), price = $("#to-price");
  const plan = (m) => {
    const items = [["Масло и масляный фильтр", 2600], ["Осмотр подвески и тормозов", 0], ["Проверка жидкостей и ламп", 0]];
    if (m % 30000 === 0) items.push(["Воздушный фильтр", 900], ["Салонный фильтр", 800]);
    if (m % 60000 === 0) items.push(["Свечи зажигания", 2400], ["Тормозная жидкость", 1500]);
    if (m % 90000 === 0) items.push(["Ремень навесного оборудования", 2100]);
    if (m % 120000 === 0) items.push(["Антифриз", 2800], ["Масло в АКПП", 4200]);
    if (m >= 45000 && m % 45000 === 0) items.push(["Топливный фильтр", 1600]);
    return items;
  };
  let prev = [];
  const renderTo = () => {
    const m = Number(range.value), p = ((m - 15000) / (150000 - 15000)) * 100;
    range.style.setProperty("--p", p + "%");
    km.textContent = km2.textContent = fmt(m);
    const items = plan(m), names = items.map((i) => i[0]);
    list.innerHTML = items.map(([n]) => `<li class="${prev.length && !prev.includes(n) ? "is-new" : ""}">${n}</li>`).join("");
    prev = names;
    tween(price, 1400 + items.reduce((s, i) => s + i[1], 0));
  };
  range.addEventListener("input", renderTo); renderTo();

  /* «Записаться с этим расчётом» */
  $("#c-book").addEventListener("click", () => {
    const n = $$("input:checked", jobs).map((c) => c.closest(".job").querySelector(".job__name").textContent);
    $("#tof").dataset.extra = n.length ? `Расчёт: ${n.join(", ")} — ${total.textContent} ₽` : "";
  });

  /* дни для записи */
  const when = $("#when"), wd = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
  for (let i = 0; i < 10; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    ["10:00", "13:00", "16:00"].forEach((t) => {
      if (i === 0 && Number(t.slice(0, 2)) <= d.getHours() + 1) return;
      const o = document.createElement("option");
      o.textContent = `${i === 0 ? "Сегодня" : i === 1 ? "Завтра" : wd[d.getDay()][0].toUpperCase() + wd[d.getDay()].slice(1)}, ${d.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}, ${t}`;
      when.appendChild(o);
    });
  }

  const form = $("#tof"), err = $(".tof__err"), done = $("#done");
  form.elements.year.addEventListener("input", () => { form.elements.year.value = form.elements.year.value.replace(/\D/g, "").slice(0, 4); });
  form.elements.name.addEventListener("input", () => form.elements.name.classList.remove("is-bad"));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const probs = [];
    if (form.elements.name.value.trim().length < 2) { probs.push("напишите имя"); form.elements.name.classList.add("is-bad"); }
    if (form.elements.phone.value.replace(/\D/g, "").length !== 11) { probs.push("проверьте телефон"); form.elements.phone.classList.add("is-bad"); }
    if (!Lead.consentOk(form)) probs.push("отметьте согласие на обработку данных");
    if (probs.length) { err.hidden = false; err.textContent = "Почти готово: " + probs.join(", ") + "."; return; }
    err.hidden = true;
    const summary = `${form.elements.brand.value} · ${km.textContent} км · ${when.value}`;
    Lead.send(form, { summary }).then(() => {
      $(".done__when").textContent = summary;
      done.hidden = false; $("[data-close]", done).focus();
    }).catch((msg) => { err.hidden = false; err.textContent = msg; });
  });
  const close = () => { if (!done.hidden) { done.hidden = true; form.reset(); renderTo(); } };
  done.addEventListener("click", (e) => { if (e.target === done || e.target.closest("[data-close]")) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();
