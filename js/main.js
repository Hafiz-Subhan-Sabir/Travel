(() => {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  const path = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
  const pageKey = path === "" || path === "/" ? "index.html" : path;
  const seen = sessionStorage.getItem("slta-seen") === "1";

  /* Active nav */
  const pageMap = {
    "index.html": ["home"],
    "practice.html": ["practice"],
    "services.html": ["services"],
    "routes.html": ["routes"],
    "testimonials.html": ["testimonials"],
    "voices.html": ["testimonials"],
    "visit.html": ["visit"],
    "consultation.html": ["consultation", "visit"],
  };
  const activeKeys = pageMap[pageKey] || [];
  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (activeKeys.includes(link.getAttribute("data-nav"))) {
      link.classList.add("is-active");
    }
  });

  /* —— Loader —— */
  const loader = document.getElementById("loader");
  const loaderBar = loader?.querySelector(".loader__bar span");
  document.body.classList.add("is-loading");
  if (seen) loader?.classList.add("is-fast");

  const boot = () =>
    new Promise((resolve) => {
      const duration = seen ? 280 : 900;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        if (loaderBar) loaderBar.style.width = `${t * 100}%`;
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });

  /* —— Custom cursor —— */
  const cursor = document.querySelector(".cursor");
  const cursorDot = document.querySelector(".cursor__dot");
  const cursorRing = document.querySelector(".cursor__ring");
  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const ring = { x: mouse.x, y: mouse.y };

  if (!isTouch && cursor && cursorDot && cursorRing) {
    window.addEventListener(
      "mousemove",
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        cursorDot.style.transform = `translate(${mouse.x}px, ${mouse.y}px) translate(-50%, -50%)`;
      },
      { passive: true }
    );

    const drawCursor = () => {
      ring.x += (mouse.x - ring.x) * 0.18;
      ring.y += (mouse.y - ring.y) * 0.18;
      cursorRing.style.transform = `translate(${ring.x}px, ${ring.y}px) translate(-50%, -50%)`;
      requestAnimationFrame(drawCursor);
    };
    drawCursor();

    const bindHover = (el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
    };
    document.querySelectorAll("a, button, [data-magnetic], .route, .service, .dest-card, .service-card").forEach(bindHover);
  }

  /* —— Magnetic —— */
  if (!isTouch && !prefersReduced) {
    document.querySelectorAll("[data-magnetic]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.18}px, ${y * 0.22}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* —— Mobile nav —— */
  const toggle = document.getElementById("navToggle");
  const panel = document.getElementById("navPanel");
  const nav = document.getElementById("nav");

  const closePanel = () => {
    if (!panel || !toggle) return;
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle?.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    panel.hidden = open;
  });

  panel?.querySelectorAll("a").forEach((a) => a.addEventListener("click", closePanel));

  /* —— Soft page transitions —— */
  if (!prefersReduced) {
    document.querySelectorAll('a[href$=".html"], a[href="/"], a[href="./"], a[href="index.html"]').forEach((a) => {
      const href = a.getAttribute("href");
      if (!href || a.target === "_blank" || href.startsWith("http") || href.startsWith("mailto") || href.startsWith("tel") || href.startsWith("https://wa.")) return;
      a.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const url = new URL(href, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === window.location.pathname && !url.hash) {
          e.preventDefault();
          return;
        }
        if (url.hash && url.pathname === window.location.pathname) return;
        e.preventDefault();
        document.body.classList.add("is-leaving");
        gsap?.to("main, .footer", {
          autoAlpha: 0,
          y: 12,
          duration: 0.35,
          ease: "power2.in",
          onComplete: () => {
            window.location.href = href;
          },
        }) || (window.location.href = href);
      });
    });
  }

  /* —— Horizontal rail —— */
  const rail = document.getElementById("routesRail");
  if (rail) {
    let down = false;
    let startX = 0;
    let scrollLeft = 0;
    const start = (x) => {
      down = true;
      startX = x;
      scrollLeft = rail.scrollLeft;
      rail.classList.add("is-dragging");
    };
    const move = (x) => {
      if (!down) return;
      rail.scrollLeft = scrollLeft - (x - startX);
    };
    const end = () => {
      down = false;
      rail.classList.remove("is-dragging");
    };
    rail.addEventListener("mousedown", (e) => start(e.pageX));
    window.addEventListener("mousemove", (e) => move(e.pageX));
    window.addEventListener("mouseup", end);
    rail.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) rail.scrollLeft += e.deltaY;
      },
      { passive: true }
    );
  }

  /* —— Hours —— */
  document.querySelectorAll("[data-hours]").forEach((hoursEl) => {
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Karachi" }));
    const day = now.getDay();
    const mins = now.getHours() * 60 + now.getMinutes();
    const isOpen = day !== 0 && mins >= 9 * 60 && mins < 18 * 60;
    hoursEl.innerHTML = isOpen
      ? `<span class="pulse"></span> Open · 09:00 – 18:00`
      : `<span class="pulse" style="background:#c45c5c;box-shadow:none"></span> Closed · Opens 09:00`;
  });

  /* —— Consultation form —— */
  const form = document.getElementById("consultForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const destination = String(data.get("destination") || "").trim();
      const service = String(data.get("service") || "").trim();
      const message = String(data.get("message") || "").trim();
      const text = [
        "Consultation request — Shah Leo Travel Advisor",
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Destination: ${destination}`,
        `Service: ${service}`,
        message ? `Notes: ${message}` : "",
      ]
        .filter(Boolean)
        .join("\n");
      window.open(`https://wa.me/923044918845?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      form.classList.add("is-sent");
      form.querySelector(".form__success")?.classList.add("is-visible");
    });
  }

  const initMotion = async () => {
    await boot();
    sessionStorage.setItem("slta-seen", "1");

    if (typeof gsap === "undefined") {
      document.body.classList.remove("is-loading");
      loader?.remove();
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    let lenis = null;
    if (!prefersReduced && typeof Lenis !== "undefined") {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    document.querySelectorAll("[data-scroll-to]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.querySelector(btn.getAttribute("data-scroll-to"));
        if (!target) return;
        if (lenis) lenis.scrollTo(target, { offset: -40 });
        else target.scrollIntoView({ behavior: "smooth" });
      });
    });

    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: () => {
        document.body.classList.remove("is-loading");
        loader?.remove();
        ScrollTrigger.refresh();
      },
    });

    tl.to(loader, {
      yPercent: -100,
      duration: seen ? 0.45 : 0.9,
      ease: "power4.inOut",
    }, 0.05);

    /* Home hero */
    const homeHero = document.querySelector(".hero__title");
    if (homeHero) {
      const heroLines = document.querySelectorAll(".hero__title .line > span");
      gsap.set(heroLines, { yPercent: 115 });
      gsap.set([".hero__mark", ".hero__lede", ".hero__actions", ".hero__meta"], { autoAlpha: 0, y: 28 });
      gsap.set(".hero__img", { scale: 1.12 });
      tl.to(".hero__img", { scale: 1, duration: seen ? 1.4 : 2.2, ease: "power2.out" }, 0.2)
        .to(".hero__mark", { autoAlpha: 1, y: 0, duration: 0.8 }, 0.3)
        .to(heroLines, { yPercent: 0, duration: 1, stagger: 0.1 }, 0.35)
        .to([".hero__lede", ".hero__actions", ".hero__meta"], { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.55);
    }

    /* Inner page hero */
    const pageHero = document.querySelector(".page-hero");
    if (pageHero) {
      const lines = pageHero.querySelectorAll("[data-split] .line > span");
      gsap.set(lines, { yPercent: 110 });
      gsap.set(pageHero.querySelectorAll("[data-reveal]"), { autoAlpha: 0, y: 24 });
      gsap.set(pageHero.querySelector(".page-hero__media img"), { scale: 1.1 });
      tl.to(pageHero.querySelector(".page-hero__media img"), { scale: 1, duration: seen ? 1.2 : 1.8, ease: "power2.out" }, 0.15)
        .to(lines, { yPercent: 0, duration: 0.95, stagger: 0.08 }, 0.25)
        .to(pageHero.querySelectorAll("[data-reveal]"), { autoAlpha: 1, y: 0, duration: 0.75, stagger: 0.06 }, 0.4);
    }

    /* Progress */
    const progress = document.querySelector(".progress span");
    if (progress) {
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          progress.style.width = `${self.progress * 100}%`;
        },
      });
    }

    /* Nav solid */
    let navSolid = pageHero || homeHero ? false : true;
    if (navSolid) nav?.classList.add("is-solid");
    const setNavSolid = (scroll) => {
      if (!nav) return;
      const thresholdOn = homeHero || pageHero ? 96 : 24;
      const thresholdOff = homeHero || pageHero ? 48 : 8;
      const next = navSolid ? scroll > thresholdOff : scroll > thresholdOn;
      if (next === navSolid) return;
      navSolid = next;
      nav.classList.toggle("is-solid", navSolid);
    };
    if (lenis) lenis.on("scroll", ({ scroll }) => setNavSolid(scroll));
    else window.addEventListener("scroll", () => setNavSolid(window.scrollY || 0), { passive: true });
    setNavSolid(lenis ? lenis.scroll : window.scrollY || 0);

    /* Parallax */
    if (!prefersReduced) {
      document.querySelectorAll("[data-speed]").forEach((img) => {
        const speed = parseFloat(img.getAttribute("data-speed") || "0.25");
        gsap.to(img, {
          yPercent: speed * 80,
          ease: "none",
          scrollTrigger: {
            trigger: img.closest("section, .page-hero") || img.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      const practiceImg = document.querySelector(".practice__visual img");
      if (practiceImg) {
        gsap.fromTo(
          practiceImg,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: ".practice__visual",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
    }

    /* Reveals — skip already-animated page-hero children */
    document.querySelectorAll("[data-split]").forEach((el) => {
      if (el.closest(".page-hero") || el.closest(".hero")) return;
      const spans = el.querySelectorAll(".line > span");
      gsap.set(spans, { yPercent: 110 });
      ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: () => gsap.to(spans, { yPercent: 0, duration: 0.95, stagger: 0.08, ease: "power3.out" }),
      });
    });

    document.querySelectorAll("[data-reveal]").forEach((el) => {
      if (el.closest(".page-hero") || el.closest(".hero__content") || el.closest(".hero__meta")) return;
      gsap.from(el, {
        autoAlpha: 0,
        y: 28,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    });

    const services = document.querySelectorAll("[data-service]");
    services.forEach((item) => {
      item.addEventListener("mouseenter", () => {
        services.forEach((s) => s.classList.remove("is-active"));
        item.classList.add("is-active");
      });
    });
    if (services[0] && window.innerWidth >= 960) services[0].classList.add("is-active");

    if (document.querySelector(".routes__rail .route")) {
      gsap.from(".routes__rail .route", {
        autoAlpha: 0,
        y: 32,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: ".routes__rail", start: "top 82%", once: true },
      });
    }

    if (document.querySelector(".dest-card")) {
      gsap.from(".dest-card", {
        autoAlpha: 0,
        y: 36,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: ".dest-grid", start: "top 82%", once: true },
      });
    }

    if (document.querySelector(".service-card")) {
      gsap.from(".service-card", {
        autoAlpha: 0,
        y: 36,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".service-list", start: "top 80%", once: true },
      });
    }

    if (document.querySelector(".testimonial-card")) {
      gsap.from(".testimonial-card", {
        autoAlpha: 0,
        y: 28,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: ".testimonial-grid", start: "top 85%", once: true },
      });
    }

    if (document.querySelector(".visit__panel")) {
      gsap.from(".visit__panel > *", {
        autoAlpha: 0,
        y: 24,
        stagger: 0.07,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: ".visit", start: "top 65%", once: true },
      });
    }
  };

  if (document.readyState === "complete") initMotion();
  else window.addEventListener("load", initMotion);
})();
