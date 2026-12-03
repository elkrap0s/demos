/* «Тяга»: расписание с записью, абонементы, пробная */
(() => {
  "use strict";
  const { $, $$ } = window.FX;
  const fmt = (n) => Math.round(n).toLocaleString("ru-RU").replace(/ /g, " ");
  const anim = window.gsap && !window.FX.reduce;

  /* люди в зале: число немного меняется */
  const nowIn = $("#now-in");
  const h = new Date().getHours();
  let ppl = h < 6 ? 6 : h < 10 ? 28 : h < 17 ? 21 : h < 22 ? 46 : 14;
  nowIn.textContent = ppl;
  setInterval(() => { ppl = Math.max(4, ppl + Math.round(Math.random() * 4 - 2)); nowIn.textContent = ppl; }, 5000);

  /* ---------- расписание ---------- */
  const types = {
    "Силовая": { img: "img/c-power.jpg", f: "Сила", coach: "Артур" },
    "Функционал": { img: "img/c-func.jpg", f: "Сила", coach: "Ксения" },
    "HIIT": { img: "img/c-hiit.jpg", f: "Кардио", coach: "Ксения" },
    "Кроссфит": { img: "img/c-box.jpg", f: "Кардио", coach: "Максим" },
    "Йога": { img: "img/c-yoga.jpg", f: "Гибкость", coach: "Алина" },
    "Растяжка": { img: "img/c-stretch.jpg", f: "Гибкость", coach: "Алина" },
  };
  const plan = [
    [["07:00", "Функционал", 45, "любой"], ["09:00", "Йога", 60, "начальный"], ["12:30", "HIIT", 30, "средний"], ["18:30", "Силовая", 60, "средний"], ["20:00", "Растяжка", 50, "любой"]],
    [["07:00", "HIIT", 30, "средний"], ["10:00", "Растяжка", 50, "любой"], ["18:00", "Кроссфит", 60, "продвинутый"], ["19:30", "Функционал", 45, "любой"], ["21:00", "Йога", 60, "начальный"]],
    [["07:00", "Силовая", 60, "средний"], ["09:00", "Йога", 60, "начальный"], ["13:00", "Функционал", 45, "любой"], ["18:30", "HIIT", 30, "средний"], ["20:00", "Растяжка", 50, "любой"]],
    [["07:00", "Кроссфит", 60, "продвинутый"], ["10:00", "Растяжка", 50, "любой"], ["18:00", "Силовая", 60, "средний"], ["19:30", "Йога", 60, "начальный"], ["21:00", "HIIT", 30, "средний"]],
    [["07:00", "Функционал", 45, "любой"], ["12:30", "Йога", 60, "начальный"], ["18:00", "HIIT", 30, "средний"], ["19:30", "Кроссфит", 60, "продвинутый"]],
    [["10:00", "Силовая", 60, "средний"], ["11:30", "Функционал", 45, "любой"], ["13:00", "Растяжка", 50, "любой"]],
    [["10:00", "Йога", 60, "начальный"], ["11:30", "Растяжка", 50, "любой"], ["13:00", "HIIT", 30, "средний"]],
  ];
  const booked = new Set();
  const days = $("#days"), list = $("#classes"), filters = $("#filters");
  const wd = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  let dayIdx = 0, filter = "all";
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const w = (d.getDay() + 6) % 7;
    const b = document.createElement("button");
    b.type = "button"; b.className = "day" + (i === 0 ? " is-on" : ""); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(i === 0));
    b.dataset.w = w; b.dataset.i = i; b.innerHTML = `<small>${i === 0 ? "сегодня" : wd[w]}</small><b>${d.getDate()}</b>`;
    days.appendChild(b);
  }
  const spotsFor = (w, k) => { const cap = 16, taken = (w * 7 + k * 5 + 3) % 17; return { cap, left: Math.max(0, cap - taken) }; };
  const render = () => {
    const w = Number($(".is-on", days).dataset.w), i = Number($(".is-on", days).dataset.i);
    const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
    const rows = plan[w].map((r, k) => ({ r, k })).filter(({ r }) => filter === "all" || types[r[1]].f === filter);
    if (!rows.length) { list.innerHTML = `<p class="empty">В этот день таких тренировок нет — посмотрите другой день или все направления.</p>`; return; }
    list.innerHTML = rows.map(({ r, k }, n) => {
      const [time, name, dur, lvl] = r, t = types[name], key = `${i}-${k}`;
      const s = spotsFor(w, k), isB = booked.has(key), left = s.left - (isB ? 1 : 0);
      const [hh, mm] = time.split(":").map(Number), past = i === 0 && hh * 60 + mm < nowMin;
      const pct = ((s.cap - left) / s.cap) * 100;
      return `<article class="cls is-in" style="animation-delay:${n * 60}ms">
        <p class="cls__time">${time}<small>${dur} мин</small></p>
        <div class="cls__img"><img src="${t.img}" alt="" loading="lazy" width="96" height="72"></div>
        <div><h3 class="cls__name">${name}</h3><p class="cls__meta">${t.coach} · <span class="cls__lvl">${lvl}</span></p></div>
        <div class="spots${left <= 3 ? " is-low" : ""}">Свободно <b>${left}</b> из ${s.cap}<div class="spots__bar"><i style="width:${pct}%"></i></div></div>
        <button type="button" class="cls__btn${isB ? " is-booked" : ""}" data-key="${key}" data-name="${name} в ${time}" ${past || (left <= 0 && !isB) ? "disabled" : ""}>${past ? "Уже прошла" : isB ? "Вы записаны ✓" : left <= 0 ? "Мест нет" : "Записаться"}</button>
      </article>`;
    }).join("");
  };
  days.addEventListener("click", (e) => { const b = e.target.closest(".day"); if (!b) return; $$(".day", days).forEach((x) => { const on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-selected", String(on)); }); render(); });
  filters.addEventListener("click", (e) => { const b = e.target.closest(".flt"); if (!b) return; filter = b.dataset.f; $$(".flt", filters).forEach((x) => x.classList.toggle("is-on", x === b)); render(); });
  const toast = document.createElement("div"); toast.className = "toast"; toast.setAttribute("role", "status"); document.body.appendChild(toast);
  let tt;
  list.addEventListener("click", (e) => {
    const b = e.target.closest(".cls__btn"); if (!b || b.disabled) return;
    const key = b.dataset.key;
    if (booked.has(key)) { booked.delete(key); toast.textContent = "Запись отменена"; }
    else { booked.add(key); toast.textContent = `Вы записаны: ${b.dataset.name}. Это демо — на рабочем сайте придёт СМС.`; }
    render(); toast.classList.add("is-on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("is-on"), 2800);
  });
  render();

  /* ---------- абонементы ---------- */
  const period = $("#period"), pill = $(".period__pill", period);
  const disc = { 1: 0, 6: .15, 12: .25 };
  const movePill = () => { const b = $(".is-on", period); pill.style.width = b.offsetWidth + "px"; pill.style.transform = `translateX(${b.offsetLeft}px)`; };
  const price = () => {
    const m = Number($(".is-on", period).dataset.m);
    $$(".plan").forEach((p) => {
      const el = $(".plan__price b", p), base = Number(el.dataset.base), v = Math.round(base * (1 - disc[m]) / 10) * 10;
      const from = Number(el.textContent.replace(/\D/g, "")) || v;
      if (anim) { const o = { v: from }; gsap.to(o, { v, duration: .5, ease: "power2.out", overwrite: true, onUpdate: () => { el.textContent = fmt(o.v); } }); } else el.textContent = fmt(v);
      $("[data-total]", p).textContent = m === 1 ? "оплата помесячно" : `${fmt(v * m)} ₽ за ${m === 12 ? "год" : m + " месяцев"}, экономия ${fmt((base - v) * m)} ₽`;
    });
  };
  period.addEventListener("click", (e) => { const b = e.target.closest(".period__b"); if (!b) return; $$(".period__b", period).forEach((x) => { const on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-checked", String(on)); }); movePill(); price(); });
  addEventListener("resize", movePill); document.fonts && document.fonts.ready.then(movePill); movePill(); price();

  /* ---------- пробная ---------- */
  const goal = $("#goal"), form = $("#tf"), err = $(".tf__err"), done = $("#done");
  goal.addEventListener("click", (e) => { const b = e.target.closest(".gl"); if (b) $$(".gl", goal).forEach((x) => x.classList.toggle("is-on", x === b)); });
  form.elements.name.addEventListener("input", () => form.elements.name.classList.remove("is-bad"));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const probs = [];
    if (form.elements.name.value.trim().length < 2) { probs.push("напишите имя"); form.elements.name.classList.add("is-bad"); }
    if (form.elements.phone.value.replace(/\D/g, "").length !== 11) { probs.push("проверьте телефон"); form.elements.phone.classList.add("is-bad"); }
    if (!Lead.consentOk(form)) probs.push("отметьте согласие на обработку данных");
    if (probs.length) { err.hidden = false; err.textContent = "Почти готово: " + probs.join(", ") + "."; return; }
    err.hidden = true;
    const summary = `Цель: ${$(".is-on", goal).textContent.toLowerCase()}. Администратор перезвонит и предложит время.`;
    Lead.send(form, { summary }).then(() => {
      $(".done__when").textContent = summary;
      done.hidden = false; $("[data-close]", done).focus();
    }).catch((msg) => { err.hidden = false; err.textContent = msg; });
  });
  const close = () => { if (!done.hidden) { done.hidden = true; form.reset(); } };
  done.addEventListener("click", (e) => { if (e.target === done || e.target.closest("[data-close]")) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();
