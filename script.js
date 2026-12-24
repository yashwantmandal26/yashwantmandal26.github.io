document.documentElement.classList.add("js-enabled");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const reveals = document.querySelectorAll(".reveal");
const statNumbers = document.querySelectorAll(".stat-number");
const navLinks = document.querySelectorAll(".nav-links a");
const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-links");
const trackedSections = [...document.querySelectorAll("main section[id]")].filter(
  (section) => section.id !== "top"
);

const animateValue = (node) => {
  const target = Number(node.dataset.target || 0);
  const decimals = Number(node.dataset.decimals || 0);
  const duration = 900;
  const startTime = performance.now();

  const step = (currentTime) => {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    node.textContent = (target * eased).toFixed(decimals);

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      node.textContent = target.toFixed(decimals);
    }
  };

  requestAnimationFrame(step);
};

if (prefersReducedMotion) {
  reveals.forEach((item) => item.classList.add("is-visible"));
  statNumbers.forEach((node) => {
    node.textContent = Number(node.dataset.target || 0).toFixed(Number(node.dataset.decimals || 0));
  });
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");

        if (entry.target.matches(".stat-card")) {
          const number = entry.target.querySelector(".stat-number");
          if (number && !number.dataset.animated) {
            number.dataset.animated = "true";
            animateValue(number);
          }
        }

        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -4% 0px" }
  );

  reveals.forEach((item) => revealObserver.observe(item));
}

// Scroll-spy: none active on hero; Contact always activates at page bottom
if (trackedSections.length && navLinks.length) {
  const updateActiveLink = () => {
    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
    let activeId = "";

    if (nearBottom) {
      activeId = "contact";
    } else {
      const marker = window.scrollY + Math.max(150, window.innerHeight * 0.25);
      trackedSections.forEach((section) => {
        if (marker >= section.offsetTop) {
          activeId = section.id;
        }
      });
    }

    navLinks.forEach((link) => {
      link.classList.toggle("is-active", activeId !== "" && link.getAttribute("href") === `#${activeId}`);
    });
  };

  updateActiveLink();
  window.addEventListener("scroll", updateActiveLink, { passive: true });
  window.addEventListener("resize", updateActiveLink, { passive: true });
}

// Mobile navigation toggle
if (navToggle && navMenu) {
  const closeMenu = () => {
    navToggle.setAttribute("aria-expanded", "false");
    navMenu.classList.remove("is-open");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navMenu.classList.toggle("is-open", !isOpen);
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
}

// Project category filtering
const filterButtons = document.querySelectorAll(".filter-pill");
const projectCards = document.querySelectorAll("#project-grid .project-card");

if (filterButtons.length && projectCards.length) {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";

      filterButtons.forEach((pill) => {
        const active = pill === button;
        pill.classList.toggle("is-active", active);
        pill.setAttribute("aria-selected", String(active));
      });

      projectCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !matches);
        card.classList.toggle("is-unfeatured", card.classList.contains("featured") && filter !== "all");
        if (matches) {
          card.classList.add("is-visible");
        }
      });
    });
  });
}

// Theme toggle (default: light)
const themeToggle = document.getElementById("theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

const applyTheme = (theme) => {
  document.documentElement.setAttribute("data-theme", theme);
  if (themeMeta) {
    themeMeta.setAttribute("content", theme === "dark" ? "#0b1018" : "#f5f7fb");
  }
  if (themeToggle) {
    const isDark = theme === "dark";
    const icon = themeToggle.querySelector(".theme-icon");
    if (icon) {
      icon.textContent = isDark ? "☀" : "☾";
    }
    const label = isDark ? "Switch to light theme" : "Switch to dark theme";
    themeToggle.setAttribute("aria-label", label);
    themeToggle.setAttribute("title", label);
  }
};

applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch {}
    applyTheme(next);
  });
}

// Copy email button
document.querySelectorAll("[data-copy-email]").forEach((button) => {
  button.addEventListener("click", async () => {
    const email = button.dataset.copyEmail;
    if (!email) {
      return;
    }

    const originalText = button.textContent.trim();
    try {
      await navigator.clipboard.writeText(email);
      button.textContent = "Copied!";
    } catch {
      const tempInput = document.createElement("input");
      tempInput.value = email;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      document.body.removeChild(tempInput);
      button.textContent = "Copied!";
    }

    window.setTimeout(() => {
      button.textContent = originalText;
    }, 2000);
  });
});
