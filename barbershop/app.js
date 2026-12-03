/* «Резец» — анимации и онлайн-запись */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  /* ---------- меню ---------- */
  const burger = $(".burger"), menu = $("#menu");
  const setMenu = (open) => {
    root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    menu.setAttribute("aria-hidden", String(!open));
  };
  burger.addEventListener("click", () => setMenu(!root.classList.contains("menu-open")));
  $$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") { setMenu(false); closeDone(); } });

  /* ---------- шапка и кнопка внизу экрана ---------- */
  const header = $("#header"), mcta = $(".mobile-cta"), hero = $(".hero"), booking = $("#booking");
  const onScroll = () => {
    header.classList.toggle("is-scrolled", scrollY > 40);
    const heroOut = hero.getBoundingClientRect().bottom < 0;
    const br = booking.getBoundingClientRect();
    const bookingIn = br.top < innerHeight && br.bottom > 0;
    mcta.classList.toggle("is-on", heroOut && !bookingIn);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- курсор ---------- */
  const cursor = $(".cursor");
  if (fine && !reduce) {
    const dot = $(".cursor__dot"), ring = $(".cursor__ring");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`; }, { passive: true });
    const loop = () => { rx += (mx - rx) * .18; ry += (my - ry) * .18; ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener("pointerover", (e) => {
      cursor.classList.toggle("is-link", !!e.target.closest("a, button, .chip, .slot, input"));
      cursor.classList.toggle("is-drag", !!e.target.closest(".works__track") && !$(".works").classList.contains("works--native"));
    });
  }

  /* ---------- фото за курсором над прайсом ---------- */
  const hov = $(".hover-img"), hovImg = $(".hover-img img");
  if (fine && !reduce) {
    let hx = 0, hy = 0, cx = 0, cy = 0, on = false;
    $$(".price-row").forEach((row) => {
      const src = row.dataset.img; const pre = new Image(); pre.src = src;
      row.addEventListener("pointerenter", () => { hovImg.src = src; hov.classList.add("is-on"); on = true; });
      row.addEventListener("pointerleave", () => { hov.classList.remove("is-on"); on = false; });
    });
    addEventListener("pointermove", (e) => { hx = e.clientX + 170; hy = e.clientY; }, { passive: true });
    const follow = () => { cx += (hx - cx) * .12; cy += (hy - cy) * .12; if (on || hov.classList.contains("is-on")) hov.style.left = cx + "px", hov.style.top = cy + "px"; requestAnimationFrame(follow); };
    follow();
  }

  /* ---------- «Открыто сейчас» по времени Екатеринбурга ---------- */
  const openEl = $("[data-open]");
  if (openEl) {
    const h = Number(new Intl.DateTimeFormat("ru-RU", { hour: "numeric", hour12: false, timeZone: "Asia/Yekaterinburg" }).format(new Date()));
    openEl.textContent = h >= 10 && h < 21 ? "· открыто сейчас" : "· сейчас закрыто";
    if (!(h >= 10 && h < 21)) openEl.style.color = "var(--muted)";
  }

  /* ---------- анимации ---------- */
  const works = $(".works");
  const nativeWorks = () => works.classList.add("works--native");

  if (!hasGsap || reduce) {
    root.classList.remove("js");
    nativeWorks();
    $$(".step").forEach((s) => s.classList.add("is-in"));
  } else {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    // заголовок первого экрана: буквы поднимаются по очереди
    $$(".hero__title .split").forEach((el) => {
      el.innerHTML = el.textContent.split(" ").map((w) => `<span class="word">${[...w].map((c) => `<span class="char">${c}</span>`).join("")}</span>`).join(" ");
    });
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero__media img", { scale: 1.28, duration: 2.4, ease: "power3.out" }, 0)
      .from(".hero__title .char", { yPercent: 115, rotate: 6, duration: 1.3, stagger: .028 }, .2)
      .from(".hero__eyebrow", { y: 20, opacity: 0, duration: 1 }, .5)
      .from(".hero__bottom > *, .hero__facts > div", { y: 30, opacity: 0, duration: 1.1, stagger: .08 }, .8)
      .from(".header", { y: -30, opacity: 0, duration: 1 }, .6);

    // фото первого экрана уезжает медленнее страницы
    gsap.to(".hero__media img", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__inner", { y: -80, opacity: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true } });

    // бегущая строка: бесконечная, ускоряется от прокрутки и меняет направление
    const mq = gsap.to(".marquee__track", { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
    let dir = 1;
    ScrollTrigger.create({
      onUpdate: (self) => {
        const v = self.getVelocity();
        if (Math.sign(v) && Math.sign(v) !== dir) dir = Math.sign(v);
        gsap.to(mq, { timeScale: dir * Math.min(1 + Math.abs(v) / 400, 5), duration: .3, overwrite: true });
        gsap.to(mq, { timeScale: dir, duration: 1.2, delay: .3 });
      }
    });

    // заголовки секций
    $$(".reveal-up").forEach((el) => gsap.to(el, { y: 0, opacity: 1, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" } }));
    $$(".head .eyebrow, .head__note").forEach((el) => gsap.from(el, { y: 20, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" } }));

    // текст «о нас» проявляется по словам по мере прокрутки
    $$(".reveal-words").forEach((el) => {
      el.innerHTML = el.textContent.split(" ").map((w) => `<span class="w">${w}</span>`).join(" ");
      gsap.to(el.querySelectorAll(".w"), { opacity: 1, stagger: .1, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true } });
    });

    // фото открывается шторкой и слегка плывёт
    $$(".reveal-img").forEach((el) => {
      gsap.to(el, { clipPath: "inset(0% 0 0 0)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 80%" } });
      gsap.fromTo(el.querySelector("img"), { yPercent: -8 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });

    // строки прайса, мастера, шаги
    $$(".price-list").forEach((list) => gsap.from(list.children, { y: 40, opacity: 0, duration: 1, stagger: .08, ease: "power3.out", scrollTrigger: { trigger: list, start: "top 82%" } }));
    gsap.from(".master", { y: 80, opacity: 0, duration: 1.3, stagger: .15, ease: "expo.out", scrollTrigger: { trigger: ".masters__grid", start: "top 80%" } });
    $$(".step").forEach((s, i) => ScrollTrigger.create({ trigger: s, start: "top 85%", once: true, onEnter: () => setTimeout(() => s.classList.add("is-in"), i * 150) }));
    gsap.from(".step", { y: 50, opacity: 0, duration: 1.1, stagger: .12, ease: "power3.out", scrollTrigger: { trigger: ".steps", start: "top 82%" } });
    gsap.from(".footer__big", { yPercent: 40, opacity: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: ".footer", start: "top 85%" } });

    // работы: лента едет вбок, пока листаете вниз (только на широких экранах)
    const mm = gsap.matchMedia();
    mm.add("(min-width: 761px)", () => {
      const track = $(".works__track"), cur = $(".works__current"), items = $$(".work", track);
      const dist = () => track.scrollWidth - innerWidth;
      const tw = gsap.to(track, {
        x: () => -dist(), ease: "none",
        scrollTrigger: {
          trigger: ".works", start: "top top", end: () => "+=" + dist(), pin: ".works__pin", scrub: .8, invalidateOnRefresh: true,
          onUpdate: (self) => { cur.textContent = String(Math.min(items.length, Math.floor(self.progress * (items.length - 1)) + 1)).padStart(2, "0"); }
        }
      });
      return () => tw.kill();
    });
    mm.add("(max-width: 760px)", () => { nativeWorks(); return () => works.classList.remove("works--native"); });
    const refresh = () => ScrollTrigger.refresh();
    addEventListener("load", refresh); setTimeout(refresh, 1500);
    if ("ResizeObserver" in window) { let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(refresh, 200); }).observe(document.body); }
  }

  /* ---------- онлайн-запись ---------- */
  const form = $("#book");
  const days = $("[data-field=day]"), slots = $("[data-field=time]");
  const fmt = (n) => n.toLocaleString("ru-RU").replace(/ /g, " ") + " ₽";
  const state = { day: null, time: null };
  const wd = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];

  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip" + (i === 0 ? " is-on" : "");
    b.dataset.date = d.toISOString().slice(0, 10); b.dataset.idx = i;
    b.innerHTML = `<small>${i === 0 ? "сегодня" : i === 1 ? "завтра" : wd[d.getDay()]}</small><b>${d.getDate()}</b>`;
    b.setAttribute("aria-label", d.toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" }));
    days.appendChild(b);
  }

  const busy = (dayIdx, h) => ((dayIdx * 7 + h * 3) % 5 === 0) || (dayIdx === 0 && h <= new Date().getHours());
  const renderSlots = () => {
    const dayBtn = $(".chip.is-on", days), idx = Number(dayBtn.dataset.idx);
    slots.innerHTML = "";
    for (let h = 10; h <= 20; h++) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "slot"; b.textContent = `${h}:00`; b.dataset.h = h;
      if (busy(idx, h)) { b.disabled = true; b.setAttribute("aria-label", `${h}:00, занято`); }
      slots.appendChild(b);
    }
    state.time = null; update();
  };

  const pick = (group, chip) => { $$(".chip, .slot", group).forEach((c) => c.classList.toggle("is-on", c === chip)); };
  form.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip"); const slot = e.target.closest(".slot");
    if (chip) { const g = chip.parentElement; pick(g, chip); if (g === days) renderSlots(); else update(); }
    if (slot && !slot.disabled) { pick(slots, slot); state.time = slot.dataset.h; update(); }
  });

  function update() {
    const s = $("[data-field=service] .is-on"), m = $("[data-field=master] .is-on"), d = $(".chip.is-on", days);
    const name = s.childNodes[0].textContent.trim();
    const master = m.dataset.name || "Любой свободный";
    const total = Number(s.dataset.price) + Number(m.dataset.extra || 0);
    $("[data-sum=service]").textContent = name;
    $("[data-sum=master]").textContent = master + (Number(m.dataset.extra) ? " (топ)" : "");
    $("[data-sum=dur]").textContent = s.dataset.min + " мин";
    $("[data-sum=total]").textContent = fmt(total);
    const date = new Date(d.dataset.date);
    $("[data-sum=when]").textContent = state.time ? `${date.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}, ${state.time}:00` : "Выберите время";
  }
  renderSlots();

  // запись к конкретному мастеру из блока «Мастера»
  $$("[data-pick-master]").forEach((a) => a.addEventListener("click", () => {
    const chip = $$("[data-field=master] .chip").find((c) => c.dataset.name === a.dataset.pickMaster);
    if (chip) { pick(chip.parentElement, chip); update(); }
  }));

  // маска телефона +7 (XXX) XXX-XX-XX
  const phone = form.elements.phone;
  phone.addEventListener("input", () => {
    let d = phone.value.replace(/\D/g, ""); if (!d) { phone.value = ""; return; }
    if (d[0] === "8") d = "7" + d.slice(1); if (d[0] !== "7") d = "7" + d; d = d.slice(0, 11);
    let o = "+7"; if (d.length > 1) o += " (" + d.slice(1, 4); if (d.length >= 4) o += ")"; if (d.length > 4) o += " " + d.slice(4, 7); if (d.length > 7) o += "-" + d.slice(7, 9); if (d.length > 9) o += "-" + d.slice(9, 11);
    phone.value = o; phone.classList.remove("is-bad");
  });
  form.elements.name.addEventListener("input", () => form.elements.name.classList.remove("is-bad"));

  const err = $(".book__err"), done = $("#done");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const problems = [];
    if (!state.time) problems.push("выберите время");
    if (form.elements.name.value.trim().length < 2) { problems.push("напишите имя"); form.elements.name.classList.add("is-bad"); }
    if (phone.value.replace(/\D/g, "").length !== 11) { problems.push("проверьте телефон"); phone.classList.add("is-bad"); }
    if (!Lead.consentOk(form)) problems.push("отметьте согласие на обработку данных");
    if (problems.length) { err.hidden = false; err.textContent = "Почти готово: " + problems.join(", ") + "."; return; }
    err.hidden = true;
    const summary = `${$("[data-sum=service]").textContent} · ${$("[data-sum=when]").textContent} · ${$("[data-sum=total]").textContent}`;
    Lead.send(form, { summary }).then(() => {
      $(".done__when").textContent = summary;
      done.hidden = false; $("[data-close]", done).focus();
    }).catch((msg) => { err.hidden = false; err.textContent = msg; });
  });
  function closeDone() { if (!done.hidden) { done.hidden = true; form.reset(); } }
  done.addEventListener("click", (e) => { if (e.target === done || e.target.closest("[data-close]")) closeDone(); });
})();
