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
    wide: "(min-width: 901px)"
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

    /* Grilles : les cartes visibles en même temps entrent en cascade. */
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

    /* Barre de lecture en haut de page */
    const bar = document.createElement("i");
    bar.className = "read-bar";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    gsap.fromTo(bar, { scaleX: 0 }, {
      scaleX: 1, ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 }
    });

    /* Hero : entrée au chargement. Le titre reste opaque pour s'afficher tout de suite. */
    if (scrollY < 40) {
      gsap.timeline({ defaults: { duration: 0.7, ease: "power3.out" } })
        .from(".hero h1", { y: 28 }, 0)
        .from(".hero .eyebrow, .hero .lead, .hero-actions, .rating", { opacity: 0, y: 22, stagger: 0.09, clearProps: CLEAR }, 0.05)
        .from(".showcase", { opacity: 0, y: 60, duration: 0.9 }, 0.35);
    }

    /* Hero : la vitrine s'élargit et ses éléments bougent à des vitesses différentes. */
    if (wide) {
      const scrub = (end) => ({ start: 0, end, scrub: 0.6 });
      gsap.fromTo(".showcase", { scale: 0.93 }, { scale: 1, ease: "none", scrollTrigger: scrub(380) });
      gsap.fromTo(".stage", { "--lift": "42px", "--drift": "46px" }, { "--lift": "0px", "--drift": "-34px", ease: "none", scrollTrigger: scrub(620) });
    }

    /* Chiffres clés */
    enter(".stats > div", {}, ".stats");
    $$("[data-count]").forEach((el) => {
      gsap.fromTo(el, { textContent: 0 }, {
        textContent: Number(el.dataset.count), duration: 1.4, ease: "power2.out", snap: { textContent: 1 },
        scrollTrigger: { trigger: el, start: "top 92%", once: true }
      });
    });
    enter(".partners li", { y: 18, stagger: 0.08 }, ".partners");

    /* Titres de section */
    $$(".head").forEach((head) => enter(head.children, { y: 30, stagger: 0.11 }, head));

    batch(".cards .card", { y: 46, scale: 0.96 });
    batch(".reviews .review", { y: 40 });
    batch(".qa details", { y: 22 });
    batch(".people li", { x: -24 });

    /* Réalisations : le visuel grandit pendant le défilement */
    enter(".show", { y: 48 });
    gsap.fromTo(".panel .shot", { scale: 0.88 }, {
      scale: 1, ease: "none",
      scrollTrigger: { trigger: ".show", start: "top bottom", end: "top 25%", scrub: 0.5 }
    });
    enter(".sectors", { y: 48 });

    /* Méthode : la ligne se remplit et chaque étape s'allume à son passage */
    const steps = $("[data-progress]");
    if (steps) {
      gsap.fromTo(steps, { "--p": 0 }, {
        "--p": 1, ease: "none",
        scrollTrigger: { trigger: steps, start: "top 70%", end: "bottom 70%", scrub: 0.4 }
      });
      $$("li", steps).forEach((li) => {
        enter(li.lastElementChild, { x: wide ? 60 : 28, y: 0 }, li);
        ScrollTrigger.create({
          trigger: li, start: "top 70%",
          onEnter: () => li.classList.add("on"),
          onLeaveBack: () => li.classList.remove("on")
        });
      });
    }

    /* Comparatif : lignes en cascade, puis les pictogrammes */
    const table = $(".table-scroll");
    if (table) {
      gsap.timeline({ scrollTrigger: { trigger: table, start: "top 80%", once: true } })
        .from(table, { opacity: 0, y: 36, duration: 0.6, ease: "power3.out", clearProps: CLEAR })
        .from($$("tbody tr", table), { opacity: 0, y: 14, duration: 0.45, stagger: 0.08, clearProps: CLEAR }, 0.2)
        .from($$("td .ico", table), { scale: 0, duration: 0.4, ease: "back.out(2.4)", stagger: 0.035, clearProps: CLEAR }, 0.35);
    }

    /* Équipe : la photo se dévoile au défilement */
    if ($(".team-photo")) {
      gsap.fromTo(".team-photo",
        { clipPath: "inset(14% 14% 14% 14% round 30px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 30px)", ease: "none",
          scrollTrigger: { trigger: ".team", start: "top 90%", end: "top 40%", scrub: 0.5 }
        });
      enter(".team > div > :not(.people)", { y: 24 }, ".team");
    }

    /* Appel final : le formulaire reste toujours visible, seul le texte est animé */
    enter(".final-in > div:first-child > *", { y: 28 }, ".final-in");

    return () => {
      root.classList.remove("gsap-on");
      bar.remove();
      $$(".steps li").forEach((li) => li.classList.remove("on"));
    };
  });

  /* La hauteur de la page change avec les onglets et la FAQ : on recalcule les positions. */
  let pending = 0;
  const refresh = () => {
    clearTimeout(pending);
    pending = setTimeout(() => ScrollTrigger.refresh(), 200);
  };
  $$("[data-tabs]:not([data-autoplay]) [role=tab]").forEach((tab) => tab.addEventListener("click", refresh));
  $$("details").forEach((d) => d.addEventListener("toggle", refresh));
  document.fonts && document.fonts.ready.then(refresh);
})();
