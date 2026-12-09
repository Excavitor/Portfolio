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
     Day / night theme
     theme-init.js (in <head>) picks light or dark from sunrise/sunset at
     the visitor's time zone. Here we: greet the visitor with a notification,
     keep following the sun while the page is open, and let the toggle
     override the theme for the rest of the visit.
     ------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const Sun = window.SunTheme;

  const currentTheme = () => (root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  const labelToggle = () => {
    if (!themeToggle) return;
    const next = currentTheme() === "dark" ? "light" : "dark";
    themeToggle.setAttribute("aria-label", `Switch to ${next} theme`);
    themeToggle.title = `Switch to ${next} theme`;
  };

  const applyTheme = (theme) => {
    if (Sun) Sun.apply(theme);
    else root.setAttribute("data-theme", theme);
    labelToggle();
  };

  // Switch with a circular reveal growing from (x, y)
  const switchTheme = (theme, x, y) => {
    if (theme === currentTheme()) return;
    if (!document.startViewTransition || reduceMotion) {
      applyTheme(theme);
      return;
    }
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = document.startViewTransition(() => applyTheme(theme));
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 700, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      })
      .catch(() => {});
  };

  labelToggle();

  /* --- Notification: "It's night in Dhaka" ------------------------- */
  const notice = document.getElementById("sunNotice");
  const noticeTitle = document.getElementById("sunNoticeTitle");
  const noticeDetail = document.getElementById("sunNoticeDetail");
  const noticeText = notice && notice.querySelector(".sun-notice-text");

  // Sequence timing (ms): icon drops in -> expands -> holds -> shrinks to icon -> fades
  const T = reduceMotion
    ? { expand: 0, hold: 6000, shrink: 0, iconLinger: 0, fade: 0 }
    : { expand: 700, hold: 5200, shrink: 650, iconLinger: 450, fade: 450 };

  let noticeTimers = [];
  const later = (fn, ms) => noticeTimers.push(setTimeout(fn, ms));
  const clearNoticeTimers = () => {
    noticeTimers.forEach(clearTimeout);
    noticeTimers = [];
  };

  const formatTime = (ms) => new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  // Collapse back to the icon, let it sit a moment, then fade it away
  const hideNotice = () => {
    if (!notice || notice.hidden || notice.dataset.state === "closing") return;
    clearNoticeTimers();
    notice.dataset.state = "closing";
    notice.classList.remove("is-open");
    later(() => notice.classList.add("is-leaving"), T.shrink + T.iconLinger - 1);
    later(() => notice.classList.remove("is-shown"), T.shrink + T.iconLinger);
    later(() => {
      notice.hidden = true;
      notice.classList.remove("is-leaving");
      delete notice.dataset.state;
    }, T.shrink + T.iconLinger + T.fade);
  };

  const showNotice = (sun, justChanged) => {
    if (!notice || !sun) return;
    clearNoticeTimers();
    const isNight = sun.phase === "night";
    const place = sun.city ? `in ${sun.city}` : "where you are";

    noticeTitle.textContent = justChanged
      ? isNight ? `The sun just set ${place}` : `The sun is up ${place}`
      : isNight ? `It's night ${place}` : `It's daytime ${place}`;

    let detail = isNight ? "Dark mode on" : "Light mode on";
    if (sun.next) detail += ` · ${sun.next.type} at ${formatTime(sun.next.at)}`;
    noticeDetail.textContent = detail;
    notice.dataset.phase = sun.phase;

    // Reset, then measure the expanded size so the text never reflows mid-animation
    notice.className = "sun-notice is-measure";
    notice.hidden = false;
    noticeText.style.width = "";
    // offsetWidth = layout size, unaffected by the scaled-down start transform
    const fullWidth = notice.offsetWidth;
    noticeText.style.width = `${noticeText.offsetWidth + 1}px`;
    notice.style.setProperty("--full", `${fullWidth + 1}px`);
    notice.className = "sun-notice";
    delete notice.dataset.state;
    void notice.offsetWidth; // commit the collapsed start state

    notice.classList.add("is-shown"); // 1. icon drops in
    later(() => {
      notice.classList.add("is-open"); // 2. expands to the message
      notice.dataset.state = "open";
    }, T.expand);
    later(hideNotice, T.expand + T.hold); // 3 + 4. shrink to icon, then fade
  };

  if (notice) {
    // tap or swipe up to dismiss; hovering keeps it open
    let startY = null;
    notice.addEventListener("pointerdown", (e) => { startY = e.clientY; });
    notice.addEventListener("pointerup", (e) => {
      if (startY === null) return;
      const dy = e.clientY - startY;
      startY = null;
      if (dy < -12 || Math.abs(dy) < 8) hideNotice();
    });
    notice.addEventListener("mouseenter", () => {
      if (notice.dataset.state === "open") clearNoticeTimers();
    });
    notice.addEventListener("mouseleave", () => {
      if (notice.dataset.state === "open") {
        clearNoticeTimers();
        later(hideNotice, 2500);
      }
    });
  }

  // Greet once per visit, after the name reveal has played
  if (Sun && !Sun.getOverride()) {
    let greeted = false;
    try { greeted = sessionStorage.getItem("sun-greeted") === "1"; } catch { /* ignore */ }
    if (!greeted) {
      setTimeout(() => showNotice(Sun.initial, false), reduceMotion ? 300 : 1700);
      try { sessionStorage.setItem("sun-greeted", "1"); } catch { /* ignore */ }
    }
  }

  // Keep following the sun while the page stays open
  if (Sun) {
    let phase = Sun.initial.phase;
    const followSun = () => {
      const sun = Sun.compute();
      if (sun.phase !== phase) {
        phase = sun.phase;
        if (!Sun.getOverride()) {
          switchTheme(Sun.themeFor(sun), innerWidth / 2, 0);
          showNotice(sun, true);
        }
      }
    };
    setInterval(followSun, 60 * 1000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") followSun();
    });
  }

  // Manual toggle: overrides the sun for the rest of this visit
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      if (Sun) Sun.setOverride(next);
      hideNotice();
      const rect = themeToggle.getBoundingClientRect();
      switchTheme(next, rect.left + rect.width / 2, rect.top + rect.height / 2);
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
     Active nav link
     ------------------------------------------------------------------ */
  const sections = Array.from(document.querySelectorAll("section[id]"));
  const navLinks = Array.from(document.querySelectorAll("#navbar .nav-link"));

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
