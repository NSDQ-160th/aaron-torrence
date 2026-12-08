import * as THREE from "three";
import { backdropFragment, backdropVertex } from "./shaders.js";

// Light studio field. The helix is original geometry, not an imported model.
const HERO = {
  cam: [0.05, 0.02, 5.8],
  look: [0.55, 0.12, 0],
  sculpture: [0.62, 0.08, 0],
  distort: 0.15,
  emissive: 1.25,
  spin: 1,
  center: [0.91, 0.91, 0.914],
  edge: [0.855, 0.855, 0.864],
};

const MOUNT_X = 0.08;
const MOUNT_Z = 0.72;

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
  const radius = 1.55;
  const height = 8.4;
  const turns = 1.45;
  const bow = 0.35;
  const strandA = new HelixCurve(0, radius, height, turns, bow);
  const strandB = new HelixCurve(Math.PI, radius, height, turns, bow);
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xe7e7ea,
    roughness: 0.74,
    metalness: 0,
    clearcoat: 0.04,
    clearcoatRoughness: 0.85,
    sheen: 0.25,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(0xffffff),
  });
  const tubular = mobile ? 72 : 168;
  const radial = mobile ? 8 : 12;
  const tubeRadius = 0.34;
  const group = new THREE.Group();
  group.add(
    new THREE.Mesh(new THREE.TubeGeometry(strandA, tubular, tubeRadius, radial, false), material),
    new THREE.Mesh(new THREE.TubeGeometry(strandB, tubular, tubeRadius, radial, false), material)
  );

  const step = mobile ? 0.072 : 0.042;
  const rung = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.085, 0.085, 1, mobile ? 6 : 8, 1, false),
    material,
    48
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
  for (let t = 0.07; t <= 0.93 && count < 48; t += step) {
    strandA.getPoint(t, pointA);
    strandB.getPoint(t, pointB);
    mid.addVectors(pointA, pointB).multiplyScalar(0.5);
    dir.subVectors(pointB, pointA);
    const length = dir.length();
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
  group.scale.setScalar(mobile ? 0.76 : 1);
  return group;
}

export function createScene(canvas, options) {
  const mobile = options.mobile;
  const reduced = options.reduced;
  const look = new THREE.Vector3();
  const keyBase = new THREE.Vector3(4.2, 5.4, 3.6);
  const keyOffset = new THREE.Vector3();
  const pointer = { x: 0, y: 0 };
  const current = {
    cam: new THREE.Vector3(...HERO.cam),
    look: new THREE.Vector3(...HERO.look),
    sculpture: new THREE.Vector3(...HERO.sculpture),
    distort: HERO.distort,
    emissive: HERO.emissive,
    spin: HERO.spin,
    center: new THREE.Vector3(...HERO.center),
    edge: new THREE.Vector3(...HERO.edge),
  };

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: !mobile && (window.devicePixelRatio || 1) < 2,
    powerPreference: mobile ? "low-power" : "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.autoClear = false;
  renderer.setClearColor(0xe8e8eb, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
  camera.position.copy(current.cam);
  // Camera local forward is −z. The hero camera sits on +z and looks toward −z,
  // so world +x reads as screen-right and the helix can fill the right of the frame.
  camera.lookAt(current.look);

  const backdrop = new THREE.Scene();
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  ortho.position.z = 1;
  const backdropMaterial = new THREE.ShaderMaterial({
    vertexShader: backdropVertex,
    fragmentShader: backdropFragment,
    uniforms: {
      uCenter: { value: current.center.clone() },
      uEdge: { value: current.edge.clone() },
    },
    depthTest: false,
    depthWrite: false,
  });
  backdrop.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), backdropMaterial));

  const ambient = new THREE.AmbientLight(0xffffff, 0.28);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd0d0d6, 0.48);
  const key = new THREE.DirectionalLight(0xfff8f4, HERO.emissive);
  key.position.copy(keyBase);
  const fill = new THREE.DirectionalLight(0xf3f6fb, 0.42);
  fill.position.set(-5.2, 1.4, 3.4);
  const rim = new THREE.DirectionalLight(0xffffff, 0.32);
  rim.position.set(-1.2, 3.2, -4.6);
  scene.add(ambient, hemi, key, fill, rim);

  const rig = buildHelix(mobile);
  scene.add(rig);

  let running = true;
  let raf = 0;
  let elapsed = 0;
  let idle = 0;
  const clock = new THREE.Clock();

  function resize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function apply(next) {
    current.cam.set(...next.cam);
    current.look.set(...next.look);
    current.sculpture.set(...next.sculpture);
    current.distort = next.distort;
    current.emissive = next.emissive;
    current.spin = next.spin;
    current.center.set(...next.center);
    current.edge.set(...next.edge);
  }

  function frame() {
    if (!running) return;
    raf = window.requestAnimationFrame(frame);
    const delta = clock.getDelta();
    if (!reduced) {
      elapsed += delta;
      idle += delta * 0.045 * current.spin;
    }
    const bob = reduced ? 0 : Math.sin(elapsed * 0.55) * 0.035;
    const tilt = reduced ? 0 : 0.045;
    rig.position.set(current.sculpture.x, current.sculpture.y + bob, current.sculpture.z);
    rig.rotation.x = MOUNT_X + pointer.y * tilt;
    rig.rotation.z = MOUNT_Z;
    rig.rotation.y = idle + current.distort + pointer.x * tilt;
    keyOffset.set(pointer.x * 0.45, pointer.y * 0.25, 0);
    if (reduced) keyOffset.set(0, 0, 0);
    key.position.copy(keyBase).add(keyOffset);
    key.intensity = current.emissive;
    backdropMaterial.uniforms.uCenter.value.copy(current.center);
    backdropMaterial.uniforms.uEdge.value.copy(current.edge);
    camera.position.copy(current.cam);
    look.copy(current.look);
    camera.lookAt(look);
    renderer.clear();
    renderer.render(backdrop, ortho);
    renderer.clearDepth();
    renderer.render(scene, camera);
  }

  function setRunning(next) {
    if (next && !running) {
      running = true;
      clock.getDelta();
      raf = window.requestAnimationFrame(frame);
      return;
    }
    running = next;
    if (!next) window.cancelAnimationFrame(raf);
  }

  resize();
  apply(HERO);
  raf = window.requestAnimationFrame(frame);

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
