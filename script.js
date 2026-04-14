const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const sections = Array.from(document.querySelectorAll("[data-section]"));
const progressBar = document.querySelector("[data-progress-bar]");
const roleTabs = Array.from(document.querySelectorAll(".role-tab"));
const rolePanels = Array.from(document.querySelectorAll("[data-role-panel]"));
const countupNodes = Array.from(document.querySelectorAll("[data-countup]"));

const activateNav = (id) => {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${id}`;
    link.classList.toggle("is-active", isActive);
    link.setAttribute("aria-current", isActive ? "true" : "false");
  });
};

const sectionObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (visible?.target?.id) {
      activateNav(visible.target.id);
    }
  },
  {
    threshold: [0.2, 0.45, 0.7],
    rootMargin: "-10% 0px -55% 0px"
  }
);

sections.forEach((section) => sectionObserver.observe(section));

const updateProgress = () => {
  if (!progressBar) {
    return;
  }

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
};

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();

const showRolePanel = (target) => {
  roleTabs.forEach((tab) => {
    const isActive = tab.dataset.roleTarget === target;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  rolePanels.forEach((panel) => {
    const isActive = panel.dataset.rolePanel === target;
    panel.classList.toggle("is-active", isActive);
    panel.hidden = !isActive;
  });
};

roleTabs.forEach((tab) => {
  tab.addEventListener("click", () => showRolePanel(tab.dataset.roleTarget));
});

const countupObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      const node = entry.target;
      const target = Number(node.dataset.countup);

      if (!Number.isFinite(target)) {
        observer.unobserve(node);
        return;
      }

      const original = node.textContent;
      const duration = 900;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const value = Math.round(target * progress);

        if (original.includes("%")) {
          node.textContent = `${value}%`;
        } else {
          node.textContent = `₹${value}Cr`;
        }

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          node.textContent = original;
        }
      };

      requestAnimationFrame(tick);
      observer.unobserve(node);
    });
  },
  { threshold: 0.55 }
);

countupNodes.forEach((node) => countupObserver.observe(node));
