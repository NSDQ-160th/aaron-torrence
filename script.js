const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
  if (storyRoutes[id]) {
    location.replace(storyRoutes[id]);
  }
}

document.documentElement.classList.add("js");

const nav = document.querySelector(".nav");
const toggle = document.querySelector(".nav-toggle");
const links = document.getElementById("nav-links");
const veil = document.querySelector(".page-veil");
const lanes = ["all", "film", "still", "storyboard", "web"];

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

function samePage(url) {
  return url.pathname === location.pathname && url.search === location.search;
}

function shouldPrevent(el) {
  if (!el || el.tagName !== "A") return true;
  if (el.hasAttribute("download") || el.hasAttribute("data-barba-prevent")) return true;
  if (el.target && el.target !== "_self") return true;
  const raw = el.getAttribute("href") || "";
  if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return true;
  let url;
  try {
    url = new URL(el.href, location.href);
  } catch (error) {
    return true;
  }
  if (url.origin !== location.origin) return true;
  if (url.pathname.endsWith(".pdf")) return true;
  if (samePage(url)) return true;
  return false;
}

function applyLane(lane, scope) {
  const next = lanes.includes(lane) ? lane : "all";
  scope.querySelectorAll("[data-filter]").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.filter === next ? "true" : "false");
  });
  scope.querySelectorAll(".piece").forEach((piece) => {
    piece.hidden = next !== "all" && piece.dataset.lane !== next;
  });
}

function bindFilters(scope) {
  const buttons = scope.querySelectorAll("[data-filter]");
  if (!buttons.length || scope.dataset.filtersBound === "1") return;
  scope.dataset.filtersBound = "1";
  const requested = new URLSearchParams(location.search).get("lane");
  applyLane(requested || "all", scope);
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      applyLane(button.dataset.filter, scope);
      const url = new URL(location.href);
      if (button.dataset.filter === "all") url.searchParams.delete("lane");
      else url.searchParams.set("lane", button.dataset.filter);
      history.replaceState(null, "", url.pathname + url.search);
      bindScroll(scope);
    });
  });
}

function showStatic(scope) {
  document.documentElement.classList.remove("motion");
  scope.querySelectorAll(".reveal, .piece").forEach((el) => {
    el.style.opacity = "";
    el.classList.add("is-in");
  });
}

function bindScroll(scope) {
  const canMotion = !reduce && typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
  if (!canMotion) {
    showStatic(scope);
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.getAll().forEach((trigger) => {
    if (!trigger.trigger || scope.contains(trigger.trigger)) trigger.kill();
  });

  const pieces = [...scope.querySelectorAll(".piece")].filter((piece) => !piece.hidden && piece.dataset.revealed !== "1");
  const reveals = [...scope.querySelectorAll(".reveal:not(.piece)")].filter((el) => el.dataset.revealed !== "1");

  const play = (batch, vars) => {
    batch.forEach((el) => {
      el.dataset.revealed = "1";
    });
    gsap.fromTo(batch, vars.from, vars.to);
  };

  if (pieces.length) {
    ScrollTrigger.batch(pieces, {
      start: "top 86%",
      once: true,
      onEnter: (batch) => play(batch, {
        from: { autoAlpha: 0, y: 56, scale: 0.98 },
        to: { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.12, ease: "power3.out", overwrite: "auto" },
      }),
    });
  }
  if (reveals.length) {
    ScrollTrigger.batch(reveals, {
      start: "top 90%",
      once: true,
      onEnter: (batch) => play(batch, {
        from: { autoAlpha: 0, y: 28 },
        to: { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", overwrite: "auto" },
      }),
    });
  }

  scope.querySelectorAll("img").forEach((img) => {
    if (!img.complete) img.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  });
  ScrollTrigger.refresh();
}

function initPage(scope) {
  const year = scope.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());
  bindFilters(scope);
  bindScroll(scope);
  const main = scope.querySelector("main");
  if (main && !main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
}

function syncNav(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const current = doc.querySelector(".nav-links a[aria-current='page']");
  document.querySelectorAll(".nav-links a").forEach((anchor) => anchor.removeAttribute("aria-current"));
  if (!current) return;
  const href = current.getAttribute("href");
  const live = document.querySelector(`.nav-links a[href="${href}"]`);
  if (live) live.setAttribute("aria-current", "page");
}

const container = document.querySelector("[data-barba='container']");
if (container) initPage(container);

if (!reduce && veil && container && typeof barba !== "undefined" && typeof gsap !== "undefined") {
  barba.init({
    prevent: ({ el }) => shouldPrevent(el),
    transitions: [{
      name: "wash",
      async leave() {
        document.documentElement.classList.add("is-transitioning");
        closeNav();
        if (window.ScrollTrigger) ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
        gsap.set(veil, { transformOrigin: "top center", scaleY: 0 });
        await gsap.to(veil, { scaleY: 1, duration: 0.34, ease: "power2.inOut" });
      },
      async enter(data) {
        syncNav(data.next.html);
        window.scrollTo(0, 0);
        initPage(data.next.container);
        const main = data.next.container.querySelector("main");
        if (main) main.focus({ preventScroll: true });
        gsap.set(veil, { transformOrigin: "bottom center" });
        await gsap.to(veil, { scaleY: 0, duration: 0.36, ease: "power2.inOut" });
        document.documentElement.classList.remove("is-transitioning");
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      },
    }],
  });
} else if (container && reduce) {
  showStatic(container);
}
