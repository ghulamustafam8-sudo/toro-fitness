/* ============================================================================
   TORO FITNESS — PRELOADER, GSAP SCROLLTRIGGER REVEALS & ANIMATED COUNTERS
   ============================================================================ */

(function () {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Crisp, non-blocking preloader */
  function initPreloader() {
    const preloader = document.getElementById("preloader");
    const fill = document.getElementById("preloader-fill");
    if (!preloader) return;

    if (reducedMotion || sessionStorage.getItem("toro_seen_loader") === "1") {
      preloader.classList.add("is-done");
      preloader.setAttribute("aria-hidden", "true");
      return;
    }

    let progress = 25;
    if (fill) fill.style.width = `${progress}%`;

    const tick = setInterval(() => {
      progress = Math.min(progress + 22, 92);
      if (fill) fill.style.width = `${progress}%`;
    }, 110);

    const finish = () => {
      clearInterval(tick);
      if (fill) fill.style.width = "100%";
      setTimeout(() => {
        preloader.classList.add("is-done");
        preloader.setAttribute("aria-hidden", "true");
        sessionStorage.setItem("toro_seen_loader", "1");
      }, 180);
    };

    if (document.readyState === "complete") {
      setTimeout(finish, 260);
    } else {
      window.addEventListener("load", () => setTimeout(finish, 220), { once: true });
      setTimeout(finish, 1800); // Hard safety cap for slow mobile networks
    }
  }

  /* GSAP ScrollTrigger reveals with safe fallback if CDN is unavailable */
  function initScrollReveals() {
    if (reducedMotion) return;

    if (typeof window.gsap === "undefined" || typeof window.ScrollTrigger === "undefined") {
      return; // Leave elements fully visible if GSAP fails to load
    }

    document.documentElement.classList.add("js-gsap-ready");
    window.gsap.registerPlugin(window.ScrollTrigger);

    // Subtle hero intro entrance
    window.gsap.from(".hero__content > *", {
      y: 26,
      opacity: 0,
      duration: 0.8,
      stagger: 0.09,
      ease: "power3.out",
      clearProps: "transform,opacity"
    });

    // ScrollTrigger section reveals
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      const delay = parseFloat(el.dataset.delay || "0");
      window.gsap.to(el, {
        y: 0,
        opacity: 1,
        duration: 0.72,
        delay,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true
        }
      });
    });
  }

  /* Animated numeric counters */
  function initCounters(scope = document) {
    const nodes = scope.querySelectorAll("[data-counter]");
    if (!nodes.length) return;

    const renderFinal = (el) => {
      const target = Number(el.dataset.counter || 0);
      const suffix = el.dataset.suffix || "";
      el.textContent = `${target.toLocaleString()}${suffix}`;
    };

    if (reducedMotion || !("IntersectionObserver" in window)) {
      nodes.forEach(renderFinal);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          observer.unobserve(el);

          const target = Number(el.dataset.counter || 0);
          const suffix = el.dataset.suffix || "";
          const duration = 1250;
          const start = performance.now();

          function step(now) {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = Math.round(target * eased);
            el.textContent = `${val.toLocaleString()}${suffix}`;
            if (p < 1) requestAnimationFrame(step);
          }

          requestAnimationFrame(step);
        });
      },
      { threshold: 0.35 }
    );

    nodes.forEach((el) => observer.observe(el));
  }

  window.ToroAnim = {
    initScrollReveals,
    initCounters
  };

  initPreloader();
  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(initScrollReveals, 80);
  });
})();
