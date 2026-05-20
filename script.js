(function () {
  "use strict";

  const header = document.getElementById("header");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const form = document.getElementById("contact-form");
  const formNote = document.getElementById("form-note");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Navbar: glassmorphism on scroll */
  function onScroll() {
    header.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile nav */
  function setMenuOpen(open) {
    navLinks.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", open);
    navToggle.setAttribute("aria-label", open ? "Stäng meny" : "Öppna meny");
    document.body.classList.toggle("menu-open", open);
  }

  navToggle.addEventListener("click", () => {
    setMenuOpen(!navLinks.classList.contains("open"));
  });

  document.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.querySelectorAll(".service-detail__back").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  /* Tjänst-flikar */
  const detailSection = document.getElementById("tjanst-detaljer");
  const serviceTabs = document.querySelectorAll(".service-tabs__btn");
  const servicePanels = document.querySelectorAll(".service-panel");
  const VALID_SERVICES = ["bilservice", "rekond", "dackbyte", "lackskydd"];

  const legacyHashMap = {
    "tjanst-bilservice": "bilservice",
    "tjanst-rekond": "rekond",
    "tjanst-dackbyte": "dackbyte",
    "tjanst-lackskydd": "lackskydd",
  };

  function parseServiceFromHash() {
    const hash = window.location.hash.replace("#", "");
    if (VALID_SERVICES.includes(hash)) return hash;
    if (legacyHashMap[hash]) return legacyHashMap[hash];
    return null;
  }

  function openService(id, options = {}) {
    const { scroll = false, updateHash = true } = options;
    if (!VALID_SERVICES.includes(id)) return;

    serviceTabs.forEach((tab) => {
      const active = tab.dataset.tab === id;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active);
      tab.tabIndex = active ? 0 : -1;
    });

    servicePanels.forEach((panel) => {
      const active = panel.dataset.panel === id;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });

    if (updateHash) {
      history.replaceState(null, "", `#tjanst-${id}`);
    }

    if (scroll && detailSection) {
      detailSection.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    }
  }

  serviceTabs.forEach((tab) => {
    tab.addEventListener("click", () => openService(tab.dataset.tab, { scroll: false }));
  });

  document.querySelectorAll("[data-open-service]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("data-open-service");
      if (!id) return;
      e.preventDefault();
      setMenuOpen(false);
      openService(id, { scroll: true });
    });
  });

  function initServiceFromHash() {
    const id = parseServiceFromHash();
    if (id) {
      openService(id, { scroll: false, updateHash: false });
    }
  }

  initServiceFromHash();
  window.addEventListener("hashchange", initServiceFromHash);

  /* Boka tjänst: förval i kontaktformulär */
  const serviceSelect = document.getElementById("service");

  function setFormService(value) {
    if (!value || !serviceSelect) return;
    const option = serviceSelect.querySelector(`option[value="${value}"]`);
    if (option) serviceSelect.value = value;
  }

  document.querySelectorAll("[data-service]").forEach((el) => {
    el.addEventListener("click", () => setFormService(el.getAttribute("data-service")));
  });

  if (window.location.hash === "#kontakt") {
    const params = new URLSearchParams(window.location.search);
    setFormService(params.get("service"));
  }

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) setMenuOpen(false);
  });

  /* Scroll reveal: sections + elements */
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -5% 0px",
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        if (!prefersReducedMotion) {
          revealObserver.unobserve(entry.target);
        }
      }
    });
  }, observerOptions);

  document.querySelectorAll(".reveal").forEach((el) => {
    if (!el.closest("#hero")) revealObserver.observe(el);
  });

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        if (!prefersReducedMotion) {
          sectionObserver.unobserve(entry.target);
        }
      }
    });
  }, { threshold: 0.06, rootMargin: "0px 0px -3% 0px" });

  document.querySelectorAll(".reveal-section").forEach((el) => sectionObserver.observe(el));

  /* Hero: fade in on load */
  if (!prefersReducedMotion) {
    requestAnimationFrame(() => {
      document.querySelectorAll("#hero .reveal").forEach((el, i) => {
        el.style.setProperty("--reveal-delay", `${0.1 + i * 0.08}s`);
        setTimeout(() => el.classList.add("visible"), 80);
      });
    });
  } else {
    document.querySelectorAll("#hero .reveal").forEach((el) => el.classList.add("visible"));
  }

  /* Contact form (demo) */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    formNote.className = "form-note";
    formNote.textContent = "";

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const service = form.service.value;

    if (!name || !email || !message || !service) {
      formNote.className = "form-note error";
      formNote.textContent = "Fyll i alla obligatoriska fält.";
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formNote.className = "form-note error";
      formNote.textContent = "Ange en giltig e-postadress.";
      return;
    }

    formNote.className = "form-note success";
    formNote.textContent =
      "Tack! Din förfrågan är mottagen (demo). Vi återkommer inom 24 timmar.";
    form.reset();

    const btn = form.querySelector('button[type="submit"]');
    const original = btn.textContent;
    btn.textContent = "Skickat ✓";
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = original;
      btn.disabled = false;
    }, 3000);
  });
})();
