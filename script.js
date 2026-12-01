const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());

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

const stories = [...document.querySelectorAll("[data-story]")];
const storiesWrap = document.querySelector(".stories");

function storyId() {
  const hash = decodeURIComponent(location.hash.replace(/^#/, ""));
  return stories.some((story) => story.dataset.story === hash) ? hash : "";
}

function renderRoute() {
  const id = storyId();
  document.body.classList.toggle("is-story", Boolean(id));
  if (storiesWrap) storiesWrap.hidden = !id;
  stories.forEach((story) => {
    story.hidden = story.dataset.story !== id;
  });
  if (id) window.scrollTo(0, 0);
}

window.addEventListener("hashchange", renderRoute);
renderRoute();

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    const lane = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((other) => {
      other.setAttribute("aria-pressed", other === button ? "true" : "false");
    });
    document.querySelectorAll(".piece").forEach((piece) => {
      piece.hidden = lane !== "all" && piece.dataset.lane !== lane;
    });
  });
});

const sections = ["work", "about", "contact"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if ("IntersectionObserver" in window && sections.length) {
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    document.querySelectorAll(".nav-links a").forEach((link) => {
      const on = link.getAttribute("href") === `#${visible.target.id}`;
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-40% 0px -50% 0px", threshold: [0.15, 0.4] });
  sections.forEach((section) => observer.observe(section));
}
