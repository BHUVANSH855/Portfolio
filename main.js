/* =========================================================
   Bhuvansh Kataria — Portfolio
   Main interactivity: theme, nav, reveal, typing, counters,
   tilt, magnetic buttons, marquee-safe, modal, contact form.
   ========================================================= */
(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- THEME ---------- */
  const THEME_KEY = "bk-theme";
  const body = document.body;
  const themeToggle = $("#themeToggle");
  const applyTheme = (t) => {
    body.setAttribute("data-theme", t);
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content", t === "light" ? "#fbfaf6" : "#10121c"
    );
  };
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme) applyTheme(savedTheme);
  else if (window.matchMedia("(prefers-color-scheme: light)").matches) applyTheme("light");

  themeToggle?.addEventListener("click", () => {
    const next = body.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  });

  /* ---------- MOBILE MENU ---------- */
  const hamburger = $("#hamburger");
  const mobileMenu = $("#mobileMenu");
  hamburger?.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("open");
    hamburger.setAttribute("aria-expanded", String(open));
    mobileMenu.setAttribute("aria-hidden", String(!open));
  });
  $$(".mob-link").forEach((l) =>
    l.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
      mobileMenu.setAttribute("aria-hidden", "true");
    })
  );

  /* ---------- SCROLL PROGRESS + NAV BG + BACK TO TOP ---------- */
  const progress = $("#scrollProgress");
  const topBtn = $("#topBtn");
  const nav = $("#nav");

  const onScroll = () => {
    const h = document.documentElement;
    const scrolled = h.scrollTop;
    const max = h.scrollHeight - h.clientHeight;
    if (progress) progress.style.width = `${max > 0 ? (scrolled / max) * 100 : 0}%`;
    nav?.classList.toggle("scrolled", scrolled > 8);
    topBtn?.classList.toggle("show", scrolled > 500);
  };
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  topBtn?.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" })
  );

  /* ---------- ACTIVE NAV TAB (scroll spy) ---------- */
  const sections = $$("main section[id]");
  const tabs = $$(".nav-tab[href^='#']");
  if (sections.length && tabs.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            tabs.forEach((t) => t.classList.remove("is-active"));
            const match = tabs.find((t) => t.getAttribute("href") === `#${entry.target.id}`);
            match?.classList.add("is-active");
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- REVEAL ON SCROLL ---------- */
  const revealEls = $$(".reveal");
  if (prefersReduced) {
    revealEls.forEach((el) => el.classList.add("visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- TYPING EFFECT ---------- */
  const typingEl = $(".typing-text");
  const roles = [
    "Full-Stack Developer",
    "Python & Backend Engineer",
    "AI Application Builder",
    "Open Source Contributor",
    "CPython Contributor",
  ];
  if (typingEl && !prefersReduced) {
    let ri = 0, ci = 0, deleting = false;
    const tick = () => {
      const word = roles[ri];
      if (!deleting) {
        ci++;
        typingEl.textContent = word.slice(0, ci);
        if (ci === word.length) { deleting = true; setTimeout(tick, 1400); return; }
      } else {
        ci--;
        typingEl.textContent = word.slice(0, ci);
        if (ci === 0) { deleting = false; ri = (ri + 1) % roles.length; }
      }
      setTimeout(tick, deleting ? 35 : 65);
    };
    tick();
  } else if (typingEl) {
    typingEl.textContent = roles[0];
  }

  /* ---------- COUNT-UP STATS ---------- */
  const counters = $$(".stat-num[data-count]");
  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    if (prefersReduced) { el.textContent = target; return; }
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(eased * target);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  };
  if (counters.length) {
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => countObserver.observe(c));
  }

  /* ---------- SKILL BAR FILL ---------- */
  const bars = $$(".bar-fill[data-w]");
  if (bars.length) {
    const barObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.width = `${entry.target.dataset.w}%`;
            barObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    bars.forEach((b) => barObserver.observe(b));
  }

  /* ---------- TILT EFFECT (cards) ---------- */
  if (!prefersReduced && window.matchMedia("(hover:hover)").matches) {
    $$(".tilt").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  /* ---------- MAGNETIC BUTTONS ---------- */
  if (!prefersReduced && window.matchMedia("(hover:hover)").matches) {
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.12}px, ${y * 0.28}px)`;
      });
      btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
    });
  }

  /* ---------- CERT MODAL ---------- */
  const modal = $("#certModal");
  const certFrame = $("#certFrame");
  const openCert = (src) => {
    if (!src) return;
    certFrame.src = src;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  };
  const closeCert = () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    certFrame.src = "";
  };
  $$(".cert-btn").forEach((btn) =>
    btn.addEventListener("click", () => openCert(btn.dataset.cert))
  );
  $("#modalClose")?.addEventListener("click", closeCert);
  modal?.addEventListener("click", (e) => { if (e.target === modal) closeCert(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCert(); });

  /* ---------- CONTACT FORM (client-side only, no backend wired) ---------- */
  const form = $("#contactForm");
  const formNote = $("#formNote");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const name = $("#cf-name").value.trim();
    const email = $("#cf-email").value.trim();
    const subject = $("#cf-subject").value.trim() || "Portfolio contact";
    const message = $("#cf-message").value.trim();
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    window.location.href = `mailto:bhuvanshkataria@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (formNote) formNote.textContent = "Opening your email client…";
  });

  /* ---------- FOOTER YEAR ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
