const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());

document.documentElement.classList.add("js");

const storyRoutes = {
  "health-wellness": "/work/health-wellness/",
  "65-on-the-table": "/work/65-on-the-table/",
  "bare-trees": "/work/bare-trees/",
  "kairos": "/work/kairos/",
  "the-studio": "/work/the-studio/",
};

const path = location.pathname;
if ((path === "/" || path === "/index.html") && location.hash) {
  const id = decodeURIComponent(location.hash.replace(/^#/, ""));
  if (storyRoutes[id]) location.replace(storyRoutes[id]);
}

const nav = document.querySelector(".nav");
const toggle = document.querySelector(".nav-toggle");
const links = document.getElementById("nav-links");

function closeNav() {
  nav?.classList.remove("is-open");
  toggle?.setAttribute("aria-expanded", "false");
  if (toggle) toggle.textContent = "Menu";
  document.body.classList.remove("is-locked");
}

toggle?.addEventListener("click", () => {
  const open = !nav.classList.contains("is-open");
  nav.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  toggle.textContent = open ? "Close" : "Menu";
  document.body.classList.toggle("is-locked", open);
});

links?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) closeNav();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeNav();
});

window.addEventListener("scroll", () => {
  nav?.classList.toggle("is-scrolled", window.scrollY > 8);
}, { passive: true });

const lanes = ["all", "film", "still", "storyboard", "web"];

function applyLane(lane) {
  const next = lanes.includes(lane) ? lane : "all";
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.filter === next ? "true" : "false");
  });
  document.querySelectorAll(".piece").forEach((piece) => {
    piece.hidden = next !== "all" && piece.dataset.lane !== next;
  });
}

const filterButtons = document.querySelectorAll("[data-filter]");
if (filterButtons.length) {
  const requested = new URLSearchParams(location.search).get("lane");
  applyLane(requested || "all");
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      applyLane(button.dataset.filter);
      const url = new URL(location.href);
      if (button.dataset.filter === "all") url.searchParams.delete("lane");
      else url.searchParams.set("lane", button.dataset.filter);
      history.replaceState(null, "", url.pathname + url.search);
    });
  });
}

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const reveals = document.querySelectorAll(".reveal");
if (!reduce && "IntersectionObserver" in window && reveals.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
  reveals.forEach((el) => observer.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-in"));
}
