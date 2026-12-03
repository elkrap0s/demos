/* =========================================================
   Отправка заявок с сайта (студия «Лампа»).

   Куда отправлять — в <head>:
     <meta name="lead-endpoint" content="lead/lead.php">
   Нет этого тега → демо-режим: заявка никуда не уходит, форма показывает «готово».

   В форме обязательно:
     <label class="consent"><input type="checkbox" name="consent" value="1"> … согласие …</label>
   Поле-ловушка для ботов (website) и время заполнения добавляются сами.

   В коде сайта:
     if (!Lead.consentOk(form)) problems.push("отметьте согласие");
     Lead.send(form, { summary: "Стрижка · завтра 12:00" }).then(показать «готово»).catch((msg) => показать ошибку);
   ========================================================= */
window.Lead = (() => {
  "use strict";
  const meta = (n) => { const m = document.querySelector(`meta[name="${n}"]`); return m ? m.content.trim() : ""; };
  const endpoint = meta("lead-endpoint");
  const started = Date.now();

  const prepare = (form) => {
    if (form.dataset.leadReady) return;
    form.dataset.leadReady = "1";
    if (!form.elements.website) {
      const hp = document.createElement("input");
      hp.type = "text"; hp.name = "website"; hp.tabIndex = -1; hp.autocomplete = "off";
      hp.setAttribute("aria-hidden", "true"); hp.className = "lead-hp";
      form.appendChild(hp);
    }
    const c = form.elements.consent;
    if (c) c.addEventListener("change", () => c.closest(".consent")?.classList.remove("is-bad"));
  };
  document.querySelectorAll("form").forEach(prepare);

  const consentOk = (form) => {
    prepare(form);
    const c = form.elements.consent;
    if (!c) return true;
    c.closest(".consent")?.classList.toggle("is-bad", !c.checked);
    return c.checked;
  };

  const send = (form, extra = {}) => {
    prepare(form);
    if (!consentOk(form)) return Promise.reject("Отметьте согласие на обработку персональных данных.");
    const btn = form.querySelector('[type="submit"]');
    const lock = (on) => { if (!btn) return; btn.disabled = on; btn.classList.toggle("is-sending", on); };
    if (!endpoint) { lock(true); return new Promise((ok) => setTimeout(() => { lock(false); ok({ demo: true }); }, 450)); }

    const fd = new FormData(form);
    // несколько фото в одном поле: имя с [], иначе сервер получит только последнее
    form.querySelectorAll('input[type="file"][name]').forEach((inp) => {
      if (inp.name.endsWith("[]")) return;
      fd.delete(inp.name);
      [...inp.files].forEach((f) => fd.append(inp.name + "[]", f, f.name));
    });
    Object.entries(extra).forEach(([k, v]) => { if (v != null && v !== "") fd.set(k, String(v)); });
    fd.set("form", form.dataset.leadName || form.id || "form");
    fd.set("page", location.href.split("#")[0]);
    fd.set("t", String(Math.round((Date.now() - started) / 1000)));
    fd.set("consent_version", meta("consent-version") || "");
    lock(true);
    return fetch(endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } })
      .then((r) => r.json().catch(() => ({})).then((j) => {
        if (r.ok && j.ok) return j;
        throw j.error || "Не получилось отправить. Позвоните нам, пожалуйста.";
      }))
      .catch((e) => { throw typeof e === "string" ? e : "Нет связи с сервером. Проверьте интернет или позвоните нам."; })
      .finally(() => lock(false));
  };

  return { send, consentOk, demo: !endpoint };
})();
