/* =========================================================
   Cookie и Яндекс Метрика только с согласия посетителя.

   В <head>:  <meta name="ym" content="12345678">   (номер счётчика)
   Нет тега — сайт не ставит аналитических cookie, баннер не нужен и не показывается.
   content="demo" — баннер показывается, но счётчик не загружается (для демо-сайтов).

   Ссылка «Настройки cookie» в подвале: <button type="button" data-cookie-settings>…</button>
   ========================================================= */
(() => {
  "use strict";
  const m = document.querySelector('meta[name="ym"]');
  if (!m) return;
  const id = m.content.trim();
  const KEY = "cookie-choice";
  const policy = (document.querySelector('meta[name="privacy-url"]') || {}).content || "privacy.html";
  const get = () => { try { return localStorage.getItem(KEY); } catch (_) { return null; } };
  const set = (v) => { try { localStorage.setItem(KEY, v); } catch (_) {} };

  let loaded = false;
  const loadMetrika = () => {
    if (loaded || !/^\d+$/.test(id)) return;
    loaded = true;
    /* официальный код Яндекс Метрики, без Вебвизора */
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
    window.ym(Number(id), "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false });
  };

  let box = null;
  const hide = () => { if (box) { box.classList.remove("is-on"); setTimeout(() => box && box.remove(), 400); box = null; } };
  const show = () => {
    if (box) return;
    box = document.createElement("div");
    box.className = "cookie";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Cookie на сайте");
    box.innerHTML = `<p>Сайт использует cookie и Яндекс Метрику, чтобы считать посещения. Без вашего согласия статистику не собираем. <a href="${policy}#cookies">Подробнее</a></p>
      <div class="cookie__btns"><button type="button" class="cookie__yes">Принять</button><button type="button" class="cookie__no">Только необходимые</button></div>`;
    document.body.appendChild(box);
    requestAnimationFrame(() => requestAnimationFrame(() => box && box.classList.add("is-on")));
    box.querySelector(".cookie__yes").addEventListener("click", () => { set("all"); loadMetrika(); hide(); });
    box.querySelector(".cookie__no").addEventListener("click", () => {
      set("necessary"); hide();
      if (loaded) location.reload(); // отозвали согласие — перезагружаем страницу без счётчика
    });
  };

  const choice = get();
  if (choice === "all") loadMetrika();
  else if (!choice) setTimeout(show, 1200);
  document.addEventListener("click", (e) => { if (e.target.closest("[data-cookie-settings]")) { e.preventDefault(); show(); } });
})();
