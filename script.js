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
  }

  function syncNav() {
    var path = location.pathname;
    document.querySelectorAll(".nav-links a").forEach(function (anchor) {
      var href = anchor.getAttribute("href") || "";
      var onFilms = path.indexOf("/work/kairos-films") === 0;
      var on =
        (href === "/work/kairos-films/" && onFilms) ||
        (href === "/work/" && path.indexOf("/work") === 0 && !onFilms) ||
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

  function showStatic() {
    document.documentElement.classList.remove("motion");
    document.querySelectorAll(".reveal, .piece, .mask-line, .narrative").forEach(function (el) {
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

  function studioSync() {
    if (window.studio && window.studio.sync) window.studio.sync();
  }

  function bindScroll() {
    if (reduce || !window.gsap || !window.ScrollTrigger) {
      showStatic();
      studioSync();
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
        return el.getAttribute("data-revealed") !== "1" && el.getAttribute("data-narrative") !== "1";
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
      if (!img.complete) img.addEventListener("load", scheduleRefresh, { once: true });
    });
    bindStills();
    ScrollTrigger.refresh();
    studioSync();
  }

  function bindStills() {
    if (reduce || !window.gsap || !window.ScrollTrigger) return;
    if (!document.documentElement.classList.contains("motion")) return;
    document.querySelectorAll(".plate img, .story-hero > img, .pair img").forEach(function (img) {
      var plate = img.closest(".plate");
      if (plate && plate.classList.contains("plate-full")) return;
      if (img.closest(".piece[hidden]")) return;
      var hero = img.closest(".story-hero");
      if (hero && (hero.classList.contains("story-hero-full") || hero.classList.contains("story-hero-top"))) return;
      window.ScrollTrigger.create({
        trigger: img,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.4,
        onUpdate: function (self) {
          img.style.setProperty("--drift", (4 - self.progress * 8).toFixed(2));
        },
      });
    });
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
    if (!cover || reduce) return Promise.resolve();
    gsap.killTweensOf(cover);
    gsap.set(cover, { transformOrigin: "top center", scaleY: 0 });
    return gsap.to(cover, { scaleY: 1, duration: 0.32, ease: "power2.inOut" });
  }

  function washEnter() {
    var cover = veil();
    if (!cover || reduce) {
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
      if (window.studio && window.studio.scrollTop) window.studio.scrollTop();
      else window.scrollTo(0, 0);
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

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
