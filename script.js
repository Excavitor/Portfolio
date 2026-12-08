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
     Active nav link + mobile scroll indicator
     ------------------------------------------------------------------ */
  const sections = Array.from(document.querySelectorAll("section[id]"));
  const navLinks = Array.from(document.querySelectorAll("#navbar .nav-link"));
  const scrollIndicator = document.querySelector(".scroll-indicator");
  const scrollProgress = document.querySelector(".scroll-progress");
  const scrollArrow = document.querySelector(".scroll-arrow");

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
    });

    // Scroll progress ring
    if (scrollIndicator) {
      const percent = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
      scrollProgress.style.background = `conic-gradient(var(--primary-color) ${percent}%, #e8e8e8 ${percent}%)`;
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
