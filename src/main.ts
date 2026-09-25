import "./styles.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { about, approach, contact, kairosFootnote } from "./copy";
import { works, selected, type Work } from "./work";
import { bindInternalLinks, parsePath, viewId, type Route } from "./router";
import { studio, type Engine } from "./r3f/studio";

gsap.registerPlugin(ScrollTrigger);

const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());

function esc(value: string) {
  return value.replace(/[&<>"']/g, (ch) => {
    const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[ch] ?? ch;
  });
}

function caseMarkup(item: Work) {
  const out = item.href
    ? `<p><a class="text-link" href="${esc(item.href)}" target="_blank" rel="noopener">Open project →</a></p>`
    : `<p class="todo">Stills and a cut will land here when Aaron supplies them.</p>`;
  return `<p><a class="text-link" href="/work">← Work</a></p>
    <figure class="case-hero">
      <img src="${esc(item.plate)}" alt="${esc(item.title)}" />
    </figure>
    <div class="copy-panel">
      <p class="eyebrow">${esc(item.lane)}</p>
      <h1>${esc(item.title)}</h1>
      <dl class="case-specs">
        <div><dt>Role</dt><dd>${esc(item.role)}</dd></div>
        <div><dt>Year</dt><dd>${esc(item.year)}</dd></div>
        <div><dt>Status</dt><dd>${item.status === "live" ? "Live" : "Waiting on Aaron"}</dd></div>
      </dl>
      <p>${esc(item.blurb)}</p>
      ${out}
    </div>`;
}

function tile(w: Work) {
  const kairos = w.slug === "kairos-rejuvenation";
  const href = w.status === "live" && w.href ? w.href : `/work/${w.slug}`;
  const ext = Boolean(w.href);
  const alt = `${w.title}, ${w.lane}`;
  return `<a class="tile${w.status === "todo" ? " is-todo" : ""}${kairos ? " is-kairos" : ""}" data-lane="${w.lane}" href="${href}" ${ext ? 'target="_blank" rel="noopener"' : ""}>
    <img src="${w.plate}" alt="${alt}" />
    <div class="tile-body">
      <div class="tile-meta">${w.lane} · ${w.role} · ${w.year}</div>
      <h3>${w.title}</h3>
      <p>${w.blurb}</p>
    </div>
  </a>`;
}

document.getElementById("selected-grid")!.innerHTML = selected.map(tile).join("");
document.getElementById("work-grid")!.innerHTML = works.map(tile).join("");
document.getElementById("approach-grid")!.innerHTML = approach
  .map(
    (a) =>
      `<article><span>${a.label}</span><h3>${a.title}</h3><p>${a.body}</p></article>`
  )
  .join("");

const setText = (id: string, value: string) => {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
};
setText("about-short", about.short);
setText("about-also", about.also);
setText("about-also-2", about.also);
setText("about-long-1", about.long[0]);
setText("about-long-2", about.long[1]);

function contactBlock(level: "h1" | "h2") {
  const tel = kairosFootnote.phone.replace(/[^\d]/g, "");
  return `<p class="eyebrow">Contact</p>
    <${level}>${esc(contact.heading)}</${level}>
    <p class="section-lede">${esc(contact.note)}</p>
    <div class="contact-grid">
      <article class="contact-card">
        <h3>${esc(contact.emailLabel)}</h3>
        <p class="todo">${esc(contact.emailTodo)}</p>
      </article>
      <article class="contact-card">
        <p class="eyebrow">${esc(kairosFootnote.label)}</p>
        <h3>${esc(kairosFootnote.name)}</h3>
        <p>${esc(kairosFootnote.with)}</p>
        <dl class="case-specs contact-specs">
          <div><dt>Address</dt><dd>${esc(kairosFootnote.address)}</dd></div>
          <div><dt>Phone</dt><dd><a class="text-link" href="tel:+1${tel}">${esc(kairosFootnote.phone)}</a></dd></div>
          <div><dt>Email</dt><dd><a class="text-link" href="mailto:${esc(kairosFootnote.email)}">${esc(kairosFootnote.email)}</a></dd></div>
        </dl>
        <p><a class="text-link" href="${esc(kairosFootnote.url)}" target="_blank" rel="noopener">kairosrejuvenation.com →</a></p>
      </article>
    </div>`;
}
const homeContact = document.getElementById("contact-home");
const pageContact = document.getElementById("contact-page");
if (homeContact) homeContact.innerHTML = contactBlock("h2");
if (pageContact) pageContact.innerHTML = contactBlock("h1");

const nav = document.getElementById("nav");
const toggle = document.querySelector(".nav-toggle") as HTMLButtonElement | null;
toggle?.addEventListener("click", () => {
  const open = nav?.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  toggle.textContent = open ? "Close" : "Menu";
  document.body.classList.toggle("is-locked", Boolean(open));
});
function closeNav() {
  nav?.classList.remove("is-open");
  toggle?.setAttribute("aria-expanded", "false");
  if (toggle) toggle.textContent = "Menu";
  document.body.classList.remove("is-locked");
}
document.getElementById("nav-links")?.addEventListener("click", (e) => {
  if ((e.target as HTMLElement).tagName === "A") closeNav();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeNav();
});

document.querySelectorAll(".work-filters button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const lane = (btn as HTMLButtonElement).dataset.lane ?? "all";
    document.querySelectorAll(".work-filters button").forEach((b) => {
      b.setAttribute("aria-pressed", b === btn ? "true" : "false");
    });
    document.querySelectorAll("#work-grid .tile").forEach((tileEl) => {
      const show = lane === "all" || (tileEl as HTMLElement).dataset.lane === lane;
      (tileEl as HTMLElement).hidden = !show;
    });
  });
});

const views = ["view-home", "view-work", "view-about", "view-contact", "view-case"];
let engine: Engine | null = null;
let lenis: Lenis | null = null;
let homeTriggers: ScrollTrigger[] = [];

function show(route: Route) {
  if (route.name === "lab") {
    window.location.assign("/lab");
    return;
  }
  document.body.dataset.route = route.name;
  const id = viewId(route);
  for (const v of views) {
    const el = document.getElementById(v);
    if (el) el.hidden = v !== id;
  }
  if (route.name === "case") {
    const item = works.find((w) => w.slug === route.slug);
    const root = document.getElementById("case-root");
    if (root) {
      root.innerHTML = item
        ? caseMarkup(item)
        : `<div class="copy-panel"><h1>Not found</h1><p><a class="text-link" href="/work">← Work</a></p></div>`;
    }
  }
  markNav(route);
  setTitle(route);
  window.scrollTo(0, 0);
  lenis?.scrollTo(0, { immediate: true });
  ScrollTrigger.refresh();
  requestAnimationFrame(syncNavTheme);
  if (route.name === "home") engine?.setScene("hero");
  else if (route.name === "about") engine?.setScene("about");
  else if (route.name === "contact") engine?.setScene("contact");
  else engine?.setScene("work");
}

const dip = document.getElementById("dip");
const iris = document.getElementById("iris");

function go(href: string) {
  const url = href.startsWith("http") ? new URL(href) : new URL(href, window.location.origin);
  if (url.origin !== window.location.origin) {
    window.location.href = href;
    return;
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const next = () => {
    history.pushState({}, "", url.pathname);
    show(parsePath(url.pathname));
    dip?.classList.remove("is-on");
  };
  if (reducedMotion) {
    next();
    return;
  }
  dip?.classList.add("is-on");
  window.setTimeout(next, 180);
}

document.addEventListener("pointermove", (e) => {
  studio.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  studio.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  if (!iris) return;
  iris.style.left = `${e.clientX}px`;
  iris.style.top = `${e.clientY}px`;
});
document.addEventListener("pointerover", (e) => {
  const on = Boolean((e.target as HTMLElement | null)?.closest(".tile"));
  iris?.classList.toggle("is-on", on);
  document.body.classList.toggle("is-iris", on);
});

bindInternalLinks(go);
window.addEventListener("popstate", () => show(parsePath(window.location.pathname)));
show(parsePath(window.location.pathname));

function setTitle(route: Route) {
  const base = "Aaron Torrence";
  if (route.name === "home") document.title = `${base} — Filmmaker. Photographer. Builder.`;
  else if (route.name === "work") document.title = `Work — ${base}`;
  else if (route.name === "about") document.title = `About — ${base}`;
  else if (route.name === "contact") document.title = `Contact — ${base}`;
  else if (route.name === "case") {
    const item = works.find((w) => w.slug === route.slug);
    document.title = `${item?.title ?? "Work"} — ${base}`;
  } else document.title = base;
}

function markNav(route: Route) {
  const current = route.name === "home" ? "/" : route.name === "case" ? "/work" : `/${route.name}`;
  document.querySelectorAll(".nav-links a, .footer nav a").forEach((link) => {
    if (link.getAttribute("href") === current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function syncNavTheme() {
  if (!nav) return;
  if (document.body.dataset.route !== "home") {
    nav.classList.remove("is-light");
    return;
  }
  const look = document.getElementById("look");
  if (!look) return;
  nav.classList.toggle("is-light", look.getBoundingClientRect().top <= 52);
}
window.addEventListener("scroll", syncNavTheme, { passive: true });
syncNavTheme();

const loader = document.getElementById("loader");
const fill = document.getElementById("loader-fill");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduced) document.documentElement.classList.add("is-reduced");

let p = 0;
const tickLoader = (done: boolean) => {
  p = Math.min(100, p + (done ? 34 : 4));
  if (fill) fill.style.width = `${p}%`;
  if (p < 100) requestAnimationFrame(() => tickLoader(done));
  else loader?.classList.add("is-done");
};

async function boot() {
  const { canWebGL } = await import("./webgl/detect");
  const boot3d = canWebGL() && !reduced;
  const stage = document.getElementById("stage");
  if (!boot3d || !stage) {
    document.documentElement.classList.add("is-fallback");
    tickLoader(true);
    return;
  }
  const isLab = window.location.pathname.replace(/\/+$/, "") === "/lab";
  if (isLab) {
    document.body.classList.add("is-lab");
    const { mountLab } = await import("./r3f/mount");
    mountLab(stage);
    tickLoader(true);
    return;
  }
  const [{ mountStudio }, { bindScroll }] = await Promise.all([
    import("./r3f/mount"),
    import("./webgl/scroll-map"),
  ]);
  engine = mountStudio(stage);
  lenis = new Lenis({ autoRaf: false });
  lenis.on("scroll", () => {
    ScrollTrigger.update();
    syncNavTheme();
  });
  homeTriggers = bindScroll(engine);
  const loop = (time: number) => {
    lenis?.raf(time);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  tickLoader(true);
}

void homeTriggers;
void boot();
