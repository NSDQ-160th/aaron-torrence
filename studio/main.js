import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { createScene } from "./scene.js";
import { bindScroll } from "./scroll.js";
import { bindMasks, bindMotion, bindNarrative } from "./motion.js";

gsap.registerPlugin(ScrollTrigger);
window.gsap = gsap;
window.ScrollTrigger = ScrollTrigger;

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = window.matchMedia("(pointer: fine)").matches;
const mobile = window.matchMedia("(max-width: 767px)").matches;
const lines = ["Compiling shaders", "Initializing lighting", "Entering the studio"];

function canWebGL() {
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2") || probe.getContext("webgl"));
  } catch (error) {
    return false;
  }
}

function preloader() {
  if (reduced) return;
  let seen = false;
  try {
    seen = sessionStorage.getItem("studio-entered") === "1";
  } catch (error) {
    seen = false;
  }
  if (seen) return;
  const overlay = document.createElement("div");
  overlay.className = "preloader";
  overlay.setAttribute("role", "status");
  overlay.innerHTML = '<p class="preloader-status"></p>';
  document.body.appendChild(overlay);
  const status = overlay.querySelector(".preloader-status");
  let step = 0;
  status.textContent = lines[0];
  const timer = window.setInterval(() => {
    step += 1;
    if (step < lines.length) status.textContent = lines[step];
  }, 450);
  window.setTimeout(() => {
    window.clearInterval(timer);
    overlay.classList.add("is-done");
    try {
      sessionStorage.setItem("studio-entered", "1");
    } catch (error) {
      /* private mode */
    }
    window.setTimeout(() => overlay.remove(), 700);
  }, 1400);
}

function boot() {
  preloader();
  if (!canWebGL()) {
    document.documentElement.classList.add("no-webgl");
    bindMotion(reduced);
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.className = "studio-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, document.body.firstChild);
  let scene;
  try {
    scene = createScene(canvas, { mobile, reduced });
  } catch (error) {
    canvas.remove();
    document.documentElement.classList.add("no-webgl");
    bindMotion(reduced);
    return;
  }
  if (!scene.lookingForward()) {
    console.warn("studio camera is not looking down -z");
  }

  let lenis = null;
  if (!reduced && fine) {
    lenis = new Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.9, syncTouch: false });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  if (fine && !reduced) {
    window.addEventListener(
      "pointermove",
      (event) => {
        const x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        const y = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
        scene.setPointer(x, -y);
      },
      { passive: true }
    );
  }

  window.addEventListener("resize", () => scene.resize());
  document.addEventListener("visibilitychange", () => {
    const record = document.documentElement.classList.contains("is-record");
    scene.setRunning(!document.hidden && !record);
  });
  canvas.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault();
      scene.setRunning(false);
    },
    false
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      scene.resize();
      scene.setRunning(!document.documentElement.classList.contains("is-record"));
    },
    false
  );

  window.studio = {
    sync() {
      bindScroll(scene, reduced);
      bindMasks(reduced);
      bindNarrative(reduced);
      bindMotion(reduced);
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    },
    scrollTop() {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
    },
  };
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
