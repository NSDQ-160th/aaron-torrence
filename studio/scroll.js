// spin is absolute yaw in radians. It only increases, so the helix never reverses as you scroll down.
// tiltX and tiltZ are the mount. They ease toward zero so the helix stands up beside Approach.
// sculpture.y is the vertical travel. scale is a small recession, multiplied by the mobile base scale.
const POSES = {
  hero: {
    cam: [0.04, 0.02, 6.7],
    look: [0.02, -0.08, 0],
    sculpture: [0.12, 1.05, 0],
    distort: 0,
    emissive: 1.45,
    spin: 0,
    scale: 1,
    tiltX: 0.1,
    tiltZ: 0.58,
    center: [0.91, 0.91, 0.914],
    edge: [0.855, 0.855, 0.864],
  },
  capabilities: {
    cam: [0.1, 0.42, 6.6],
    look: [0.22, 0.12, 0],
    sculpture: [0.28, 0.18, 0],
    distort: 0,
    emissive: 1.4,
    spin: 0.7,
    scale: 0.97,
    tiltX: 0.09,
    tiltZ: 0.5,
    center: [0.91, 0.91, 0.914],
    edge: [0.855, 0.855, 0.864],
  },
  work: {
    cam: [0.16, 0.12, 7.3],
    look: [0.52, -0.04, 0],
    sculpture: [1.52, 0.05, 0],
    distort: 0,
    emissive: 1.32,
    spin: 1.5,
    scale: 0.86,
    tiltX: 0.04,
    tiltZ: 0.16,
    center: [0.91, 0.91, 0.914],
    edge: [0.855, 0.855, 0.864],
  },
  // Home only. The cards cover the helix, so this pose parks a strand in the center gutter.
  gutter: {
    cam: [0.08, 0.06, 7.1],
    look: [0.46, 0, 0],
    sculpture: [0.72, 0.02, 0],
    distort: 0,
    emissive: 1.36,
    spin: 1.85,
    scale: 0.94,
    tiltX: 0.02,
    tiltZ: 0.06,
    center: [0.91, 0.91, 0.914],
    edge: [0.855, 0.855, 0.864],
  },
  approach: {
    cam: [0.04, 0.16, 6.85],
    look: [0.12, 0.08, 0],
    sculpture: [2.05, 0.42, 0],
    distort: 0,
    emissive: 1.4,
    spin: 2.25,
    scale: 1.04,
    tiltX: 0.012,
    tiltZ: 0.02,
    center: [0.91, 0.91, 0.914],
    edge: [0.855, 0.855, 0.864],
  },
  contact: {
    cam: [0.06, 0.08, 6.6],
    look: [0.28, 0.04, 0],
    sculpture: [1.65, 0.22, 0],
    distort: 0,
    emissive: 1.48,
    spin: 2.95,
    scale: 0.96,
    tiltX: 0.02,
    tiltZ: 0.06,
    center: [0.91, 0.91, 0.914],
    edge: [0.855, 0.855, 0.864],
  },
};

// One path. Overlapping section triggers used to write the camera in the same frame.
const KEYS = [
  [0, POSES.hero],
  [0.2, POSES.capabilities],
  [0.36, POSES.work],
  [0.46, POSES.gutter],
  [0.62, POSES.gutter],
  [0.74, POSES.approach],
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
    scale: channel(from.scale, to.scale),
    tiltX: channel(from.tiltX, to.tiltX),
    tiltZ: channel(from.tiltZ, to.tiltZ),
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
