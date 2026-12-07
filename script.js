(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lanes = ["all", "still", "storyboard", "web", "design", "game", "identity", "process"];
  var storyRoutes = {
    "health-wellness": "/work/health-wellness/",
    kairos: "/work/kairos/",
    "bare-trees": "/work/bare-trees/",
    "65-on-the-table": "/work/65-on-the-table/",
    "the-studio": "/work/the-studio/",
    "beside-the-lamp": "/work/beside-the-lamp/",
    yosemite: "/work/yosemite/",
    "galactic-dash": "/work/galactic-dash/",
    "kairos-rack-cards": "/work/kairos-rack-cards/",
    "portfolio-structure": "/work/galactic-dash/",
    "movement-and-recovery": "/work/kairos-rack-cards/",
    "light-story-systems": "/work/light-story-systems/",
  };
  var navBound = false;
  var booted = false;

  if (reduce || !window.gsap) {
    document.documentElement.classList.remove("motion");
  }

  function veil() {
    return document.querySelector(".page-veil");
  }

  function closeNav() {
    var nav = document.querySelector(".nav");
    var toggle = document.querySelector(".nav-toggle");
    if (nav) nav.classList.remove("is-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "Menu";
    }
    document.body.classList.remove("is-locked");
  }

  function bindNav() {
    if (navBound) return;
    var nav = document.querySelector(".nav");
    var toggle = document.querySelector(".nav-toggle");
    var links = document.getElementById("nav-links");
    if (!nav || !toggle) return;
    navBound = true;
    toggle.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
      document.body.classList.toggle("is-locked", open);
    });
    if (links) {
      links.addEventListener("click", function (event) {
        if (event.target.closest && event.target.closest("a")) closeNav();
      });
    }
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });
    window.addEventListener(
      "scroll",
      function () {
        nav.classList.toggle("is-scrolled", window.scrollY > 8);
      },
      { passive: true }
    );
  }

  function syncNav() {
    var path = location.pathname;
    document.querySelectorAll(".nav-links a").forEach(function (anchor) {
      var href = anchor.getAttribute("href") || "";
      var on =
        (href === "/work/" && path.indexOf("/work") === 0) ||
        (href === "/about/" && path.indexOf("/about") === 0) ||
        (href === "/contact/" && path.indexOf("/contact") === 0);
      if (on) anchor.setAttribute("aria-current", "page");
      else anchor.removeAttribute("aria-current");
    });
  }

  function applyLane(lane) {
    var next = lanes.indexOf(lane) === -1 ? "all" : lane;
    document.querySelectorAll("[data-filter]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-filter") === next ? "true" : "false");
    });
    document.querySelectorAll(".piece").forEach(function (piece) {
      piece.hidden = next !== "all" && piece.getAttribute("data-lane") !== next;
    });
  }

  function bindFilters() {
    var buttons = document.querySelectorAll("[data-filter]");
    var group = buttons[0] && buttons[0].parentElement;
    if (!group || group.getAttribute("data-bound") === "1") return;
    group.setAttribute("data-bound", "1");
    var requested = new URLSearchParams(location.search).get("lane");
    applyLane(requested || "all");
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var lane = button.getAttribute("data-filter") || "all";
        applyLane(lane);
        var url = new URL(location.href);
        if (lane === "all") url.searchParams.delete("lane");
        else url.searchParams.set("lane", lane);
        history.replaceState(null, "", url.pathname + url.search);
        bindScroll();
      });
    });
  }

  var groveIdle = false;

  function ensureGrove() {
    if (document.querySelector(".grove")) return;
    var grove = document.createElement("div");
    grove.className = "grove";
    grove.setAttribute("aria-hidden", "true");
    grove.innerHTML =
      '<svg viewBox="0 0 1440 900" preserveAspectRatio="xMaxYMax meet">' +
      '<g class="grove-far" fill="#2a2622">' +
      '<ellipse cx="1280" cy="210" rx="280" ry="170" opacity="0.05"/>' +
      '<path opacity="0.055" d="M0 690C220 640 460 670 720 610 980 548 1200 590 1440 520L1440 900H0Z"/>' +
      '<g opacity="0.2" transform="translate(48 560)">' +
      '<path d="M40 250 46 36 52 250Z"/>' +
      '<path fill="none" stroke="#2a2622" stroke-width="1.7" stroke-linecap="round" d="M46 150C18 132 6 96 24 64M46 118C74 100 90 72 78 42M46 86C26 68 22 42 36 26"/>' +
      "</g></g>" +
      '<g class="grove-mid" fill="none" stroke="#2a2622" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M1348 900C1332 720 1316 540 1292 370 1274 250 1256 170 1236 96" stroke-width="16" opacity="0.22"/>' +
      '<path d="M1272 168C1160 128 1040 92 900 64" stroke-width="3.4" opacity="0.24"/>' +
      '<path d="M1088 96C1024 78 980 88 930 112" stroke-width="1.8" opacity="0.18"/>' +
      '<path d="M1184 120C1248 86 1312 72 1388 64" stroke-width="2.2" opacity="0.2"/>' +
      '<path d="M1304 250C1360 210 1404 180 1436 150" stroke-width="3" opacity="0.2"/>' +
      '<path d="M1316 420C1372 380 1410 350 1440 318" stroke-width="3.4" opacity="0.18"/>' +
      '<path d="M1324 560C1376 530 1412 500 1440 470" stroke-width="2.4" opacity="0.16"/>' +
      '<path d="M1260 140C1224 168 1204 206 1216 246" stroke-width="1.6" opacity="0.16"/>' +
      "</g>" +
      '<g class="grove-branch" fill="none" stroke="#2a2622" stroke-linecap="round">' +
      '<path d="M1040 78C960 58 880 48 790 56" stroke-width="2" opacity="0.2"/>' +
      '<path d="M900 60C874 42 858 22 868 6" stroke-width="1.4" opacity="0.16"/>' +
      '<path d="M820 62C796 84 786 108 798 128" stroke-width="1.3" opacity="0.14"/>' +
      "</g>" +
      '<g transform="translate(868 44)"><g class="grove-bird"><g class="grove-bird-idle" fill="#1c1917">' +
      '<path opacity="0.7" d="M0 7c7-2 13 0 16 5-4 1-9 4-14 4-1 4-3 7-2 10H-2c0-4 1-7 3-9-5 0-10-3-11-8 3-2 6-3 10-2z"/>' +
      '<circle cx="12" cy="9" r="0.7" fill="#f4efe6"/>' +
      '<path d="M15 9.2 21 8" stroke="#1c1917" stroke-width="1" fill="none"/>' +
      "</g></g></g>" +
      '<g transform="translate(1248 108)"><g class="grove-bird"><g class="grove-bird-idle" fill="#1c1917">' +
      '<path opacity="0.62" d="M0 6c6-1 11 1 13 5-3 1-7 3-11 3-1 3-2 6-1 8h-3c0-3 1-6 2-7-4 0-8-2-9-6 2-2 5-3 9-3z"/>' +
      '<circle cx="10" cy="8" r="0.6" fill="#f4efe6"/>' +
      '<path d="M13 8.2 18 7.2" stroke="#1c1917" stroke-width="0.9" fill="none"/>' +
      "</g></g></g>" +
      '<g transform="translate(760 36)"><g class="grove-bird"><g class="grove-bird-idle" fill="none" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round" opacity="0.5">' +
      '<path d="M0 12C10 2 16 8 22 10 30 2 38 6 46 12"/>' +
      "</g></g></g>" +
      '<g transform="translate(980 22)"><g class="grove-bird"><g class="grove-bird-idle" fill="none" stroke="#1c1917" stroke-width="1.35" stroke-linecap="round" opacity="0.4">' +
      '<path d="M0 9C8 2 13 6 18 8 24 2 30 5 36 9"/>' +
      "</g></g></g>" +
      '<g transform="translate(620 88)"><g class="grove-bird"><g class="grove-bird-idle" fill="none" stroke="#1c1917" stroke-width="1.4" stroke-linecap="round" opacity="0.34">' +
      '<path d="M0 8C9 0 15 5 20 6 27 0 34 4 40 8"/>' +
      "</g></g></g>" +
      '<g transform="translate(1100 70)"><g class="grove-leaf"><g class="grove-leaf-idle"><path fill="#2a2622" opacity="0.26" d="M0 0c4 6 5 12 0 18-5-6-4-12 0-18z"/></g></g></g>' +
      '<g transform="translate(1260 150)"><g class="grove-leaf"><g class="grove-leaf-idle"><path fill="#2a2622" opacity="0.22" d="M0 0c5 7 6 14 0 20-6-6-5-13 0-20z"/></g></g></g>' +
      '<g transform="translate(960 48)"><g class="grove-leaf"><g class="grove-leaf-idle"><path fill="#2a2622" opacity="0.18" d="M0 0c3 5 4 10 0 15-4-5-3-10 0-15z"/></g></g></g>' +
      '<g transform="translate(1360 280)"><g class="grove-leaf"><g class="grove-leaf-idle"><path fill="#2a2622" opacity="0.22" d="M0 0c4 6 4 13 0 18-4-5-4-12 0-18z"/></g></g></g>' +
      '<g transform="translate(1188 40)"><g class="grove-leaf"><g class="grove-leaf-idle"><path fill="#2a2622" opacity="0.16" d="M0 0c3 4 3 9 0 13-3-4-3-9 0-13z"/></g></g></g>' +
      "</svg>";
    var veilNode = veil();
    if (veilNode && veilNode.parentNode) veilNode.parentNode.insertBefore(grove, veilNode);
    else document.body.appendChild(grove);
  }

  function scrub(target, vars, amount) {
    vars.ease = "none";
    vars.scrollTrigger = {
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      scrub: amount,
    };
    gsap.fromTo(target, { y: 0, x: 0, rotation: 0 }, vars);
  }

  function bindGrove() {
    if (reduce || !window.gsap || !window.ScrollTrigger || !document.querySelector(".grove")) return;
    if (!groveIdle) {
      groveIdle = true;
      gsap.to(".grove-bird-idle", {
        y: -8,
        duration: 2.8,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        stagger: 0.4,
      });
      gsap.to(".grove-leaf-idle", {
        rotation: 10,
        duration: 4.2,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        stagger: 0.25,
        transformOrigin: "50% 0%",
      });
    }
    scrub(".grove-far", { y: -48 }, 0.9);
    scrub(".grove-mid", { y: -120, rotation: -1.4 }, 0.55);
    scrub(".grove-branch", { y: -70, rotation: 2.4 }, 0.35);
    scrub(".grove-bird", { y: -36, x: 26 }, 0.25);
    scrub(".grove-leaf", { y: 80, x: -18, rotation: 16 }, 0.2);
    var work = document.querySelector("#work");
    var quiet = window.matchMedia("(max-width: 720px)").matches;
    gsap.fromTo(
      ".grove",
      { opacity: quiet ? 0.5 : 1 },
      {
        opacity: quiet ? 0.22 : 0.34,
        ease: "none",
        scrollTrigger: work
          ? { trigger: work, start: "top 80%", end: "top 20%", scrub: 0.4 }
          : { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.6 },
      }
    );
  }

  function showStatic() {
    document.documentElement.classList.remove("motion");
    document.querySelectorAll(".reveal, .piece").forEach(function (el) {
      el.style.opacity = "";
      el.style.visibility = "";
      el.style.transform = "";
      el.classList.add("is-in");
    });
  }

  function play(batch, from, to) {
    batch.forEach(function (el) {
      el.setAttribute("data-revealed", "1");
    });
    gsap.fromTo(batch, from, to);
  }

  function bindScroll() {
    if (reduce || !window.gsap || !window.ScrollTrigger) {
      showStatic();
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.getAll().forEach(function (trigger) {
      trigger.kill();
    });

    var pieces = Array.prototype.filter.call(document.querySelectorAll(".piece"), function (piece) {
      return !piece.hidden && piece.getAttribute("data-revealed") !== "1";
    });
    var reveals = Array.prototype.filter.call(
      document.querySelectorAll(".reveal:not(.piece)"),
      function (el) {
        return el.getAttribute("data-revealed") !== "1";
      }
    );

    if (pieces.length) {
      ScrollTrigger.batch(pieces, {
        start: "top 86%",
        once: true,
        onEnter: function (batch) {
          play(
            batch,
            { autoAlpha: 0, y: 56, scale: 0.98 },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              duration: 0.8,
              stagger: 0.12,
              ease: "power3.out",
              overwrite: "auto",
            }
          );
        },
      });
    }
    if (reveals.length) {
      ScrollTrigger.batch(reveals, {
        start: "top 90%",
        once: true,
        onEnter: function (batch) {
          play(
            batch,
            { autoAlpha: 0, y: 28 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.7,
              stagger: 0.08,
              ease: "power3.out",
              overwrite: "auto",
            }
          );
        },
      });
    }

    document.querySelectorAll("img").forEach(function (img) {
      if (img.getAttribute("data-st") === "1") return;
      img.setAttribute("data-st", "1");
      if (!img.complete) {
        img.addEventListener("load", scheduleRefresh, { once: true });
      }
    });
    bindGrove();
    ScrollTrigger.refresh();
  }

  var refreshTimer = 0;
  function scheduleRefresh() {
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(function () {
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    }, 120);
  }

  function redirectLegacyHash() {
    var path = location.pathname;
    if (path !== "/" && path !== "/index.html") return;
    if (!location.hash) return;
    var id = decodeURIComponent(location.hash.replace(/^#/, ""));
    var next = storyRoutes[id];
    if (next) location.replace(next);
  }

  function scrollToHash() {
    if (!location.hash) return;
    var id = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (!id || storyRoutes[id]) return;
    var target = document.getElementById(id);
    if (target) target.scrollIntoView();
  }

  function initPage() {
    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());
    var main = document.querySelector("main");
    if (main && !main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    redirectLegacyHash();
    syncNav();
    bindNav();
    bindFilters();
    bindScroll();
    scrollToHash();
  }

  function syncMeta(html) {
    if (!html) return;
    var doc = new DOMParser().parseFromString(html, "text/html");
    if (doc.title) document.title = doc.title;
    var nextDesc = doc.querySelector('meta[name="description"]');
    var desc = document.querySelector('meta[name="description"]');
    if (nextDesc && desc) desc.setAttribute("content", nextDesc.getAttribute("content") || "");
    var nextCanon = doc.querySelector('link[rel="canonical"]');
    var canon = document.querySelector('link[rel="canonical"]');
    if (nextCanon && canon) canon.setAttribute("href", nextCanon.getAttribute("href") || "");
  }

  function washLeave() {
    var cover = veil();
    document.documentElement.classList.add("is-transitioning");
    closeNav();
    if (!cover) return Promise.resolve();
    gsap.killTweensOf(cover);
    gsap.set(cover, { transformOrigin: "top center", scaleY: 0 });
    return gsap.to(cover, { scaleY: 1, duration: 0.32, ease: "power2.inOut" });
  }

  function washEnter() {
    var cover = veil();
    if (!cover) {
      document.documentElement.classList.remove("is-transitioning");
      return Promise.resolve();
    }
    gsap.set(cover, { transformOrigin: "bottom center" });
    return gsap.to(cover, {
      scaleY: 0,
      duration: 0.34,
      ease: "power2.inOut",
      onComplete: function () {
        document.documentElement.classList.remove("is-transitioning");
      },
    });
  }

  function blockBarba(el) {
    var anchor = el && el.closest ? el.closest("a") : el;
    if (!anchor || anchor.tagName !== "A") return false;
    if (anchor.hasAttribute("data-barba-prevent") || anchor.hasAttribute("download")) return true;
    if (anchor.target && anchor.target !== "_self") return true;
    var href = anchor.getAttribute("href") || "";
    if (!href || href.charAt(0) === "#") return true;
    if (/^(mailto:|tel:)/i.test(href)) return true;
    var url;
    try {
      url = new URL(anchor.href, location.href);
    } catch (error) {
      return true;
    }
    if (url.origin !== location.origin) return true;
    if (/\.pdf$/i.test(url.pathname)) return true;
    if (url.pathname === location.pathname && url.search === location.search) return true;
    return false;
  }

  function boot() {
    if (booted) return;
    booted = true;
    ensureGrove();
    if (reduce || !window.gsap || !window.barba) {
      initPage();
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    if (window.ScrollTrigger) {
      barba.hooks.beforeLeave(function () {
        ScrollTrigger.getAll().forEach(function (trigger) {
          trigger.kill();
        });
      });
    }
    barba.hooks.beforeEnter(function (data) {
      syncMeta(data.next && data.next.html);
      window.scrollTo(0, 0);
    });
    try {
      barba.init({
        preventRunning: true,
        timeout: 8000,
        cacheFirstPage: true,
        prevent: function (data) {
          return blockBarba(data.el);
        },
        transitions: [
          {
            name: "wash",
            once: function () {
              initPage();
            },
            leave: function () {
              return washLeave();
            },
            // The next page is inserted below the current one. Measuring it
            // here leaves the new pieces invisible until a later refresh.
            enter: function () {
              return Promise.resolve();
            },
          },
        ],
      });
      barba.hooks.after(function () {
        initPage();
        return washEnter();
      });
    } catch (error) {
      initPage();
    }
    barba.hooks.afterEnter(function (data) {
      if (!data.current || !data.current.container) return;
      var main = document.getElementById("content");
      if (main) main.focus({ preventScroll: true });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
