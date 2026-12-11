/* Animations au défilement (GSAP + ScrollTrigger).
   Si la librairie ne charge pas, ou si le visiteur réduit les animations, la page reste entièrement visible. */
(() => {
  "use strict";
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => gsap.utils.toArray(el.querySelectorAll(s));
  const root = document.documentElement;
  // On rend la main au CSS après chaque entrée (les effets de survol continuent de fonctionner).
  const CLEAR = "transform,translate,rotate,scale,opacity";

  gsap.matchMedia().add({
    motion: "(prefers-reduced-motion: no-preference)",
    wide: "(min-width: 901px) and (min-height: 560px)"
  }, (context) => {
    const { motion, wide } = context.conditions;
    if (!motion) return;
    root.classList.add("gsap-on");

    /* Entrée d'un élément (ou d'un groupe) quand il arrive à l'écran, une seule fois. */
    const enter = (targets, from = {}, trigger) => {
      const list = gsap.utils.toArray(targets);
      if (!list.length) return;
      gsap.from(list, {
        opacity: 0, y: 36, duration: 0.8, ease: "power3.out", stagger: 0.09, clearProps: CLEAR,
        ...from,
        scrollTrigger: { trigger: trigger || list[0], start: "top 88%", once: true }
      });
    };

    /* Grilles : les éléments visibles en même temps entrent en cascade. */
    const batch = (selector, from) => {
      const list = $$(selector);
      if (!list.length) return;
      gsap.set(list, { opacity: 0, ...from });
      ScrollTrigger.batch(list, {
        start: "top 90%",
        once: true,
        onEnter: (items) => gsap.to(items, {
          opacity: 1, x: 0, y: 0, scale: 1, duration: 0.75, ease: "power3.out",
          stagger: 0.09, overwrite: true, clearProps: CLEAR
        })
      });
    };

    /* Hero : entrée au chargement. Le titre reste opaque pour s'afficher tout de suite. */
    if (scrollY < 40) {
      gsap.timeline({ defaults: { duration: 0.7, ease: "power3.out" } })
        .from(".hero h1", { y: 28 }, 0)
        .from(".kicker, .lead, .hero-actions, .rating", { opacity: 0, y: 22, stagger: 0.09, clearProps: CLEAR }, 0.05)
        .from(".reel-win", { opacity: 0, y: 60, duration: 0.9 }, 0.3);
    }

    /* Vitrine : le téléphone grandit, deux autres écrans s'ouvrent, puis les cartes de fonctionnalités arrivent. */
    if (wide) {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ".reel", start: "top 80%", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true }
      });
      tl.fromTo(".reel .d-center", { scale: 0.84 }, { scale: 1, duration: 0.5 }, 0);
      tl.fromTo(".reel .d-left", { x: 250, y: 30, scale: 0.84, opacity: 0 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.38, ease: "power1.out" }, 0.16);
      tl.fromTo(".reel .d-right", { x: -250, y: 30, scale: 0.84, opacity: 0 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.38, ease: "power1.out" }, 0.16);
      $$(".tile").forEach((tile, i) => {
        const side = i < 3 ? 1 : -1; // les cartes partent du centre
        tl.fromTo(tile,
          { x: () => side * window.innerWidth * (0.16 + (i % 3) * 0.03), y: 60 + (i % 3) * 30, scale: 0.7, opacity: 0 },
          { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.38, ease: "power1.out" },
          0.42 + (i % 3) * 0.08);
        tl.to(tile, { y: -20 - (i % 3) * 22, duration: 0.2 }, 0.86);
      });
    } else {
      const open = { trigger: ".reel", start: "top 85%", end: "top 25%", scrub: 0.5 };
      gsap.fromTo(".reel .d-left", { x: 70 }, { x: 0, ease: "none", scrollTrigger: { ...open } });
      gsap.fromTo(".reel .d-right", { x: -70 }, { x: 0, ease: "none", scrollTrigger: { ...open } });
      enter(".tiles .tile", { y: 16, stagger: 0.06 }, ".tiles");
    }

    /* À propos : le cadre vidéo grandit au défilement, les chiffres entrent en cascade */
    if (wide) {
      gsap.fromTo(".about-frame", { scale: 0.9 }, {
        scale: 1, ease: "none", scrollTrigger: { trigger: ".about-frame", start: "top bottom", end: "top 35%", scrub: 0.5 }
      });
    } else {
      enter(".about-frame", { y: 36 });
    }
    enter(".about-stats > div", { y: 22 }, ".about-stats");
    enter(".about-actions > *", { y: 18 }, ".about-actions");
    enter(".marquee", { y: 18 }, ".logos");
    $$(".head").forEach((head) => enter(head.children, { y: 30, stagger: 0.12 }, head));
    batch(".cards .card", { y: 46, scale: 0.96 });
    enter(".picker-list button", { x: wide ? -30 : 0, y: wide ? 0 : 20 }, ".picker");
    enter(".picker-view", { y: 48 }, ".picker");

    /* Bandeau photo : l'image glisse plus lentement que la page */
    enter(".photo-banner > div > *", { y: 28 }, ".photo-banner");
    gsap.fromTo(".photo-banner > img", { yPercent: -6 }, {
      yPercent: 6, ease: "none",
      scrollTrigger: { trigger: ".photo-banner", start: "top bottom", end: "bottom top", scrub: true }
    });

    /* Sections en deux colonnes : les deux côtés se rejoignent */
    $$(".split").forEach((row) => {
      const text = $(".split-text", row), media = $(".split-media", row);
      const dx = !wide ? 0 : text.offsetLeft < media.offsetLeft ? -60 : 60;
      enter(text, { x: dx, y: wide ? 0 : 30 }, row);
      enter(media, { x: -dx, y: wide ? 0 : 30 }, row);
    });
    enter(".points li", { y: 22 }, ".points");
    $$("[data-count]").forEach((el) => {
      gsap.fromTo(el, { textContent: 0 }, {
        textContent: Number(el.dataset.count), duration: 1.4, ease: "power2.out", snap: { textContent: 1 },
        scrollTrigger: { trigger: el, start: "top 92%", once: true }
      });
    });

    /* Visuels qui avancent à une vitesse propre */
    const drift = (target, from, to, trigger) => gsap.fromTo(target, from, {
      ...to, ease: "none", scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: 0.5 }
    });
    drift(".why-media img", { y: 36 }, { y: -30 }, ".why");
    if (wide) {
      drift(".people", { y: 40 }, { y: -24 }, ".team");
      $$(".case").forEach((row) => drift($(".paper", row), { y: 46, scale: 0.94 }, { y: -30, scale: 1.02 }, row));
    }
    drift(".peek .d-one", { y: 50 }, { y: -26 }, ".grad-banner");
    drift(".peek .d-two", { y: -20 }, { y: -64 }, ".grad-banner");

    /* Méthode : la colonne centrale arrive en premier, les deux autres s'ouvrent */
    const plans = $$(".plan");
    if (plans.length === 3) {
      gsap.timeline({ scrollTrigger: { trigger: ".plans", start: "top 78%", once: true }, defaults: { duration: 0.8, ease: "power3.out" } })
        .from(plans[1], { opacity: 0, y: 60, clearProps: CLEAR }, 0)
        .from([plans[0], plans[2]], { opacity: 0, x: (i) => (wide ? (i ? -90 : 90) : 0), y: wide ? 0 : 40, clearProps: CLEAR }, 0.2)
        .from($$(".plan li"), { opacity: 0, y: 12, stagger: 0.035, duration: 0.4, clearProps: CLEAR }, 0.45);
    }

    /* Comparatif */
    const table = $(".table-scroll");
    if (table) {
      gsap.timeline({ scrollTrigger: { trigger: table, start: "top 80%", once: true } })
        .from(table, { opacity: 0, y: 36, duration: 0.6, ease: "power3.out", clearProps: CLEAR })
        .from($$("tbody tr", table), { opacity: 0, y: 14, duration: 0.45, stagger: 0.08, clearProps: CLEAR }, 0.2)
        .from($$("td .ico", table), { scale: 0, duration: 0.4, ease: "back.out(2.4)", stagger: 0.035, clearProps: CLEAR }, 0.35);
    }

    enter(".quotes", { x: wide ? 80 : 0, y: wide ? 0 : 30 });
    batch(".qa details", { y: 22 });
    enter(".talk-in > *", { y: 44, stagger: 0.14 }, ".talk");

    /* Appel final : le formulaire reste toujours visible, seul le texte est animé */
    enter(".final-in > div:first-child > *", { y: 28 }, ".final-in");

    return () => root.classList.remove("gsap-on");
  });

  /* La hauteur de la page change avec les onglets et la FAQ : on recalcule les positions. */
  let pending = 0;
  const refresh = () => {
    clearTimeout(pending);
    pending = setTimeout(() => ScrollTrigger.refresh(), 200);
  };
  $$("[data-tabs] [role=tab]").forEach((tab) => tab.addEventListener("click", refresh));
  $$("details").forEach((d) => d.addEventListener("toggle", refresh));
  document.fonts && document.fonts.ready.then(refresh);
})();
