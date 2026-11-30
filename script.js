/**
 * ==========================================================================
 * DEV KALANI — PREMIUM FUTURISTIC DEVELOPER PORTFOLIO
 * Script: script.js
 * Features:
 *   - Theme switcher with localStorage & OS preference support
 *   - Accessible mobile menu & smooth active section tracking
 *   - Subtle role typing loop (respects prefers-reduced-motion)
 *   - Hero 3D parallax & desktop custom cursor
 *   - Lightweight ambient emerald particle canvas
 *   - Interactive skill category filtering
 *   - Project card 3D tilt & honest placeholder feedback
 *   - Live GitHub public repository fetcher with graceful rate-limit fallback
 *   - Client-side validated contact form with transparent mailto fallback
 * ==========================================================================
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchOrCoarse = window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;

  /* ------------------------------------------------------------------------
     1. THEME MANAGEMENT (Dark Default + Optional Light Theme)
     ------------------------------------------------------------------------ */
  const THEME_STORAGE_KEY = "devkalani-portfolio-theme";
  const rootEl = document.documentElement;
  const themeToggleBtn = document.getElementById("themeToggle");

  function getInitialTheme() {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        return savedTheme;
      }
    } catch (_) {
      // Ignore storage access restrictions
    }
    // Respect OS light preference on first visit if explicitly set, otherwise default to dark
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      return "light";
    }
    return "dark";
  }

  function applyTheme(theme) {
    rootEl.setAttribute("data-theme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "light" ? "#F3F8F6" : "#050807");
    }
    if (themeToggleBtn) {
      const nextTheme = theme === "dark" ? "light" : "dark";
      themeToggleBtn.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
      themeToggleBtn.setAttribute("aria-pressed", String(theme === "light"));
    }
  }

  applyTheme(getInitialTheme());

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const current = rootEl.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch (_) {
        // Ignore storage errors
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. MOBILE NAVIGATION & ACTIVE SECTION HIGHLIGHTING
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  const allNavLinks = document.querySelectorAll("[data-nav]");
  const scrollProgressEl = document.getElementById("scrollProgress");

  function setMobileMenuOpen(isOpen) {
    if (!mobileMenuBtn || !mobileNav) return;
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    mobileNav.hidden = !isOpen;
  }

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener("click", () => {
      const isExpanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!isExpanded);
    });

    // Close menu when selecting a navigation link
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenuOpen(false));
    });

    // Close menu on Escape key or outside click
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !mobileNav.hidden) {
        setMobileMenuOpen(false);
        mobileMenuBtn.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        !mobileNav.hidden &&
        !mobileNav.contains(event.target) &&
        !mobileMenuBtn.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    });
  }

  // Update active nav link based on visible section
  const trackedSections = ["home", "about", "skills", "projects", "journey", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = entry.target.id;
            allNavLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("data-nav") === activeId);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    trackedSections.forEach((sec) => navObserver.observe(sec));
  }

  // Top scroll progress bar
  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(() => {
          if (scrollProgressEl) {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
            scrollProgressEl.style.width = `${pct}%`;
          }
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  /* ------------------------------------------------------------------------
     3. HERO ROLE TYPING EFFECT (Subtle, Honest, Reduced-Motion Safe)
     ------------------------------------------------------------------------ */
  const typedRoleEl = document.getElementById("typedRole");
  const roles = [
    "Aspiring Full-Stack Developer",
    "Frontend Web Builder",
    "UI/UX Design Enthusiast",
    "Diploma IT Student"
  ];

  if (typedRoleEl && !prefersReducedMotion) {
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let isDeleting = false;

    const runTypeLoop = () => {
      const currentPhrase = roles[roleIndex];

      if (!isDeleting) {
        charIndex++;
        typedRoleEl.textContent = currentPhrase.slice(0, charIndex);
        if (charIndex === currentPhrase.length) {
          isDeleting = true;
          setTimeout(runTypeLoop, 2400);
          return;
        }
        setTimeout(runTypeLoop, 55);
      } else {
        charIndex--;
        typedRoleEl.textContent = currentPhrase.slice(0, charIndex);
        if (charIndex === 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(runTypeLoop, 320);
          return;
        }
        setTimeout(runTypeLoop, 32);
      }
    };

    setTimeout(() => {
      isDeleting = true;
      runTypeLoop();
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     4. HERO 3D PARALLAX & AMBIENT PARTICLE CANVAS
     ------------------------------------------------------------------------ */
  const heroSection = document.getElementById("home");
  const emeraldScene = document.getElementById("emeraldScene");

  if (heroSection && emeraldScene && !prefersReducedMotion && !isTouchOrCoarse) {
    heroSection.addEventListener("mousemove", (event) => {
      const rect = heroSection.getBoundingClientRect();
      const normX = (event.clientX - rect.left) / rect.width - 0.5;
      const normY = (event.clientY - rect.top) / rect.height - 0.5;
      emeraldScene.style.transform = `rotateY(${normX * 14}deg) rotateX(${-normY * 14}deg)`;
    });

    heroSection.addEventListener("mouseleave", () => {
      emeraldScene.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }

  // Lightweight Ambient Emerald Particles (Paused offscreen & disabled on reduced motion)
  const particleCanvas = document.getElementById("heroParticles");
  if (particleCanvas && !prefersReducedMotion) {
    const ctx = particleCanvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    let animFrameId = null;
    let heroVisible = true;

    const resizeCanvas = () => {
      if (!heroSection) return;
      width = particleCanvas.width = heroSection.offsetWidth;
      height = particleCanvas.height = heroSection.offsetHeight;
      const count = window.innerWidth < 768 ? 18 : 34;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.7,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        alpha: Math.random() * 0.45 + 0.15
      }));
    };

    const drawParticles = () => {
      if (!heroVisible || !ctx) return;
      ctx.clearRect(0, 0, width, height);
      const isLight = rootEl.getAttribute("data-theme") === "light";
      const rgb = isLight ? "0, 155, 102" : "0, 229, 153";

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${p.alpha})`;
        ctx.fill();
      });

      animFrameId = window.requestAnimationFrame(drawParticles);
    };

    resizeCanvas();
    drawParticles();

    window.addEventListener("resize", resizeCanvas, { passive: true });

    if ("IntersectionObserver" in window && heroSection) {
      const heroObserver = new IntersectionObserver((entries) => {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible) {
          if (!animFrameId) drawParticles();
        } else if (animFrameId) {
          window.cancelAnimationFrame(animFrameId);
          animFrameId = null;
        }
      });
      heroObserver.observe(heroSection);
    }
  }

  /* ------------------------------------------------------------------------
     5. DESKTOP CUSTOM CURSOR
     ------------------------------------------------------------------------ */
  const cursorDot = document.querySelector(".cursor-dot");
  const cursorRing = document.querySelector(".cursor-ring");

  if (cursorDot && cursorRing && !isTouchOrCoarse && !prefersReducedMotion && window.innerWidth >= 1024) {
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let cursorShown = false;

    window.addEventListener(
      "mousemove",
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!cursorShown) {
          cursorDot.classList.add("is-active");
          cursorRing.classList.add("is-active");
          cursorShown = true;
        }
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
      },
      { passive: true }
    );

    const animateCursorRing = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      window.requestAnimationFrame(animateCursorRing);
    };
    animateCursorRing();

    const interactiveSelector = "a, button, input, textarea, .skill-card, .project-card";
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursorRing.classList.add("is-hovering");
      }
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursorRing.classList.remove("is-hovering");
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. SCROLL REVEAL ANIMATIONS (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     7. SKILLS CATEGORY FILTER
     ------------------------------------------------------------------------ */
  const skillFilterBtns = document.querySelectorAll("[data-skill-filter]");
  const skillGroups = document.querySelectorAll(".skill-group");

  skillFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-skill-filter");

      skillFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      skillGroups.forEach((group) => {
        const category = group.getAttribute("data-category");
        const shouldShow = selected === "all" || selected === category;
        group.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });

  /* ------------------------------------------------------------------------
     8. PROJECT CARD 3D TILT & HONEST PLACEHOLDER FEEDBACK
     ------------------------------------------------------------------------ */
  const tiltCards = document.querySelectorAll(".tilt-card");

  if (!isTouchOrCoarse && !prefersReducedMotion) {
    tiltCards.forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-3px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // Toast helper
  const toastEl = document.getElementById("toastNotification");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 3600);
  }

  // Honest feedback when user clicks a placeholder button
  document.querySelectorAll("[data-placeholder-notice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const msg = btn.getAttribute("data-placeholder-notice");
      if (msg) showToast(msg);
    });
  });

  /* ------------------------------------------------------------------------
     9. CV DOWNLOAD BUTTON (Honest Placeholder Until PDF Is Connected)
     ------------------------------------------------------------------------ */
  const cvBtn = document.getElementById("cvDownloadBtn");
  const cvBtnLabel = document.getElementById("cvBtnLabel");

  if (cvBtn) {
    const cvUrl = (cvBtn.getAttribute("data-cv-url") || "").trim();
    if (cvUrl && cvBtnLabel) {
      cvBtnLabel.textContent = "Download CV (PDF)";
    }

    cvBtn.addEventListener("click", () => {
      const currentUrl = (cvBtn.getAttribute("data-cv-url") || "").trim();
      if (currentUrl) {
        const link = document.createElement("a");
        link.href = currentUrl;
        link.download = "Dev-Kalani-CV.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else {
        showToast("CV Coming Soon — Reach out via devkalani43@gmail.com for details.");
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. GITHUB PUBLIC API INTEGRATION (Honest Data + Rate-Limit Fallback)
     ------------------------------------------------------------------------ */
  const ghReposArea = document.getElementById("ghReposArea");
  const ghProfileMeta = document.getElementById("ghProfileMeta");
  const ghAvatarBox = document.getElementById("ghAvatarBox");
  const GITHUB_USERNAME = "devkalani43";

  function renderGitHubFallback(reasonText) {
    if (ghProfileMeta) {
      ghProfileMeta.textContent = "github.com/devkalani43 • Open Source & Learning Projects";
    }
    if (!ghReposArea) return;
    ghReposArea.innerHTML = `
      <div class="gh-fallback-box">
        <p>${reasonText}</p>
        <a
          href="https://github.com/${GITHUB_USERNAME}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-primary btn-sm"
        >
          Explore @${GITHUB_USERNAME} on GitHub
        </a>
      </div>
    `;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  async function loadGitHubActivity() {
    if (!ghReposArea) return;

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
          headers: { Accept: "application/vnd.github+json" }
        }),
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=4`, {
          headers: { Accept: "application/vnd.github+json" }
        })
      ]);

      if (!userRes.ok || !reposRes.ok) {
        renderGitHubFallback(
          "Live GitHub repository preview is temporarily unavailable (API rate limit or network status). Visit the GitHub profile directly to inspect repositories and activity."
        );
        return;
      }

      const userData = await userRes.json();
      const reposData = await reposRes.json();

      if (ghAvatarBox && userData.avatar_url) {
        const img = document.createElement("img");
        img.src = userData.avatar_url;
        img.alt = "Dev Kalani GitHub avatar";
        img.loading = "lazy";
        ghAvatarBox.innerHTML = "";
        ghAvatarBox.appendChild(img);
      }

      if (ghProfileMeta) {
        const repoCount = typeof userData.public_repos === "number" ? `${userData.public_repos} Public Repositories` : "GitHub Developer Profile";
        ghProfileMeta.textContent = `${repoCount} • github.com/${GITHUB_USERNAME}`;
      }

      if (!Array.isArray(reposData) || reposData.length === 0) {
        renderGitHubFallback(
          "Public repositories will appear here as new projects are pushed to GitHub."
        );
        return;
      }

      const cardsHtml = reposData
        .map((repo) => {
          const name = escapeHtml(repo.name || "Repository");
          const desc = escapeHtml(
            repo.description || "Web development repository on Dev Kalani's GitHub profile."
          );
          const lang = repo.language ? escapeHtml(repo.language) : "Code";
          const stars = typeof repo.stargazers_count === "number" ? repo.stargazers_count : 0;
          const url = repo.html_url || `https://github.com/${GITHUB_USERNAME}`;

          return `
            <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="gh-repo-card">
              <div>
                <h4 class="gh-repo-name">${name}</h4>
                <p class="gh-repo-desc">${desc}</p>
              </div>
              <div class="gh-repo-footer">
                <span><span class="gh-lang-dot"></span>${lang}</span>
                <span>★ ${stars}</span>
              </div>
            </a>
          `;
        })
        .join("");

      ghReposArea.innerHTML = `<div class="gh-repos-grid">${cardsHtml}</div>`;
    } catch (_) {
      renderGitHubFallback(
        "Unable to reach GitHub right now. You can view repositories and updates directly on GitHub."
      );
    }
  }

  loadGitHubActivity();

  /* ------------------------------------------------------------------------
     11. COPY EMAIL & CONTACT FORM VALIDATION + MAILTO FALLBACK
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.getAttribute("data-copy") || "devkalani43@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = "Copied!";
        showToast(`Copied ${email} to clipboard.`);
        setTimeout(() => {
          copyEmailBtn.textContent = "Copy";
        }, 2200);
      } catch (_) {
        showToast(`Email: ${email}`);
      }
    });
  }

  const contactForm = document.getElementById("contactForm");
  const formFeedback = document.getElementById("formFeedback");

  if (contactForm) {
    const nameInput = document.getElementById("contactName");
    const emailInput = document.getElementById("contactEmail");
    const subjectInput = document.getElementById("contactSubject");
    const messageInput = document.getElementById("contactMessage");

    const nameError = document.getElementById("nameError");
    const emailError = document.getElementById("emailError");
    const subjectError = document.getElementById("subjectError");
    const messageError = document.getElementById("messageError");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function setFieldError(input, errorEl, message) {
      if (!input || !errorEl) return;
      errorEl.textContent = message;
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }

    function validateForm() {
      let valid = true;

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const subjectVal = subjectInput.value.trim();
      const messageVal = messageInput.value.trim();

      if (nameVal.length < 2) {
        setFieldError(nameInput, nameError, "Please enter your name (at least 2 characters).");
        valid = false;
      } else {
        setFieldError(nameInput, nameError, "");
      }

      if (!emailRegex.test(emailVal)) {
        setFieldError(emailInput, emailError, "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError(emailInput, emailError, "");
      }

      if (subjectVal.length < 3) {
        setFieldError(subjectInput, subjectError, "Please enter a short subject.");
        valid = false;
      } else {
        setFieldError(subjectInput, subjectError, "");
      }

      if (messageVal.length < 10) {
        setFieldError(messageInput, messageError, "Please enter a message of at least 10 characters.");
        valid = false;
      } else {
        setFieldError(messageInput, messageError, "");
      }

      return valid;
    }

    [nameInput, emailInput, subjectInput, messageInput].forEach((field) => {
      if (field) {
        field.addEventListener("input", () => {
          if (field.getAttribute("aria-invalid") === "true") {
            validateForm();
          }
        });
      }
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!validateForm()) {
        if (formFeedback) {
          formFeedback.hidden = false;
          formFeedback.className = "form-feedback is-error";
          formFeedback.textContent = "Please fix the highlighted fields above before opening your email client.";
        }
        return;
      }

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const subjectVal = subjectInput.value.trim();
      const messageVal = messageInput.value.trim();

      const bodyText = `Hi Dev,

${messageVal}

---
From: ${nameVal}
Reply-To: ${emailVal}`;
      const mailtoHref = `mailto:devkalani43@gmail.com?subject=${encodeURIComponent(
        subjectVal
      )}&body=${encodeURIComponent(bodyText)}`;

      if (formFeedback) {
        formFeedback.hidden = false;
        formFeedback.className = "form-feedback is-success";
        formFeedback.innerHTML = `
          <strong>Validation passed — opening your email application...</strong><br />
          Your message has been prepared for <code>devkalani43@gmail.com</code>. If your email app does not open automatically, click the direct link below:<br />
          <a href="${mailtoHref}" class="mailto-fallback-link">Open Pre-Filled Email in Default Mail App →</a>
        `;
      }

      window.location.href = mailtoHref;
    });
  }

  /* ------------------------------------------------------------------------
     12. DYNAMIC FOOTER YEAR
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
