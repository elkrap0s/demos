/* «Сморода»: вкладки меню и бронь столика */
(() => {
  "use strict";
  const { $, $$ } = window.FX;

  /* вкладки меню */
  const tabs = $$(".tab");
  const show = (tab) => {
    tabs.forEach((t) => { const on = t === tab; t.classList.toggle("is-on", on); t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; $("#" + t.getAttribute("aria-controls")).hidden = !on; });
    const panel = $("#" + tab.getAttribute("aria-controls"));
    if (window.gsap && !window.FX.reduce) gsap.fromTo(panel.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .05, ease: "power3.out" });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(t));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const n = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); show(n);
    });
  });

  /* бронь */
  const form = $("#rform"), days = $("#days"), times = $("#times"), zones = $("#zones"), sum = $("#rsum"), out = $("#guests");
  const wd = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
  let guests = 2, time = null;
  const plural = (n) => (n % 10 === 1 && n % 100 !== 11) ? "гость" : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? "гостя" : "гостей";

  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const b = document.createElement("button"); b.type = "button"; b.className = "pill" + (i === 0 ? " is-on" : "");
    b.dataset.idx = i; b.dataset.label = d.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
    b.innerHTML = `<small>${i === 0 ? "сегодня" : i === 1 ? "завтра" : wd[d.getDay()]}</small>${d.getDate()}`;
    days.appendChild(b);
  }
  const renderTimes = () => {
    const idx = Number($(".is-on", days).dataset.idx); times.innerHTML = ""; time = null;
    const nowH = new Date().getHours() + new Date().getMinutes() / 60;
    let k = 0;
    for (let h = 12; h <= 21.5; h += .5, k++) {
      const label = `${Math.floor(h)}:${h % 1 ? "30" : "00"}`;
      const b = document.createElement("button"); b.type = "button"; b.className = "pill"; b.textContent = label; b.dataset.t = label;
      if ((idx * 5 + k * 3) % 7 === 0 || (idx === 0 && h <= nowH + .5)) { b.disabled = true; b.setAttribute("aria-label", label + ", занято"); }
      times.appendChild(b);
    }
    update();
  };
  const update = () => {
    const d = $(".is-on", days), z = $(".is-on", zones);
    sum.textContent = `${guests} ${plural(guests)} · ${z.textContent.toLowerCase()} · ${time ? `${d.dataset.label}, ${time}` : "выберите время"}`;
  };
  const pick = (group, el) => $$(".pill", group).forEach((p) => p.classList.toggle("is-on", p === el));
  form.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]");
    if (step) { guests = Math.min(10, Math.max(1, guests + Number(step.dataset.step))); out.textContent = guests; update(); return; }
    const p = e.target.closest(".pill"); if (!p || p.disabled) return;
    const g = p.parentElement; pick(g, p);
    if (g === days) renderTimes(); else { if (g === times) time = p.dataset.t; update(); }
  });
  renderTimes();

  const err = $(".rf-err"), done = $("#done");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const probs = [];
    if (!time) probs.push("выберите время");
    if (form.elements.name.value.trim().length < 2) { probs.push("напишите имя"); form.elements.name.classList.add("is-bad"); }
    if (form.elements.phone.value.replace(/\D/g, "").length !== 11) { probs.push("проверьте телефон"); form.elements.phone.classList.add("is-bad"); }
    if (!Lead.consentOk(form)) probs.push("отметьте согласие на обработку данных");
    if (probs.length) { err.hidden = false; err.textContent = "Почти всё: " + probs.join(", ") + "."; return; }
    err.hidden = true; const summary = sum.textContent;
    Lead.send(form, { summary }).then(() => {
      $(".done__when").textContent = summary;
      done.hidden = false; $("[data-close]", done).focus();
    }).catch((msg) => { err.hidden = false; err.textContent = msg; });
  });
  form.elements.name.addEventListener("input", () => form.elements.name.classList.remove("is-bad"));
  const close = () => { if (!done.hidden) { done.hidden = true; form.reset(); } };
  done.addEventListener("click", (e) => { if (e.target === done || e.target.closest("[data-close]")) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();
