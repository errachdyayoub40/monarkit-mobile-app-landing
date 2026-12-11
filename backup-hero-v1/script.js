(() => {
  "use strict";
  const cfg = window.MIT_CONFIG || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Suivi : les événements vont dans dataLayer, lu par Google Tag Manager. */
  window.dataLayer = window.dataLayer || [];
  const track = (event, data = {}) => window.dataLayer.push({ event, ...data });
  if (cfg.gtmId) {
    track("gtm.js", { "gtm.start": Date.now() });
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(cfg.gtmId);
    document.head.appendChild(s);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-track]");
    if (a) track(a.dataset.track);
  });

  /* Paramètres publicitaires conservés jusqu'à l'envoi du formulaire. */
  const AD_KEYS = ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
  const store = {
    get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* stockage indisponible */ } }
  };
  const query = new URLSearchParams(location.search);
  AD_KEYS.forEach((k) => query.get(k) && store.set(k, query.get(k)));

  /* Second formulaire, copié sur le premier avec des identifiants distincts. */
  const slot = $("[data-form-clone]");
  const source = $("#devis");
  if (slot && source) {
    slot.innerHTML = source.innerHTML.replace(/(id|for)="f-/g, '$1="g-');
  }

  /* Formulaires */
  const PERSONAL = /@(gmail|hotmail|outlook|yahoo|live|icloud|aol|protonmail|proton|gmx|msn|menara)\./i;
  const valid = (input) => {
    const v = input.value.trim();
    if (!v) return false;
    if (input.name === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (input.name === "telephone") return /^[+0-9().\-\s]+$/.test(v) && v.replace(/\D/g, "").length >= 8;
    return true;
  };
  const check = (input) => {
    const ok = valid(input);
    input.closest(".field").classList.toggle("bad", !ok);
    input.setAttribute("aria-invalid", String(!ok));
    return ok;
  };

  $$(".lead-form").forEach((form) => {
    const status = $(".form-status", form);
    const button = $("[type=submit]", form);
    let started = false;

    form.addEventListener("input", (e) => {
      if (!started) { started = true; track("form_start"); }
      if (e.target.closest(".field.bad")) check(e.target);
    });
    const email = form.elements.email;
    email.addEventListener("blur", () => {
      $(".hint", email.closest(".field")).hidden = !PERSONAL.test(email.value);
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      status.textContent = "";
      status.className = "form-status";
      const bad = $$("[required]", form).filter((i) => !check(i));
      if (bad.length) { bad[0].focus(); return; }
      if (form.elements.website_url.value) return; // champ piège rempli par un robot

      if (!cfg.formEndpoint) {
        status.classList.add("warn");
        status.textContent = "Mode démo : le formulaire est valide, mais rien n'a été envoyé.";
        return;
      }
      const data = new FormData(form);
      data.delete("website_url");
      data.set("email_type", PERSONAL.test(email.value) ? "personnel" : "professionnel");
      data.set("page", location.origin + location.pathname);
      AD_KEYS.forEach((k) => store.get(k) && data.set(k, store.get(k)));

      button.disabled = true;
      try {
        const res = await fetch(cfg.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error(res.status);
        store.set("mit_lead", JSON.stringify({ type_projet: data.get("type_projet"), email_type: data.get("email_type") }));
        location.assign(cfg.thankYouUrl);
      } catch {
        status.classList.add("fail");
        status.textContent = "L'envoi a échoué. Réessayez ou appelez le +212 666 778 023.";
        button.disabled = false;
      }
    });
  });

  /* Boutons "devis" : présélection du type de projet et focus sur le premier champ. */
  $$("[data-devis]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    track("click_devis");
    const form = $("#devis .lead-form");
    if (a.dataset.devis) form.elements.type_projet.value = a.dataset.devis;
    $("#devis").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    form.elements.nom.focus({ preventScroll: true });
  }));

  /* En-tête, barre mobile et progression de la méthode */
  const top = $("#top");
  const steps = $("[data-progress]");
  const onScroll = () => {
    top.classList.toggle("solid", scrollY > 30);
    if (steps && !still) {
      const r = steps.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height));
      steps.style.setProperty("--p", p.toFixed(3));
    }
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const dock = $(".dock");
  if ("IntersectionObserver" in window) {
    const seen = new Set();
    const formWatch = new IntersectionObserver((entries) => {
      entries.forEach((en) => en.isIntersecting ? seen.add(en.target) : seen.delete(en.target));
      dock.classList.toggle("off", seen.size > 0);
    }, { threshold: 0.25 });
    $$(".lead-form").forEach((f) => formWatch.observe(f));

    const appear = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); appear.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach((el) => appear.observe(el));

    const count = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      count.unobserve(en.target);
      const end = Number(en.target.dataset.count);
      const t0 = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / 1100);
        en.target.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }), { threshold: 0.6 });
    if (!still) $$("[data-count]").forEach((el) => count.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("in"));
  }

  /* Onglets accessibles au clavier */
  $$("[data-tabs]").forEach((root) => {
    const tabs = $$("[role=tab]", root);
    const select = (tab) => tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        const next = tabs[(i + step + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  });

  /* Léger effet de profondeur sur le visuel du hero (souris uniquement) */
  const tilt = $("[data-tilt]");
  if (tilt && !still && matchMedia("(pointer: fine)").matches) {
    const hero = tilt.closest("section");
    hero.addEventListener("pointermove", (e) => {
      const r = tilt.getBoundingClientRect();
      const clamp = (n) => Math.max(-8, Math.min(8, n));
      tilt.style.setProperty("--ry", clamp((e.clientX - r.left - r.width / 2) / 40) + "deg");
      tilt.style.setProperty("--rx", clamp((r.top + r.height / 2 - e.clientY) / 40) + "deg");
    });
    hero.addEventListener("pointerleave", () => {
      tilt.style.removeProperty("--rx");
      tilt.style.removeProperty("--ry");
    });
  }
})();
