import * as THREE from "three";

// Light studio field. The helix is original geometry, not an imported model.
const HERO = {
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
};

// Hero mount lays the helix open for the name. Later poses ease tilt toward zero
// so the same helix stands up as a column. Scroll still writes yaw on top of that.
const IDLE_RATE = 0.045;

class HelixCurve extends THREE.Curve {
  constructor(phase, radius, height, turns, bow) {
    super();
    this.phase = phase;
    this.radius = radius;
    this.height = height;
    this.turns = turns;
    this.bow = bow;
  }

  getPoint(t, optionalTarget = new THREE.Vector3()) {
    const angle = t * this.turns * Math.PI * 2 + this.phase;
    const y = (t - 0.5) * this.height;
    const bow = Math.sin(t * Math.PI) * this.bow;
    return optionalTarget.set(
      Math.cos(angle) * this.radius + bow,
      y,
      Math.sin(angle) * this.radius
    );
  }
}

function buildHelix(mobile) {
  const radius = 1.68;
  const height = 9.4;
  const turns = 1.28;
  const bow = 0.18;
  const strandA = new HelixCurve(0, radius, height, turns, bow);
  const strandB = new HelixCurve(Math.PI, radius, height, turns, bow);
  const material = new THREE.MeshStandardMaterial({
    color: 0xf1f1f4,
    roughness: 0.64,
    metalness: 0,
  });
  const tubular = mobile ? 64 : 128;
  const radial = mobile ? 8 : 10;
  const tubeRadius = 0.36;
  const group = new THREE.Group();
  group.add(
    new THREE.Mesh(new THREE.TubeGeometry(strandA, tubular, tubeRadius, radial, false), material),
    new THREE.Mesh(new THREE.TubeGeometry(strandB, tubular, tubeRadius, radial, false), material)
  );

  const step = mobile ? 0.09 : 0.058;
  const rung = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.09, 0.09, 1, mobile ? 6 : 8, 1, false),
    material,
    32
  );
  const up = new THREE.Vector3(0, 1, 0);
  const mid = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const pointA = new THREE.Vector3();
  const pointB = new THREE.Vector3();
  let count = 0;
  for (let t = 0.08; t <= 0.92 && count < 32; t += step) {
    strandA.getPoint(t, pointA);
    strandB.getPoint(t, pointB);
    mid.addVectors(pointA, pointB).multiplyScalar(0.5);
    dir.subVectors(pointB, pointA);
    const length = dir.length();
    if (length < 0.001) continue;
    dir.multiplyScalar(1 / length);
    quat.setFromUnitVectors(up, dir);
    scale.set(1, length, 1);
    matrix.compose(mid, quat, scale);
    rung.setMatrixAt(count, matrix);
    count += 1;
  }
  rung.count = count;
  rung.instanceMatrix.needsUpdate = true;
  group.add(rung);
  group.scale.setScalar(mobile ? 0.72 : 1);
  return group;
}

function readPose(pose, bag) {
  bag.cam.set(...pose.cam);
  bag.look.set(...pose.look);
  bag.sculpture.set(...pose.sculpture);
  bag.emissive = pose.emissive;
  bag.yaw = pose.spin;
  bag.scale = pose.scale == null ? 1 : pose.scale;
  bag.tiltX = pose.tiltX == null ? 0.1 : pose.tiltX;
  bag.tiltZ = pose.tiltZ == null ? 0.58 : pose.tiltZ;
}

export function createScene(canvas, options) {
  const mobile = options.mobile;
  const reduced = options.reduced;
  const look = new THREE.Vector3();
  const keyBase = new THREE.Vector3(5.2, 6.1, 4.2);
  const keyOffset = new THREE.Vector3();
  const pointer = { x: 0, y: 0 };
  const smoothPointer = { x: 0, y: 0 };
  const target = {
    cam: new THREE.Vector3(...HERO.cam),
    look: new THREE.Vector3(...HERO.look),
    sculpture: new THREE.Vector3(...HERO.sculpture),
    emissive: HERO.emissive,
    yaw: HERO.spin,
    scale: HERO.scale,
    tiltX: HERO.tiltX,
    tiltZ: HERO.tiltZ,
  };
  const current = {
    cam: target.cam.clone(),
    look: target.look.clone(),
    sculpture: target.sculpture.clone(),
    emissive: target.emissive,
    yaw: target.yaw,
    scale: target.scale,
    tiltX: target.tiltX,
    tiltZ: target.tiltZ,
  };

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: !mobile,
    powerPreference: mobile ? "low-power" : "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.setClearColor(0xe8e8eb, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe8e8eb);
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 80);
  camera.position.copy(current.cam);
  // Camera local forward is −z. The hero camera sits on +z and looks toward −z,
  // so world +x reads as screen-right and the opening of the helix can hold the type.
  camera.lookAt(current.look);

  const hemi = new THREE.HemisphereLight(0xffffff, 0xd4d4da, 0.62);
  const key = new THREE.DirectionalLight(0xfffaf6, HERO.emissive);
  key.position.copy(keyBase);
  const fill = new THREE.DirectionalLight(0xf4f7fb, 0.55);
  fill.position.set(-6, 1.6, 4);
  const rim = new THREE.DirectionalLight(0xffffff, 0.38);
  rim.position.set(-0.6, 3.4, -5);
  scene.add(hemi, key, fill, rim);

  const rig = buildHelix(mobile);
  const baseScale = rig.scale.x;
  scene.add(rig);

  let running = true;
  let idle = 0;
  const clock = new THREE.Clock();

  function resize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (reduced) present();
  }

  function present() {
    // Narrow viewports keep the same upright pose, drawn closer to center so the column stays in frame.
    const placeX = mobile ? current.sculpture.x * 0.48 : current.sculpture.x;
    rig.position.set(placeX, current.sculpture.y, current.sculpture.z);
    rig.scale.setScalar(baseScale * current.scale);
    rig.rotation.set(
      current.tiltX + smoothPointer.y * 0.03,
      current.yaw + idle + smoothPointer.x * 0.035,
      current.tiltZ
    );
    keyOffset.set(smoothPointer.x * 0.25, smoothPointer.y * 0.15, 0);
    key.position.copy(keyBase).add(keyOffset);
    key.intensity = current.emissive;
    camera.position.copy(current.cam);
    look.copy(current.look);
    camera.lookAt(look);
    renderer.render(scene, camera);
  }

  function frame() {
    const dt = Math.min(clock.getDelta(), 1 / 30);
    const glide = 1 - Math.exp(-5.2 * dt);
    current.cam.lerp(target.cam, glide);
    current.look.lerp(target.look, glide);
    current.sculpture.lerp(target.sculpture, glide);
    current.emissive += (target.emissive - current.emissive) * glide;
    current.yaw += (target.yaw - current.yaw) * glide;
    current.scale += (target.scale - current.scale) * glide;
    current.tiltX += (target.tiltX - current.tiltX) * glide;
    current.tiltZ += (target.tiltZ - current.tiltZ) * glide;
    smoothPointer.x += (pointer.x - smoothPointer.x) * glide;
    smoothPointer.y += (pointer.y - smoothPointer.y) * glide;
    if (!reduced) idle += dt * IDLE_RATE;
    present();
  }

  function apply(next) {
    readPose(next, target);
    if (!reduced) return;
    readPose(next, current);
    present();
  }

  function setRunning(next) {
    if (next && !running) {
      running = true;
      clock.getDelta();
      if (!reduced) renderer.setAnimationLoop(frame);
      else present();
      return;
    }
    running = next;
    if (!next) renderer.setAnimationLoop(null);
  }

  resize();
  apply(HERO);
  if (!reduced) {
    clock.getDelta();
    renderer.setAnimationLoop(frame);
  }

  const direction = new THREE.Vector3();
  camera.getWorldDirection(direction);

  return {
    hero: HERO,
    resize,
    apply,
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    setRunning,
    // Independent of the pose table: a camera on +z must look toward −z.
    lookingForward() {
      camera.getWorldDirection(direction);
      return direction.z < 0 && camera.position.z > 0;
    },
  };
}
