"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import {
  SUN_DIR,
  makeAcacia,
  makeBirds,
  makeBush,
  makeClouds,
  makeElephant,
  makeFireflies,
  makeGrass,
  makeJeep,
  makeMountains,
  makeSky,
  makeTerrain,
  makeWater,
  rng,
  terrainHeight,
  updateElephant,
  LAKE,
  type Elephant,
} from "@/lib/scene/world";

type V3 = [number, number, number];

/** Camera stop for each page section, in DOM order */
const CAMERA_STOPS: { id: string; pos: V3; look: V3 }[] = [
  { id: "home", pos: [0, 7, 42], look: [0, 4, -20] },
  { id: "about", pos: [-19, 3.6, 13], look: [2, 2.8, -9] },
  { id: "packages", pos: [25, 3.8, 18], look: [12, 2.2, 2] },
  { id: "gallery", pos: [-4, 24, 38], look: [0, 0, -38] },
  { id: "booking", pos: [-20, 4.5, -16], look: [-40, 0, -54] },
  { id: "contact", pos: [2, 3.6, 14], look: [16, 7, -120] },
];

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function SafariScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmall = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSmall, powerPreference: "high-performance" });
    } catch {
      // No WebGL: the CSS sunset gradient behind the canvas stays visible.
      (window as Window & { __safariReady?: boolean }).__safariReady = true;
      window.dispatchEvent(new Event("safari:ready"));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.5 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fogColor = new THREE.Color("#f6b872");
    scene.fog = new THREE.Fog(fogColor, 70, 420);
    scene.background = fogColor;

    const camera = new THREE.PerspectiveCamera(isSmall ? 58 : 45, window.innerWidth / window.innerHeight, 0.1, 1400);

    /* ---------------- world ---------------- */
    const sky = makeSky();
    scene.add(sky.mesh);
    scene.add(makeTerrain());
    scene.add(makeWater());
    scene.add(makeMountains());
    const clouds = makeClouds();
    scene.add(clouds);

    const hemi = new THREE.HemisphereLight("#ffd2a8", "#557a34", 1.5);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight("#ffbf73", 2.6);
    sun.position.copy(SUN_DIR).multiplyScalar(120);
    sun.castShadow = true;
    sun.shadow.mapSize.set(isSmall ? 1024 : 2048, isSmall ? 1024 : 2048);
    const sc = sun.shadow.camera;
    sc.left = -75;
    sc.right = 75;
    sc.top = 60;
    sc.bottom = -60;
    sc.near = 10;
    sc.far = 300;
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.04;
    scene.add(sun, sun.target);
    // soft warm fill from the camera side so the herd isn't a pure silhouette
    const fill = new THREE.DirectionalLight("#ffd9b0", 1.25);
    fill.position.set(-20, 30, 60);
    scene.add(fill);

    const timeUniform = { value: 0 };
    scene.add(makeGrass(isSmall ? 4500 : 10000, timeUniform));

    // trees
    const placed: { x: number; z: number; s: number }[] = [
      { x: -21, z: -24, s: 1.55 },
      { x: 27, z: -42, s: 2.0 },
      { x: 42, z: -13, s: 1.2 },
      { x: -52, z: -12, s: 1.4 },
      { x: 9, z: -74, s: 2.3 },
      { x: -14, z: 20, s: 1.1 },
      { x: 34, z: 22, s: 1.3 },
      { x: -60, z: -62, s: 1.8 },
    ];
    const r = rng(3);
    while (placed.length < 34) {
      const x = (r() - 0.5) * 180;
      const z = -100 + r() * 140;
      if (Math.abs(z + 9) < 11 && Math.abs(x) < 80) continue; // herd path
      if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 4) continue;
      if (Math.abs(x) < 12 && z > 0) continue; // hero view
      if (Math.hypot(x - 16, z - 7) < 8) continue; // jeep
      placed.push({ x, z, s: 0.8 + r() * 1.2 });
    }
    placed.forEach((t, i) => {
      const tree = makeAcacia(t.s, i + 1);
      tree.position.set(t.x, terrainHeight(t.x, t.z) - 0.2, t.z);
      tree.rotation.y = r() * Math.PI * 2;
      scene.add(tree);
    });
    for (let i = 0; i < 70; i++) {
      const x = (r() - 0.5) * 190;
      const z = -100 + r() * 145;
      if (Math.abs(z + 9) < 9 && Math.abs(x) < 80) continue;
      if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 2) continue;
      if (z > 5 && Math.abs(x) < 40) continue;
      const b = makeBush(100 + i);
      b.position.set(x, terrainHeight(x, z) - 0.3, z);
      scene.add(b);
    }

    // herd walking across the plain
    const herd: Elephant[] = [];
    const addElephant = (x: number, z: number, opts: Parameters<typeof makeElephant>[0]) => {
      const e = makeElephant(opts);
      e.group.position.set(x, terrainHeight(x, z), z);
      scene.add(e.group);
      herd.push(e);
      return e;
    };
    addElephant(-6, -6, { tusks: true, scale: 1.18, seed: 1 });
    addElephant(-15, -11, { seed: 2 });
    addElephant(-14, -8.6, { scale: 0.5, seed: 3 });
    addElephant(-24, -5, { seed: 4, scale: 0.95 });
    addElephant(-25.5, -2.8, { scale: 0.45, seed: 5 });
    addElephant(-3, -14, { seed: 6, scale: 1.02 });
    addElephant(-33, -10, { seed: 7, scale: 0.98 });
    addElephant(-31.5, -7.8, { scale: 0.55, seed: 8 });
    addElephant(4, -17, { seed: 9, scale: 0.92 });
    // grazers by the lake
    const grazer1 = addElephant(-26, -36, { grazing: true, seed: 10 });
    grazer1.group.rotation.y = 2.4;
    const grazer2 = addElephant(-47, -33, { grazing: true, seed: 11, scale: 0.95 });
    grazer2.group.rotation.y = -0.6;
    const grazer3 = addElephant(-44, -31, { grazing: true, seed: 12, scale: 0.5 });
    grazer3.group.rotation.y = -0.9;

    const jeep = makeJeep();
    jeep.position.set(16, terrainHeight(16, 7) + 0.02, 7);
    jeep.rotation.y = Math.PI * 0.86;
    scene.add(jeep);

    const birds = makeBirds();
    scene.add(birds.flock);
    const fireflies = makeFireflies(isSmall ? 220 : 450);
    scene.add(fireflies.points);

    /* ---------------- camera rig ---------------- */
    let sectionTops: number[] = [];
    const measure = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      sectionTops = CAMERA_STOPS.map(({ id }) => {
        const el = document.getElementById(id);
        if (!el) return maxScroll;
        // pinned sections are wrapped in a spacer; measure that so pinning doesn't skew the offset
        const box = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
        return Math.min(box.getBoundingClientRect().top + window.scrollY, maxScroll);
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);

    const target = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
    const current = { pos: new THREE.Vector3(...CAMERA_STOPS[0].pos), look: new THREE.Vector3(...CAMERA_STOPS[0].look) };
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const computeTarget = () => {
      const y = window.scrollY;
      let i = 0;
      while (i < sectionTops.length - 1 && y >= sectionTops[i + 1]) i++;
      const from = CAMERA_STOPS[i];
      const to = CAMERA_STOPS[Math.min(i + 1, CAMERA_STOPS.length - 1)];
      const span = (sectionTops[i + 1] ?? sectionTops[i]) - sectionTops[i];
      const t = span > 0 ? easeInOut(Math.min(1, Math.max(0, (y - sectionTops[i]) / span))) : 0;
      target.pos.copy(a.set(...from.pos)).lerp(b.set(...to.pos), t);
      target.look.copy(a.set(...from.look)).lerp(b.set(...to.look), t);
    };

    // intro fly-in: starts high above the plain and swoops down
    const intro = { lift: reduceMotion ? 0 : 1, sun: reduceMotion ? 1 : 0 };
    const introOffset = new THREE.Vector3(0, 26, 55);
    const startIntro = () => {
      gsap.to(intro, { lift: 0, duration: 4.2, ease: "power3.inOut" });
      gsap.to(intro, { sun: 1, duration: 3.5, ease: "power2.out" });
    };
    window.addEventListener("safari:intro", startIntro);
    if ((window as Window & { __safariIntro?: boolean }).__safariIntro) startIntro();

    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      measure();
    };
    window.addEventListener("resize", onResize);

    /* ---------------- loop ---------------- */
    const clock = new THREE.Clock();
    let first = true;
    const sunDir = new THREE.Vector3();
    const camPos = new THREE.Vector3();

    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const time = clock.elapsedTime;
      timeUniform.value = time;

      for (const e of herd) updateElephant(e, dt * (reduceMotion ? 0.4 : 1), time);
      birds.update(time, dt);
      fireflies.update(time);
      clouds.position.x = Math.sin(time * 0.02) * 20;

      // sun rising during the intro
      sunDir.copy(SUN_DIR);
      sunDir.y = THREE.MathUtils.lerp(-0.02, SUN_DIR.y, intro.sun);
      sunDir.normalize();
      sky.uniforms.sunDir.value.copy(sunDir);
      sky.uniforms.glow.value = 0.5 + intro.sun * 0.5;
      sun.intensity = 0.8 + intro.sun * 1.8;

      computeTarget();
      const k = 1 - Math.exp(-dt * 2.6);
      current.pos.lerp(target.pos, k);
      current.look.lerp(target.look, k);
      pointer.sx += (pointer.x - pointer.sx) * k;
      pointer.sy += (pointer.y - pointer.sy) * k;

      camPos.copy(current.pos).addScaledVector(introOffset, intro.lift);
      camPos.x += pointer.sx * 1.4;
      camPos.y += -pointer.sy * 0.6;
      camPos.y = Math.max(camPos.y, terrainHeight(camPos.x, camPos.z) + 1.6);
      camera.position.copy(camPos);
      camera.lookAt(current.look.x, current.look.y + intro.lift * -4, current.look.z);

      sky.mesh.position.copy(camera.position);
      renderer.render(scene, camera);

      if (first) {
        first = false;
        (window as Window & { __safariReady?: boolean }).__safariReady = true;
        window.dispatchEvent(new Event("safari:ready"));
      }
    });

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener("safari:intro", startIntro);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      gsap.killTweensOf(intro);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0" aria-hidden />;
}
