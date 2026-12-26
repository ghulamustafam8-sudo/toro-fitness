/* ============================================================================
   TORO FITNESS — HOME PAGE HYDRATION
   Loads all structured JSON content from /data/*.json and wires interactive UI
   ============================================================================ */

(function () {
  const { loadJSON, escapeHTML, motifSVG, whatsappUrl, initTiltCards, initWhatsAppLinks } =
    window.Toro;

  async function hydrateHome() {
    try {
      const [
        site,
        programmes,
        timetable,
        pricing,
        trainersData,
        transformationsData,
        galleryData,
        faqs
      ] = await Promise.all([
        loadJSON("site.json"),
        loadJSON("programmes.json"),
        loadJSON("timetable.json"),
        loadJSON("pricing.json"),
        loadJSON("trainers.json"),
        loadJSON("transformations.json"),
        loadJSON("gallery.json"),
        loadJSON("faqs.json")
      ]);

      renderStats(site.stats);
      renderProgrammes(programmes);
      renderWhyToro(site.whyToro);
      renderTimetable(timetable);
      renderTrainers(trainersData);
      renderGallery(galleryData);
      renderTransformations(transformationsData, site.testimonialsNotice);
      renderHowItWorks(site.howItWorks);
      renderPricing(pricing);
      renderFaqs(faqs);

      // Re-bind dynamic interactions
      initTiltCards();
      initWhatsAppLinks();
      if (window.ToroAnim) {
        window.ToroAnim.initCounters();
      }
      if (window.ScrollTrigger) {
        window.ScrollTrigger.refresh();
      }
    } catch (err) {
      console.error("[Toro Fitness] Failed to load JSON data:", err);
      const fallbackTargets = [
        "programmes-grid",
        "timetable-list",
        "pricing-grid",
        "faq-accordion"
      ];
      fallbackTargets.forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
          el.innerHTML = `<p class="muted">Content could not be loaded. If viewing via file://, run a local HTTP server (see README.md).</p>`;
        }
      });
    }
  }

  function renderStats(stats) {
    const grid = document.getElementById("stats-grid");
    if (!grid || !Array.isArray(stats)) return;
    grid.innerHTML = stats
      .map(
        (s) => `
      <div class="stat-item">
        <span class="stat-item__value" data-counter="${escapeHTML(s.value)}" data-suffix="${escapeHTML(s.suffix || "")}">0${escapeHTML(s.suffix || "")}</span>
        <span class="stat-item__label">${escapeHTML(s.label)}</span>
        ${s.isPlaceholder ? `<span class="stat-item__hint">Placeholder · Confirm</span>` : `<span class="stat-item__hint" style="color: var(--silver-300);">Verified count</span>`}
      </div>`
      )
      .join("");
  }

  function renderProgrammes(programmes) {
    const grid = document.getElementById("programmes-grid");
    if (!grid || !Array.isArray(programmes)) return;
    grid.innerHTML = programmes
      .map((p, idx) => {
        const featured = idx === 0 ? "prog-card--featured" : "";
        const silverMod = p.accent === "silver" ? "media-plate--silver" : "";
        return `
        <article class="glass-card prog-card ${featured}" data-tilt>
          <div class="media-plate prog-card__media ${silverMod}">
            ${motifSVG(p.motif)}
            <span class="placeholder-tag media-plate__badge">Photo Placeholder</span>
            <span class="media-plate__caption">${escapeHTML(p.location)}</span>
          </div>
          <div class="prog-card__body">
            <div class="prog-card__meta">
              <span>${escapeHTML(p.category)}</span>
              <span>${escapeHTML(p.duration)}</span>
            </div>
            <h3 class="prog-card__title">${escapeHTML(p.title)}</h3>
            <p class="prog-card__desc">${escapeHTML(p.summary)}</p>
            <div class="prog-card__footer">
              <span>Intensity: ${escapeHTML(p.intensity)}</span>
              <a href="programmes/${escapeHTML(p.slug)}.html" data-upcoming="${escapeHTML(p.title)} detail page" class="text-link">Details →</a>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  function renderWhyToro(items) {
    const grid = document.getElementById("why-grid");
    if (!grid || !Array.isArray(items)) return;
    grid.innerHTML = items
      .map(
        (item) => `
      <article class="why-item">
        <span class="why-item__num">${escapeHTML(item.index)}</span>
        <h3 class="why-item__title">${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.body)}</p>
      </article>`
      )
      .join("");
  }

  function renderTimetable(data) {
    const tabsEl = document.getElementById("timetable-tabs");
    const listEl = document.getElementById("timetable-list");
    if (!tabsEl || !listEl || !data || !Array.isArray(data.sessions)) return;

    const todayIdx = new Date().getDay(); // 0=Sun..6=Sat
    const dayMap = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let activeDay = dayMap[todayIdx] || "Mon";

    function drawTabs() {
      tabsEl.innerHTML = data.days
        .map(
          (day) => `
        <button type="button" class="day-tab ${day === activeDay ? "is-active" : ""}" role="tab" aria-selected="${day === activeDay}" data-day="${escapeHTML(day)}">
          ${escapeHTML(day)}
        </button>`
        )
        .join("");

      tabsEl.querySelectorAll(".day-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeDay = btn.dataset.day;
          drawTabs();
          drawSessions();
        });
      });
    }

    function drawSessions() {
      const filtered = data.sessions.filter((s) => s.day === activeDay);
      if (!filtered.length) {
        listEl.innerHTML = `<div class="session-row"><span class="session-row__meta">No sample classes listed for ${escapeHTML(activeDay)}.</span></div>`;
        return;
      }
      listEl.innerHTML = filtered
        .map(
          (s) => `
        <div class="session-row">
          <span class="session-row__time">${escapeHTML(s.time)}</span>
          <span class="session-row__name">${escapeHTML(s.programme)}</span>
          <span class="session-row__meta">${escapeHTML(s.zone)}</span>
          <span class="session-row__meta">${escapeHTML(s.coach)}</span>
          <a href="${whatsappUrl(`Hi Toro Fitness! I'd like to ask about the ${s.day} ${s.time} ${s.programme} class.`)}" target="_blank" rel="noopener noreferrer" class="text-link">Reserve →</a>
        </div>`
        )
        .join("");
    }

    drawTabs();
    drawSessions();
  }

  function renderTrainers(data) {
    const grid = document.getElementById("trainers-grid");
    if (!grid || !data || !Array.isArray(data.trainers)) return;
    grid.innerHTML = data.trainers
      .map(
        (t) => `
      <article class="glass-card trainer-card" data-tilt>
        <div class="media-plate media-plate--silver trainer-card__photo">
          ${motifSVG("portrait")}
          <span class="placeholder-tag media-plate__badge">Photo Placeholder</span>
          <span class="media-plate__caption">${escapeHTML(t.certifications[0] || "Cert Placeholder")}</span>
        </div>
        <div class="trainer-card__body">
          <h3 class="trainer-card__name">${escapeHTML(t.name)}</h3>
          <span class="trainer-card__role">${escapeHTML(t.role)}</span>
          <span class="trainer-card__specs">${escapeHTML(t.specialties.join(" · "))}</span>
        </div>
      </article>`
      )
      .join("");
  }

  function renderGallery(data) {
    const grid = document.getElementById("gallery-grid");
    const lightbox = document.getElementById("lightbox");
    if (!grid || !data || !Array.isArray(data.items)) return;

    grid.innerHTML = data.items
      .map((item, idx) => {
        const innerVisual = item.src
          ? `<img src="${escapeHTML(item.src)}" alt="${escapeHTML(item.alt)}" loading="lazy" />`
          : `<div class="media-plate ${idx % 2 === 1 ? "media-plate--silver" : ""}" style="width:100%;height:100%;border-radius:0;">${motifSVG(item.motif)}</div>`;
        return `
        <button type="button" class="gallery-item gal-item--${idx}" data-gal-idx="${idx}" aria-label="Preview ${escapeHTML(item.title)}">
          ${innerVisual}
          <div class="gallery-item__overlay">
            <span class="placeholder-tag" style="align-self:flex-start;">${escapeHTML(item.tag)}</span>
            <div>
              <div class="gallery-item__title">${escapeHTML(item.title)}</div>
              <div class="gallery-item__zone">${escapeHTML(item.zone)}</div>
            </div>
          </div>
        </button>`;
      })
      .join("");

    if (!lightbox) return;
    const closeBtn = document.getElementById("lightbox-close");
    const imgBox = document.getElementById("lightbox-media-wrap");
    const titleEl = document.getElementById("lightbox-title");
    const zoneEl = document.getElementById("lightbox-zone");

    const close = () => {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    grid.querySelectorAll(".gallery-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = data.items[Number(btn.dataset.galIdx)];
        if (!item) return;
        imgBox.innerHTML = item.src
          ? `<img class="lightbox__media" src="${escapeHTML(item.src)}" alt="${escapeHTML(item.alt)}" />`
          : `<div class="media-plate lightbox__media" style="border-radius:0;display:grid;place-items:center;">${motifSVG(item.motif)}<span class="placeholder-tag">${escapeHTML(item.tag)} — Replace with Real Photo</span></div>`;
        titleEl.textContent = item.title;
        zoneEl.textContent = `${item.zone} · ${item.tag}`;
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
      });
    });

    closeBtn?.addEventListener("click", close);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) close();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox.classList.contains("is-open")) close();
    });
  }

  function renderTransformations(data, voiceNotice) {
    const slot = document.getElementById("transformation-slot");
    const voice = document.getElementById("voice-notice");
    if (slot && data && data.items && data.items[0]) {
      const t = data.items[0];
      slot.innerHTML = `
        <div class="ba-slider" id="home-ba-slider" style="--split: 50%;">
          <div class="ba-slider__pane ba-slider__before">
            <div class="ba-slider__pane-inner">
              <span class="placeholder-tag">Slot Reserved</span>
              <span class="ba-slider__label">Before</span>
              <span class="ba-slider__sub">Photo Placeholder — No Fake Results</span>
            </div>
          </div>
          <div class="ba-slider__pane ba-slider__after">
            <div class="ba-slider__pane-inner">
              <span class="placeholder-tag">Slot Reserved</span>
              <span class="ba-slider__label">After</span>
              <span class="ba-slider__sub">Photo Placeholder — Verified Member Only</span>
            </div>
          </div>
          <div class="ba-slider__handle" aria-hidden="true">
            <span class="ba-slider__knob">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m9 18-6-6 6-6M15 6l6 6-6 6"/></svg>
            </span>
          </div>
          <input type="range" class="ba-slider__range" min="5" max="95" value="50" aria-label="Drag to preview before and after placeholder slider" />
        </div>
        <div class="transform-card__meta">
          <strong>${escapeHTML(t.label)} · ${escapeHTML(t.programme)}</strong>
          <span class="mono" style="font-size:0.75rem;color:var(--warning-text);">${escapeHTML(t.duration)}</span>
        </div>`;

      const slider = document.getElementById("home-ba-slider");
      const range = slider.querySelector(".ba-slider__range");
      range.addEventListener("input", () => {
        slider.style.setProperty("--split", `${range.value}%`);
      });
    }

    if (voice && voiceNotice) {
      voice.innerHTML = `
        <span class="placeholder-tag" style="align-self:flex-start;">Honesty Policy · Zero Invented Reviews</span>
        <h3 class="display-md">${escapeHTML(voiceNotice.heading)}</h3>
        <p class="muted">${escapeHTML(voiceNotice.body)}</p>
        <div style="margin-top:0.5rem;">
          <a href="${whatsappUrl("Hi Toro Fitness! I'd like to visit Block 17 and experience a trial session myself.")}" target="_blank" rel="noopener noreferrer" class="btn btn--ghost btn--sm" data-magnetic>Experience It Yourself →</a>
        </div>`;
    }
  }

  function renderHowItWorks(steps) {
    const grid = document.getElementById("steps-grid");
    if (!grid || !Array.isArray(steps)) return;
    grid.innerHTML = steps
      .map(
        (s) => `
      <article class="glass-card step-card">
        <span class="step-card__num">${escapeHTML(s.step)}</span>
        <h3 class="step-card__title">${escapeHTML(s.title)}</h3>
        <p>${escapeHTML(s.body)}</p>
      </article>`
      )
      .join("");
  }

  function renderPricing(data) {
    const switchEl = document.getElementById("cycle-switch");
    const gridEl = document.getElementById("pricing-grid");
    if (!switchEl || !gridEl || !data || !Array.isArray(data.tiers)) return;

    let activeCycle = "monthly";

    function drawSwitch() {
      switchEl.innerHTML = data.cycles
        .map(
          (c) => `
        <button type="button" class="cycle-btn ${c.id === activeCycle ? "is-active" : ""}" data-cycle="${escapeHTML(c.id)}" aria-pressed="${c.id === activeCycle}">
          ${escapeHTML(c.label)}
        </button>`
        )
        .join("");

      switchEl.querySelectorAll(".cycle-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCycle = btn.dataset.cycle;
          drawSwitch();
          drawCards();
        });
      });
    }

    function drawCards() {
      const cycleObj = data.cycles.find((c) => c.id === activeCycle) || data.cycles[0];
      gridEl.innerHTML = data.tiers
        .map(
          (tier) => `
        <article class="glass-card price-card ${tier.featured ? "price-card--featured" : ""}" data-tilt>
          <div class="price-card__head">
            <h3 class="price-card__name">${escapeHTML(tier.name)}</h3>
            <span class="placeholder-tag">Price Placeholder</span>
          </div>
          <p class="muted" style="font-size:0.9rem;">${escapeHTML(tier.tagline)}</p>
          <div>
            <div class="price-card__amount">${escapeHTML(tier.prices[activeCycle])}</div>
            <div class="price-card__cycle">${escapeHTML(cycleObj.suffix)}${cycleObj.badge ? ` · ${escapeHTML(cycleObj.badge)}` : ""}</div>
          </div>
          <ul class="price-card__features">
            ${tier.features.map((f) => `<li>${escapeHTML(f)}</li>`).join("")}
          </ul>
          <a href="${whatsappUrl(`Hi Toro Fitness! Please share current ${cycleObj.label} membership pricing for the ${tier.name} plan.`)}" target="_blank" rel="noopener noreferrer" class="btn ${tier.featured ? "btn--primary" : "btn--ghost"} btn--block" data-magnetic>
            Request Current Rate
          </a>
        </article>`
        )
        .join("");
      initTiltCards(gridEl);
    }

    drawSwitch();
    drawCards();
  }

  function renderFaqs(faqs) {
    const acc = document.getElementById("faq-accordion");
    if (!acc || !Array.isArray(faqs)) return;
    acc.innerHTML = faqs
      .map(
        (f, i) => `
      <div class="accordion__item ${i === 0 ? "is-open" : ""}">
        <button type="button" class="accordion__trigger" aria-expanded="${i === 0}" aria-controls="faq-panel-${i}" id="faq-trigger-${i}">
          <span>${escapeHTML(f.question)}</span>
          <span class="accordion__icon" aria-hidden="true"></span>
        </button>
        <div class="accordion__panel" id="faq-panel-${i}" role="region" aria-labelledby="faq-trigger-${i}">
          <div class="accordion__content">
            <p>${escapeHTML(f.answer)}</p>
          </div>
        </div>
      </div>`
      )
      .join("");

    acc.querySelectorAll(".accordion__trigger").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const item = trigger.closest(".accordion__item");
        const isOpen = item.classList.contains("is-open");
        acc.querySelectorAll(".accordion__item").forEach((other) => {
          other.classList.remove("is-open");
          other.querySelector(".accordion__trigger").setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", hydrateHome);
})();
