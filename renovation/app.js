/* «Отвес»: до/после, калькулятор сметы, этапы, заявка на замер */
(() => {
  "use strict";
  const { $, $$ } = window.FX;
  const fmt = (n) => Math.round(n).toLocaleString("ru-RU").replace(/ /g, " ");
  const anim = window.gsap && !window.FX.reduce;

  /* ---------- до / после ---------- */
  const ba = $("#ba"), range = $(".ba__range", ba);
  const cases = [["p1-before", "p1-after"], ["p2-before", "p2-after"], ["p3-before", "p3-after"]];
  range.addEventListener("input", () => ba.style.setProperty("--pos", range.value + "%"));
  // подсказка: ползунок сам качнётся один раз, когда блок появится
  if (anim) {
    const o = { v: 50 };
    gsap.timeline({ scrollTrigger: { trigger: ba, start: "top 70%", once: true } })
      .to(o, { v: 22, duration: .9, ease: "power2.inOut", onUpdate: () => { ba.style.setProperty("--pos", o.v + "%"); range.value = o.v; } })
      .to(o, { v: 72, duration: 1.1, ease: "power2.inOut", onUpdate: () => { ba.style.setProperty("--pos", o.v + "%"); range.value = o.v; } })
      .to(o, { v: 50, duration: .8, ease: "power2.inOut", onUpdate: () => { ba.style.setProperty("--pos", o.v + "%"); range.value = o.v; } });
  }
  const tabs = $$(".case-tab");
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => {
      tabs.forEach((x) => { const on = x === t; x.classList.toggle("is-on", on); x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; });
      const [b, a] = cases[Number(t.dataset.case)];
      $(".ba__after", ba).src = `img/${a}.jpg`; $(".ba__before img", ba).src = `img/${b}.jpg`;
      ba.classList.remove("is-swap"); void ba.offsetWidth; ba.classList.add("is-swap");
    });
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const n = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); n.click();
    });
  });

  /* ---------- калькулятор ---------- */
  const area = $("#area"), areaOut = $("#area-out"), types = $("#types"), opts = $("#opts");
  const sumEl = $("#sum"); let shown = 0;
  const weeksWord = (n) => (n % 10 === 1 && n % 100 !== 11) ? "неделя" : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? "недели" : "недель";
  const calc = () => {
    const a = Number(area.value), t = $(".is-on", types);
    area.style.setProperty("--p", ((a - 20) / 140 * 100) + "%");
    areaOut.textContent = a;
    let work = a * Number(t.dataset.rate) * (1 - Number(t.dataset.mat));
    let mat = a * Number(t.dataset.rate) * Number(t.dataset.mat);
    $$("input:checked", opts).forEach((c) => {
      const v = Number(c.value);
      if (c.dataset.per === "m2") work += v * a;
      else if (c.dataset.per === "wet") work += v * Math.round(a * .22);
      else work += v;
    });
    const total = Math.round((work + mat) / 1000) * 1000;
    const weeks = Math.max(3, Math.round(a * Number(t.dataset.weeks) + ($("input[value='68000']", opts).checked ? 1 : 0)));
    $("#r-work").textContent = fmt(Math.round(work / 1000) * 1000) + " ₽";
    $("#r-mat").textContent = fmt(Math.round(mat / 1000) * 1000) + " ₽";
    $("#r-weeks").textContent = `${weeks} ${weeksWord(weeks)}`;
    $("#bar-w").style.width = (work / (work + mat) * 100) + "%";
    $("#bar-m").style.width = (mat / (work + mat) * 100) + "%";
    if (anim) { const o = { v: shown }; gsap.to(o, { v: total, duration: .6, ease: "power2.out", overwrite: true, onUpdate: () => { sumEl.textContent = fmt(Math.round(o.v / 1000) * 1000); } }); }
    else sumEl.textContent = fmt(total);
    shown = total;
    sumEl.dataset.total = total; sumEl.dataset.label = `${t.firstChild.textContent.trim().toLowerCase()} ремонт, ${a} м², ${weeks} ${weeksWord(weeks)}`;
  };
  area.addEventListener("input", calc);
  types.addEventListener("click", (e) => { const b = e.target.closest(".type"); if (!b) return; $$(".type", types).forEach((x) => x.classList.toggle("is-on", x === b)); calc(); });
  opts.addEventListener("change", calc);
  calc();
  $("#calc-go").addEventListener("click", () => {
    const p = $("#rq-calc"); p.hidden = false;
    p.textContent = `Ваш расчёт: ${sumEl.dataset.label} — ${fmt(Number(sumEl.dataset.total))} ₽`;
  });

  /* ---------- этапы: линия заполняется по мере прокрутки ---------- */
  const steps = $("#steps");
  if (anim) {
    ScrollTrigger.create({ trigger: steps, start: "top 70%", end: "bottom 60%", scrub: true,
      onUpdate: (s) => {
        steps.style.setProperty("--prog", s.progress.toFixed(3));
        $$(".step", steps).forEach((el, i, all) => el.classList.toggle("is-on", s.progress >= i / (all.length - 1) - .02));
      } });
  } else { steps.style.setProperty("--prog", 1); $$(".step", steps).forEach((s) => s.classList.add("is-on")); }

  /* ---------- заявка ---------- */
  const form = $("#rq"), obj = $("#obj"), err = $(".rq__err"), done = $("#done");
  obj.addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (c) $$(".chip", obj).forEach((x) => x.classList.toggle("is-on", x === c)); });
  form.elements.name.addEventListener("input", () => form.elements.name.classList.remove("is-bad"));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const probs = [];
    if (form.elements.name.value.trim().length < 2) { probs.push("напишите имя"); form.elements.name.classList.add("is-bad"); }
    if (form.elements.phone.value.replace(/\D/g, "").length !== 11) { probs.push("проверьте телефон"); form.elements.phone.classList.add("is-bad"); }
    if (!Lead.consentOk(form)) probs.push("отметьте согласие на обработку данных");
    if (probs.length) { err.hidden = false; err.textContent = "Почти готово: " + probs.join(", ") + "."; return; }
    err.hidden = true;
    const summary = `${$(".is-on", obj).textContent}. Перезвоним в течение часа в рабочее время.`;
    Lead.send(form, { summary }).then(() => {
      $(".done__when").textContent = summary;
      done.hidden = false; $("[data-close]", done).focus();
    }).catch((msg) => { err.hidden = false; err.textContent = msg; });
  });
  const close = () => { if (!done.hidden) { done.hidden = true; form.reset(); } };
  done.addEventListener("click", (e) => { if (e.target === done || e.target.closest("[data-close]")) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();
