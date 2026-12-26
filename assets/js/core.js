/* ============================================================================
   TORO FITNESS — CORE SHARED MODULE
   Single data-layer interface (swappable to PHP 8 API in Phase 2),
   WhatsApp helper, navigation, page transitions, magnetic buttons, tilt cards
   ============================================================================ */

(function () {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

  const config = {
    dataBase: "data/", // Phase 2: change to "/api/"
    whatsappNumber: "923032813646",
    brandName: "Toro Fitness"
  };

  const jsonCache = new Map();

  async function loadJSON(file) {
    if (jsonCache.has(file)) return jsonCache.get(file);
    const url = `${config.dataBase}${file}`;
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) throw new Error(`Failed to load ${url} (${res.status})`);
    const data = await res.json();
    jsonCache.set(file, data);
    return data;
  }

  function whatsappUrl(message) {
    const text = encodeURIComponent(
      message ||
        "Hi Toro Fitness! I'd like to book a Free Trial session at Block 17, Gulistan-e-Johar."
    );
    return `https://wa.me/${config.whatsappNumber}?text=${text}`;
  }

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* Minimal architectural vector motifs for clearly-marked placeholder frames */
  function motifSVG(name) {
    const motifs = {
      plates: `<svg class="media-plate__motif" viewBox="0 0 400 260" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
        <circle cx="290" cy="130" r="88"/><circle cx="290" cy="130" r="64"/><circle cx="290" cy="130" r="22"/>
        <circle cx="255" cy="130" r="88" stroke-opacity="0.35"/>
        <line x1="20" y1="130" x2="365" y2="130" stroke-width="4" stroke-opacity="0.55"/>
        <rect x="64" y="92" width="16" height="76" rx="3" stroke-opacity="0.6"/>
        <rect x="86" y="74" width="18" height="112" rx="3" stroke-opacity="0.45"/>
      </svg>`,
      kettlebell: `<svg class="media-plate__motif" viewBox="0 0 400 260" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <path d="M165 92C165 56 235 56 235 92" stroke-width="6" stroke-opacity="0.55"/>
        <circle cx="200" cy="155" r="64"/>
        <circle cx="200" cy="155" r="46" stroke-dasharray="6 6" stroke-opacity="0.4"/>
        <line x1="40" y1="220" x2="360" y2="220" stroke-opacity="0.35"/>
      </svg>`,
      ropes: `<svg class="media-plate__motif" viewBox="0 0 400 260" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M-20 150 C60 60, 120 230, 200 130 C280 30, 340 210, 420 110"/>
        <path d="M-20 185 C60 95, 120 250, 200 165 C280 65, 340 230, 420 145" stroke-opacity="0.45"/>
      </svg>`,
      pulse: `<svg class="media-plate__motif" viewBox="0 0 400 260" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <polyline points="0,140 95,140 128,140 152,70 180,205 212,48 242,165 268,140 400,140"/>
        <line x1="0" y1="185" x2="400" y2="185" stroke-opacity="0.25" stroke-dasharray="4 8"/>
      </svg>`,
      arch: `<svg class="media-plate__motif" viewBox="0 0 400 260" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
        <path d="M80 230 V130 A120 120 0 0 1 320 130 V230"/>
        <path d="M120 230 V135 A80 80 0 0 1 280 135 V230" stroke-opacity="0.5"/>
        <circle cx="200" cy="130" r="24" stroke-opacity="0.65"/>
      </svg>`,
      waves: `<svg class="media-plate__motif" viewBox="0 0 400 260" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <circle cx="200" cy="130" r="36"/><circle cx="200" cy="130" r="68" stroke-opacity="0.6"/>
        <circle cx="200" cy="130" r="102" stroke-opacity="0.35"/><circle cx="200" cy="130" r="136" stroke-opacity="0.18"/>
      </svg>`,
      horns: `<svg class="media-plate__motif" viewBox="0 0 400 260" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M110 70 C90 128, 128 168, 200 168 C272 168, 310 128, 290 70 C282 110, 245 128, 200 128 C155 128, 118 110, 110 70 Z"/>
        <circle cx="200" cy="184" r="34" stroke-opacity="0.35"/>
      </svg>`,
      barbell: `<svg class="media-plate__motif" viewBox="0 0 400 260" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <line x1="55" y1="130" x2="345" y2="130" stroke-width="3.5"/>
        <rect x="78" y="82" width="22" height="96" rx="3"/><rect x="106" y="96" width="16" height="68" rx="3"/>
        <rect x="300" y="82" width="22" height="96" rx="3"/><rect x="278" y="96" width="16" height="68" rx="3"/>
      </svg>`,
      skyline: `<svg class="media-plate__motif" viewBox="0 0 400 260" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
        <polyline points="0,210 60,210 60,155 105,155 105,210 135,210 135,120 175,120 175,175 215,175 215,95 265,95 265,210 305,210 305,140 350,140 350,210 400,210"/>
        <line x1="0" y1="226" x2="400" y2="226" stroke-opacity="0.45"/>
        <circle cx="318" cy="64" r="24" stroke-opacity="0.5"/>
      </svg>`,
      portrait: `<svg class="media-plate__motif" viewBox="0 0 300 375" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
        <circle cx="150" cy="138" r="44"/>
        <path d="M72 308 C72 246, 228 246, 228 308"/>
        <line x1="56" y1="62" x2="90" y2="62" stroke-opacity="0.35"/>
        <line x1="210" y1="62" x2="244" y2="62" stroke-opacity="0.35"/>
      </svg>`
    };
    return motifs[name] || motifs.plates;
  }

  /* Toast notification */
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById("toro-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toro-toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 3000);
  }

  /* Header Scroll State & Mobile Drawer */
  function initHeader() {
    const header = document.querySelector(".site-header");
    const toggle = document.querySelector(".menu-toggle");
    const drawer = document.querySelector(".mobile-drawer");

    const onScroll = () => {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 28);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!toggle || !drawer) return;

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      document.body.style.overflow = open ? "hidden" : "";
    };

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isOpen);
    });

    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => setOpen(false));
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* Smooth Page Transitions & Upcoming-Page Notice */
  function initPageTransitions() {
    const curtain = document.querySelector(".page-curtain");
    document.addEventListener("click", (e) => {
      const noticeLink = e.target.closest("[data-upcoming]");
      if (noticeLink) {
        e.preventDefault();
        const label = noticeLink.getAttribute("data-upcoming") || "This page";
        showToast(`${label} is queued next — reply "next" to build it.`);
        return;
      }

      const link = e.target.closest("a[href]");
      if (!link || !curtain || prefersReducedMotion) return;
      const href = link.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        link.target === "_blank"
      ) {
        return;
      }
      e.preventDefault();
      curtain.classList.add("is-active");
      setTimeout(() => {
        window.location.href = href;
      }, 360);
    });
  }

  /* Magnetic Buttons */
  function initMagneticButtons() {
    if (!hasFinePointer || prefersReducedMotion) return;
    document.querySelectorAll(".btn[data-magnetic]").forEach((btn) => {
      if (btn.dataset.magBound) return;
      btn.dataset.magBound = "1";
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.28;
        btn.style.setProperty("--mx", `${x.toFixed(1)}px`);
        btn.style.setProperty("--my", `${y.toFixed(1)}px`);
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.setProperty("--mx", "0px");
        btn.style.setProperty("--my", "0px");
      });
    });
  }

  /* 3D Tilt Cards with Specular Glare */
  function initTiltCards(scope = document) {
    if (!hasFinePointer || prefersReducedMotion) return;
    scope.querySelectorAll("[data-tilt]").forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";

      if (!card.querySelector(".glass-card__glare")) {
        const glare = document.createElement("span");
        glare.className = "glass-card__glare";
        glare.setAttribute("aria-hidden", "true");
        card.appendChild(glare);
      }

      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 9;
        const rotX = (0.5 - py) * 8;
        card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(0)`;
        card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* Pre-wire all WhatsApp links */
  function initWhatsAppLinks() {
    document.querySelectorAll("[data-wa]").forEach((el) => {
      const msg = el.getAttribute("data-wa");
      el.setAttribute("href", whatsappUrl(msg));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    });
  }

  window.Toro = {
    config,
    prefersReducedMotion,
    hasFinePointer,
    loadJSON,
    whatsappUrl,
    escapeHTML,
    motifSVG,
    showToast,
    initMagneticButtons,
    initTiltCards,
    initWhatsAppLinks
  };

  document.addEventListener("DOMContentLoaded", () => {
    initHeader();
    initPageTransitions();
    initMagneticButtons();
    initTiltCards();
    initWhatsAppLinks();
  });
})();
