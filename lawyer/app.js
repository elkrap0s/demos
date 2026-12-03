/* «Довод»: подбор по ситуации, кейсы стопкой, консультация */
(() => {
  "use strict";
  const { $, $$ } = window.FX;
  const anim = window.gsap && !window.FX.reduce;

  /* ---------- ситуации ---------- */
  const S = [
    { law: "ФЗ-214 «Об участии в долевом строительстве»", title: "Взыщем неустойку за каждый день просрочки", steps: ["Считаем неустойку по ставке ЦБ и проверяем договор", "Отправляем застройщику претензию с расчётом", "Через 10 дней без ответа — иск с штрафом 50%", "Получаем исполнительный лист и доводим до выплаты"], time: "3–5 месяцев", price: "от 35 000 ₽", docs: "ДДУ, акт приёма, платёжки" },
    { law: "Закон «О защите прав потребителей», ст. 16", title: "Вернём деньги за навязанную страховку", steps: ["Проверяем, был ли выбор при оформлении кредита", "Пишем заявление в банк и жалобу финансовому омбудсмену", "Если отказали — иск о признании условия недействительным", "Возвращаем премию и проценты, начисленные на неё"], time: "1–3 месяца", price: "от 12 000 ₽", docs: "Кредитный договор, полис, выписка" },
    { law: "ФЗ-40 «Об ОСАГО», ст. 12", title: "Доплатим до реальной стоимости ремонта", steps: ["Заказываем независимую экспертизу ущерба", "Отправляем претензию страховой с заключением", "Обращаемся к финансовому уполномоченному", "Иск: разница, неустойка 1% в день и расходы"], time: "2–4 месяца", price: "от 18 000 ₽", docs: "Полис, акт осмотра, решение страховой" },
    { law: "Закон «О защите прав потребителей», ст. 18", title: "Вернём деньги или заменим товар", steps: ["Фиксируем дефект и при необходимости заказываем экспертизу", "Пишем претензию продавцу с требованием", "Через 10 дней — иск с неустойкой 1% в день", "Взыскиваем стоимость, неустойку и штраф 50%"], time: "1–3 месяца", price: "от 9 000 ₽", docs: "Чек, гарантийный талон, переписка" },
    { law: "Семейный кодекс РФ, ст. 38–39, 80", title: "Разделим имущество и договоримся об алиментах", steps: ["Составляем список общего имущества и долгов", "Готовим соглашение и пробуем решить миром", "Если не договорились — иск о разделе и алиментах", "Регистрируем доли и получаем исполнительный лист"], time: "2–6 месяцев", price: "от 40 000 ₽", docs: "Свидетельства, выписки ЕГРН, справки о доходах" },
  ];
  const tabs = $$(".sit__tab"), card = $(".sit__card");
  const show = (i) => {
    const s = S[i];
    $("#s-law").textContent = s.law; $("#s-title").textContent = s.title;
    $("#s-steps").innerHTML = s.steps.map((t) => `<li>${t}</li>`).join("");
    $("#s-time").textContent = s.time; $("#s-price").textContent = s.price; $("#s-docs").textContent = s.docs;
    card.classList.remove("is-swap"); void card.offsetWidth; card.classList.add("is-swap");
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { tabs.forEach((x) => { const on = x === t; x.classList.toggle("is-on", on); x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; }); show(Number(t.dataset.s)); });
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return; e.preventDefault();
      const n = tabs[(i + (e.key === "ArrowDown" ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); n.click();
    });
  });
  show(0);
  const topicMap = ["Застройщик", "Банк", "Страховая", "Товар или услуга", "Семья"];
  $("#s-go").addEventListener("click", () => {
    const i = Number($(".sit__tab.is-on").dataset.s);
    $$("#topic .chip").forEach((c) => c.classList.toggle("is-on", c.textContent === topicMap[i]));
  });

  /* ---------- кейсы: предыдущая карточка уменьшается под следующей ---------- */
  if (anim) {
    const cards = $$(".case");
    gsap.matchMedia().add("(min-width: 861px)", () => {
      const tw = cards.slice(0, -1).map((c, i) => gsap.fromTo(c, { scale: 1, filter: "brightness(1)" }, { scale: .94 + i * .015, filter: "brightness(.9)", ease: "none",
        scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 30%", scrub: true } }));
      return () => tw.forEach((t) => t.kill());
    });
  }

  /* ---------- консультация ---------- */
  const form = $("#cform"), topic = $("#topic"), via = $("#via"), err = $(".cform__err"), done = $("#done");
  topic.addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (c) $$(".chip", topic).forEach((x) => x.classList.toggle("is-on", x === c)); });
  via.addEventListener("click", (e) => { const c = e.target.closest(".seg__b"); if (c) $$(".seg__b", via).forEach((x) => x.classList.toggle("is-on", x === c)); });
  form.elements.name.addEventListener("input", () => form.elements.name.classList.remove("is-bad"));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const probs = [];
    if (form.elements.name.value.trim().length < 2) { probs.push("напишите имя"); form.elements.name.classList.add("is-bad"); }
    if (form.elements.phone.value.replace(/\D/g, "").length !== 11) { probs.push("проверьте телефон"); form.elements.phone.classList.add("is-bad"); }
    if (!Lead.consentOk(form)) probs.push("отметьте согласие на обработку данных");
    if (probs.length) { err.hidden = false; err.textContent = "Почти готово: " + probs.join(", ") + "."; return; }
    err.hidden = true;
    const v = $(".is-on", via).textContent;
    const summary = `Тема: ${$(".is-on", topic).textContent.toLowerCase()}. ${v === "Позвонить" ? "Перезвоним" : "Напишем в " + v} в течение двух часов.`;
    Lead.send(form, { summary }).then(() => {
      $(".done__when").textContent = summary;
      done.hidden = false; $("[data-close]", done).focus();
    }).catch((msg) => { err.hidden = false; err.textContent = msg; });
  });
  const close = () => { if (!done.hidden) { done.hidden = true; form.reset(); } };
  done.addEventListener("click", (e) => { if (e.target === done || e.target.closest("[data-close]")) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();
