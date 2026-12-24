document.documentElement.classList.add("js-enabled");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const reveals = document.querySelectorAll(".reveal");
const statNumbers = document.querySelectorAll(".stat-number");
const navLinks = document.querySelectorAll(".nav-links a");
const sections = [...document.querySelectorAll("section[id]")];
const yearNode = document.querySelector("#year");

if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

const animateValue = (node) => {
  const target = Number(node.dataset.target || 0);
  const decimals = Number(node.dataset.decimals || 0);
  const duration = 1200;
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
    { threshold: 0.18, rootMargin: "0px 0px -6% 0px" }
  );

  reveals.forEach((item) => revealObserver.observe(item));
}

if (sections.length && navLinks.length) {
  const updateActiveLink = () => {
    const marker = window.scrollY + window.innerHeight * 0.24;
    let activeId = sections[0].id;

    sections.forEach((section) => {
      if (marker >= section.offsetTop) {
        activeId = section.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${activeId}`);
    });
  };

  updateActiveLink();
  window.addEventListener("scroll", updateActiveLink, { passive: true });
}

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
