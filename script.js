document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------------------------------------------------
     Particles background
     ------------------------------------------------------------------ */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (window.particlesJS && document.getElementById("particles-js")) {
    particlesJS("particles-js", {
      particles: {
        number: { value: 80, density: { enable: true, value_area: 800 } },
        color: { value: "#000000" },
        shape: { type: "circle" },
        opacity: { value: 0.5, random: false },
        size: { value: 3, random: true },
        line_linked: { enable: true, distance: 150, color: "#000000", opacity: 0.4, width: 1 },
        move: {
          enable: !reduceMotion,
          speed: 2,
          direction: "none",
          random: false,
          straight: false,
          out_mode: "out",
          bounce: false,
        },
      },
      interactivity: {
        detect_on: "window",
        events: {
          onhover: { enable: true, mode: "grab" },
          onclick: { enable: true, mode: "push" },
          resize: true,
        },
        modes: {
          grab: { distance: 140, line_linked: { opacity: 1 } },
          push: { particles_nb: 4 },
        },
      },
      retina_detect: true,
    });
  }

  /* ------------------------------------------------------------------
     Theme toggle (light / dark)
     The initial theme is set by the inline script in <head>. A visitor's
     choice is remembered; without one, the site follows the system setting.
     ------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  const savedTheme = () => {
    try {
      const value = localStorage.getItem("theme");
      return value === "light" || value === "dark" ? value : null;
    } catch {
      return null;
    }
  };

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#0e0e0e" : "#ffffff");
    if (themeToggle) {
      const next = theme === "dark" ? "light" : "dark";
      themeToggle.setAttribute("aria-label", `Switch to ${next} theme`);
      themeToggle.title = `Switch to ${next} theme`;
    }
  };

  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  systemDark.addEventListener?.("change", (event) => {
    if (!savedTheme()) applyTheme(event.matches ? "dark" : "light");
  });

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme", next);
      } catch {
        /* storage blocked: the choice lasts for this page view */
      }

      if (!document.startViewTransition || reduceMotion) {
        applyTheme(next);
        return;
      }

      // Circular reveal of the new theme, growing out of the toggle
      const rect = themeToggle.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const transition = document.startViewTransition(() => applyTheme(next));
      transition.ready
        .then(() => {
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: 600, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        })
        .catch(() => {});
    });
  }

  /* ------------------------------------------------------------------
     Scroll reveal: each block fades up once when it enters the view.
     Content stays visible without JS or with reduced motion.
     ------------------------------------------------------------------ */
  if ("IntersectionObserver" in window && !reduceMotion) {
    const groups = [
      ".section-header",
      ".about-content",
      ".skill-category",
      ".publication-content",
      ".project-card",
      ".experience-item",
      ".contact-content",
    ];
    const targets = document.querySelectorAll(groups.join(","));

    targets.forEach((el) => {
      el.classList.add("reveal");
      // stagger siblings of the same kind (cards, rows), capped at 4 steps
      const siblings = Array.from(el.parentElement.children).filter((c) =>
        c.classList.contains(el.classList[0])
      );
      const index = Math.min(siblings.indexOf(el), 4);
      if (index > 0) el.style.setProperty("--reveal-delay", `${index * 70}ms`);
    });

    document.documentElement.classList.add("reveal-on");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 }
    );
    targets.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------
     Active nav link + mobile scroll indicator
     ------------------------------------------------------------------ */
  const sections = Array.from(document.querySelectorAll("section[id]"));
  const navLinks = Array.from(document.querySelectorAll("#navbar .nav-link"));
  const scrollIndicator = document.querySelector(".scroll-indicator");
  const scrollProgress = document.querySelector(".scroll-progress");
  const scrollArrow = document.querySelector(".scroll-arrow");

  /* Nav bar on small screens scrolls sideways: show fades/chevrons on the
     side that has more links, and keep the active link in view. */
  const navbar = document.getElementById("navbar");
  const navList = navbar.querySelector("ul");
  let activeId = null;

  const updateNavEdges = () => {
    const overflow = navList.scrollWidth - navList.clientWidth;
    navbar.classList.toggle("can-left", overflow > 2 && navList.scrollLeft > 2);
    navbar.classList.toggle("can-right", overflow > 2 && navList.scrollLeft < overflow - 2);
  };

  const bringLinkIntoView = (link) => {
    if (navList.scrollWidth <= navList.clientWidth) return;
    const target = link.parentElement.offsetLeft - (navList.clientWidth - link.offsetWidth) / 2;
    navList.scrollTo({ left: Math.max(0, target), behavior: reduceMotion ? "auto" : "smooth" });
  };

  navList.addEventListener("scroll", updateNavEdges, { passive: true });
  window.addEventListener("resize", updateNavEdges);
  updateNavEdges();

  // One gentle nudge after the page settles so the sideways scroll is discoverable
  if (!reduceMotion) {
    setTimeout(() => {
      if (navList.scrollWidth > navList.clientWidth && navList.scrollLeft === 0) {
        navList.scrollTo({ left: 56, behavior: "smooth" });
        setTimeout(() => navList.scrollTo({ left: 0, behavior: "smooth" }), 650);
      }
    }, 2400);
  }

  let ticking = false;

  const onScroll = () => {
    ticking = false;
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    // Highlight the section that occupies the upper third of the screen
    const marker = scrollTop + window.innerHeight / 3;
    let current = sections[0];
    sections.forEach((section) => {
      if (section.offsetTop <= marker) current = section;
    });
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${current.id}`;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
      if (isActive && activeId !== current.id) {
        activeId = current.id;
        bringLinkIntoView(link);
      }
    });

    // Scroll progress ring
    if (scrollIndicator) {
      const percent = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
      scrollProgress.style.background = `conic-gradient(var(--primary-color) ${percent}%, var(--track) ${percent}%)`;
      scrollIndicator.classList.toggle("visible", scrollTop > 200);
      scrollArrow.classList.toggle("up", scrollTop > maxScroll / 2);
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", onScroll);
  onScroll();

  if (scrollIndicator) {
    scrollIndicator.addEventListener("click", () => {
      const goUp = scrollArrow.classList.contains("up");
      window.scrollTo({
        top: goUp ? 0 : document.documentElement.scrollHeight,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    });
  }

  /* ------------------------------------------------------------------
     Visitor counter (Abacus, abacus.jasoncameron.dev)
     Every page load counts (refreshes and reopened tabs included).
     Local previews and the owner's browser (open the site once with
     ?owner) are never counted.
     If the service fails, the footer line stays hidden.
     ------------------------------------------------------------------ */
  const visitCount = document.getElementById("visitCount");

  if (visitCount && window.fetch) {
    const store = {
      get: (key) => {
        try { return localStorage.getItem(key); } catch { return null; }
      },
      set: (key, value) => {
        try { localStorage.setItem(key, value); } catch { /* storage blocked */ }
      },
    };

    if (new URLSearchParams(location.search).has("owner")) store.set("portfolio-owner", "1");

    const isLocal =
      location.protocol === "file:" ||
      ["localhost", "127.0.0.1", "::1", ""].includes(location.hostname);
    const shouldCount = !isLocal && !store.get("portfolio-owner");
    const action = shouldCount ? "hit" : "get";

    fetch(`https://abacus.jasoncameron.dev/${action}/excavitor-portfolio/visitors`)
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then(({ value }) => {
        if (typeof value !== "number" || value < 1) return;
        visitCount.textContent = `${value.toLocaleString("en-US")} ${value === 1 ? "visit" : "visits"}`;
        visitCount.parentElement.hidden = false;
      })
      .catch(() => {});
  }

  /* ------------------------------------------------------------------
     Contact form with status modal
     ------------------------------------------------------------------ */
  const contactForm = document.getElementById("contactForm");
  const formModal = document.getElementById("formModal");
  const closeModal = document.getElementById("closeModal");
  const submitBtn = document.getElementById("submitBtn");
  const loadingState = document.getElementById("loadingState");
  const successState = document.getElementById("successState");
  const errorState = document.getElementById("errorState");
  const retryBtn = document.getElementById("retryBtn");

  let isSubmitting = false;
  let formData = null;

  const showState = (state) => {
    loadingState.hidden = state !== "loading";
    successState.hidden = state !== "success";
    errorState.hidden = state !== "error";
    closeModal.classList.toggle("disabled", state === "loading");
  };

  const openModal = () => {
    formModal.classList.add("show");
    closeModal.focus();
  };

  const hideModal = () => {
    if (isSubmitting) return;
    formModal.classList.remove("show");
    submitBtn.focus();
  };

  const submitFormData = async () => {
    isSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.classList.add("loading");
    showState("loading");

    try {
      const response = await fetch("https://formsubmit.co/ajax/mypc16715@gmail.com", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      contactForm.reset();
      showState("success");
    } catch (error) {
      console.error("Error:", error);
      showState("error");
    } finally {
      isSubmitting = false;
      submitBtn.disabled = false;
      submitBtn.classList.remove("loading");
    }
  };

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (isSubmitting) return;
      formData = new FormData(contactForm);
      openModal();
      submitFormData();
    });

    closeModal.addEventListener("click", hideModal);
    retryBtn.addEventListener("click", () => {
      if (formData) submitFormData();
      else hideModal();
    });
    formModal.addEventListener("click", (event) => {
      if (event.target === formModal) hideModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && formModal.classList.contains("show")) hideModal();
    });
  }
});
