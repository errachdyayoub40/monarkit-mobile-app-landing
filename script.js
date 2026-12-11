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
        if (cfg.thankYouUrl) { location.assign(cfg.thankYouUrl); return; }
        form.reset();
        status.classList.add("ok");
        status.textContent = "Merci, votre demande est bien envoyée. Un e-mail de confirmation vient de vous être adressé ; nous vous répondons sous 2 h ouvrées.";
        button.disabled = false;
      } catch {
        status.classList.add("fail");
        status.textContent = "L'envoi a échoué. Réessayez ou appelez le +212 666 778 023.";
        button.disabled = false;
      }
    });
  });

  /* Boutons "devis" : ouvrent le formulaire en fenêtre, avec le type de projet présélectionné. */
  const modal = $("#devis-modal");
  const canModal = modal && typeof modal.showModal === "function";
  $$("[data-devis]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    track("click_devis");
    const form = canModal ? $(".lead-form", modal) : $("#devis .lead-form");
    if (a.dataset.devis) form.elements.type_projet.value = a.dataset.devis;
    if (canModal) {
      if (!modal.open) modal.showModal();
      modal.scrollTop = 0;
    } else {
      $("#devis").scrollIntoView({ block: "start" });
    }
    // Sur écran tactile, on n'ouvre pas le clavier d'office.
    if (matchMedia("(pointer: fine)").matches) form.elements.nom.focus({ preventScroll: true });
  }));
  if (canModal) {
    $(".modal-x", modal).addEventListener("click", () => modal.close());
    modal.addEventListener("click", (e) => e.target === modal && modal.close());
  }

  /* En-tête et barre mobile (les animations au défilement sont dans motion.js) */
  const top = $("#top");
  const onScroll = () => top.classList.toggle("solid", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const dock = $(".dock");
  if ("IntersectionObserver" in window) {
    const seen = new Set();
    const formWatch = new IntersectionObserver((entries) => {
      entries.forEach((en) => en.isIntersecting ? seen.add(en.target) : seen.delete(en.target));
      dock.classList.toggle("off", seen.size > 0);
    }, { threshold: 0.25 });
    $$("#devis .lead-form, .hero-form").forEach((el) => formWatch.observe(el));
  } else {
    dock.classList.remove("off");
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
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = tabs[(i + step + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  });

  /* Avis clients : défilement automatique en boucle, flèches et bouton pause.
     Des copies des avis suivent les originaux : après le dernier, on revient au premier sans retour en arrière. */
  const reel = $(".quotes");
  if (reel) {
    const originals = $$(".quote", reel);
    const total = originals.length;
    originals.forEach((q) => {
      const copy = q.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      reel.appendChild(copy);
    });
    const items = $$(".quote", reel);
    const arrows = $$("[data-quote]");
    const nav = $(".quote-nav");
    const auto = $(".quote-auto");
    const DELAY = 6000;
    const offset = (i) => items[i].offsetLeft - items[0].offsetLeft;
    const nearest = () => items.reduce((best, _, i) => (Math.abs(offset(i) - reel.scrollLeft) < Math.abs(offset(best) - reel.scrollLeft) ? i : best), 0);

    let index = 0, target = null, settle = 0, timer = 0;
    let wanted = !still; // le visiteur souhaite-t-il le défilement automatique ?
    let visible = false, hover = false, keyboard = false, touching = false;

    const paint = () => items.forEach((q, n) => q.classList.toggle("on", n % total === index % total));
    const jump = (i) => reel.scrollTo({ left: offset(i), behavior: "instant" });
    const schedule = () => {
      clearTimeout(timer);
      if (wanted && visible && !hover && !keyboard && !touching && !document.hidden) timer = setTimeout(() => move(1), DELAY);
    };
    const go = (i) => {
      index = i;
      target = i;
      paint();
      reel.scrollTo({ left: offset(i), behavior: still ? "instant" : "smooth" });
    };
    function move(step) {
      if (index >= total) { index -= total; jump(index); } // position identique, côté originaux
      if (index + step < 0) { // avant le premier : on se place sur sa copie, puis on recule
        index += total;
        jump(index);
        requestAnimationFrame(() => go(total - 1));
      } else {
        go(index + step);
      }
      schedule();
    }

    arrows.forEach((b) => b.addEventListener("click", () => move(Number(b.dataset.quote))));
    reel.addEventListener("scroll", () => {
      clearTimeout(settle);
      settle = setTimeout(() => {
        const moved = target === null; // défilement du visiteur (doigt, pavé tactile, clavier)
        index = moved ? nearest() : target;
        target = null;
        if (index >= total) { index -= total; jump(index); }
        paint();
        if (moved) schedule();
      }, 150);
    }, { passive: true });

    /* Pauses : souris posée sur un avis, navigation au clavier, doigt sur l'écran, bouton. */
    reel.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hover = true; schedule(); } });
    reel.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { hover = false; schedule(); } });
    [reel, nav].forEach((zone) => {
      zone.addEventListener("focusin", (e) => { keyboard = e.target !== auto && e.target.matches(":focus-visible"); schedule(); });
      zone.addEventListener("focusout", () => { keyboard = false; schedule(); });
    });
    reel.addEventListener("touchstart", () => { touching = true; target = null; schedule(); }, { passive: true });
    ["touchend", "touchcancel"].forEach((t) => reel.addEventListener(t, () => { touching = false; schedule(); }, { passive: true }));
    document.addEventListener("visibilitychange", schedule);

    const label = () => {
      auto.classList.toggle("paused", !wanted);
      auto.setAttribute("aria-label", wanted ? "Mettre le défilement en pause" : "Lancer le défilement");
    };
    auto.hidden = false;
    auto.addEventListener("click", () => { wanted = !wanted; label(); schedule(); });
    label();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; schedule(); }, { threshold: 0.5 }).observe(reel);
    }
    addEventListener("resize", () => jump(index % total));
    paint();
  }

  /* Réalisations sur téléphone : repères sous les fiches que l'on fait glisser */
  const swipe = $(".cases");
  if (swipe) {
    const items = $$(".case", swipe);
    const dots = document.createElement("div");
    dots.className = "dots";
    items.forEach((item, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", "Voir le projet " + (i + 1));
      dot.addEventListener("click", () => swipe.scrollTo({ left: item.offsetLeft - items[0].offsetLeft, behavior: still ? "auto" : "smooth" }));
      dots.appendChild(dot);
    });
    swipe.after(dots);
    const mark = () => {
      const end = swipe.scrollWidth - swipe.clientWidth;
      const step = items[1].offsetLeft - items[0].offsetLeft;
      const i = end > 0 && swipe.scrollLeft >= end - 4 ? items.length - 1 : step > 0 ? Math.round(swipe.scrollLeft / step) : 0;
      [...dots.children].forEach((d, n) => d.setAttribute("aria-current", String(n === i)));
    };
    swipe.addEventListener("scroll", mark, { passive: true });
    mark();
  }

  /* Vidéo de présentation : démarre sans le son quand elle est à l'écran, comme sur la page actuelle.
     « Activer le son » la reprend au début avec les commandes complètes. */
  const talk = $(".about-video");
  if (talk && "IntersectionObserver" in window) {
    const box = talk.parentElement;
    const play = $(".about-play", box);
    const sound = $(".about-sound", box);
    const saving = !!(navigator.connection && navigator.connection.saveData);
    if (saving || matchMedia("(max-width: 640px)").matches) talk.src = talk.dataset.small;
    talk.removeAttribute("controls");
    talk.muted = true;
    play.hidden = false;
    sound.hidden = false;
    box.classList.add("custom");

    let wanted = !still && !saving; // le visiteur souhaite-t-il que la vidéo tourne ?
    let visible = false;
    let leaving = false;
    const start = () => talk.play().catch(() => { /* lecture automatique bloquée : le bouton reste affiché */ });
    const toggle = () => {
      if (talk.paused) { wanted = true; start(); } else { wanted = false; talk.pause(); }
    };
    play.addEventListener("click", toggle);
    talk.addEventListener("click", () => box.classList.contains("custom") && toggle());
    talk.addEventListener("play", () => { wanted = true; box.classList.add("playing"); play.setAttribute("aria-label", "Mettre la vidéo en pause"); });
    talk.addEventListener("pause", () => {
      if (!leaving) wanted = false;
      leaving = false;
      box.classList.remove("playing");
      play.setAttribute("aria-label", "Lire la vidéo");
    });
    sound.addEventListener("click", () => {
      talk.muted = false;
      talk.currentTime = 0;
      talk.controls = true;
      box.classList.remove("custom");
      play.hidden = true;
      sound.hidden = true;
      wanted = true;
      start();
      talk.focus({ preventScroll: true });
      track("video_son");
    });
    const leave = () => { if (!talk.paused) { leaving = true; talk.pause(); } };
    new IntersectionObserver(([en]) => {
      visible = en.intersectionRatio >= 0.5;
      if (!visible) leave();
      else if (wanted && !talk.ended) start();
    }, { threshold: [0, 0.5, 1] }).observe(box);
    // Le formulaire de devis passe avant la vidéo.
    $$("[data-devis]").forEach((a) => a.addEventListener("click", () => talk.pause()));
  }

  /* Vidéo : chargée à l'approche, lue seulement à l'écran. Version verticale sur téléphone. */
  const film = $(".talk-video");
  if (film && "IntersectionObserver" in window) {
    const toggle = $(".talk-toggle");
    const narrow = matchMedia("(max-width: 640px)");
    // Animations réduites ou économie de données : on reste sur l'image, la lecture se lance à la demande.
    let wanted = !still && !(navigator.connection && navigator.connection.saveData);
    let near = false;
    const label = () => {
      toggle.classList.toggle("paused", !wanted);
      toggle.setAttribute("aria-label", wanted ? "Mettre la vidéo en pause" : "Lire la vidéo");
    };
    const update = () => {
      label();
      if (!near || !wanted) { film.pause(); return; }
      const src = narrow.matches ? film.dataset.tall : film.dataset.wide;
      if (film.getAttribute("src") !== src) { film.classList.remove("ready"); film.src = src; }
      film.muted = true;
      // Certains téléphones bloquent la lecture automatique : le bouton permet alors de la lancer.
      film.play().catch(() => { wanted = false; label(); });
    };
    film.addEventListener("playing", () => film.classList.add("ready"));
    toggle.hidden = false;
    toggle.addEventListener("click", () => { wanted = !wanted; near = true; update(); });
    narrow.addEventListener("change", update);
    new IntersectionObserver(([en]) => { near = en.isIntersecting; update(); }, { rootMargin: "200px 0px" }).observe(film.parentElement);
  }

  /* Menu : la rubrique à l'écran est mise en avant */
  if ("IntersectionObserver" in window) {
    const links = $$(".top nav a");
    const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
      links.filter((a) => a.hash === "#" + en.target.id).forEach((a) => a.classList.toggle("on", en.isIntersecting));
    }), { rootMargin: "-45% 0px -50% 0px" });
    links.forEach((a) => { const s = $(a.hash); if (s) spy.observe(s); });
  }
})();
