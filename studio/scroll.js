const POSES = {
  hero: {
    cam: [0.05, 0.02, 5.8],
    look: [0.55, 0.12, 0],
    sculpture: [0.62, 0.08, 0],
    distort: 0.15,
    emissive: 1.25,
    spin: 1,
    center: [0.91, 0.91, 0.914],
    edge: [0.855, 0.855, 0.864],
  },
  capabilities: {
    cam: [0.35, 1.35, 5.5],
    look: [0.35, 0.85, 0],
    sculpture: [0.35, 0.15, 0],
    distort: 0.7,
    emissive: 1.15,
    spin: 0.85,
    center: [0.902, 0.906, 0.912],
    edge: [0.848, 0.85, 0.86],
  },
  work: {
    cam: [0.1, 0.15, 7.8],
    look: [2.15, 0.05, 0],
    sculpture: [3.45, -0.15, 0],
    distort: -0.15,
    emissive: 1.1,
    spin: 0.6,
    center: [0.906, 0.906, 0.91],
    edge: [0.85, 0.85, 0.858],
  },
  approach: {
    cam: [0.45, -1.45, 6.4],
    look: [0.25, -0.35, 0],
    sculpture: [0.15, -0.25, 0],
    distort: 1.05,
    emissive: 1.2,
    spin: 0.9,
    center: [0.908, 0.902, 0.9],
    edge: [0.85, 0.846, 0.848],
  },
  contact: {
    cam: [0.05, 0.1, 5.1],
    look: [0.45, 0.02, 0],
    sculpture: [1.85, 0, 0],
    distort: 0.35,
    emissive: 1.3,
    spin: 0.45,
    center: [0.918, 0.912, 0.908],
    edge: [0.862, 0.854, 0.85],
  },
};

const HOME = [
  ["#top", "hero", "capabilities"],
  ["#capabilities", "capabilities", "work"],
  ["#work", "work", "approach"],
  ["#approach", "approach", "contact"],
  ["#contact", "contact", "contact"],
];

function mix(from, to, t) {
  const channel = (a, b) => a + (b - a) * t;
  const vec = (a, b) => a.map((value, index) => channel(value, b[index]));
  return {
    cam: vec(from.cam, to.cam),
    look: vec(from.look, to.look),
    sculpture: vec(from.sculpture, to.sculpture),
    distort: channel(from.distort, to.distort),
    emissive: channel(from.emissive, to.emissive),
    spin: channel(from.spin, to.spin),
    center: vec(from.center, to.center),
    edge: vec(from.edge, to.edge),
  };
}

function killStudioTriggers() {
  if (!window.ScrollTrigger) return;
  window.ScrollTrigger.getAll().forEach((trigger) => {
    if (trigger.vars && String(trigger.vars.id || "").indexOf("studio-") === 0) trigger.kill();
  });
}

export function bindScroll(scene, reduced) {
  killStudioTriggers();
  const namespace = document.querySelector("[data-barba-namespace]");
  const name = namespace ? namespace.getAttribute("data-barba-namespace") : "";
  if (name === "record") {
    scene.setRunning(false);
    document.documentElement.classList.add("is-record");
    return;
  }
  document.documentElement.classList.remove("is-record");
  scene.setRunning(true);

  if (name !== "home" || reduced || !window.ScrollTrigger) {
    const pose =
      name === "about" ? POSES.capabilities :
      name === "contact" ? POSES.contact :
      name === "work" || name === "story" ? POSES.work :
      POSES.hero;
    scene.apply(pose);
    return;
  }

  scene.apply(POSES.hero);
  HOME.forEach(([selector, fromName, toName]) => {
    const trigger = document.querySelector(selector);
    if (!trigger) return;
    window.ScrollTrigger.create({
      id: "studio-" + selector.slice(1),
      trigger,
      start: "top center",
      end: "bottom center",
      scrub: reduced ? false : 0.7,
      onUpdate: (self) => {
        scene.apply(mix(POSES[fromName], POSES[toName], self.progress));
      },
    });
  });
}
