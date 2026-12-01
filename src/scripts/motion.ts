import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import Lenis from "lenis";

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const lanes = ["all", "film", "still", "storyboard", "web"];
const storyRoutes: Record<string, string> = {
  "health-wellness": "/work/health-wellness/",
  "65-on-the-table": "/work/65-on-the-table/",
  "bare-trees": "/work/bare-trees/",
  kairos: "/work/kairos/",
  "the-studio": "/work/the-studio/",
};

let lenis: Lenis | null = null;
let tickerOn = false;
let navBound = false;
let listening = false;

function veil() {
  return document.querySelector<HTMLElement>(".page-veil");
}

function closeNav() {
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector<HTMLButtonElement>(".nav-toggle");
  nav?.classList.remove("is-open");
  toggle?.setAttribute("aria-expanded", "false");
  if (toggle) toggle.textContent = "Menu";
  document.body.classList.remove("is-locked");
}

function bindNav() {
  if (navBound) return;
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector<HTMLButtonElement>(".nav-toggle");
  const links = document.getElementById("nav-links");
  if (!nav || !toggle) return;
  navBound = true;
  toggle.addEventListener("click", () => {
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
  window.addEventListener(
    "scroll",
    () => nav.classList.toggle("is-scrolled", window.scrollY > 8),
    { passive: true },
  );
}

function syncNav() {
  const path = location.pathname;
  document.querySelectorAll<HTMLAnchorElement>(".nav-links a").forEach((anchor) => {
    const href = anchor.getAttribute("href") || "";
    const on =
      (href === "/work/" && path.startsWith("/work")) ||
      (href === "/about/" && path.startsWith("/about")) ||
      (href === "/contact/" && path.startsWith("/contact"));
    if (on) anchor.setAttribute("aria-current", "page");
    else anchor.removeAttribute("aria-current");
  });
}

function applyLane(lane: string) {
  const next = lanes.includes(lane) ? lane : "all";
  document.querySelectorAll<HTMLButtonElement>("[data-filter]").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.filter === next ? "true" : "false");
  });
  document.querySelectorAll<HTMLElement>(".piece").forEach((piece) => {
    piece.hidden = next !== "all" && piece.dataset.lane !== next;
  });
}

function bindFilters() {
  const buttons = document.querySelectorAll<HTMLButtonElement>("[data-filter]");
  const group = buttons[0]?.parentElement;
  if (!group || group.dataset.bound === "1") return;
  group.dataset.bound = "1";
  const requested = new URLSearchParams(location.search).get("lane");
  applyLane(requested || "all");
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      applyLane(button.dataset.filter || "all");
      const url = new URL(location.href);
      if (button.dataset.filter === "all") url.searchParams.delete("lane");
      else url.searchParams.set("lane", button.dataset.filter || "all");
      history.replaceState(null, "", url.pathname + url.search);
      bindScroll();
    });
  });
}

function showStatic() {
  document.documentElement.classList.remove("motion");
  document.querySelectorAll<HTMLElement>(".reveal, .piece").forEach((el) => {
    el.style.opacity = "";
    el.classList.add("is-in");
  });
}

function play(batch: Element[], from: gsap.TweenVars, to: gsap.TweenVars) {
  batch.forEach((el) => {
    (el as HTMLElement).dataset.revealed = "1";
  });
  gsap.fromTo(batch, from, to);
}

function bindScroll() {
  if (reduce || typeof gsap === "undefined") {
    showStatic();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());

  const pieces = [...document.querySelectorAll<HTMLElement>(".piece")].filter(
    (piece) => !piece.hidden && piece.dataset.revealed !== "1",
  );
  const reveals = [...document.querySelectorAll<HTMLElement>(".reveal:not(.piece)")].filter(
    (el) => el.dataset.revealed !== "1",
  );

  if (pieces.length) {
    ScrollTrigger.batch(pieces, {
      start: "top 86%",
      once: true,
      onEnter: (batch) =>
        play(
          batch,
          { autoAlpha: 0, y: 56, scale: 0.98 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.12, ease: "power3.out", overwrite: "auto" },
        ),
    });
  }
  if (reveals.length) {
    ScrollTrigger.batch(reveals, {
      start: "top 90%",
      once: true,
      onEnter: (batch) =>
        play(
          batch,
          { autoAlpha: 0, y: 28 },
          { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", overwrite: "auto" },
        ),
    });
  }

  document.querySelectorAll("img").forEach((img) => {
    if (!img.complete) img.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  });
  ScrollTrigger.refresh();
}

function bindLenis() {
  if (reduce) return;
  lenis?.destroy();
  lenis = new Lenis({
    autoRaf: false,
    lerp: 0.085,
    anchors: true,
    stopInertiaOnNavigate: true,
  });
  lenis.on("scroll", ScrollTrigger.update);
  if (!tickerOn) {
    tickerOn = true;
    gsap.ticker.add((time) => {
      lenis?.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }
}

function redirectLegacyHash() {
  const path = location.pathname;
  if (path !== "/" && path !== "/index.html") return;
  if (!location.hash) return;
  const id = decodeURIComponent(location.hash.replace(/^#/, ""));
  const next = storyRoutes[id];
  if (next) location.replace(next);
}

function initPage() {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
  const main = document.querySelector("main");
  if (main && !main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
  redirectLegacyHash();
  syncNav();
  bindNav();
  bindFilters();
  bindLenis();
  bindScroll();
}

function washUp() {
  const cover = veil();
  if (!cover || reduce) {
    document.documentElement.classList.remove("is-transitioning");
    return;
  }
  const scale = Number(gsap.getProperty(cover, "scaleY"));
  if (scale < 0.01) {
    document.documentElement.classList.remove("is-transitioning");
    return;
  }
  gsap.set(cover, { transformOrigin: "bottom center" });
  gsap.to(cover, {
    scaleY: 0,
    duration: 0.36,
    ease: "power2.inOut",
    onComplete: () => document.documentElement.classList.remove("is-transitioning"),
  });
}

export function start() {
  if (listening) return;
  listening = true;
  gsap.registerPlugin(ScrollTrigger);

  document.addEventListener("astro:before-preparation", (event) => {
    if (reduce) return;
    const prep = event as Event & { loader: () => Promise<void> };
    const original = prep.loader;
    const cover = veil();
    prep.loader = async () => {
      document.documentElement.classList.add("is-transitioning");
      closeNav();
      if (cover) {
        gsap.killTweensOf(cover);
        gsap.set(cover, { transformOrigin: "top center", scaleY: 0 });
        lenis?.stop();
        await gsap.to(cover, { scaleY: 1, duration: 0.34, ease: "power2.inOut" });
      }
      lenis?.destroy();
      lenis = null;
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      await original();
    };
  });

  document.addEventListener("astro:page-load", () => {
    initPage();
    washUp();
    if (document.documentElement.dataset.swapped === "1") {
      document.querySelector("main")?.focus({ preventScroll: true });
    }
  });

  document.addEventListener("astro:after-swap", () => {
    document.documentElement.dataset.swapped = "1";
    window.scrollTo(0, 0);
  });

  initPage();
}
