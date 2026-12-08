const FINE = window.matchMedia("(pointer: fine)").matches;

function spotlight(event, card) {
  const rect = card.getBoundingClientRect();
  card.style.setProperty("--mouse-x", event.clientX - rect.left + "px");
  card.style.setProperty("--mouse-y", event.clientY - rect.top + "px");
}

export function bindMotion(reduced) {
  document.querySelectorAll(".bento-card, .piece, .film-card, .glass").forEach((card) => {
    if (card.getAttribute("data-spot") === "1") return;
    card.setAttribute("data-spot", "1");
    card.addEventListener("pointermove", (event) => spotlight(event, card));
  });

  if (reduced || !FINE) return;

  document.querySelectorAll(".bento-card, .piece").forEach((card) => {
    if (card.getAttribute("data-tilt") === "1") return;
    card.setAttribute("data-tilt", "1");
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = "rotateX(" + (-py * 3).toFixed(2) + "deg) rotateY(" + (px * 3).toFixed(2) + "deg)";
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  document.querySelectorAll(".button, .nav-cta").forEach((button) => {
    if (button.getAttribute("data-magnet") === "1") return;
    button.setAttribute("data-magnet", "1");
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - (rect.left + rect.width / 2);
      const y = event.clientY - (rect.top + rect.height / 2);
      button.style.transform = "translate(" + (x * 0.25).toFixed(1) + "px," + (y * 0.35).toFixed(1) + "px)";
    });
    button.addEventListener("pointerleave", () => {
      button.style.transform = "";
    });
  });
}

function homeRoot() {
  return document.querySelector('[data-barba-namespace="home"]');
}

function scrubIn(id, trigger, nodes, options) {
  const list = Array.prototype.slice.call(nodes || []).filter(Boolean);
  if (!list.length || !trigger) return;
  const distance = options.y == null ? 16 : options.y;
  window.gsap.timeline({
    defaults: { ease: "none", duration: 0.5 },
    scrollTrigger: {
      id: id,
      trigger: trigger,
      start: options.start || "top 84%",
      end: options.end || "top 50%",
      scrub: 0.6,
    },
  }).fromTo(
    list,
    { opacity: 0, y: distance },
    { opacity: 1, y: 0, stagger: options.stagger == null ? 0.16 : options.stagger },
    0
  );
}

// Opening plays once. The person, portrait, and principles then follow the scroll
// that already turns the helix. Copy is the existing lines; nothing new is added.
export function bindNarrative(reduced) {
  const root = homeRoot();
  if (!root || reduced || !window.gsap || !window.ScrollTrigger) return;

  const hero = root.querySelector(".hero");
  const opening = hero ? hero.querySelectorAll(".narrative") : [];
  if (opening.length) {
    window.gsap.fromTo(
      opening,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.95,
        stagger: 0.12,
        ease: "power3.out",
        delay: 0.08,
        scrollTrigger: {
          id: "studio-narrative-open",
          trigger: hero,
          start: "top 92%",
          once: true,
        },
      }
    );
  }

  const person = root.querySelector("#capabilities .chapter-head");
  scrubIn("studio-narrative-person", person, person ? [person] : [], {
    start: "top 86%",
    end: "top 64%",
    y: 14,
    stagger: 0,
  });

  const portrait = root.querySelector(".portrait-reveal");
  scrubIn("studio-narrative-portrait", portrait, portrait ? [portrait] : [], {
    start: "top 80%",
    end: "top 42%",
    y: 28,
    stagger: 0,
  });

  const bio = root.querySelectorAll(".about-copy .bio-line");
  scrubIn("studio-narrative-bio", bio[0], bio, {
    start: "top 78%",
    end: "top 48%",
    y: 14,
    stagger: 0.2,
  });

  const cards = root.querySelectorAll(".bento .principle");
  if (cards.length) {
    const copies = [];
    Array.prototype.forEach.call(cards, (card) => {
      const copy = card.querySelector(".principle-copy");
      if (copy) copies.push(copy);
    });
    const principles = window.gsap.timeline({
      defaults: { ease: "none", duration: 0.45 },
      scrollTrigger: {
        id: "studio-narrative-principles",
        trigger: root.querySelector(".bento"),
        start: "top 70%",
        end: "top 38%",
        scrub: 0.65,
      },
    });
    principles.fromTo(cards, { opacity: 0 }, { opacity: 1, stagger: 0.2 }, 0);
    if (copies.length) principles.fromTo(copies, { y: 12 }, { y: 0, stagger: 0.2 }, 0);
  }

  const approach = root.querySelectorAll("#approach .narrative");
  scrubIn("studio-narrative-approach", root.querySelector("#approach"), approach, {
    start: "top 78%",
    end: "top 42%",
    y: 16,
    stagger: 0.18,
  });
}

export function bindMasks(reduced) {
  if (reduced || !window.gsap) {
    document.querySelectorAll(".mask-line").forEach((line) => {
      line.style.transform = "none";
    });
    return;
  }
  document.querySelectorAll(".mask-line").forEach((line, index) => {
    if (line.closest(".hero")) return;
    if (line.getAttribute("data-mask") === "1") return;
    line.setAttribute("data-mask", "1");
    const rect = line.getBoundingClientRect();
    const visible = rect.top < window.innerHeight * 0.92;
    const tween = {
      yPercent: 0,
      autoAlpha: 1,
      duration: 0.9,
      delay: index * 0.08,
      ease: "power3.out",
    };
    if (!visible) {
      tween.scrollTrigger = {
        id: "studio-mask-" + index,
        trigger: line,
        start: "top 88%",
        once: true,
      };
    }
    window.gsap.fromTo(line, { yPercent: 100, autoAlpha: 0 }, tween);
  });
}
