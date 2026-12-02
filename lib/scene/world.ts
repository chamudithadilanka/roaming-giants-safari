import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  Shared helpers                                                     */
/* ------------------------------------------------------------------ */

export const LAKE = { x: -38, z: -52, r: 20, level: -1.1 };
export const SUN_DIR = new THREE.Vector3(0.16, 0.115, -1).normalize();

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** smoothstep that also works with reversed edges */
export const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** Deterministic pseudo random so the world looks the same on every load */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function terrainHeight(x: number, z: number) {
  let y =
    Math.sin(x * 0.045) * Math.cos(z * 0.038) * 1.6 +
    Math.sin(x * 0.12 + z * 0.09) * 0.5 +
    Math.cos(z * 0.15 - x * 0.07) * 0.3;
  // rolling hills far away and to the sides
  const far = Math.max(0, -z - 75);
  y += far * 0.14 * (0.65 + 0.35 * Math.sin(x * 0.04));
  y += Math.max(0, Math.abs(x) - 85) * 0.18;
  // lake basin
  const d = Math.hypot(x - LAKE.x, z - LAKE.z);
  y -= smooth(LAKE.r + 8, LAKE.r - 6, d) * 4;
  return y;
}

const markShadow = (o: THREE.Object3D, cast = true, receive = false) => {
  o.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return o;
};

/* ------------------------------------------------------------------ */
/*  Sky                                                                */
/* ------------------------------------------------------------------ */

export function makeSky() {
  const uniforms = {
    sunDir: { value: SUN_DIR.clone() },
    top: { value: new THREE.Color("#1c2556") },
    mid: { value: new THREE.Color("#e3683f") },
    horizon: { value: new THREE.Color("#ffcf7d") },
    glow: { value: 1 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 sunDir, top, mid, horizon;
      uniform float glow;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = mix(horizon, mid, smoothstep(-0.02, 0.16, h));
        col = mix(col, top, smoothstep(0.12, 0.62, h));
        col = mix(col, horizon * 0.85, smoothstep(0.0, -0.25, h));
        float s = max(dot(d, normalize(sunDir)), 0.0);
        col += vec3(1.0, 0.55, 0.22) * pow(s, 5.0) * 0.6 * glow;
        col += vec3(1.0, 0.7, 0.35) * pow(s, 18.0) * 0.5 * glow;
        col += vec3(1.0, 0.82, 0.45) * pow(s, 48.0) * 0.9 * glow;
        float disk = smoothstep(0.9955, 0.9972, s);
        col = mix(col, vec3(1.0, 0.96, 0.78), disk);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), mat);
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

/* ------------------------------------------------------------------ */
/*  Terrain, water, mountains                                          */
/* ------------------------------------------------------------------ */

export function makeTerrain() {
  const geo = new THREE.PlaneGeometry(420, 420, 150, 150);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const lush = new THREE.Color("#6fa232");
  const dry = new THREE.Color("#b8a648");
  const deep = new THREE.Color("#4c7d26");
  const mud = new THREE.Color("#7a5a35");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = terrainHeight(x, z);
    pos.setY(i, y);
    const n = Math.sin(x * 0.21 + z * 0.13) * 0.5 + Math.sin(x * 0.05 - z * 0.31) * 0.5;
    c.copy(lush).lerp(dry, clamp01(0.35 + n * 0.45));
    c.lerp(deep, clamp01(-n) * 0.6);
    const lakeD = Math.hypot(x - LAKE.x, z - LAKE.z);
    c.lerp(mud, smooth(LAKE.r + 6, LAKE.r, lakeD) * 0.8);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

export function makeWater() {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(LAKE.r + 9, 64),
    new THREE.MeshStandardMaterial({
      color: "#f0a05e",
      emissive: "#ff7a2e",
      emissiveIntensity: 0.35,
      roughness: 0.08,
      metalness: 0.55,
      transparent: true,
      opacity: 0.94,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(LAKE.x, LAKE.level, LAKE.z);
  mesh.receiveShadow = true;
  return mesh;
}

export function makeMountains() {
  const g = new THREE.Group();
  const r = rng(7);
  const mat = new THREE.MeshStandardMaterial({ color: "#a0606a", flatShading: true, roughness: 1 });
  for (let i = 0; i < 22; i++) {
    const h = 10 + r() * 22;
    const m = new THREE.Mesh(new THREE.ConeGeometry(30 + r() * 45, h, 6 + Math.floor(r() * 3)), mat);
    m.position.set(-360 + i * 34 + r() * 20, h / 2 + 8, -240 - r() * 60);
    m.rotation.y = r() * Math.PI;
    g.add(m);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Vegetation                                                         */
/* ------------------------------------------------------------------ */

const trunkMat = new THREE.MeshStandardMaterial({ color: "#3b2a1d", flatShading: true, roughness: 1 });

export function makeAcacia(scale = 1, seed = 1) {
  const r = rng(seed);
  const g = new THREE.Group();
  const canopyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#3e6a24").offsetHSL((r() - 0.5) * 0.04, 0, (r() - 0.5) * 0.06),
    flatShading: true,
    roughness: 1,
  });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.4, 4.2, 6), trunkMat);
  trunk.position.y = 2.1;
  trunk.rotation.z = (r() - 0.5) * 0.15;
  g.add(trunk);
  const branches = 3 + Math.floor(r() * 2);
  for (let i = 0; i < branches; i++) {
    const a = (i / branches) * Math.PI * 2 + r();
    const len = 2.2 + r() * 1.4;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, len, 5), trunkMat);
    const tilt = 0.55 + r() * 0.35;
    b.position.set(Math.cos(a) * Math.sin(tilt) * len * 0.5, 4 + Math.cos(tilt) * len * 0.5, Math.sin(a) * Math.sin(tilt) * len * 0.5);
    b.lookAt(new THREE.Vector3(Math.cos(a) * 10, 4 + 10 / Math.tan(tilt), Math.sin(a) * 10));
    b.rotateX(Math.PI / 2);
    g.add(b);
  }
  // flat umbrella canopy made from squashed blobs
  const blobs = 7 + Math.floor(r() * 4);
  for (let i = 0; i < blobs; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * 3.2;
    const s = 1.6 + r() * 1.5;
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), canopyMat);
    m.scale.set(s * 1.4, s * 0.38, s * 1.4);
    m.position.set(Math.cos(a) * d, 5.6 + r() * 0.7, Math.sin(a) * d);
    g.add(m);
  }
  g.scale.setScalar(scale);
  return markShadow(g);
}

export function makeBush(seed: number) {
  const r = rng(seed);
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#46752a").offsetHSL((r() - 0.5) * 0.05, 0, (r() - 0.5) * 0.08),
    flatShading: true,
    roughness: 1,
  });
  const n = 2 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6 + r() * 0.7, 0), mat);
    m.position.set((r() - 0.5) * 2, 0.4 + r() * 0.5, (r() - 0.5) * 2);
    g.add(m);
  }
  return markShadow(g);
}

/** Thousands of swaying grass blades in one draw call */
export function makeGrass(count: number, timeUniform: { value: number }) {
  const geo = new THREE.ConeGeometry(0.055, 1, 3, 1, true);
  geo.translate(0, 0.5, 0);
  const mat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1, side: THREE.DoubleSide });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = timeUniform;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
         float ph = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.22;
         float sway = sin(uTime * 1.8 + ph) * 0.18 + sin(uTime * 3.1 + ph * 1.7) * 0.05;
         transformed.x += sway * position.y * position.y;
         transformed.z += sway * 0.5 * position.y * position.y;`,
      );
  };
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const r = rng(42);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const p = new THREE.Vector3();
  const col = new THREE.Color();
  const palette = ["#8fbf3f", "#a6c94c", "#c9bf5a", "#74a832", "#b3b548"].map((h) => new THREE.Color(h));
  let i = 0;
  while (i < count) {
    const x = (r() - 0.5) * 190;
    const z = -95 + r() * 150;
    if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 2) continue;
    const y = terrainHeight(x, z);
    p.set(x, y - 0.05, z);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * Math.PI);
    const h = 0.35 + r() * 0.95;
    s.set(1 + r(), h, 1 + r());
    m.compose(p, q, s);
    mesh.setMatrixAt(i, m);
    col.copy(palette[Math.floor(r() * palette.length)]).offsetHSL(0, 0, (r() - 0.5) * 0.08);
    mesh.setColorAt(i, col);
    i++;
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  return mesh;
}

export function makeClouds() {
  const g = new THREE.Group();
  const r = rng(99);
  const mat = new THREE.MeshBasicMaterial({ color: "#ffb48a", fog: false, transparent: true, opacity: 0.85 });
  const mat2 = new THREE.MeshBasicMaterial({ color: "#f08a7a", fog: false, transparent: true, opacity: 0.75 });
  for (let c = 0; c < 9; c++) {
    const cloud = new THREE.Group();
    const puffs = 4 + Math.floor(r() * 4);
    for (let i = 0; i < puffs; i++) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(6 + r() * 6, 1), r() > 0.5 ? mat : mat2);
      m.position.set(i * 8 + r() * 4, r() * 3, r() * 4);
      m.scale.y = 0.45;
      cloud.add(m);
    }
    cloud.position.set(-320 + c * 80 + r() * 40, 55 + r() * 45, -330 - r() * 80);
    g.add(cloud);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Elephant                                                           */
/* ------------------------------------------------------------------ */

export type Elephant = {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  head: THREE.Group;
  legs: THREE.Group[];
  trunk: THREE.Group[];
  ears: THREE.Group[];
  tail: THREE.Group;
  phase: number;
  offset: number;
  speed: number;
  grazing: boolean;
  scale: number;
};

const skin = new THREE.MeshStandardMaterial({ color: "#958781", flatShading: true, roughness: 0.95 });
const skinDark = new THREE.MeshStandardMaterial({ color: "#766862", flatShading: true, roughness: 1 });
const earSkin = new THREE.MeshStandardMaterial({ color: "#a08079", flatShading: true, roughness: 1, side: THREE.DoubleSide });
const ivory = new THREE.MeshStandardMaterial({ color: "#f3ead6", roughness: 0.4 });
const eyeMat = new THREE.MeshBasicMaterial({ color: "#120d0a" });
const blob = new THREE.SphereGeometry(1, 12, 9);

const part = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D) => {
  const m = new THREE.Mesh(geo, mat);
  parent.add(m);
  return m;
};

export function makeElephant(opts: { tusks?: boolean; scale?: number; grazing?: boolean; speed?: number; seed?: number } = {}) {
  const { tusks = false, scale = 1, grazing = false, speed = 1.1, seed = 1 } = opts;
  const r = rng(seed);
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  // body: barrel + arched back + rump (Asian elephants have a domed back)
  part(blob, skin, bodyPivot).scale.set(1.75, 1.22, 1.05);
  bodyPivot.children[0].position.set(0, 2.25, 0);
  const hump = part(blob, skin, bodyPivot);
  hump.scale.set(1.05, 0.8, 0.86);
  hump.position.set(0.25, 2.9, 0);
  const rump = part(blob, skin, bodyPivot);
  rump.scale.set(0.95, 1.05, 0.98);
  rump.position.set(-1.15, 2.2, 0);

  // head
  const head = new THREE.Group();
  head.position.set(1.6, 2.75, 0);
  bodyPivot.add(head);
  const skull = part(blob, skin, head);
  skull.scale.set(0.78, 0.88, 0.74);
  skull.position.set(0.3, 0.05, 0);
  for (const s of [-1, 1]) {
    const dome = part(blob, skin, head);
    dome.scale.setScalar(0.38);
    dome.position.set(0.25, 0.68, s * 0.2);
    const eye = part(new THREE.SphereGeometry(0.06, 6, 5), eyeMat, head);
    eye.position.set(0.78, 0.12, s * 0.48);
  }

  // ears (pivot at the front edge so they flap)
  const ears: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(0.15, 0.15, s * 0.58);
    head.add(pivot);
    const ear = part(blob, earSkin, pivot);
    ear.scale.set(0.55, 0.72, 0.07);
    ear.position.set(-0.42, -0.12, s * 0.04);
    pivot.userData.side = s;
    ears.push(pivot);
  }

  // trunk: chain of tapering segments
  const trunk: THREE.Group[] = [];
  let parent: THREE.Object3D = head;
  const segs = 7;
  const segLen = 0.33;
  for (let i = 0; i < segs; i++) {
    const seg = new THREE.Group();
    if (i === 0) seg.position.set(0.92, -0.22, 0);
    else seg.position.set(0, -segLen * 0.92, 0);
    parent.add(seg);
    const r0 = 0.27 - (i / segs) * 0.17;
    const r1 = 0.27 - ((i + 1) / segs) * 0.17;
    const m = part(new THREE.CylinderGeometry(r0, r1, segLen, 8), i % 2 ? skin : skinDark, seg);
    m.position.y = -segLen / 2;
    trunk.push(seg);
    parent = seg;
  }

  if (tusks) {
    for (const s of [-1, 1]) {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0.75, -0.3, s * 0.26),
        new THREE.Vector3(1.25, -0.95, s * 0.36),
        new THREE.Vector3(1.85, -0.55, s * 0.2),
      );
      part(new THREE.TubeGeometry(curve, 10, 0.075, 6), ivory, head);
    }
  }

  // legs
  const legs: THREE.Group[] = [];
  const legPos: [number, number][] = [
    [0.95, 0.55], // front left
    [0.95, -0.55], // front right
    [-1.1, 0.55], // back left
    [-1.1, -0.55], // back right
  ];
  for (const [x, z] of legPos) {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.9, z);
    bodyPivot.add(pivot);
    const leg = part(new THREE.CylinderGeometry(0.38, 0.33, 1.85, 8), skin, pivot);
    leg.position.y = -0.92;
    const foot = part(new THREE.CylinderGeometry(0.37, 0.41, 0.2, 8), skinDark, pivot);
    foot.position.y = -1.8;
    legs.push(pivot);
  }

  // tail
  const tail = new THREE.Group();
  tail.position.set(-1.95, 2.55, 0);
  bodyPivot.add(tail);
  const t = part(new THREE.CylinderGeometry(0.05, 0.03, 1.2, 5), skinDark, tail);
  t.position.y = -0.6;
  tail.rotation.z = -0.25;

  group.scale.setScalar(scale);
  markShadow(group);
  return {
    group,
    bodyPivot,
    head,
    legs,
    trunk,
    ears,
    tail,
    phase: r() * Math.PI * 2,
    offset: r() * 10,
    speed: grazing ? 0 : speed,
    grazing,
    scale,
  } satisfies Elephant;
}

export function updateElephant(e: Elephant, dt: number, time: number) {
  const walking = e.speed > 0;
  if (walking) {
    e.phase += dt * e.speed * (3 / e.scale);
    e.group.position.x += dt * e.speed;
    if (e.group.position.x > 80) e.group.position.x -= 160;
  }
  const s = Math.sin(e.phase);
  const amp = walking ? 0.34 : 0;
  e.legs[0].rotation.z = s * amp;
  e.legs[3].rotation.z = s * amp;
  e.legs[1].rotation.z = -s * amp;
  e.legs[2].rotation.z = -s * amp;
  e.bodyPivot.position.y = walking ? Math.abs(Math.cos(e.phase)) * 0.07 : 0;
  e.bodyPivot.rotation.x = walking ? s * 0.025 : 0;

  const o = e.offset;
  if (e.grazing) {
    e.head.rotation.z = -0.25 + Math.sin(time * 0.6 + o) * 0.08;
  } else {
    e.head.rotation.z = Math.sin(e.phase * 2) * 0.035;
  }
  e.trunk.forEach((seg, i) => {
    const k = (i + 1) / e.trunk.length;
    const base = e.grazing ? (i === 0 ? 0.05 : 0.04) : i === 0 ? 0.22 : 0.07 + k * 0.05;
    seg.rotation.z = base + Math.sin(time * 1.3 + o - i * 0.55) * 0.13 * k;
    seg.rotation.x = Math.sin(time * 0.9 + o + i * 0.4) * 0.06 * k;
  });
  for (const ear of e.ears) {
    const side = ear.userData.side as number;
    ear.rotation.y = -side * (0.12 + (Math.sin(time * 2.2 + o) * 0.5 + 0.5) * 0.28);
  }
  e.tail.rotation.x = Math.sin(time * 2.1 + o) * 0.3;

  const { x, z } = e.group.position;
  e.group.position.y = terrainHeight(x, z) - 0.05;
}

/* ------------------------------------------------------------------ */
/*  Safari jeep                                                        */
/* ------------------------------------------------------------------ */

export function makeJeep() {
  const g = new THREE.Group();
  const olive = new THREE.MeshStandardMaterial({ color: "#45522d", flatShading: true, roughness: 0.7, metalness: 0.2 });
  const darkOlive = new THREE.MeshStandardMaterial({ color: "#2c3520", roughness: 0.8 });
  const black = new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.9 });
  const steel = new THREE.MeshStandardMaterial({ color: "#8d8d86", roughness: 0.4, metalness: 0.8 });
  const glass = new THREE.MeshStandardMaterial({ color: "#ffd9a8", roughness: 0.05, metalness: 0.9, transparent: true, opacity: 0.35 });
  const lamp = new THREE.MeshStandardMaterial({ color: "#fff4c9", emissive: "#ffe9a3", emissiveIntensity: 3 });
  const tail = new THREE.MeshStandardMaterial({ color: "#ff3b2f", emissive: "#ff2a1a", emissiveIntensity: 1.5 });

  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  box(4.1, 0.45, 1.95, olive, 0, 0.95, 0); // chassis
  box(1.3, 0.5, 1.85, olive, 1.35, 1.4, 0); // hood
  box(2.7, 0.75, 1.95, olive, -0.65, 1.52, 0); // rear tub
  box(0.12, 0.25, 2.0, steel, 2.1, 0.95, 0); // bumper
  box(0.06, 0.32, 1.4, black, 2.0, 1.38, 0); // grille
  // windshield
  box(0.07, 0.75, 1.85, darkOlive, 0.72, 2.0, 0).scale.set(1, 1, 1);
  const ws = box(0.03, 0.62, 1.7, glass, 0.74, 2.0, 0);
  ws.castShadow = false;
  // roll cage
  for (const x of [0.65, -1.9]) {
    for (const z of [-0.92, 0.92]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.5, 6), black);
      post.position.set(x, 2.6, z);
      g.add(post);
    }
  }
  box(2.9, 0.07, 2.05, darkOlive, -0.62, 3.36, 0); // canopy roof
  // wheels
  for (const x of [1.35, -1.35]) {
    for (const z of [-1.0, 1.0]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.38, 16), black);
      w.rotation.x = Math.PI / 2;
      w.position.set(x, 0.48, z);
      g.add(w);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 8), steel);
      hub.rotation.x = Math.PI / 2;
      hub.position.copy(w.position);
      g.add(hub);
    }
  }
  // spare tyre at the back
  const spare = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.14, 8, 16), black);
  spare.rotation.y = Math.PI / 2;
  spare.position.set(-2.12, 1.55, 0);
  g.add(spare);
  // lights
  for (const z of [-0.65, 0.65]) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), lamp);
    l.position.set(2.02, 1.35, z);
    g.add(l);
    box(0.05, 0.14, 0.18, tail, -2.0, 1.25, z * 1.2);
  }
  // passengers
  const shirts = ["#d9c7a0", "#4b6c8a", "#c26a3d", "#e8e2d4", "#6b7a3a"];
  const skinTones = ["#c99a74", "#8a5a3c", "#e6c2a0", "#a8734f", "#6e452e"];
  const seats: [number, number][] = [
    [0.15, 0.45],
    [-0.75, -0.45],
    [-0.75, 0.45],
    [-1.55, -0.45],
    [-1.55, 0.45],
  ];
  seats.forEach(([x, z], i) => {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.45, 4, 8), new THREE.MeshStandardMaterial({ color: shirts[i], roughness: 1 }));
    body.position.set(x, 2.2 + (i > 0 ? 0.15 : 0), z);
    g.add(body);
    const headM = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshStandardMaterial({ color: skinTones[i], roughness: 1 }));
    headM.position.set(x + 0.02, body.position.y + 0.55, z);
    g.add(headM);
    if (i === 2 || i === 4) {
      // safari hat
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.3, 0.12, 10), new THREE.MeshStandardMaterial({ color: "#c9b27c" }));
      hat.position.set(headM.position.x, headM.position.y + 0.15, z);
      g.add(hat);
    }
  });
  markShadow(g);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Birds                                                              */
/* ------------------------------------------------------------------ */

export function makeBirds(count = 9) {
  const flock = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: "#2a160f", side: THREE.DoubleSide, fog: false });
  const wing = new THREE.BufferGeometry();
  wing.setAttribute("position", new THREE.Float32BufferAttribute([-0.35, 0, 0, 0.35, 0, 0, -0.1, 0, 1.7], 3));
  wing.computeVertexNormals();
  const r = rng(5);
  const birds: { g: THREE.Group; l: THREE.Mesh; rw: THREE.Mesh; ph: number }[] = [];
  for (let i = 0; i < count; i++) {
    const b = new THREE.Group();
    const l = new THREE.Mesh(wing, mat);
    const rw = new THREE.Mesh(wing, mat);
    rw.scale.z = -1;
    b.add(l, rw);
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.9, 4), mat);
    body.rotation.z = -Math.PI / 2;
    b.add(body);
    b.position.set(-i * 4 - r() * 3, r() * 6 - Math.abs(i - count / 2) * 0.8, (r() - 0.5) * 6);
    b.scale.setScalar(2 + r() * 0.8);
    flock.add(b);
    birds.push({ g: b, l, rw, ph: r() * Math.PI * 2 });
  }
  flock.position.set(-60, 30, -120);
  const update = (time: number, dt: number) => {
    flock.position.x += dt * 4.5;
    if (flock.position.x > 120) flock.position.x = -140;
    flock.position.y = 30 + Math.sin(time * 0.25) * 3;
    for (const b of birds) {
      const f = Math.sin(time * 5 + b.ph) * 0.7;
      b.l.rotation.x = f;
      b.rw.rotation.x = -f;
      b.g.position.y += Math.sin(time * 1.2 + b.ph) * 0.004;
    }
  };
  return { flock, update };
}

/* ------------------------------------------------------------------ */
/*  Glowing dust / fireflies                                           */
/* ------------------------------------------------------------------ */

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  const grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.3, "rgba(255,220,150,0.8)");
  grd.addColorStop(1, "rgba(255,180,80,0)");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeFireflies(count = 450) {
  const r = rng(11);
  const pos = new Float32Array(count * 3);
  const base = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const x = (r() - 0.5) * 120;
    const z = -70 + r() * 110;
    const y = terrainHeight(x, z) + 0.5 + r() * 9;
    base.set([x, y, z], i * 3);
  }
  pos.set(base);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.38,
    map: glowTexture(),
    color: "#ffd27a",
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  const update = (time: number) => {
    const a = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      const k = i * 3;
      a.array[k] = base[k] + Math.sin(time * 0.4 + i) * 0.8;
      a.array[k + 1] = base[k + 1] + Math.sin(time * 0.7 + i * 1.3) * 0.6;
      a.array[k + 2] = base[k + 2] + Math.cos(time * 0.35 + i * 0.7) * 0.8;
    }
    a.needsUpdate = true;
    mat.opacity = 0.75 + Math.sin(time * 2) * 0.15;
  };
  return { points, update };
}
