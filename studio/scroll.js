const POSES = {
  hero: {
    cam: [0.04, 0.02, 6.7],
    look: [0.02, -0.08, 0],
    sculpture: [0.02, 1.05, 0],
    distort: 0,
    emissive: 1.45,
    spin: 1,
    center: [0.91, 0.91, 0.914],
    edge: [0.855, 0.855, 0.864],
  },
  capabilities: {
    cam: [0.2, 1.15, 6.9],
    look: [0.35, 0.55, 0],
    sculpture: [0.45, 0.15, 0],
    distort: 0,
    emissive: 1.35,
    spin: 1,
    center: [0.91, 0.91, 0.914],
    edge: [0.855, 0.855, 0.864],
  },
  work: {
    cam: [0.12, 0.18, 8.8],
    look: [2.35, 0.08, 0],
    sculpture: [4.15, -0.05, 0],
    distort: 0,
    emissive: 1.3,
    spin: 1,
    center: [0.91, 0.91, 0.914],
    edge: [0.855, 0.855, 0.864],
  },
  approach: {
    cam: [0.22, -0.85, 7.4],
    look: [0.7, -0.15, 0],
    sculpture: [1.35, -0.15, 0],
    distort: 0,
    emissive: 1.4,
    spin: 1,
    center: [0.91, 0.91, 0.914],
    edge: [0.855, 0.855, 0.864],
  },
  contact: {
    cam: [0.1, 0.04, 6.6],
    look: [1.7, 0, 0],
    sculpture: [3.35, 0, 0],
    distort: 0,
    emissive: 1.5,
    spin: 1,
    center: [0.91, 0.91, 0.914],
    edge: [0.855, 0.855, 0.864],
  },
};

// One path. Overlapping section triggers used to write the camera in the same frame.
const KEYS = [
  [0, POSES.hero],
  [0.2, POSES.capabilities],
  [0.46, POSES.work],
  [0.72, POSES.approach],
  [1, POSES.contact],
];

function mix(from, to, t) {
  const shaped = t * t * (3 - 2 * t);
  const channel = (a, b) => a + (b - a) * shaped;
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

function sample(progress) {
  const t = Math.min(1, Math.max(0, progress));
  let index = 0;
  while (index < KEYS.length - 2 && t > KEYS[index + 1][0]) index += 1;
  const start = KEYS[index];
  const end = KEYS[index + 1];
  const span = end[0] - start[0] || 1;
  return mix(start[1], end[1], (t - start[0]) / span);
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
  window.ScrollTrigger.create({
    id: "studio-path",
    trigger: document.documentElement,
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    onUpdate: (self) => {
      scene.apply(sample(self.progress));
    },
  });
}
