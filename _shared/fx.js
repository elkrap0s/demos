/* =========================================================
   Общие эффекты демо-сайтов студии «Лампа» (нужны GSAP + ScrollTrigger).
   Всё включается атрибутами в разметке, без кода на странице:

   .burger + #menu                 меню на весь экран (класс menu-open на <html>)
   #header                         класс is-scrolled после прокрутки
   .cursor (.cursor__dot/__ring)   свой курсор; [data-cursor="Текст"] — метка в кольце
   .hover-img + [data-img]         фото за курсором при наведении на строку
   [data-split]                    заголовок поднимается по буквам при загрузке
   [data-hero-media] img           фото первого экрана: приближение и параллакс
   [data-hero-fade]                элементы первого экрана появляются по очереди
   [data-reveal]                   up | img | words | stagger (дети по очереди) | fade
   [data-parallax="12"]            сдвиг картинки при прокрутке, в процентах
   [data-count="1200"]             число досчитывает при появлении
   .marquee__track                 бесконечная строка, реагирует на скорость прокрутки
   [data-hscroll] > .hs-pin .hs-track   горизонтальная лента при прокрутке (от 761px)
   .mobile-cta                     кнопка внизу экрана телефона после первого экрана
   input[type=tel]                 маска +7 (XXX) XXX-XX-XX
   ========================================================= */
window.FX = (() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const anim = hasGsap && !reduce;

  /* ---------- меню ---------- */
  const burger = $(".burger"), menu = $("#menu");
  const setMenu = (open) => {
    if (!burger || !menu) return;
    root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    menu.setAttribute("aria-hidden", String(!open));
  };
  if (burger) burger.addEventListener("click", () => setMenu(!root.classList.contains("menu-open")));
  $$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- шапка, кнопка внизу телефона ---------- */
  const header = $("#header"), mcta = $(".mobile-cta"), hero = $("main > section");
  const ctaTarget = mcta && $(mcta.getAttribute("href"));
  const onScroll = () => {
    if (header) header.classList.toggle("is-scrolled", scrollY > 40);
    if (mcta && hero) {
      const out = hero.getBoundingClientRect().bottom < 0;
      let inTarget = false;
      if (ctaTarget) { const r = ctaTarget.getBoundingClientRect(); inTarget = r.top < innerHeight && r.bottom > 0; }
      mcta.classList.toggle("is-on", out && !inTarget);
    }
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- курсор ---------- */
  const cursor = $(".cursor");
  if (cursor && fine && !reduce) {
    const dot = $(".cursor__dot", cursor), ring = $(".cursor__ring", cursor), label = $(".cursor__label", cursor);
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`; }, { passive: true });
    const loop = () => { rx += (mx - rx) * .18; ry += (my - ry) * .18; ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener("pointerover", (e) => {
      const lab = e.target.closest("[data-cursor]");
      const isDrag = lab && !(lab.closest("[data-hscroll]") && lab.closest("[data-hscroll]").classList.contains("hs--native"));
      cursor.classList.toggle("is-label", !!isDrag);
      if (isDrag && label) label.textContent = lab.dataset.cursor;
      cursor.classList.toggle("is-link", !isDrag && !!e.target.closest("a, button, input, select, textarea, label, [role=tab]"));
    });
  }

  /* ---------- фото за курсором ---------- */
  const hov = $(".hover-img");
  if (hov && fine && !reduce) {
    const img = $("img", hov); let hx = 0, hy = 0, cx = 0, cy = 0;
    $$("[data-img]").forEach((row) => {
      const pre = new Image(); pre.src = row.dataset.img;
      row.addEventListener("pointerenter", () => { img.src = row.dataset.img; hov.classList.add("is-on"); });
      row.addEventListener("pointerleave", () => hov.classList.remove("is-on"));
    });
    addEventListener("pointermove", (e) => { hx = e.clientX + (hov.dataset.offset ? Number(hov.dataset.offset) : 170); hy = e.clientY; }, { passive: true });
    const follow = () => { cx += (hx - cx) * .12; cy += (hy - cy) * .12; hov.style.left = cx + "px"; hov.style.top = cy + "px"; requestAnimationFrame(follow); };
    follow();
  }

  /* ---------- маска телефона ---------- */
  $$("input[type=tel]").forEach((inp) => {
    inp.addEventListener("input", () => {
      let d = inp.value.replace(/\D/g, ""); if (!d) { inp.value = ""; return; }
      if (d[0] === "8") d = "7" + d.slice(1); if (d[0] !== "7") d = "7" + d; d = d.slice(0, 11);
      let o = "+7"; if (d.length > 1) o += " (" + d.slice(1, 4); if (d.length >= 4) o += ")"; if (d.length > 4) o += " " + d.slice(4, 7); if (d.length > 7) o += "-" + d.slice(7, 9); if (d.length > 9) o += "-" + d.slice(9, 11);
      inp.value = o; inp.classList.remove("is-bad");
    });
  });

  /* ---------- горизонтальная лента без анимаций ---------- */
  const nativeH = () => $$("[data-hscroll]").forEach((s) => s.classList.add("hs--native"));

  /* ---------- анимации ---------- */
  if (!anim) {
    root.classList.remove("js");
    nativeH();
    $$("[data-count]").forEach((el) => { el.textContent = Number(el.dataset.count).toLocaleString("ru-RU").replace(/ /g, " "); });
    $$("[data-reveal-class]").forEach((el) => el.classList.add(el.dataset.revealClass));
  } else {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    // заголовок по буквам (слова не рвутся)
    $$("[data-split]").forEach((el) => {
      const walk = (node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
              const w = document.createElement("span"); w.className = "word";
              [...part].forEach((c) => { const s = document.createElement("span"); s.className = "char"; s.textContent = c; w.appendChild(s); });
              frag.appendChild(w);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) walk(n);
        });
      };
      walk(el);
    });

    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    const heroImg = $("[data-hero-media] img");
    if (heroImg) tl.from(heroImg, { scale: 1.25, duration: 2.4, ease: "power3.out" }, 0);
    if ($("[data-split] .char")) tl.from("[data-split] .char", { yPercent: 115, rotate: 5, duration: 1.3, stagger: .025 }, .2);
    if ($("[data-hero-fade]")) tl.from("[data-hero-fade]", { y: 30, opacity: 0, duration: 1.1, stagger: .09 }, .6);
    if (header) tl.from(header, { y: -30, opacity: 0, duration: 1 }, .5);

    if (heroImg) {
      const h = heroImg.closest("section");
      gsap.to(heroImg, { yPercent: 12, ease: "none", scrollTrigger: { trigger: h, start: "top top", end: "bottom top", scrub: true } });
    }

    const mqTrack = $(".marquee__track");
    if (mqTrack) {
      const mq = gsap.to(mqTrack, { xPercent: -50, duration: Number(mqTrack.dataset.speed || 28), ease: "none", repeat: -1 });
      let dir = 1;
      ScrollTrigger.create({ onUpdate: (self) => {
        const v = self.getVelocity(); if (Math.sign(v) && Math.sign(v) !== dir) dir = Math.sign(v);
        gsap.to(mq, { timeScale: dir * Math.min(1 + Math.abs(v) / 400, 5), duration: .3, overwrite: true });
        gsap.to(mq, { timeScale: dir, duration: 1.2, delay: .3 });
      } });
    }

    $$("[data-reveal]").forEach((el) => {
      const t = el.dataset.reveal, st = { trigger: el, start: "top 85%" };
      if (t === "up") gsap.fromTo(el, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, ease: "expo.out", scrollTrigger: st });
      else if (t === "fade") gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.out", scrollTrigger: st });
      else if (t === "stagger") gsap.fromTo(el.children, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: .09, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 82%" } });
      else if (t === "img") {
        gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 82%" } });
        const im = $("img", el); if (im) gsap.fromTo(im, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 82%" } });
      } else if (t === "words") {
        el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
        gsap.fromTo(el.querySelectorAll(".w"), { opacity: .15 }, { opacity: 1, stagger: .1, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true } });
      }
    });

    $$("[data-reveal-class]").forEach((el) => ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => el.classList.add(el.dataset.revealClass) }));

    $$("[data-parallax]").forEach((el) => {
      const p = Number(el.dataset.parallax) || 10;
      gsap.fromTo(el, { yPercent: -p }, { yPercent: p, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });

    $$("[data-count]").forEach((el) => {
      const to = Number(el.dataset.count), o = { v: 0 };
      gsap.to(o, { v: to, duration: 2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%" },
        onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString("ru-RU").replace(/ /g, " "); } });
    });

    const mm = gsap.matchMedia();
    mm.add("(min-width: 761px)", () => {
      const tws = $$("[data-hscroll]").map((sec) => {
        const track = $(".hs-track", sec), pin = $(".hs-pin", sec), cur = $(".hs-current", sec), items = track ? [...track.children] : [];
        if (!track || !pin) return null;
        const dist = () => Math.max(0, track.scrollWidth - innerWidth);
        return gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: {
          trigger: sec, start: "top top", end: () => "+=" + dist(), pin, scrub: .8, invalidateOnRefresh: true,
          onUpdate: (self) => { if (cur) cur.textContent = String(Math.min(items.length, Math.floor(self.progress * (items.length - 1)) + 1)).padStart(2, "0"); } } });
      });
      return () => tws.forEach((t) => t && t.kill());
    });
    mm.add("(max-width: 760px)", () => { nativeH(); return () => $$("[data-hscroll]").forEach((s) => s.classList.remove("hs--native")); });
    // позиции пересчитываются, когда страница дорисует свои блоки и загрузит картинки
    const refresh = () => ScrollTrigger.refresh();
    addEventListener("DOMContentLoaded", () => setTimeout(refresh, 50));
    addEventListener("load", refresh);
    setTimeout(refresh, 1500);
    if ("ResizeObserver" in window) { let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(refresh, 200); }).observe(document.body); }
  }

  return { $, $$, reduce, fine, anim, setMenu };
})();
