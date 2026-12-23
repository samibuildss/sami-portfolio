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
    document.documentElement.style.overflow = open ? "hidden" : "";
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navLinks.classList.contains("open")) {
      setMenuOpen(false);
      navToggle.focus();
    }
  });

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

  // Keyboard support for the service tabs: arrows, Home and End.
  const tabList = document.querySelector(".service-tabs");
  if (tabList) {
    tabList.addEventListener("keydown", (event) => {
      const tabs = [...serviceTabs];
      const current = tabs.findIndex((tab) => tab.classList.contains("is-active"));
      if (current < 0) return;
      let next = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (current + 1) % tabs.length;
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (current - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      if (next === null) return;
      event.preventDefault();
      openService(tabs[next].dataset.tab);
      tabs[next].focus();
    });
  }

  document.querySelectorAll("[data-open-service]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("data-open-service");
      if (!id) return;
      e.preventDefault();
      setMenuOpen(false);
      openService(id, { scroll: true });
    });
  });

  /* In-page anchors: scroll and update the hash without adding a history
     entry inside the iframe, so browser Back returns to the portfolio. */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.defaultPrevented) return;
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      setMenuOpen(false);
      history.replaceState(window.history.state, "", hash);
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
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
      formNote.textContent = "Fyll i alla obligatoriska fält. Inget skickades.";
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formNote.className = "form-note error";
      formNote.textContent = "Ange en giltig e-postadress. Inget skickades.";
      return;
    }

    // Demo only: nothing is sent or stored.
    formNote.className = "form-note success";
    formNote.textContent =
      "Demo klar: inga uppgifter har skickats och ingen tid har bokats. Fälten är rensade.";
    form.reset();

    const btn = form.querySelector('button[type="submit"]');
    const original = btn.textContent;
    btn.textContent = "Demo – inget skickades ✓";
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = original;
      btn.disabled = false;
    }, 3000);
  });
})();
