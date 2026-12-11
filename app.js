(() => {
  const DATA = window.INFOSPARK_DATA;
  if (!DATA) return;

  const state = {
    category: "all",
    search: "",
    level: "all",
    courseViewMode: "book",
    bookLeafIndex: 0,
    compareIds: [],
    activeLab: "code",
    quiz: { goal: "software", level: "beginner", batch: "morning" },
    checkedTopics: JSON.parse(localStorage.getItem("infospark_checked") || "{}"),
    activeModalCourseId: null
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function showToast(message) {
    const toast = $("#globalToast");
    toast.textContent = message;
    const trayOpen = !$("#compareTray").classList.contains("hidden");
    toast.style.bottom = trayOpen ? "5.75rem" : "1.25rem";
    toast.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.add("hidden"), 2800);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // 1. Live Open/Close Hours & Scroll Progress
  function initLiveStatus() {
    const now = new Date();
    const hour = now.getHours();
    const isOpen = hour >= DATA.institute.opensAtHour && hour < DATA.institute.closesAtHour;
    const statusText = isOpen ? "Open · Closes 8:00 PM" : "Closed now · Opens 9:00 AM";
    const ribbonText = $("#liveStatusText");
    const campusBadge = $("#campusHoursBadge");
    const dot = $("#ribbonLiveDot");
    if (ribbonText) ribbonText.textContent = statusText;
    if (campusBadge) campusBadge.textContent = statusText;
    if (dot && !isOpen) dot.classList.add("closed");

    window.addEventListener("scroll", () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      $("#scrollProgress").style.width = `${pct.toFixed(1)}%`;
    }, { passive: true });
  }

  // 2. Theme Toggle & Mobile Menu
  function initNavigation() {
    const savedTheme = localStorage.getItem("infospark_theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);

    $("#themeToggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("infospark_theme", next);
    });

    const mobileNav = $("#mobileNav");
    $("#mobileMenuBtn").addEventListener("click", () => mobileNav.classList.toggle("open"));
    $$("a", mobileNav).forEach((link) => {
      link.addEventListener("click", () => mobileNav.classList.remove("open"));
    });

    $$("[data-quick-course]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        openCourseModal(link.dataset.quickCourse);
      });
    });
  }

  // 3. Hero Typing Animation & Interactive Studio Switcher
  function initHero() {
    const phrases = [
      "MERN Stack & Fullstack",
      "Master AI & Machine Learning",
      "UI/UX & Graphic Design",
      "Python, Java & C / C++",
      "Tally Prime + GST & TDS",
      "Cyber Security & Blockchain",
      "Digital Marketing"
    ];
    let pIdx = 0;
    let charIdx = phrases[0].length;
    let deleting = true;
    const typingEl = $("#heroTyping");

    function tick() {
      const current = phrases[pIdx];
      if (deleting) {
        charIdx--;
        typingEl.textContent = current.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 36);
      } else {
        charIdx++;
        typingEl.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 58);
      }
    }
    setTimeout(tick, 1600);

    const studioContent = {
      code: {
        code: `// MERN Stack + JWT Auth (Module 6 & 8)
app.post("/api/enroll", verifyJWT, async (req, res) => {
  const { student, track } = req.body;
  const rec = await Enrollment.create({ student, track });
  res.status(201).json({ status: "Active", rec });
});`,
        cards: [
          { label: "Tracks", val: "C, C++, Java, Python, MERN" },
          { label: "Tools", val: "React, Node, MongoDB, Docker" }
        ]
      },
      ai: {
        code: `# Master AI Course (Deep Learning & OpenCV)
model = keras.Sequential([
  layers.Dense(128, activation="relu"),
  layers.Dense(10, activation="softmax")
])
model.fit(X_train, y_train, epochs=12) # -> Deploy via Flask API`,
        cards: [
          { label: "Data Stack", val: "NumPy, Pandas, Seaborn" },
          { label: "Frameworks", val: "TensorFlow, Keras, PyTorch" }
        ]
      },
      design: {
        code: `/* Master UI/UX · Design Tokens & Auto Layout */
:root {
  --brand-accent: #F5B700;
  --surface-radius: 16px;
  --wcag-contrast: "AAA Verified";
}`,
        cards: [
          { label: "Design Tools", val: "Figma, XD, Photoshop, AI" },
          { label: "Portfolio", val: "Case Studies + Brand Kits" }
        ]
      },
      tally: {
        code: `// Diploma in Tally Prime + MDCA Advance Excel
=XLOOKUP(A2, Ledger_IDs, GST_Amounts, "Not Found")
Voucher: Sales | Taxable: ₹1,00,000 | CGST 9% + SGST 9%
Practice: 25+ Real Company Sums + PF/ESI Payroll`,
        cards: [
          { label: "Accounting", val: "GST, TDS, BRS & Payroll" },
          { label: "AI Productivity", val: "ChatGPT, Gamma.ai, ElevenLabs" }
        ]
      }
    };

    function renderStudio(key) {
      const item = studioContent[key];
      $("#studioBody").innerHTML = `
        <pre class="studio-code"><code>${escapeHtml(item.code)}</code></pre>
        <div class="studio-mini-grid">
          ${item.cards.map(c => `
            <div class="studio-mini-card">
              <span>${escapeHtml(c.label)}</span>
              <strong>${escapeHtml(c.val)}</strong>
            </div>
          `).join("")}
        </div>
      `;
    }

    renderStudio("code");
    $$(".studio-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".studio-tab").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderStudio(btn.dataset.studio);
      });
    });
  }

  // 4. Why Choose Us
  function renderWhyChooseUs() {
    const icons = {
      briefcase: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>`,
      award: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
      check: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
      users: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
      terminal: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`,
      rocket: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>`,
      spark: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>`,
      clock: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
    };

    $("#whyGrid").innerHTML = DATA.whyChooseUs.map(item => `
      <article class="why-card">
        <div class="why-icon" aria-hidden="true">${icons[item.icon] || icons.spark}</div>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.desc)}</p>
      </article>
    `).join("");
  }

  // 5. Courses Hub & Filtering
  function getFilteredCourses() {
    const q = state.search.trim().toLowerCase();
    return DATA.courses.filter(course => {
      if (state.category !== "all" && course.category !== state.category) return false;
      if (state.level !== "all" && course.level !== state.level) return false;
      if (!q) return true;
      const haystack = [
        course.title,
        course.shortTitle,
        course.summary,
        course.highlight,
        course.badge,
        ...course.tools,
        ...course.outcomes,
        ...course.modules.flatMap(m => [m.name, ...m.topics])
      ].join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderCategories() {
    $("#categoryPills").innerHTML = DATA.categories.map(cat => `
      <button type="button" class="cat-pill ${state.category === cat.id ? "active" : ""}" data-cat="${cat.id}">
        ${escapeHtml(cat.label)}
      </button>
    `).join("");

    $$(".cat-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        state.bookLeafIndex = 0;
        renderCategories();
        renderCourses();
      });
    });
  }

  function buildLeafMarkup(course, leafNumber, totalLeaves) {
    const isCompared = state.compareIds.includes(course.id);
    const previewModules = course.modules.slice(0, 9);
    const extraCount = course.modules.length - previewModules.length;
    const leafPad = String(leafNumber).padStart(2, "0");

    return `
      <div>
        <div class="leaf-header" style="border-bottom-color:${course.accent}">
          <span class="leaf-folio">LEAF ${leafPad} / ${String(totalLeaves).padStart(2, "0")} · INFOSPARK PROSPECTUS</span>
          <span class="leaf-ribbon" style="background:${course.accent};color:#071124;">${escapeHtml(course.level)} · ${escapeHtml(course.badge)}</span>
        </div>

        <h3 class="leaf-title">${escapeHtml(course.title)}</h3>
        <div class="leaf-highlight">${escapeHtml(course.highlight)}</div>
        <p class="leaf-summary">${escapeHtml(course.summary)}</p>

        <div class="leaf-modules-grid">
          ${previewModules.map(mod => `
            <div class="leaf-mod-item">
              <strong>${escapeHtml(mod.name)}</strong>
              <span>${escapeHtml(mod.topics.slice(0, 2).join(" · "))}</span>
            </div>
          `).join("")}
        </div>
        ${extraCount > 0 ? `<div style="font-size:0.76rem;font-weight:700;color:#0284c7;margin-bottom:0.65rem;">+ ${extraCount} more full modules inside Full Syllabus</div>` : ""}

        <div class="leaf-tools">
          ${course.tools.slice(0, 8).map(t => `<span class="leaf-tool-tag">${escapeHtml(t)}</span>`).join("")}
        </div>
      </div>

      <div class="leaf-footer">
        <span class="leaf-cert-stamp">MINI PROJECT + ASSESSMENT = CERTIFICATE</span>
        <div class="leaf-actions">
          <button type="button" class="leaf-btn-secondary ${isCompared ? "active" : ""}" data-compare-id="${course.id}">
            ${isCompared ? "✓ Comparing" : "+ Compare"}
          </button>
          <button type="button" class="leaf-btn-primary" data-open-course="${course.id}">
            Full Syllabus →
          </button>
        </div>
      </div>
    `;
  }

  function renderBookProspectus(list, swipeDir = "") {
    if (!list.length) return;
    if (state.bookLeafIndex >= list.length) state.bookLeafIndex = 0;
    if (state.bookLeafIndex < 0) state.bookLeafIndex = 0;

    const currentCourse = list[state.bookLeafIndex];

    $("#bookIndexStrip").innerHTML = list.map((c, idx) => {
      const isActive = idx === state.bookLeafIndex;
      return `
        <button type="button" class="book-tab-chip ${isActive ? "active" : ""}" data-jump-leaf="${idx}">
          <span class="book-tab-num">${String(idx + 1).padStart(2, "0")}</span>
          <span>${escapeHtml(c.shortTitle)}</span>
        </button>
      `;
    }).join("");

    const leafEl = $("#bookSingleLeaf");
    leafEl.style.transform = "";
    leafEl.style.transition = "";
    leafEl.classList.remove("swipe-next", "swipe-prev");
    if (swipeDir) {
      void leafEl.offsetWidth;
      leafEl.classList.add(swipeDir === "next" ? "swipe-next" : "swipe-prev");
    }

    leafEl.innerHTML = buildLeafMarkup(currentCourse, state.bookLeafIndex + 1, list.length);

    $("#bookPageIndicator").textContent = `Leaf ${String(state.bookLeafIndex + 1).padStart(2, "0")} of ${String(list.length).padStart(2, "0")} · Swipe left / right`;
    $("#bookPrevBtn").disabled = state.bookLeafIndex === 0;
    $("#bookNextBtn").disabled = state.bookLeafIndex >= list.length - 1;

    $$("[data-jump-leaf]", $("#bookIndexStrip")).forEach(chip => {
      chip.addEventListener("click", () => {
        const target = Number(chip.dataset.jumpLeaf);
        const dir = target > state.bookLeafIndex ? "next" : target < state.bookLeafIndex ? "prev" : "";
        state.bookLeafIndex = target;
        renderBookProspectus(getFilteredCourses(), dir);
      });
    });

    $$("[data-open-course]", leafEl).forEach(btn => {
      btn.addEventListener("click", () => openCourseModal(btn.dataset.openCourse));
    });

    $$("[data-compare-id]", leafEl).forEach(btn => {
      btn.addEventListener("click", () => toggleCompareCourse(btn.dataset.compareId));
    });
  }

  function stepBookLeaf(delta) {
    const list = getFilteredCourses();
    if (!list.length) return;
    const nextIdx = state.bookLeafIndex + delta;
    if (nextIdx < 0 || nextIdx >= list.length) return;
    state.bookLeafIndex = nextIdx;
    renderBookProspectus(list, delta > 0 ? "next" : "prev");
  }

  function initBookSwipe() {
    const swipeArea = $("#bookSwipeArea");
    const leafEl = $("#bookSingleLeaf");
    let startX = 0;
    let startY = 0;
    let dragging = false;

    swipeArea.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a, input, select")) return;
      startX = e.clientX;
      startY = e.clientY;
      dragging = true;
      swipeArea.classList.add("is-dragging");
      leafEl.style.transition = "none";
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dy) > Math.abs(dx) + 24 && Math.abs(dx) < 18) return;
      const clamped = Math.max(-110, Math.min(110, dx));
      const tilt = clamped * -0.08;
      leafEl.style.transform = `translateX(${clamped * 0.45}px) rotateY(${tilt}deg)`;
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      swipeArea.classList.remove("is-dragging");
      const dx = e.clientX - startX;
      leafEl.style.transition = "transform 0.2s ease";
      leafEl.style.transform = "";
      if (dx <= -48) {
        stepBookLeaf(1);
      } else if (dx >= 48) {
        stepBookLeaf(-1);
      }
    };

    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
  }

  function renderCourses(flipDir = "") {
    const list = getFilteredCourses();
    const isFiltered = state.category !== "all" || state.level !== "all" || state.search.trim() !== "";
    $("#courseCountLabel").textContent = `Showing ${list.length} of ${DATA.courses.length} course leaves`;
    $("#resetCourseFilters").classList.toggle("hidden", !isFiltered);

    const isBook = state.courseViewMode === "book";
    $("#bookProspectusWrap").classList.toggle("hidden", !isBook || !list.length);
    $("#coursesGrid").classList.toggle("hidden", isBook && list.length > 0);

    if (!list.length) {
      $("#coursesGrid").classList.remove("hidden");
      $("#coursesGrid").innerHTML = `
        <div style="grid-column:1/-1;padding:2.5rem;text-align:center;border:1px dashed var(--border);border-radius:16px;">
          <h3>No matching course leaves found</h3>
          <p style="color:var(--text-muted)">Try searching for Python, React, GST, AI, Figma, or reset your filters.</p>
        </div>
      `;
      return;
    }

    if (isBook) {
      renderBookProspectus(list, flipDir);
    }

    $("#coursesGrid").innerHTML = list.map((c, idx) => {
      const isCompared = state.compareIds.includes(c.id);
      return `
        <article class="course-card" style="--course-accent:${c.accent}">
          <div>
            <div class="course-card-top">
              <span class="level-tag">Leaf ${String(idx + 1).padStart(2, "0")} · ${escapeHtml(c.level)}</span>
              <span class="module-count-tag">${c.modules.length} ${c.modules.length === 1 ? "Module" : "Modules"}</span>
            </div>
            <h3>${escapeHtml(c.title)}</h3>
            <div class="course-highlight">${escapeHtml(c.highlight)}</div>
            <p class="course-summary">${escapeHtml(c.summary)}</p>
            <div class="tool-chips">
              ${c.tools.slice(0, 5).map(t => `<span class="tool-chip">${escapeHtml(t)}</span>`).join("")}
            </div>
          </div>
          <div class="course-card-actions">
            <button type="button" class="compare-toggle ${isCompared ? "active" : ""}" data-compare-id="${c.id}">
              ${isCompared ? "✓ Comparing" : "+ Compare"}
            </button>
            <button type="button" class="btn btn-primary btn-sm" data-open-course="${c.id}">
              Open Leaf →
            </button>
          </div>
        </article>
      `;
    }).join("");

    $$("[data-open-course]", $("#coursesGrid")).forEach(btn => {
      btn.addEventListener("click", () => openCourseModal(btn.dataset.openCourse));
    });

    $$("[data-compare-id]", $("#coursesGrid")).forEach(btn => {
      btn.addEventListener("click", () => toggleCompareCourse(btn.dataset.compareId));
    });
  }

  function initCourseControls() {
    renderCategories();
    renderCourses();

    $("#viewBookBtn").addEventListener("click", () => {
      state.courseViewMode = "book";
      $("#viewBookBtn").classList.add("active");
      $("#viewGridBtn").classList.remove("active");
      renderCourses();
    });

    $("#viewGridBtn").addEventListener("click", () => {
      state.courseViewMode = "grid";
      $("#viewGridBtn").classList.add("active");
      $("#viewBookBtn").classList.remove("active");
      renderCourses();
    });

    $("#bookPrevBtn").addEventListener("click", () => stepBookLeaf(-1));
    $("#bookNextBtn").addEventListener("click", () => stepBookLeaf(1));
    initBookSwipe();

    $("#courseSearchInput").addEventListener("input", (e) => {
      state.search = e.target.value;
      state.bookLeafIndex = 0;
      renderCourses();
    });

    $("#levelFilter").addEventListener("change", (e) => {
      state.level = e.target.value;
      state.bookLeafIndex = 0;
      renderCourses();
    });

    $("#resetCourseFilters").addEventListener("click", () => {
      state.category = "all";
      state.level = "all";
      state.search = "";
      state.bookLeafIndex = 0;
      $("#courseSearchInput").value = "";
      $("#levelFilter").value = "all";
      renderCategories();
      renderCourses();
    });
  }

  // 6. Course Detail Modal (Interactive Checklist + Brochure Scan Viewer)
  function openCourseModal(courseId, initialTab = "syllabus") {
    const course = DATA.courses.find(c => c.id === courseId);
    if (!course) return;
    state.activeModalCourseId = courseId;

    const allTopics = course.modules.flatMap((m, mi) =>
      m.topics.map((t, ti) => ({ key: `${course.id}:${mi}:${ti}`, label: t }))
    );

    const renderBody = (tab) => {
      const checkedCount = allTopics.filter(t => state.checkedTopics[t.key]).length;
      const pct = allTopics.length ? Math.round((checkedCount / allTopics.length) * 100) : 0;

      $("#courseModalContent").innerHTML = `
        <div class="course-card-top" style="--course-accent:${course.accent}; margin-right:2.5rem;">
          <span class="level-tag">${escapeHtml(course.level)} · ${escapeHtml(course.badge)}</span>
          <span class="module-count-tag">${course.modules.length} Modules · ${allTopics.length} Topics</span>
        </div>
        <h2 id="modalCourseTitle" style="font-family:var(--font-display);margin:0 0 0.5rem;">${escapeHtml(course.title)}</h2>
        <p style="color:var(--text-muted);margin:0 0 0.75rem;">${escapeHtml(course.summary)}</p>
        <div class="tool-chips">
          ${course.tools.map(t => `<span class="tool-chip">${escapeHtml(t)}</span>`).join("")}
        </div>
        <div class="pill pill-gold" style="margin-bottom:0.5rem;">MINI PROJECT + ASSESSMENT = CERTIFICATE</div>

        <div class="modal-tabs">
          <button type="button" class="modal-tab ${tab === "syllabus" ? "active" : ""}" data-mtab="syllabus">Interactive Syllabus</button>
          <button type="button" class="modal-tab ${tab === "outcomes" ? "active" : ""}" data-mtab="outcomes">Career Outcomes &amp; Track</button>
          <button type="button" class="btn btn-primary btn-sm" id="modalBookDemoBtn">Book Free Demo for This Course</button>
        </div>

        ${tab === "syllabus" ? `
          <div class="readiness-bar-wrap">
            <div style="display:flex;justify-content:space-between;font-size:0.84rem;">
              <strong>Interactive Topic Tracker (tick topics you already know)</strong>
              <span id="readinessLabel">${checkedCount} / ${allTopics.length} topics (${pct}%)</span>
            </div>
            <div class="readiness-track"><div class="readiness-fill" id="readinessFill" style="width:${pct}%"></div></div>
          </div>

          <div>
            ${course.modules.map((mod, mi) => `
              <div class="module-accordion">
                <button type="button" class="module-acc-head" data-acc-idx="${mi}">
                  <span>${escapeHtml(mod.name)}</span>
                  <span style="font-size:0.78rem;color:var(--text-muted);">${mod.topics.length} topics ▾</span>
                </button>
                <div class="module-acc-body" data-acc-body="${mi}">
                  ${mod.topics.map((topic, ti) => {
                    const key = `${course.id}:${mi}:${ti}`;
                    const checked = Boolean(state.checkedTopics[key]);
                    return `
                      <label class="topic-check">
                        <input type="checkbox" data-topic-key="${key}" ${checked ? "checked" : ""} />
                        <span>${escapeHtml(topic)}</span>
                      </label>
                    `;
                  }).join("")}
                </div>
              </div>
            `).join("")}
          </div>
        ` : `
          <div style="display:grid;gap:1rem;">
            <div class="outcomes-grid">
              ${course.outcomes.map((o, idx) => `
                <div class="outcome-box">
                  <span style="font-family:var(--font-mono);font-size:0.72rem;color:var(--gold);">OUTCOME 0${idx + 1}</span>
                  <strong style="display:block;margin-top:0.2rem;">${escapeHtml(o)}</strong>
                </div>
              `).join("")}
            </div>
            <div class="outcome-box">
              <span style="font-family:var(--font-mono);font-size:0.72rem;color:var(--cyan);">INFOSPARK CERTIFICATION TRACK</span>
              <strong style="display:block;margin:0.25rem 0;">100% Practical Training · Mini Project + Weekly Assessment = Verified Certificate</strong>
              <small style="color:var(--text-muted);">Includes mock interviews, portfolio/GitHub review, and placement assistance at our Swarnapuri, Salem center (Open till 8:00 PM).</small>
            </div>
          </div>
        `}
      `;

      $$("[data-mtab]", $("#courseModalContent")).forEach(btn => {
        btn.addEventListener("click", () => renderBody(btn.dataset.mtab));
      });

      $$("[data-acc-idx]", $("#courseModalContent")).forEach(btn => {
        btn.addEventListener("click", () => {
          const body = $(`[data-acc-body="${btn.dataset.accIdx}"]`, $("#courseModalContent"));
          body.classList.toggle("hidden");
        });
      });

      $$("[data-topic-key]", $("#courseModalContent")).forEach(chk => {
        chk.addEventListener("change", () => {
          state.checkedTopics[chk.dataset.topicKey] = chk.checked;
          localStorage.setItem("infospark_checked", JSON.stringify(state.checkedTopics));
          const nowChecked = allTopics.filter(t => state.checkedTopics[t.key]).length;
          const nowPct = Math.round((nowChecked / allTopics.length) * 100);
          $("#readinessLabel").textContent = `${nowChecked} / ${allTopics.length} topics (${nowPct}%)`;
          $("#readinessFill").style.width = `${nowPct}%`;
        });
      });

      $("#modalBookDemoBtn").addEventListener("click", () => {
        $("#leadCourse").value = course.id;
        closeCourseModal();
        $("#enquiry").scrollIntoView({ behavior: "smooth" });
        $("#leadName").focus();
        showToast(`Selected "${course.shortTitle}" in Demo Form`);
      });
    };

    renderBody(initialTab);
    $("#courseModal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeCourseModal() {
    $("#courseModal").classList.add("hidden");
    document.body.style.overflow = "";
  }

  function initModals() {
    $("#closeCourseModal").addEventListener("click", closeCourseModal);
    $("#courseModal").addEventListener("click", (e) => {
      if (e.target === $("#courseModal")) closeCourseModal();
    });

    // Command Search Modal
    const openCmd = () => {
      $("#cmdModal").classList.remove("hidden");
      $("#cmdInput").value = "";
      renderCmdResults("");
      setTimeout(() => $("#cmdInput").focus(), 40);
    };
    const closeCmd = () => $("#cmdModal").classList.add("hidden");

    $("#openCmdSearch").addEventListener("click", openCmd);
    $("#closeCmdModal").addEventListener("click", closeCmd);
    $("#cmdModal").addEventListener("click", (e) => {
      if (e.target === $("#cmdModal")) closeCmd();
    });
    $("#cmdInput").addEventListener("input", (e) => renderCmdResults(e.target.value));

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openCmd();
      } else if (e.key === "Escape") {
        closeCourseModal();
        closeCmd();
      }
    });
  }

  function renderCmdResults(query) {
    const q = query.trim().toLowerCase();
    const matches = DATA.courses.filter(c => {
      if (!q) return true;
      const text = `${c.title} ${c.badge} ${c.tools.join(" ")} ${c.modules.map(m => m.name).join(" ")}`.toLowerCase();
      return text.includes(q);
    }).slice(0, 8);

    $("#cmdResults").innerHTML = matches.map(c => `
      <button type="button" class="cmd-item" data-cmd-id="${c.id}">
        <div>
          <strong>${escapeHtml(c.title)}</strong>
          <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(c.tools.slice(0, 4).join(" · "))}</div>
        </div>
        <span class="level-tag" style="--course-accent:${c.accent}">${escapeHtml(c.level)}</span>
      </button>
    `).join("") || `<div style="padding:1rem;color:var(--text-muted);text-align:center;">No courses matched "${escapeHtml(query)}"</div>`;

    $$("[data-cmd-id]", $("#cmdResults")).forEach(btn => {
      btn.addEventListener("click", () => {
        $("#cmdModal").classList.add("hidden");
        openCourseModal(btn.dataset.cmdId);
      });
    });
  }

  // 7. Career Path Finder Quiz
  function initPathFinder() {
    const roadmaps = {
      software: {
        beginner: ["c-programming", "advance-python", "fullstack-web"],
        intermediate: ["cpp-programming", "master-java", "mern-stack"],
        job: ["advance-python", "master-python", "mern-stack"]
      },
      ai: {
        beginner: ["advance-python", "master-python", "advance-ai"],
        intermediate: ["master-python", "advance-ai", "master-ai"],
        job: ["advance-ai", "master-ai", "mern-stack"]
      },
      design: {
        beginner: ["graphic-design", "advance-uiux", "master-uiux"],
        intermediate: ["advance-uiux", "master-uiux", "fullstack-web"],
        job: ["master-uiux", "graphic-design", "mern-stack"]
      },
      business: {
        beginner: ["mdca", "tally-prime", "digital-marketing"],
        intermediate: ["tally-prime", "digital-marketing", "mdca"],
        job: ["digital-marketing", "tally-prime", "mdca"]
      },
      security: {
        beginner: ["c-programming", "cyber-security", "blockchain"],
        intermediate: ["advance-python", "cyber-security", "blockchain"],
        job: ["cyber-security", "blockchain", "master-python"]
      }
    };

    const batchLabels = {
      morning: "Morning Batch (9:00 AM – 12:00 PM)",
      afternoon: "Afternoon Batch (12:00 PM – 4:00 PM)",
      evening: "Evening Batch (4:00 PM – 8:00 PM)"
    };

    function renderResult() {
      const ids = roadmaps[state.quiz.goal][state.quiz.level];
      const courses = ids.map(id => DATA.courses.find(c => c.id === id)).filter(Boolean);
      const batchLabel = batchLabels[state.quiz.batch];

      $("#quizResultBox").innerHTML = `
        <div>
          <span class="pill pill-gold" style="margin-bottom:0.75rem;">Recommended Infospark Roadmap</span>
          <h3 style="font-family:var(--font-display);margin:0 0 0.35rem;font-size:1.35rem;">Your Personalized 3-Step Track</h3>
          <p style="margin:0 0 1rem;color:#cbd5e1;font-size:0.86rem;">Recommended schedule: <strong>${escapeHtml(batchLabel)}</strong> · Swarnapuri, Salem</p>

          <div>
            ${courses.map((c, idx) => `
              <div class="roadmap-step">
                <span class="roadmap-num">${idx + 1}</span>
                <div style="flex:1;">
                  <strong>${escapeHtml(c.title)}</strong>
                  <small>${escapeHtml(c.highlight)}</small>
                </div>
                <button type="button" class="btn btn-outline btn-sm" style="color:#ffd166;border-color:rgba(245,183,0,0.4);" data-quiz-open="${c.id}">View</button>
              </div>
            `).join("")}
          </div>
        </div>

        <button type="button" class="btn btn-primary btn-full" id="applyRoadmapBtn">
          Book Free Counseling for This Roadmap
        </button>
      `;

      $$("[data-quiz-open]", $("#quizResultBox")).forEach(btn => {
        btn.addEventListener("click", () => openCourseModal(btn.dataset.quizOpen));
      });

      $("#applyRoadmapBtn").addEventListener("click", () => {
        const primary = courses[courses.length - 1];
        if (primary) $("#leadCourse").value = primary.id;
        const batchSelect = $("#leadBatch");
        const mapVal = {
          morning: "Morning (9:00 AM - 12:00 PM)",
          afternoon: "Afternoon (12:00 PM - 4:00 PM)",
          evening: "Evening (4:00 PM - 8:00 PM)"
        };
        batchSelect.value = mapVal[state.quiz.batch];
        $("#leadNotes").value = `Interested in roadmap: ${courses.map(c => c.shortTitle).join(" -> ")}`;
        $("#enquiry").scrollIntoView({ behavior: "smooth" });
        showToast("Roadmap pre-filled in your Demo Booking form!");
      });
    }

    $$(".quiz-options").forEach(group => {
      const key = group.dataset.quiz;
      $$(".quiz-opt", group).forEach(opt => {
        opt.addEventListener("click", () => {
          $$(".quiz-opt", group).forEach(o => o.classList.remove("active"));
          opt.classList.add("active");
          state.quiz[key] = opt.dataset.val;
          renderResult();
        });
      });
    });

    renderResult();
  }

  // 8. Interactive Live Skill Labs (4 Tabs)
  function initLabs() {
    const codePresets = {
      fibo: `// Advance Python / JS Logic Program: Fibonacci Series
function fibonacci(n) {
  const seq = [0, 1];
  for (let i = 2; i < n; i++) seq.push(seq[i - 1] + seq[i - 2]);
  return seq.slice(0, n);
}
console.log("Infospark Logic Lab -> Fibonacci(10):", fibonacci(10).join(", "));`,
      prime: `// Prime Number Checker (Advance Python Module 10)
const isPrime = (num) => {
  if (num < 2) return false;
  for (let i = 2; i <= Math.sqrt(num); i++) if (num % i === 0) return false;
  return true;
};
const primes = [2, 7, 12, 19, 24, 31, 43].filter(isPrime);
console.log("Detected Primes:", primes);`,
      mern: `// MERN Stack Data Pipeline (ES6+ Array + Destructuring)
const courses = [
  { name: "MERN Stack", modules: 10 },
  { name: "Master AI", modules: 8 },
  { name: "Digital Marketing", modules: 14 }
];
const totalModules = courses.reduce((sum, c) => sum + c.modules, 0);
console.log("Courses:", courses.map(c => c.name).join(" | "));
console.log("Combined Modules:", totalModules);`
    };

    function renderLab(tab) {
      const panel = $("#labsPanel");
      if (tab === "code") {
        panel.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.9rem;">
            <div>
              <h3 style="margin:0;">Interactive Logic &amp; JS Sandbox</h3>
              <small style="color:var(--text-muted);">Edit the snippet or switch presets and execute live in your browser.</small>
            </div>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
              <select id="codePresetSelect" class="select-control" style="height:36px;">
                <option value="fibo">Fibonacci Series</option>
                <option value="prime">Prime Number Filter</option>
                <option value="mern">MERN ES6+ Pipeline</option>
              </select>
              <button type="button" class="btn btn-primary btn-sm" id="runCodeBtn">▶ Run Code</button>
            </div>
          </div>
          <div class="lab-split">
            <textarea id="labCodeEditor" class="lab-editor" spellcheck="false">${escapeHtml(codePresets.fibo)}</textarea>
            <pre id="labCodeOutput" class="lab-output">Click "Run Code" to see output...</pre>
          </div>
        `;

        const runCode = () => {
          const logs = [];
          const customConsole = {
            log: (...args) => logs.push(args.map(a => typeof a === "object" ? JSON.stringify(a) : String(a)).join(" "))
          };
          try {
            const fn = new Function("console", $("#labCodeEditor").value);
            fn(customConsole);
            $("#labCodeOutput").textContent = logs.length ? logs.join("\n") : "Executed cleanly (no console.log output).";
          } catch (err) {
            $("#labCodeOutput").textContent = `Runtime Error: ${err.message}`;
          }
        };

        $("#codePresetSelect").addEventListener("change", (e) => {
          $("#labCodeEditor").value = codePresets[e.target.value];
          runCode();
        });
        $("#runCodeBtn").addEventListener("click", runCode);
        runCode();
      } else if (tab === "tally") {
        panel.innerHTML = `
          <h3 style="margin:0 0 0.3rem;">Tally Prime GST Invoice &amp; Excel XLOOKUP Lab</h3>
          <p style="margin:0 0 1rem;color:var(--text-muted);font-size:0.86rem;">Simulate Tally GST Percentage + TDS Sums and Advance Excel XLOOKUP side-by-side.</p>
          <div class="lab-split">
            <div style="padding:1rem;border-radius:12px;border:1px solid var(--border);">
              <strong style="display:block;margin-bottom:0.75rem;color:var(--gold);">Tally Prime GST &amp; TDS Calculator</strong>
              <div class="form-field">
                <label>Invoice Taxable Value (₹)</label>
                <input type="number" id="gstBase" class="input-control" value="50000" min="0" />
              </div>
              <div class="form-row">
                <div class="form-field">
                  <label>GST Slab</label>
                  <select id="gstRate" class="select-control">
                    <option value="5">5% GST</option>
                    <option value="12">12% GST</option>
                    <option value="18" selected>18% GST</option>
                    <option value="28">28% GST</option>
                  </select>
                </div>
                <div class="form-field">
                  <label>Supply Type</label>
                  <select id="gstType" class="select-control">
                    <option value="intra">Intra-State (CGST + SGST)</option>
                    <option value="inter">Inter-State (IGST)</option>
                  </select>
                </div>
              </div>
              <div id="gstResultBox" style="padding:0.85rem;border-radius:10px;background:rgba(148,163,184,0.08);font-family:var(--font-mono);font-size:0.82rem;"></div>
            </div>

            <div style="padding:1rem;border-radius:12px;border:1px solid var(--border);">
              <strong style="display:block;margin-bottom:0.75rem;color:var(--cyan);">Advance Excel: Live =XLOOKUP() Demo</strong>
              <div class="form-field">
                <label>Select Company Sum ID (25+ Tally Sums)</label>
                <select id="xlookupSelect" class="select-control">
                  <option value="SUM-01">SUM-01 · Salem Textiles Pvt Ltd</option>
                  <option value="SUM-08">SUM-08 · Swarnapuri Pharma Distributors</option>
                  <option value="SUM-15">SUM-15 · Kaveri Auto Spares (Godown Transfer)</option>
                  <option value="SUM-25">SUM-25 · Apex Payroll (PF / ESI / TDS)</option>
                </select>
              </div>
              <div id="xlookupOutput" style="padding:0.9rem;border-radius:10px;background:#060a12;color:#e2e8f0;font-family:var(--font-mono);font-size:0.8rem;line-height:1.6;"></div>
            </div>
          </div>
        `;

        const updateGST = () => {
          const base = Math.max(0, Number($("#gstBase").value) || 0);
          const rate = Number($("#gstRate").value);
          const type = $("#gstType").value;
          const gstAmt = (base * rate) / 100;
          const tds = base >= 30000 ? base * 0.02 : 0;
          const net = base + gstAmt - tds;
          const breakdown = type === "intra"
            ? `CGST (${rate / 2}%): ₹${(gstAmt / 2).toLocaleString("en-IN")} | SGST (${rate / 2}%): ₹${(gstAmt / 2).toLocaleString("en-IN")}`
            : `IGST (${rate}%): ₹${gstAmt.toLocaleString("en-IN")}`;
          $("#gstResultBox").innerHTML = `
            <div>${breakdown}</div>
            <div>Total GST: <strong>₹${gstAmt.toLocaleString("en-IN")}</strong></div>
            <div>Est. TDS (2% u/s 194C): ₹${tds.toLocaleString("en-IN")}</div>
            <div style="margin-top:0.35rem;color:var(--gold);font-size:0.95rem;">Net Invoice Value: ₹${net.toLocaleString("en-IN")}</div>
          `;
        };

        const lookupTable = {
          "SUM-01": { ledger: "Sales + Input CGST/SGST", voucher: "Sales & Purchase Orders", focus: "GST Invoice Prep & BRS" },
          "SUM-08": { ledger: "Batch Stock & Expiry", voucher: "Godown Transfer", focus: "FIFO Valuation & Stock Summary" },
          "SUM-15": { ledger: "Multi-Godown Inventory", voucher: "Debit/Credit Note", focus: "Cost Centers & Debtors Aging" },
          "SUM-25": { ledger: "Salary Payable + PF/ESI", voucher: "Payroll Voucher", focus: "PF, ESI, PT & TDS Deduction" }
        };

        const updateXlookup = () => {
          const id = $("#xlookupSelect").value;
          const row = lookupTable[id];
          $("#xlookupOutput").innerHTML =
            `=XLOOKUP("${id}", A2:A26, B2:D26)\n` +
            `----------------------------------\n` +
            `Primary Ledger : ${row.ledger}\n` +
            `Voucher Type   : ${row.voucher}\n` +
            `Assessment Goal: ${row.focus}`;
        };

        $("#gstBase").addEventListener("input", updateGST);
        $("#gstRate").addEventListener("change", updateGST);
        $("#gstType").addEventListener("change", updateGST);
        $("#xlookupSelect").addEventListener("change", updateXlookup);
        updateGST();
        updateXlookup();
      } else if (tab === "uiux") {
        panel.innerHTML = `
          <h3 style="margin:0 0 0.3rem;">Master UI/UX · Live Design Token Studio</h3>
          <p style="margin:0 0 1rem;color:var(--text-muted);font-size:0.86rem;">Adjust design tokens in real time just like Figma Variables &amp; Design Systems (Module 3).</p>
          <div class="lab-split">
            <div style="display:grid;gap:0.85rem;">
              <div class="form-field" style="margin:0;">
                <label>Card Corner Radius: <span id="radVal">18px</span></label>
                <input type="range" id="uiRadius" min="4" max="30" value="18" />
              </div>
              <div class="form-field" style="margin:0;">
                <label>Accent Token Color</label>
                <div style="display:flex;gap:0.5rem;">
                  <button type="button" class="btn btn-sm" style="background:#f5b700;color:#000;" data-ui-color="#f5b700">Gold</button>
                  <button type="button" class="btn btn-sm" style="background:#22d3ee;color:#000;" data-ui-color="#22d3ee">Cyan</button>
                  <button type="button" class="btn btn-sm" style="background:#ec4899;color:#fff;" data-ui-color="#ec4899">Pink</button>
                  <button type="button" class="btn btn-sm" style="background:#10b981;color:#000;" data-ui-color="#10b981">Emerald</button>
                </div>
              </div>
              <div class="form-field" style="margin:0;">
                <label>Card Headline Text</label>
                <input type="text" id="uiHeading" class="input-control" value="Figma Design System 2.0" />
              </div>
              <pre id="uiTokenCode" class="lab-output" style="min-height:95px;"></pre>
            </div>

            <div style="display:grid;place-items:center;padding:1.25rem;border-radius:14px;background:#060a12;border:1px solid var(--border);">
              <div id="uiPreviewCard" style="width:100%;max-width:300px;padding:1.35rem;background:#0f172a;color:#f8fafc;border:1px solid #f5b700;border-radius:18px;transition:all 0.15s;">
                <span id="uiPreviewBadge" style="display:inline-block;font-size:0.72rem;font-family:var(--font-mono);padding:0.2rem 0.55rem;border-radius:999px;background:rgba(245,183,0,0.18);color:#f5b700;margin-bottom:0.6rem;">UI COMPONENT</span>
                <h4 id="uiPreviewTitle" style="margin:0 0 0.45rem;font-size:1.15rem;">Figma Design System 2.0</h4>
                <p style="margin:0 0 1rem;font-size:0.82rem;color:#94a3b8;">Auto Layout · WCAG Contrast · Interactive Prototype</p>
                <button id="uiPreviewBtn" type="button" style="width:100%;padding:0.6rem;border:none;border-radius:10px;background:#f5b700;color:#070b14;font-weight:700;cursor:pointer;">Inspect Prototype</button>
              </div>
            </div>
          </div>
        `;

        let currentColor = "#f5b700";
        const syncUI = () => {
          const rad = $("#uiRadius").value;
          const title = $("#uiHeading").value || "Figma Design System";
          $("#radVal").textContent = `${rad}px`;
          const card = $("#uiPreviewCard");
          card.style.borderRadius = `${rad}px`;
          card.style.borderColor = currentColor;
          $("#uiPreviewBadge").style.color = currentColor;
          $("#uiPreviewBtn").style.background = currentColor;
          $("#uiPreviewBtn").style.borderRadius = `${Math.max(6, rad - 6)}px`;
          $("#uiPreviewTitle").textContent = title;
          $("#uiTokenCode").textContent =
`:root {
  --card-radius: ${rad}px;
  --accent-primary: ${currentColor};
  --wcag-aa: "Pass";
}`;
        };

        $("#uiRadius").addEventListener("input", syncUI);
        $("#uiHeading").addEventListener("input", syncUI);
        $$("[data-ui-color]", panel).forEach(b => {
          b.addEventListener("click", () => {
            currentColor = b.dataset.uiColor;
            syncUI();
          });
        });
        syncUI();
      } else if (tab === "cyber") {
        panel.innerHTML = `
          <h3 style="margin:0 0 0.3rem;">Cyber Security &amp; Blockchain · Cryptographic Hash Lab</h3>
          <p style="margin:0 0 1rem;color:var(--text-muted);font-size:0.86rem;">See how SHA-256 hashing secures passwords &amp; blockchain blocks in real time.</p>
          <div class="form-field">
            <label>Enter Sample Password or Blockchain Block Payload</label>
            <input type="text" id="cryptoInput" class="input-control" value="Infospark@Salem2026!" />
          </div>
          <div class="lab-split">
            <div style="padding:1rem;border-radius:12px;border:1px solid var(--border);">
              <strong style="display:block;margin-bottom:0.4rem;color:var(--gold);">Password Strength &amp; Entropy</strong>
              <div id="entropyMeta" style="font-size:0.88rem;color:var(--text-soft);"></div>
            </div>
            <div style="padding:1rem;border-radius:12px;border:1px solid var(--border);">
              <strong style="display:block;margin-bottom:0.4rem;color:var(--cyan);">Live SHA-256 Digest</strong>
              <pre id="shaOutput" class="lab-output" style="min-height:86px;word-break:break-all;white-space:pre-wrap;"></pre>
            </div>
          </div>
        `;

        const fallbackHash = (str) => {
          let h = 2166136261;
          for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
          }
          return (h >>> 0).toString(16).padStart(8, "0").repeat(8);
        };

        const updateCrypto = async () => {
          const val = $("#cryptoInput").value || "";
          let pool = 0;
          if (/[a-z]/.test(val)) pool += 26;
          if (/[A-Z]/.test(val)) pool += 26;
          if (/[0-9]/.test(val)) pool += 10;
          if (/[^a-zA-Z0-9]/.test(val)) pool += 32;
          const entropy = val.length && pool ? Math.round(val.length * Math.log2(pool)) : 0;
          const tier = entropy >= 75 ? "Strong (Enterprise Grade)" : entropy >= 45 ? "Moderate (Add Symbols/Length)" : "Weak (Vulnerable to Brute Force)";
          $("#entropyMeta").innerHTML = `
            <div>Length: <strong>${val.length}</strong> chars</div>
            <div>Estimated Entropy: <strong>${entropy} bits</strong></div>
            <div style="margin-top:0.35rem;color:var(--gold);">Status: <strong>${tier}</strong></div>
          `;

          if (window.crypto && window.crypto.subtle) {
            try {
              const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(val));
              const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
              $("#shaOutput").textContent = hex;
              return;
            } catch (_) {}
          }
          $("#shaOutput").textContent = fallbackHash(val);
        };

        $("#cryptoInput").addEventListener("input", updateCrypto);
        updateCrypto();
      }
    }

    $$(".lab-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        $$(".lab-tab").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.activeLab = btn.dataset.lab;
        renderLab(state.activeLab);
      });
    });

    renderLab("code");
  }

  // 9. Side-by-Side Course Comparator & Floating Tray
  function syncCompareTray() {
    const tray = $("#compareTray");
    const ids = state.compareIds;
    if (!ids.length) {
      tray.classList.add("hidden");
      return;
    }
    tray.classList.remove("hidden");
    $("#trayCountText").textContent = `${ids.length} / 3 courses in comparator`;
    $("#trayChips").innerHTML = ids.map(id => {
      const c = DATA.courses.find(x => x.id === id);
      return `<span class="tray-chip">${escapeHtml(c ? c.shortTitle : id)}</span>`;
    }).join("");
  }

  function toggleCompareCourse(courseId) {
    const idx = state.compareIds.indexOf(courseId);
    if (idx >= 0) {
      state.compareIds.splice(idx, 1);
    } else {
      if (state.compareIds.length >= 3) {
        state.compareIds.shift();
      }
      state.compareIds.push(courseId);
    }
    syncCompareTray();
    renderCourses();
    syncCompareDropdownsFromState();
  }

  function syncCompareDropdownsFromState() {
    $("#compareSelectA").value = state.compareIds[0] || "fullstack-web";
    $("#compareSelectB").value = state.compareIds[1] || "mern-stack";
    $("#compareSelectC").value = state.compareIds[2] || "none";
    renderCompareTable();
  }

  function renderCompareTable() {
    const selectedIds = [
      $("#compareSelectA").value,
      $("#compareSelectB").value,
      $("#compareSelectC").value
    ].filter(v => v && v !== "none");

    const cols = selectedIds.map(id => DATA.courses.find(c => c.id === id)).filter(Boolean);
    if (!cols.length) return;

    $("#compareTableWrap").innerHTML = `
      <table class="compare-table">
        <thead>
          <tr>
            <th>Feature</th>
            ${cols.map(c => `<th>${escapeHtml(c.title)}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Level &amp; Track</td>
            ${cols.map(c => `<td><span class="level-tag" style="--course-accent:${c.accent}">${escapeHtml(c.level)} · ${escapeHtml(c.badge)}</span></td>`).join("")}
          </tr>
          <tr>
            <td>Total Modules</td>
            ${cols.map(c => `<td><strong>${c.modules.length}</strong> modules (${c.modules.reduce((s, m) => s + m.topics.length, 0)} topics)</td>`).join("")}
          </tr>
          <tr>
            <td>Key Highlight</td>
            ${cols.map(c => `<td style="color:var(--gold);font-weight:600;">${escapeHtml(c.highlight)}</td>`).join("")}
          </tr>
          <tr>
            <td>Tools &amp; Stack</td>
            ${cols.map(c => `<td><div class="tool-chips">${c.tools.map(t => `<span class="tool-chip">${escapeHtml(t)}</span>`).join("")}</div></td>`).join("")}
          </tr>
          <tr>
            <td>Outcomes</td>
            ${cols.map(c => `<td><ul style="margin:0;padding-left:1.1rem;">${c.outcomes.map(o => `<li>${escapeHtml(o)}</li>`).join("")}</ul></td>`).join("")}
          </tr>
          <tr>
            <td>Certification</td>
            ${cols.map(() => `<td>Mini Project + Assessment = Certificate</td>`).join("")}
          </tr>
          <tr>
            <td>Syllabus</td>
            ${cols.map(c => `<td><button type="button" class="btn btn-primary btn-sm" data-cmp-open="${c.id}">Inspect Modules</button></td>`).join("")}
          </tr>
        </tbody>
      </table>
    `;

    $$("[data-cmp-open]", $("#compareTableWrap")).forEach(btn => {
      btn.addEventListener("click", () => openCourseModal(btn.dataset.cmpOpen));
    });
  }

  function initComparator() {
    const opts = DATA.courses.map(c => `<option value="${c.id}">${escapeHtml(c.title)}</option>`).join("");
    $("#compareSelectA").innerHTML = opts;
    $("#compareSelectB").innerHTML = opts;
    $("#compareSelectC").innerHTML = `<option value="none">— None —</option>${opts}`;

    ["compareSelectA", "compareSelectB", "compareSelectC"].forEach(id => {
      $(`#${id}`).addEventListener("change", renderCompareTable);
    });

    $("#clearCompareBtn").addEventListener("click", () => {
      state.compareIds = [];
      syncCompareTray();
      renderCourses();
    });

    $("#goToCompareBtn").addEventListener("click", () => {
      syncCompareDropdownsFromState();
      $("#compare").scrollIntoView({ behavior: "smooth" });
    });

    syncCompareTray();
    syncCompareDropdownsFromState();
  }

  // 10. Certificate Preview & Student Reviews
  function initCertificateAndReviews() {
    const courseOpts = DATA.courses.map(c => `<option value="${c.id}">${escapeHtml(c.title)}</option>`).join("");
    $("#certCourseSelect").innerHTML = courseOpts;
    $("#certCourseSelect").value = "mern-stack";

    const updateCert = () => {
      const name = $("#certNameInput").value.trim() || "Your Name Here";
      const cid = $("#certCourseSelect").value;
      const course = DATA.courses.find(c => c.id === cid) || DATA.courses[0];
      $("#certStudentDisplay").textContent = name;
      $("#certCourseDisplay").textContent = course.title;
      const hash = Array.from(name + cid).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 9000 + 1000, 1234);
      $("#certIdDisplay").textContent = `ISP-2026-${hash}`;
    };

    $("#certNameInput").addEventListener("input", updateCert);
    $("#certCourseSelect").addEventListener("change", updateCert);
    updateCert();

    $("#reviewsList").innerHTML = DATA.reviews.map(r => `
      <article class="review-item">
        <div class="review-head">
          <div>
            <strong>${escapeHtml(r.name)}</strong>
            <small>${escapeHtml(r.course)}</small>
          </div>
          <span class="review-stars" aria-label="${r.rating} stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span>
        </div>
        <p>${escapeHtml(r.text)}</p>
      </article>
    `).join("");
  }

  // 11. Campus Map & Demo Booking Form
  function initCampusAndForm() {
    $("#leadCourse").innerHTML = DATA.courses.map(c =>
      `<option value="${c.id}">${escapeHtml(c.title)}</option>`
    ).join("");

    $$(".map-pin, .map-main-pin").forEach(pin => {
      pin.addEventListener("click", () => {
        $("#mapLandmarkInfo").textContent = `Selected Landmark: ${pin.dataset.landmark}`;
      });
    });

    $("#copyAddressBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(DATA.institute.address);
        showToast("Swarnapuri, Salem address copied!");
      } catch (_) {
        showToast(DATA.institute.shortAddress);
      }
    });

    $("#demoForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#leadName").value.trim();
      const phone = $("#leadPhone").value.trim();
      const courseId = $("#leadCourse").value;
      const batch = $("#leadBatch").value;
      const bg = $("#leadBackground").value;
      const notes = $("#leadNotes").value.trim();

      if (name.length < 2 || phone.replace(/\D/g, "").length < 8) {
        showToast("Please enter your valid name and 10-digit mobile number.");
        return;
      }

      const course = DATA.courses.find(c => c.id === courseId) || DATA.courses[0];
      const refCode = `ISP-${Math.floor(10000 + Math.random() * 90000)}`;
      const summaryText =
        `Infospark Demo Request (${refCode})\n` +
        `Name: ${name}\nPhone: ${phone}\nCourse: ${course.title}\n` +
        `Batch: ${batch}\nBackground: ${bg}` +
        (notes ? `\nNotes: ${notes}` : "");

      const box = $("#demoConfirmation");
      box.classList.remove("hidden");
      box.innerHTML = `
        <strong>Demo Pass Reserved · ${refCode}</strong>
        <p style="margin:0.4rem 0 0.75rem;font-size:0.88rem;">
          Thank you, <strong>${escapeHtml(name)}</strong>! Your free demo for <strong>${escapeHtml(course.title)}</strong> — ${escapeHtml(batch)} is ready at our Swarnapuri, Salem center (Opp. New Bus Stand).
        </p>
        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="copyBookingSummaryBtn">Copy Booking Summary</button>
          <a href="${DATA.institute.mapsQueryUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Open Directions</a>
        </div>
      `;

      $("#copyBookingSummaryBtn").addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(summaryText);
          showToast("Booking summary copied to clipboard!");
        } catch (_) {
          showToast("Summary ready: " + refCode);
        }
      });

      showToast(`Free Demo Slot ${refCode} generated!`);
    });
  }

  // 12. Campus, Workshops & Brand Showcase (Spotlight Stage + Playlist Deck + Bento Mosaic)
  function initGallery() {
    const items = DATA.gallery || [];
    if (!items.length) return;
    let activeCat = "all";
    let activePartner = "all";
    let viewMode = "stage";
    let stageIdx = 0;
    let autoplay = true;
    let hovered = false;
    let progress = 0;
    let filteredItems = items;
    let lightboxIdx = 0;

    const badgeLabel = {
      brand: "Center Overview",
      workshops: "College Workshop",
      labs: "Lab & MoU"
    };

    const getFiltered = () => items.filter(item => {
      if (activeCat !== "all" && item.category !== activeCat) return false;
      if (activePartner !== "all") {
        const txt = `${item.title} ${item.caption}`.toLowerCase();
        if (!txt.includes(activePartner.toLowerCase())) return false;
      }
      return true;
    });

    const updateStageSlide = (animate = true) => {
      if (!filteredItems.length) return;
      if (stageIdx >= filteredItems.length) stageIdx = 0;
      if (stageIdx < 0) stageIdx = filteredItems.length - 1;

      const current = filteredItems[stageIdx];
      const mediaWrap = $(".stage-media-wrap", $("#galleryStageMain"));
      if (animate) {
        mediaWrap.classList.add("is-switching");
        setTimeout(() => mediaWrap.classList.remove("is-switching"), 240);
      }

      $("#stageActiveImg").src = encodeURI(current.src);
      $("#stageActiveImg").alt = current.title;
      $("#stageBadge").textContent = badgeLabel[current.category] || "Highlight";
      $("#stageCounter").textContent = `${String(stageIdx + 1).padStart(2, "0")} / ${String(filteredItems.length).padStart(2, "0")}`;
      $("#stageTitle").textContent = current.title;
      $("#stageCaption").textContent = current.caption;
      progress = 0;
      $("#stageProgressBar").style.width = "0%";

      const deck = $("#galleryDeckList");
      $$(".deck-item", deck).forEach((el, i) => {
        el.classList.toggle("active", i === stageIdx);
        if (i === stageIdx && !hovered) {
          deck.scrollTo({ top: Math.max(0, el.offsetTop - deck.offsetTop - 10), behavior: "smooth" });
        }
      });
    };

    const renderGallery = () => {
      filteredItems = getFiltered();
      $("#galleryCountLabel").textContent = `Showing ${filteredItems.length} of ${items.length} highlights`;

      const isStage = viewMode === "stage";
      $("#galleryStageShell").classList.toggle("hidden", !isStage || !filteredItems.length);
      $("#galleryGrid").classList.toggle("hidden", isStage && filteredItems.length > 0);
      $("#galleryAutoplayBtn").classList.toggle("hidden", !isStage);

      if (!filteredItems.length) {
        $("#galleryGrid").classList.remove("hidden");
        $("#galleryGrid").innerHTML = `
          <div style="grid-column:1/-1;padding:2.2rem;text-align:center;border:1px dashed var(--border);border-radius:16px;">
            <strong>No highlights match this filter</strong>
            <p style="color:var(--text-muted);margin:0.4rem 0 0;">Try choosing "All" partner colleges or "All Photos".</p>
          </div>
        `;
        return;
      }

      if (stageIdx >= filteredItems.length) stageIdx = 0;

      // Render Right Playlist Deck
      $("#galleryDeckList").innerHTML = filteredItems.map((item, idx) => `
        <button type="button" class="deck-item ${idx === stageIdx ? "active" : ""}" data-deck-idx="${idx}">
          <div class="deck-thumb">
            <img src="${encodeURI(item.src)}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" />
          </div>
          <div class="deck-info">
            <span class="deck-kicker">${String(idx + 1).padStart(2, "0")} · ${escapeHtml(badgeLabel[item.category] || "Highlight")}</span>
            <strong>${escapeHtml(item.title)}</strong>
            <small>${escapeHtml(item.caption)}</small>
          </div>
        </button>
      `).join("");

      $$("[data-deck-idx]", $("#galleryDeckList")).forEach(btn => {
        btn.addEventListener("click", () => {
          stageIdx = Number(btn.dataset.deckIdx);
          updateStageSlide(true);
        });
      });

      // Render Bento Mosaic
      $("#galleryGrid").innerHTML = filteredItems.map((item, idx) => {
        const spanClass = idx === 0 && filteredItems.length >= 4
          ? "bento-hero"
          : (idx === 2 || idx === 7) && filteredItems.length >= 6
            ? "bento-wide"
            : "";
        return `
          <button type="button" class="bento-card ${spanClass}" data-gallery-idx="${idx}">
            <img src="${encodeURI(item.src)}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" />
            <div class="bento-overlay">
              <div class="bento-top">
                <span class="bento-badge">${escapeHtml(badgeLabel[item.category] || "Highlight")}</span>
                <span class="bento-inspect">Inspect ↗</span>
              </div>
              <div class="bento-caption">
                <strong>${escapeHtml(item.title)}</strong>
                <span>${escapeHtml(item.caption)}</span>
              </div>
            </div>
          </button>
        `;
      }).join("");

      $$("[data-gallery-idx]", $("#galleryGrid")).forEach(card => {
        card.addEventListener("click", () => {
          lightboxIdx = Number(card.dataset.galleryIdx);
          showLightbox();
        });
      });

      updateStageSlide(false);
    };

    const showLightbox = () => {
      const item = filteredItems[lightboxIdx];
      if (!item) return;
      $("#lightboxImg").src = encodeURI(item.src);
      $("#lightboxImg").alt = item.title;
      $("#lightboxTitle").textContent = `${item.title} (${lightboxIdx + 1}/${filteredItems.length})`;
      $("#lightboxCaption").textContent = item.caption;
      $("#lightboxModal").classList.remove("hidden");
      document.body.style.overflow = "hidden";
    };

    const closeLightbox = () => {
      $("#lightboxModal").classList.add("hidden");
      document.body.style.overflow = "";
    };

    $("#stagePrevBtn").addEventListener("click", () => {
      stageIdx = (stageIdx - 1 + filteredItems.length) % filteredItems.length;
      updateStageSlide(true);
    });

    $("#stageNextBtn").addEventListener("click", () => {
      stageIdx = (stageIdx + 1) % filteredItems.length;
      updateStageSlide(true);
    });

    $("#stageExpandBtn").addEventListener("click", () => {
      lightboxIdx = stageIdx;
      showLightbox();
    });

    $("#stageActiveImg").addEventListener("click", () => {
      lightboxIdx = stageIdx;
      showLightbox();
    });

    $("#galleryStageMain").addEventListener("mouseenter", () => { hovered = true; });
    $("#galleryStageMain").addEventListener("mouseleave", () => { hovered = false; });

    $("#galleryAutoplayBtn").addEventListener("click", () => {
      autoplay = !autoplay;
      $("#galleryAutoplayBtn").setAttribute("aria-pressed", String(autoplay));
      $("#galleryAutoplayBtn").textContent = autoplay ? "⏸ Pause Slideshow" : "▶ Resume Slideshow";
    });

    setInterval(() => {
      const lightboxOpen = !$("#lightboxModal").classList.contains("hidden");
      if (!autoplay || hovered || lightboxOpen || viewMode !== "stage" || filteredItems.length <= 1) return;
      progress += 2;
      $("#stageProgressBar").style.width = `${progress}%`;
      if (progress >= 100) {
        stageIdx = (stageIdx + 1) % filteredItems.length;
        updateStageSlide(true);
      }
    }, 100);

    $("#galleryStageViewBtn").addEventListener("click", () => {
      viewMode = "stage";
      $("#galleryStageViewBtn").classList.add("active");
      $("#galleryMosaicViewBtn").classList.remove("active");
      renderGallery();
    });

    $("#galleryMosaicViewBtn").addEventListener("click", () => {
      viewMode = "mosaic";
      $("#galleryMosaicViewBtn").classList.add("active");
      $("#galleryStageViewBtn").classList.remove("active");
      renderGallery();
    });

    $$("[data-partner]", $("#partnerChips")).forEach(chip => {
      chip.addEventListener("click", () => {
        $$("[data-partner]", $("#partnerChips")).forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        activePartner = chip.dataset.partner;
        stageIdx = 0;
        renderGallery();
      });
    });

    $("#lightboxPrev").addEventListener("click", () => {
      lightboxIdx = (lightboxIdx - 1 + filteredItems.length) % filteredItems.length;
      showLightbox();
    });

    $("#lightboxNext").addEventListener("click", () => {
      lightboxIdx = (lightboxIdx + 1) % filteredItems.length;
      showLightbox();
    });

    $("#closeLightbox").addEventListener("click", closeLightbox);
    $("#lightboxModal").addEventListener("click", (e) => {
      if (e.target === $("#lightboxModal")) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if ($("#lightboxModal").classList.contains("hidden")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") {
        lightboxIdx = (lightboxIdx - 1 + filteredItems.length) % filteredItems.length;
        showLightbox();
      }
      if (e.key === "ArrowRight") {
        lightboxIdx = (lightboxIdx + 1) % filteredItems.length;
        showLightbox();
      }
    });

    $$("[data-gcat]", $("#galleryFilterPills")).forEach(btn => {
      btn.addEventListener("click", () => {
        $$("[data-gcat]", $("#galleryFilterPills")).forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeCat = btn.dataset.gcat;
        stageIdx = 0;
        renderGallery();
      });
    });

    renderGallery();
  }

  // Boot Application
  initLiveStatus();
  initNavigation();
  initHero();
  renderWhyChooseUs();
  initCourseControls();
  initModals();
  initPathFinder();
  initLabs();
  initComparator();
  initCertificateAndReviews();
  initGallery();
  initCampusAndForm();
})();
