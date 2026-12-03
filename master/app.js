/* «Ладыгин»: линейка-прогресс, лента работ, шаги, калькулятор, заявка с фото */
(() => {
  "use strict";
  const { $, $$, reduce } = window.FX;
  const fmt = (n) => Math.round(n).toLocaleString("ru-RU").replace(/\s/g, " ");

  /* ---------- линейка: сколько «сантиметров» прокручено ---------- */
  const mark = $(".ruler__mark"), cm = $("#cm");
  if (mark) {
    let ticking = false;
    const upd = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? scrollY / max : 0;
      mark.style.transform = `translateY(${p * (innerHeight - 22)}px)`;
      cm.textContent = Math.round(p * 100);
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener("resize", upd); upd();
  }

  /* ---------- подписи на стуле появляются, когда он в кадре ---------- */
  const fig = $(".split__fig");
  new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { fig.classList.add("is-in"); o.disconnect(); } }), { threshold: .45 }).observe(fig);

  /* ---------- лента работ: тянуть с инерцией ---------- */
  const drag = $("#drag"), track = $("#track"), bar = $("#dragbar");
  let x = 0, target = 0, min = 0, down = false, sx = 0, sTarget = 0, lastX = 0, vel = 0, moved = 0;
  const bounds = () => { min = Math.min(0, drag.clientWidth - track.scrollWidth); target = Math.max(min, Math.min(0, target)); };
  const render = () => {
    if (!down) { target += vel; vel *= .92; if (Math.abs(vel) < .05) vel = 0; target = Math.max(min, Math.min(0, target)); }
    x += (target - x) * (reduce ? 1 : .14);
    track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    const p = min ? x / min : 0;
    bar.style.width = `${Math.max(14, drag.clientWidth / track.scrollWidth * 100)}%`;
    bar.style.transform = `translateX(${p * (100 / parseFloat(bar.style.width) * 100 - 100)}%)`;
    requestAnimationFrame(render);
  };
  drag.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    down = true; moved = 0; sx = lastX = e.clientX; sTarget = target; vel = 0; drag.classList.add("is-down");
  });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
    if (moved > 6 && !drag.hasPointerCapture(e.pointerId)) { try { drag.setPointerCapture(e.pointerId); } catch (_) {} }
    target = sTarget + dx;
    if (target > 0) target *= .35; if (target < min) target = min + (target - min) * .35;
    vel = e.clientX - lastX; lastX = e.clientX;
  });
  const up = () => { if (!down) return; down = false; drag.classList.remove("is-down"); vel *= 1.4; };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  drag.addEventListener("click", (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  const step = () => ($(".card", track).offsetWidth + 30);
  $$(".arrow").forEach((b) => b.addEventListener("click", () => { vel = 0; target -= Number(b.dataset.dir) * step(); bounds(); }));
  drag.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); vel = 0; target -= (e.key === "ArrowRight" ? 1 : -1) * step(); bounds(); }
  });
  addEventListener("resize", bounds); addEventListener("load", bounds); bounds(); render();

  /* ---------- шаги: картинка справа меняется по прокрутке ---------- */
  const steps = $$(".step"), imgs = $$(".proc__frame img"), pnum = $("#pnum");
  const setStep = (i) => {
    steps.forEach((s, k) => s.classList.toggle("is-on", k === i));
    imgs.forEach((im, k) => im.classList.toggle("is-on", k <= i));
    pnum.textContent = String(i + 1).padStart(2, "0");
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setStep(Number(e.target.dataset.step)); }), { rootMargin: matchMedia("(max-width: 900px)").matches ? "-62% 0px -28% 0px" : "-45% 0px -50% 0px" });
  steps.forEach((s) => io.observe(s));

  /* ---------- калькулятор ---------- */
  const W = {
    up:   { t: "Перетяжка", s: "ткань, поролон, стяжка", p: { chair: [3500, 6000], arm: [9000, 16000], sofa: [22000, 38000] } },
    frame:{ t: "Ремонт каркаса", s: "склейка, шипы, пружины", p: { chair: [2500, 4500], arm: [4000, 8000], sofa: [7000, 12000], dresser: [5000, 9000], table: [4000, 8000], ward: [7000, 14000] } },
    fin:  { t: "Восстановление покрытия", s: "шлифовка, морилка, лак или воск", p: { chair: [4000, 7000], arm: [5000, 9000], sofa: [6000, 10000], dresser: [14000, 26000], table: [12000, 22000], ward: [22000, 40000] } },
    carve:{ t: "Резьба и утраченные детали", s: "вырезаю вручную по образцу", p: { chair: [3000, 7000], arm: [4000, 9000], sofa: [5000, 12000], dresser: [5000, 14000], table: [4000, 10000], ward: [6000, 16000] } },
    hw:   { t: "Фурнитура и направляющие", s: "ручки, петли, замки, ящики", p: { dresser: [2000, 6000], table: [1500, 3000], ward: [3000, 8000] } },
  };
  const WEEKS = { chair: [1, 2], arm: [2, 3], sofa: [3, 5], dresser: [3, 5], table: [2, 4], ward: [4, 7] };
  const NOTE = { chair: "ткань — отдельно, от 900 ₽ за метр", arm: "на кресло уходит 3–5 метров ткани", sofa: "диван забираю вдвоём с помощником", dresser: "старую фурнитуру чищу, а не меняю", table: "столешницу шлифую вручную", ward: "шкаф разбираю на месте" };
  const list = $("#works-list"), qtyEl = $("#qty");
  let item = "chair", qty = 1;
  const checked = new Set(["up", "frame"]);
  const drawWorks = () => {
    list.innerHTML = Object.entries(W).filter(([, w]) => w.p[item]).map(([k, w]) =>
      `<label class="chk"><input type="checkbox" value="${k}" ${checked.has(k) ? "checked" : ""}><span class="chk__box"></span><span class="chk__t"><b>${w.t}</b><small>${w.s}</small></span><span class="chk__p">от ${fmt(w.p[item][0])} ₽</span></label>`).join("");
  };
  const shown = { a: 0, b: 0 };
  const tween = (a, b) => {
    const A = $("#sum-from"), B = $("#sum-to");
    if (!window.gsap || reduce) { A.textContent = fmt(a); B.textContent = fmt(b); return; }
    gsap.to(shown, { a, b, duration: .7, ease: "power3.out", overwrite: true, onUpdate: () => { A.textContent = fmt(shown.a); B.textContent = fmt(shown.b); } });
  };
  const calc = () => {
    const sel = $$("input:checked", list).map((i) => i.value);
    let a = 0, b = 0; sel.forEach((k) => { a += W[k].p[item][0]; b += W[k].p[item][1]; });
    const k = qty >= 4 ? .9 : 1; a = Math.round(a * qty * k / 100) * 100; b = Math.round(b * qty * k / 100) * 100;
    tween(a, b);
    const [w1, w2] = WEEKS[item]; const extra = Math.floor((qty - 1) / 2);
    $("#sum-time").textContent = sel.length ? `${w1 + extra}–${w2 + extra} нед.` : "—";
    $("#sum-del").textContent = !sel.length ? "—" : a >= 15000 ? "бесплатно" : "500 ₽";
    $("#sum-note").textContent = qty >= 4 ? "от 4 предметов — скидка 10%" : NOTE[item];
  };
  $("#item").addEventListener("click", (e) => {
    const b = e.target.closest(".pill"); if (!b) return;
    $$(".pill", $("#item")).forEach((p) => p.classList.toggle("is-on", p === b)); item = b.dataset.k;
    if (![...checked].some((k) => W[k].p[item])) checked.add(W.up.p[item] ? "up" : "fin");
    drawWorks(); calc();
  });
  list.addEventListener("change", (e) => { e.target.checked ? checked.add(e.target.value) : checked.delete(e.target.value); calc(); });
  $("#qminus").addEventListener("click", () => { qty = Math.max(1, qty - 1); qtyEl.textContent = qty; calc(); });
  $("#qplus").addEventListener("click", () => { qty = Math.min(12, qty + 1); qtyEl.textContent = qty; calc(); });
  drawWorks(); calc();
  $("#calc-go").addEventListener("click", () => {
    const sel = $$("input:checked", list).map((i) => W[i.value].t.toLowerCase());
    const name = $(".pill.is-on").textContent.toLowerCase();
    const ta = $("#mform").elements.what; if (!ta.value) ta.value = `${name}${qty > 1 ? ", " + qty + " шт." : ""}: ${sel.join(", ")}`;
  });

  /* ---------- заявка ---------- */
  const form = $("#mform"), via = $("#via"), err = $(".mform__err"), done = $("#done"), files = $("#photos"), upT = $("#upload-t");
  files.addEventListener("change", () => {
    const n = files.files.length;
    upT.innerHTML = n ? `Прикреплено фото: ${n}<small>нажмите, чтобы выбрать другие</small>` : "Прикрепить фото<small>до 5 снимков</small>";
  });
  via.addEventListener("click", (e) => { const c = e.target.closest(".seg__b"); if (c) $$(".seg__b", via).forEach((x) => x.classList.toggle("is-on", x === c)); });
  form.elements.name.addEventListener("input", () => form.elements.name.classList.remove("is-bad"));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const probs = [];
    if (form.elements.name.value.trim().length < 2) { probs.push("напишите имя"); form.elements.name.classList.add("is-bad"); }
    if (form.elements.phone.value.replace(/\D/g, "").length !== 11) { probs.push("проверьте телефон"); form.elements.phone.classList.add("is-bad"); }
    if (!Lead.consentOk(form)) probs.push("отметьте согласие на обработку данных");
    if (probs.length) { err.hidden = false; err.textContent = "Почти всё: " + probs.join(", ") + "."; return; }
    err.hidden = true;
    const v = $(".is-on", via).textContent, n = files.files.length;
    const summary = `${n ? "Фото: " + n + ". " : ""}${v === "Звонок" ? "Перезвоню" : "Отвечу в " + v} в течение часа.`;
    Lead.send(form, { summary }).then(() => {
      $(".done__when").textContent = summary;
      done.hidden = false; $("[data-close]", done).focus();
    }).catch((msg) => { err.hidden = false; err.textContent = msg; });
  });
  const close = () => { if (!done.hidden) { done.hidden = true; form.reset(); files.dispatchEvent(new Event("change")); } };
  done.addEventListener("click", (e) => { if (e.target === done || e.target.closest("[data-close]")) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();
