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

export function bindMasks(reduced) {
  if (reduced || !window.gsap) {
    document.querySelectorAll(".mask-line").forEach((line) => {
      line.style.transform = "none";
    });
    return;
  }
  document.querySelectorAll(".mask-line").forEach((line, index) => {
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
