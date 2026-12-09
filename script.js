document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------------------------------------------------
     Particles background
     ------------------------------------------------------------------ */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Started after first paint so it never delays the page, and paused while
     the hero is off screen or the tab is hidden (saves CPU and battery). */
  const startParticles = () => {
    if (!window.particlesJS || !document.getElementById("particles-js")) return;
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

    const pJS = window.pJSDom && window.pJSDom[0] && window.pJSDom[0].pJS;
    if (!pJS || reduceMotion) return;

    let heroVisible = true;
    let running = true;
    const setRunning = (shouldRun) => {
      if (shouldRun === running) return;
      running = shouldRun;
      if (running) pJS.fn.vendors.draw();
      else cancelAnimationFrame(pJS.fn.drawAnimFrame);
    };
    const update = () => setRunning(heroVisible && !document.hidden);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
        update();
      }).observe(document.getElementById("home"));
    }
    document.addEventListener("visibilitychange", update);
  };

  if ("requestIdleCallback" in window) requestIdleCallback(startParticles, { timeout: 1200 });
  else setTimeout(startParticles, 200);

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
    : { expand: 280, hold: 5200, shrink: 320, iconLinger: 120, fade: 240 };

  let noticeTimers = [];
  const later = (fn, ms) => noticeTimers.push(setTimeout(fn, ms));
  const clearNoticeTimers = () => {
    noticeTimers.forEach(clearTimeout);
    noticeTimers = [];
  };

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

  // Show the island: icon first, then the message. icon: "moon" | "sun" | "check"
  const showIsland = ({ icon, title, detail, hold = T.hold }) => {
    if (!notice) return;
    clearNoticeTimers();
    noticeTitle.textContent = title;
    noticeDetail.textContent = detail || "";
    notice.dataset.icon = icon;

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
    later(hideNotice, T.expand + hold); // 3 + 4. shrink to icon, then fade
  };

  const showNotice = (sun, justChanged) => {
    if (!sun) return;
    const isNight = sun.phase === "night";
    const place = sun.city ? `in ${sun.city}` : "where you are";
    const title = justChanged
      ? isNight ? `The sun just set ${place}` : `The sun is up ${place}`
      : isNight ? `It's night ${place}` : `It's daytime ${place}`;
    const detail = isNight ? "Dark mode on" : "Light mode on";
    showIsland({ icon: isNight ? "moon" : "sun", title, detail });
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
  requestAnimationFrame(updateNavEdges); // after first layout, so load never forces an extra one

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
  requestAnimationFrame(onScroll);

  const formModal = document.getElementById("formModal");

  /* ------------------------------------------------------------------
     Copy to clipboard (email address, JSON)
     ------------------------------------------------------------------ */
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // older browsers / insecure contexts
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      area.remove();
      return ok;
    }
  };

  const copyEmail = async (email) => {
    if (await copyText(email)) {
      showIsland({ icon: "check", title: "Email copied", detail: email, hold: 2600 });
      return true;
    }
    return false;
  };

  document.querySelectorAll("[data-copy]").forEach((link) => {
    link.addEventListener("click", async (event) => {
      event.preventDefault();
      // if copying is impossible, fall back to opening the mail app
      if (!(await copyEmail(link.dataset.copy))) window.location.href = link.href;
    });
  });

  /* ------------------------------------------------------------------
     CV download: confirm with a notification (file name + size)
     ------------------------------------------------------------------ */
  const formatBytes = (bytes) =>
    bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;

  document.querySelectorAll("a[download]").forEach((link) => {
    link.addEventListener("click", () => {
      const name = link.getAttribute("download") || link.href.split("/").pop();
      const announce = (size) =>
        showIsland({
          icon: "download",
          title: "Downloading CV",
          detail: size ? `${name} · ${size}` : name,
          hold: 3000,
        });

      // ask the server for the size, but never wait more than half a second
      const timeout = new Promise((resolve) => setTimeout(resolve, 500, null));
      const head = fetch(link.href, { method: "HEAD" })
        .then((res) => Number(res.headers.get("content-length")) || null)
        .catch(() => null);
      Promise.race([head, timeout]).then((bytes) => announce(bytes ? formatBytes(bytes) : null));
    });
  });

  /* ------------------------------------------------------------------
     Dialog layers (API view, command menu): open/close, focus, scroll lock
     ------------------------------------------------------------------ */
  let openLayer = null;
  let layerReturnFocus = null;

  const focusables = (el) =>
    Array.from(el.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])')).filter(
      (node) => !node.disabled && node.offsetParent !== null
    );

  const openDialog = (layer, focusTarget) => {
    if (openLayer === layer) return;
    if (openLayer) closeDialog(openLayer, false);
    layerReturnFocus = document.activeElement;
    openLayer = layer;
    layer.hidden = false;
    root.classList.add("is-locked");
    void layer.offsetWidth;
    layer.classList.add("is-open");
    (focusTarget || focusables(layer)[0])?.focus({ preventScroll: true });
  };

  const closeDialog = (layer, restoreFocus = true) => {
    if (!layer || layer.hidden) return;
    layer.classList.remove("is-open");
    if (openLayer === layer) openLayer = null;
    if (!openLayer) root.classList.remove("is-locked");
    setTimeout(() => {
      if (!layer.classList.contains("is-open")) layer.hidden = true;
    }, reduceMotion ? 0 : 320);
    if (restoreFocus && layerReturnFocus && document.contains(layerReturnFocus)) {
      layerReturnFocus.focus({ preventScroll: true });
    }
  };

  document.querySelectorAll(".layer").forEach((layer) => {
    layer.addEventListener("click", (event) => {
      if (event.target === layer || event.target.closest("[data-close]")) closeDialog(layer);
    });
    layer.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeDialog(layer);
      } else if (event.key === "Tab") {
        // keep keyboard focus inside the dialog
        const items = focusables(layer);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  });

  /* ------------------------------------------------------------------
     "View as API": this portfolio as a JSON response
     The data is read from the page itself, so it always matches the CV.
     Lists follow Django REST Framework's paginated shape (count/results).
     ------------------------------------------------------------------ */
  const apiView = document.getElementById("apiView");
  const apiOpen = document.getElementById("apiOpen");

  if (apiView) {
    const API_BASE = "/api/shad-abdullah";
    const apiTabs = document.getElementById("apiTabs");
    const apiPath = document.getElementById("apiPath");
    const apiCode = document.getElementById("apiCode");
    const apiSize = document.getElementById("apiSize");
    const apiBody = document.getElementById("apiBody");
    const apiCopy = document.getElementById("apiCopy");

    const text = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
    const absolute = (href) => new URL(href, location.href).href;
    const list = (results) => ({ count: results.length, next: null, previous: null, results });

    const splitPeriod = (period) => {
      const [from, to] = period.split(/\s+[–-]\s+/);
      return { from: from || period, to: to || null };
    };

    const profileLinks = () => ({
      email: $(".copy-email")?.dataset.copy || null,
      linkedin: $('.contact-info a[href*="linkedin"]')?.href || null,
      github: $('.contact-info a[href*="github"]')?.href || null,
    });

    const getSkills = () =>
      $$(".skill-category").map((cat) => ({
        category: text($("h3", cat)),
        items: $$(".skill-item", cat).map(text),
      }));

    const getProjects = () =>
      $$(".project-card").map((card) => {
        const tags = text($(".tag", card)).split(" · ");
        const year = tags.find((t) => /^\d{4}$/.test(t));
        return {
          name: text($("h3", card)),
          type: tags.filter((t) => t !== year).join(" · "),
          year: year ? Number(year) : null,
          featured: card.classList.contains("project-card--featured"),
          highlights: $$(":scope > ul > li", card).map(text),
        };
      });

    const getExperience = () =>
      $$(".experience-item").map((item) => {
        const period = text($(".date", item));
        return {
          role: text($("h3", item)),
          company: text($(".org", item)),
          period: splitPeriod(period),
          current: /present/i.test(period),
          highlights: $$("li", item).map(text),
        };
      });

    const getPublication = () => {
      const pub = $(".publication-text");
      const [venue, year, field] = text($(".tag", pub)).split(" · ");
      return {
        title: text($("h3", pub)),
        venue: venue || null,
        year: year ? Number(year) : null,
        field: field || null,
        url: $("a.btn", pub)?.href || null,
        abstract: text($("p:not(.tag):not(.print-only)", pub)),
      };
    };

    const getContact = () => ({
      ...profileLinks(),
      location: text($$(".contact-info p")[2]),
      message_form: absolute("#contact"),
    });

    const getEducation = () => {
      const edu = $(".education");
      const [period, place] = text($(".date", edu)).split(" · ");
      return {
        degree: text($("strong", edu)),
        institution: text($("p", edu)).split(",").slice(1).join(",").trim(),
        period: splitPeriod(period || ""),
        location: place || null,
      };
    };

    const links = (self) => ({
      self,
      profile: API_BASE,
      skills: `${API_BASE}/skills`,
      projects: `${API_BASE}/projects`,
      experience: `${API_BASE}/experience`,
      publication: `${API_BASE}/publication`,
      contact: `${API_BASE}/contact`,
    });

    const endpoints = {
      profile: () => {
        const current = getExperience().find((job) => job.current);
        return {
          name: text($(".masked-text")),
          role: text($(".subtitle")),
          summary: text($(".hero-intro")),
          location: getContact().location,
          current_position: current
            ? { title: current.role, company: current.company, since: current.period.from }
            : null,
          education: getEducation(),
          skills: getSkills(),
          projects: getProjects().map(({ name, type, year }) => ({ name, type, year })),
          publication: (({ title, venue, year, url }) => ({ title, venue, year, url }))(getPublication()),
          contact: profileLinks(),
          cv: absolute($(".hero-actions a[download]")?.getAttribute("href") || "images/cv1.pdf"),
          _links: links(API_BASE),
        };
      },
      skills: () => ({ ...list(getSkills()), _links: { self: `${API_BASE}/skills`, profile: API_BASE } }),
      projects: () => ({ ...list(getProjects()), _links: { self: `${API_BASE}/projects`, profile: API_BASE } }),
      experience: () => ({ ...list(getExperience()), _links: { self: `${API_BASE}/experience`, profile: API_BASE } }),
      publication: () => ({ ...getPublication(), _links: { self: `${API_BASE}/publication`, profile: API_BASE } }),
      contact: () => ({ ...getContact(), _links: { self: `${API_BASE}/contact`, profile: API_BASE } }),
    };

    const pathFor = (name) => (name === "profile" ? API_BASE : `${API_BASE}/${name}`);
    const nameForPath = (path) =>
      Object.keys(endpoints).find((name) => pathFor(name) === path) || null;

    // Tabs, one per endpoint
    Object.keys(endpoints).forEach((name) => {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "api-tab";
      tab.setAttribute("role", "tab");
      tab.dataset.endpoint = name;
      tab.textContent = name === "profile" ? "/" : `/${name}`;
      apiTabs.appendChild(tab);
    });

    // JSON -> highlighted lines. Keys, strings, numbers and literals get their own
    // class; URLs become links and API paths become endpoint buttons.
    const escapeHtml = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const TOKEN = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g;

    const highlightLine = (line) =>
      escapeHtml(line).replace(TOKEN, (match, str, colon, literal, number) => {
        if (str && colon) return `<span class="j-key">${str}</span><span class="j-punc">:</span>`;
        if (str) {
          const raw = str.slice(1, -1);
          const endpoint = nameForPath(raw);
          if (endpoint) {
            return `<button type="button" class="j-str j-link" data-endpoint="${endpoint}">${str}</button>`;
          }
          if (/^(https?:\/\/|mailto:)/.test(raw)) {
            return `<a class="j-str j-link" href="${raw}" target="_blank" rel="noopener">${str}</a>`;
          }
          return `<span class="j-str">${str}</span>`;
        }
        if (literal) return `<span class="j-lit">${literal}</span>`;
        return `<span class="j-num">${number}</span>`;
      });

    const renderJson = (json) => {
      apiBody.innerHTML = json
        .split("\n")
        .map((line, i) => {
          const indent = line.length - line.trimStart().length;
          const delay = Math.min(i, 45) * 12;
          return `<span class="ln" style="--ind:${indent}ch;--d:${delay}ms"><span class="ln-code">${highlightLine(line.trimStart())}</span></span>`;
        })
        .join("");
    };

    let currentJson = "";
    let requestTimer = null;

    const request = (name) => {
      clearTimeout(requestTimer);
      apiTabs.querySelectorAll(".api-tab").forEach((tab) => {
        const active = tab.dataset.endpoint === name;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
        if (active) tab.scrollIntoView({ block: "nearest", inline: "nearest" });
      });
      apiPath.textContent = pathFor(name);
      currentJson = JSON.stringify(endpoints[name](), null, 2);

      // a short "in flight" moment, then the response streams in
      apiView.classList.add("is-loading");
      apiCode.textContent = "pending";
      apiSize.textContent = "";
      apiBody.innerHTML = "";
      requestTimer = setTimeout(() => {
        apiView.classList.remove("is-loading");
        apiCode.textContent = "200 OK";
        const bytes = new Blob([currentJson]).size;
        apiSize.textContent = bytes > 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${bytes} B`;
        renderJson(currentJson);
        apiBody.parentElement.scrollTop = 0;
      }, reduceMotion ? 0 : 320);
    };

    apiTabs.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-endpoint]");
      if (tab) request(tab.dataset.endpoint);
    });
    apiBody.addEventListener("click", (event) => {
      const link = event.target.closest("button[data-endpoint]");
      if (link) request(link.dataset.endpoint);
    });
    apiCopy.addEventListener("click", async () => {
      if (currentJson && (await copyText(currentJson))) {
        showIsland({ icon: "check", title: "JSON copied", detail: apiPath.textContent, hold: 2400 });
      }
    });

    window.openApiView = (name = "profile") => {
      openDialog(apiView, apiView.querySelector("[data-close]"));
      request(name);
    };

    apiOpen?.addEventListener("click", () => window.openApiView());
  }

  /* ------------------------------------------------------------------
     Command menu: press "/" or Ctrl/⌘+K (or tap "Commands" in the footer)
     ------------------------------------------------------------------ */
  const cmdk = document.getElementById("cmdk");

  if (cmdk) {
    const input = document.getElementById("cmdkInput");
    const listEl = document.getElementById("cmdkList");
    const goTo = (id) => () => {
      document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    };
    const openUrl = (url) => () => window.open(url, "_blank", "noopener");

    const commands = [
      { name: "about", label: "Go to About", run: goTo("about"), keys: "bio education" },
      { name: "skills", label: "Go to Skills", run: goTo("skills"), keys: "stack tech" },
      { name: "publication", label: "Go to Publication", run: goTo("publication"), keys: "ieee paper research" },
      { name: "projects", label: "Go to Projects", run: goTo("projects"), keys: "work agami" },
      { name: "experience", label: "Go to Experience", run: goTo("experience"), keys: "jobs work career" },
      { name: "contact", label: "Go to Contact", run: goTo("contact"), keys: "message hire" },
      { name: "api", label: "View this portfolio as a JSON API", run: () => window.openApiView?.(), keys: "json rest get" },
      {
        name: "cv",
        label: "Download CV (PDF)",
        run: () => document.querySelector(".hero-actions a[download]")?.click(),
        keys: "resume pdf download",
      },
      { name: "print", label: "Print CV", run: () => setTimeout(() => window.print(), 350), keys: "resume paper pdf" },
      {
        name: "email",
        label: "Copy email address",
        run: () => {
          const link = document.querySelector(".copy-email");
          if (link) copyEmail(link.dataset.copy);
        },
        keys: "mail contact copy",
      },
      {
        name: "theme",
        label: () => `Switch to ${currentTheme() === "dark" ? "light" : "dark"} theme`,
        run: () => themeToggle?.click(),
        keys: "dark light mode night day",
      },
      { name: "linkedin", label: "Open LinkedIn", run: openUrl("https://www.linkedin.com/in/shad-abdullah-a56038241/"), keys: "social" },
      { name: "github", label: "Open GitHub", run: openUrl("https://github.com/Excavitor"), keys: "code social repos" },
      { name: "top", label: "Back to top", run: goTo("home"), keys: "home start" },
    ];

    let matches = commands;
    let active = 0;

    const labelOf = (cmd) => (typeof cmd.label === "function" ? cmd.label() : cmd.label);

    const render = () => {
      const query = input.value.trim().toLowerCase().replace(/^\$\s*/, "");
      matches = !query
        ? commands
        : commands
            .filter((c) => `${c.name} ${labelOf(c)} ${c.keys}`.toLowerCase().includes(query))
            .sort((a, b) => b.name.startsWith(query) - a.name.startsWith(query));
      active = Math.min(active, Math.max(matches.length - 1, 0));

      if (!matches.length) {
        listEl.innerHTML = `<li class="cmdk-empty">command not found: ${query.replace(/[<>&]/g, "")}</li>`;
        input.removeAttribute("aria-activedescendant");
        return;
      }
      listEl.innerHTML = matches
        .map(
          (c, i) =>
            `<li id="cmd-${c.name}" role="option" class="cmdk-item${i === active ? " is-active" : ""}" aria-selected="${i === active}" data-index="${i}">
              <span class="cmdk-name">${c.name}</span><span class="cmdk-label">${labelOf(c)}</span>
            </li>`
        )
        .join("");
      input.setAttribute("aria-activedescendant", `cmd-${matches[active].name}`);
    };

    const setActive = (index) => {
      if (!matches.length) return;
      active = (index + matches.length) % matches.length;
      listEl.querySelectorAll(".cmdk-item").forEach((item, i) => {
        item.classList.toggle("is-active", i === active);
        item.setAttribute("aria-selected", String(i === active));
        if (i === active) item.scrollIntoView({ block: "nearest" });
      });
      input.setAttribute("aria-activedescendant", `cmd-${matches[active].name}`);
    };

    const runCommand = (cmd) => {
      if (!cmd) return;
      closeDialog(cmdk, false);
      // let the menu close first so focus and scrolling land on the page
      setTimeout(() => cmd.run(), reduceMotion ? 0 : 120);
    };

    const openCommands = () => {
      input.value = "";
      active = 0;
      render();
      openDialog(cmdk, input);
    };

    input.addEventListener("input", () => {
      active = 0;
      render();
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive(active + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive(active - 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        runCommand(matches[active]);
      }
    });
    listEl.addEventListener("click", (event) => {
      const item = event.target.closest(".cmdk-item");
      if (item) runCommand(matches[Number(item.dataset.index)]);
    });
    listEl.addEventListener("pointermove", (event) => {
      const item = event.target.closest(".cmdk-item");
      if (item && Number(item.dataset.index) !== active) setActive(Number(item.dataset.index));
    });

    document.getElementById("cmdkOpen")?.addEventListener("click", openCommands);

    document.addEventListener("keydown", (event) => {
      const typing = event.target.closest?.("input, textarea, select, [contenteditable='true']");
      const isShortcut =
        ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") ||
        (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey);
      if (!isShortcut) return;
      if (formModal?.classList.contains("show")) return;
      event.preventDefault();
      if (openLayer === cmdk) closeDialog(cmdk);
      else openCommands();
    });
  }

  /* ------------------------------------------------------------------
     Agami EMS request flow: a request travels user -> Gunicorn -> tenant
     router -> JWT auth -> REST API -> its own PostgreSQL schema. Each run
     comes from a different institution to show tenant isolation.
     Runs only while visible; pausable; static with reduced motion.
     ------------------------------------------------------------------ */
  const flow = document.getElementById("agamiFlow");

  if (flow) {
    const stages = Array.from(flow.querySelectorAll(".flow-node"));
    const links = Array.from(flow.querySelectorAll(".flow-link"));
    const chips = Array.from(flow.querySelectorAll(".flow-chip"));
    const tenantLabel = flow.querySelector(".flow-tenant");
    const schemaLabel = flow.querySelector(".flow-schema");
    const caption = document.getElementById("flowCaption");
    const toggle = flow.querySelector(".flow-toggle");

    const tenants = [
      { name: "Institution A", schema: "tenant_a" },
      { name: "Institution B", schema: "tenant_b" },
      { name: "Institution C", schema: "tenant_c" },
    ];

    const captions = (t) => [
      `A user from ${t.name} sends an API request.`,
      "Gunicorn hands it to the Django app running in Docker.",
      `django-tenants matches ${t.name} to its own schema, ${t.schema}.`,
      "The group-aware JWT confirms the user's role in this institution's portal.",
      "A Django REST Framework view runs the request (Campus, People, Exams or Finance).",
      `The query runs only inside ${t.schema}. Other institutions' data is never touched.`,
    ];

    const setTenant = (t) => {
      tenantLabel.textContent = t.name;
      schemaLabel.textContent = t.schema;
      chips.forEach((chip) => chip.classList.toggle("is-hit", chip.dataset.schema === t.schema));
    };

    const reset = () => {
      stages.forEach((node) => node.classList.remove("is-active", "is-done"));
      links.forEach((link) => link.classList.remove("is-flowing", "is-done"));
    };

    let runId = 0;
    let visible = false;
    let paused = reduceMotion;
    const STOP = Symbol("stop");
    const wait = (ms, id) =>
      new Promise((resolve, reject) => setTimeout(() => (id === runId ? resolve() : reject(STOP)), ms));

    const run = async (id) => {
      for (let round = 0; ; round++) {
        const tenant = tenants[round % tenants.length];
        const lines = captions(tenant);
        reset();
        setTenant(tenant);
        for (let i = 0; i < stages.length; i++) {
          if (i > 0) {
            const link = links[i - 1];
            link.classList.add("is-flowing");
            await wait(450, id);
            link.classList.remove("is-flowing");
            link.classList.add("is-done");
          }
          stages[i].classList.add("is-active");
          caption.textContent = lines[i];
          const last = i === stages.length - 1;
          await wait(last ? 2600 : 1100, id);
          if (!last) {
            stages[i].classList.remove("is-active");
            stages[i].classList.add("is-done");
          }
        }
        await wait(500, id);
      }
    };

    const start = () => {
      if (paused || !visible || document.hidden) return;
      runId++;
      run(runId).catch((err) => {
        if (err !== STOP) throw err;
      });
    };
    const stop = () => {
      runId++;
    };

    const labelToggle = () => {
      toggle.textContent = paused ? "Play" : "Pause";
      toggle.setAttribute("aria-pressed", String(paused));
      toggle.setAttribute("aria-label", paused ? "Play the request flow animation" : "Pause the request flow animation");
    };

    toggle.hidden = false;
    labelToggle();
    toggle.addEventListener("click", () => {
      paused = !paused;
      labelToggle();
      if (paused) stop();
      else start();
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        ([entry]) => {
          const nowVisible = entry.isIntersecting;
          if (nowVisible === visible) return;
          visible = nowVisible;
          if (visible) start();
          else stop();
        },
        { threshold: 0.35 }
      ).observe(flow);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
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
