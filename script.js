(() => {
  "use strict";

  const THEME_KEY = "harshit_site_theme";
  const WALL_KEY = "harshit_knowledge_wall_v1";

  const DEFAULT_NOTES = [
    {
      name: "Harshit Yadav",
      topic: "Study / Computer Science",
      message:
        "Welcome! Feel free to share CS study notes, ask questions, or connect on Class XII prep."
    },
    {
      name: "Harshit Yadav",
      topic: "Cricket & Bowling",
      message:
        "Fellow pacers and cricket fans — let's discuss yorker drills, seam control, and Jasprit Bumrah's bowling mindset!"
    }
  ];

  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const toastEl = document.getElementById("toast");

  const shareUrlInput = document.getElementById("shareUrlInput");
  const copyUrlBtn = document.getElementById("copyUrlBtn");
  const copyLinkHero = document.getElementById("copyLinkHero");
  const shareTriggers = document.querySelectorAll(".share-trigger");

  const filterBtns = document.querySelectorAll(".filter-btn");
  const topicCards = document.querySelectorAll(".topic-card");
  const topicActions = document.querySelectorAll(".topic-action");

  const engageForm = document.getElementById("engageForm");
  const visitorName = document.getElementById("visitorName");
  const topicSelect = document.getElementById("topicSelect");
  const visitorMessage = document.getElementById("visitorMessage");
  const copyMessageBtn = document.getElementById("copyMessageBtn");
  const formFeedback = document.getElementById("formFeedback");
  const wallList = document.getElementById("wallList");
  const resetWallBtn = document.getElementById("resetWallBtn");

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      showToast(successMsg);
      return true;
    } catch {
      showToast("Could not copy automatically — please copy manually.");
      return false;
    }
  }

  /* Theme Handling */
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  (function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch {
      saved = null;
    }
    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
    } else {
      applyTheme("dark");
    }
  })();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      showToast(`Switched to ${next} mode`);
    });
  }

  /* Mobile Menu Drawer */
  function setDrawerOpen(isOpen) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    mobileDrawer.classList.toggle("open", isOpen);
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!expanded);
    });

    mobileDrawer.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => setDrawerOpen(false));
    });
  }

  /* Shareable Page URL */
  const currentUrl = window.location.href;
  if (shareUrlInput) {
    shareUrlInput.value = currentUrl;
  }

  if (copyUrlBtn) {
    copyUrlBtn.addEventListener("click", () => {
      copyText(currentUrl, "Profile link copied!");
    });
  }

  if (copyLinkHero) {
    copyLinkHero.addEventListener("click", () => {
      copyText(currentUrl, "Page link copied — ready to share!");
    });
  }

  shareTriggers.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const shareData = {
        title: "Harshit Yadav — Student, CS Enthusiast & Medium Pacer",
        text: "Check out Harshit Yadav's personal page to connect, learn, and share knowledge in CS, cricket, football, and more!",
        url: currentUrl
      };

      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
      copyText(currentUrl, "Link copied — paste anywhere to share!");
    });
  });

  /* Knowledge Hub Topic Filter */
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";

      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      topicCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  /* Topic -> Pre-fill Engage Form */
  topicActions.forEach((btn) => {
    btn.addEventListener("click", () => {
      const topic = btn.dataset.topic;
      const prompt = btn.dataset.prompt;

      if (topicSelect && topic) {
        topicSelect.value = topic;
      }
      if (visitorMessage && prompt) {
        visitorMessage.value = prompt;
      }

      const engageSection = document.getElementById("engage");
      if (engageSection) {
        engageSection.scrollIntoView({ behavior: "smooth" });
      }
      if (visitorName) {
        setTimeout(() => visitorName.focus(), 420);
      }
    });
  });

  /* Knowledge & Engage Wall */
  function loadWallNotes() {
    try {
      const raw = localStorage.getItem(WALL_KEY);
      if (!raw) return [...DEFAULT_NOTES];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      // Fallback to defaults
    }
    return [...DEFAULT_NOTES];
  }

  function saveWallNotes(notes) {
    try {
      localStorage.setItem(WALL_KEY, JSON.stringify(notes));
    } catch {
      // Ignore storage failures
    }
  }

  function renderWall(notes) {
    if (!wallList) return;
    wallList.textContent = "";

    notes.forEach((note) => {
      const item = document.createElement("div");
      item.className = "wall-item";

      const top = document.createElement("div");
      top.className = "wall-item-top";

      const author = document.createElement("span");
      author.className = "wall-author";
      author.textContent = note.name;

      const topic = document.createElement("span");
      topic.className = "wall-topic";
      topic.textContent = note.topic;

      const msg = document.createElement("p");
      msg.className = "wall-msg";
      msg.textContent = note.message;

      top.append(author, topic);
      item.append(top, msg);
      wallList.appendChild(item);
    });
  }

  let wallNotes = loadWallNotes();
  renderWall(wallNotes);

  if (engageForm) {
    engageForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (visitorName?.value || "").trim();
      const topic = topicSelect?.value || "General / Follow";
      const message = (visitorMessage?.value || "").trim();

      if (!name || !message) {
        if (formFeedback) {
          formFeedback.textContent = "Please enter your name and a short message first.";
        }
        return;
      }

      wallNotes = [{ name, topic, message }, ...wallNotes].slice(0, 12);
      saveWallNotes(wallNotes);
      renderWall(wallNotes);

      engageForm.reset();
      if (formFeedback) {
        formFeedback.textContent = "Added to the Knowledge Wall on this browser!";
      }
      showToast("Note posted to the wall!");
    });
  }

  if (copyMessageBtn) {
    copyMessageBtn.addEventListener("click", () => {
      const name = (visitorName?.value || "").trim() || "A visitor";
      const topic = topicSelect?.value || "General";
      const message = (visitorMessage?.value || "").trim();

      if (!message) {
        if (formFeedback) {
          formFeedback.textContent = "Write a message first so we can format and copy it.";
        }
        visitorMessage?.focus();
        return;
      }

      const formatted = `Hi Harshit Yadav!\nFrom: ${name}\nTopic: ${topic}\nMessage: ${message}\n\n(Sent via ${currentUrl})`;
      copyText(formatted, "Formatted message copied — paste in chat or DM!");
    });
  }

  if (resetWallBtn) {
    resetWallBtn.addEventListener("click", () => {
      wallNotes = [...DEFAULT_NOTES];
      saveWallNotes(wallNotes);
      renderWall(wallNotes);
      showToast("Knowledge Wall reset to starter notes");
    });
  }

  /* Scroll Spy & Reveal Animations */
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  function updateActiveNav() {
    const scrollPos = window.scrollY + 130;
    let currentId = "";

    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("active", href === `#${currentId}`);
    });
  }

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
})();
