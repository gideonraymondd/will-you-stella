"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

type Props = {
  onPick: () => void;
  reducedMotion?: boolean;
  capacity: number;
  remaining: number;
  taken: number;
  pickSerial: number;
};

type SceneApi = {
  sync: (remaining: number, taken: number) => void;
  fly: () => void;
};

type Flight = { mesh: THREE.Mesh; start: number; duration: number };
type Burst = { points: THREE.Points; velocities: THREE.Vector3[]; start: number };

const NOTE_COLORS = [0xf5b6c8, 0xffdf9f, 0xb9def6, 0xe0c9f3, 0xfff3dc];
const JAR_MOUTH = new THREE.Vector3(0, 0.95, 0);
const TRAY_LANDING = new THREE.Vector3(2.7, -0.55, 0);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function ReasonJar({ onPick, reducedMotion = false, capacity, remaining, taken, pickSerial }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const pickRef = useRef(onPick);
  const reducedRef = useRef(reducedMotion);
  const sceneRef = useRef<SceneApi | null>(null);
  const seenSerial = useRef(pickSerial);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => { pickRef.current = onPick; }, [onPick]);
  useEffect(() => { reducedRef.current = reducedMotion; }, [reducedMotion]);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      const timer = window.setTimeout(() => setUnavailable(true), 0);
      return () => window.clearTimeout(timer);
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    element.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(4.6, 2.6, 6.8);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(1.2, 0.05, 0);
    controls.enableDamping = !reducedRef.current;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = Math.PI / 4;
    controls.maxPolarAngle = Math.PI / 1.8;
    controls.update();

    scene.add(new THREE.HemisphereLight(0xffffff, 0xb8d9ef, 2.6));
    const key = new THREE.DirectionalLight(0xffffff, 3);
    key.position.set(3, 5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x92cfff, 2);
    rim.position.set(-3, 2, -3);
    scene.add(rim);
    const glow = new THREE.PointLight(0xffd6e4, 5, 9);
    glow.position.set(0.6, 1.6, 2.6);
    scene.add(glow);

    // Stoples kaca.
    const jar = new THREE.Group();
    scene.add(jar);
    const profile = [[0, -1.15], [0.66, -1.15], [0.82, -1.07], [0.88, -0.9], [0.88, 0.48], [0.84, 0.7], [0.68, 0.87], [0.66, 1.05], [0.71, 1.08]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    const glass = new THREE.Mesh(
      new THREE.LatheGeometry(profile, 64),
      new THREE.MeshPhysicalMaterial({ color: 0xc1e9ff, transparent: true, opacity: 0.3, roughness: 0.08, metalness: 0.05, side: THREE.DoubleSide, depthWrite: false }),
    );
    glass.renderOrder = 3;
    jar.add(glass);
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.76, 0.18, 64),
      new THREE.MeshStandardMaterial({ color: 0x8bc4e8, roughness: 0.35, metalness: 0.2 }),
    );
    lid.position.y = 1.12;
    jar.add(lid);
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.035, 10, 64), new THREE.MeshStandardMaterial({ color: 0xe2f3ff }));
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 1.02;
    jar.add(trim);
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.685, 0.685, 0.12, 64, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x5ca9da, side: THREE.DoubleSide }),
    );
    ribbon.position.y = 0.91;
    jar.add(ribbon);

    // Satu kertas per alasan yang belum diambil.
    const jarNotes: THREE.Mesh[] = [];
    for (let i = 0; i < capacity; i++) {
      const angle = i * 2.39996;
      const radius = 0.57 * Math.sqrt((i % 7 + 1) / 7);
      const note = new THREE.Mesh(
        new THREE.BoxGeometry(0.31, 0.2, 0.07),
        new THREE.MeshStandardMaterial({ color: NOTE_COLORS[i % NOTE_COLORS.length], roughness: 0.8 }),
      );
      note.position.set(Math.cos(angle) * radius, -0.91 + Math.floor(i / 7) * 0.32, Math.sin(angle) * radius);
      note.rotation.set(Math.sin(i * 2) * 0.7, angle, Math.cos(i * 3) * 0.65);
      jar.add(note);
      jarNotes.push(note);
    }

    // Nampan terpisah untuk alasan yang sudah diambil.
    const tray = new THREE.Group();
    tray.position.set(TRAY_LANDING.x, -1.15, 0);
    scene.add(tray);
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.64, 0.7, 0.1, 48),
      new THREE.MeshStandardMaterial({ color: 0xd7ecfb, roughness: 0.55 }),
    );
    tray.add(plate);
    const slips: THREE.Mesh[] = [];
    for (let i = 0; i < capacity; i++) {
      const slip = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.035, 0.32),
        new THREE.MeshStandardMaterial({ color: i % 2 ? 0xfff3dc : 0xf5b6c8, roughness: 0.7 }),
      );
      slip.position.set(Math.sin(i * 1.7) * 0.04, 0.07 + i * 0.04, Math.cos(i * 2.3) * 0.04);
      slip.rotation.y = Math.sin(i * 3.1) * 0.5;
      slip.visible = false;
      tray.add(slip);
      slips.push(slip);
    }

    const base = new THREE.Mesh(
      new THREE.CircleGeometry(1.03, 64),
      new THREE.MeshBasicMaterial({ color: 0x6ba5c7, transparent: true, opacity: 0.12 }),
    );
    base.rotation.x = -Math.PI / 2;
    base.position.y = -1.17;
    scene.add(base);

    const flights: Flight[] = [];
    const bursts: Burst[] = [];

    const flyNote = () => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.31, 0.2, 0.07),
        new THREE.MeshStandardMaterial({ color: NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)], roughness: 0.8 }),
      );
      mesh.position.copy(JAR_MOUTH);
      scene.add(mesh);
      flights.push({ mesh, start: performance.now(), duration: reducedRef.current ? 350 : 950 });
    };

    const spawnBurst = () => {
      const count = 36;
      const positions = new Float32Array(count * 3);
      const velocities: THREE.Vector3[] = [];
      for (let i = 0; i < count; i++) {
        positions.set([TRAY_LANDING.x, TRAY_LANDING.y, TRAY_LANDING.z], i * 3);
        velocities.push(new THREE.Vector3((Math.random() - 0.5) * 1.6, Math.random() * 1.6 + 0.6, (Math.random() - 0.5) * 1.6));
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const material = new THREE.PointsMaterial({
        color: 0xf5b6c8, size: 0.13, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const points = new THREE.Points(geometry, material);
      scene.add(points);
      bursts.push({ points, velocities, start: performance.now() });
    };

    sceneRef.current = {
      sync: (remainingCount, takenCount) => {
        jarNotes.forEach((note, i) => { note.visible = i < remainingCount; });
        slips.forEach((slip, i) => { slip.visible = i < takenCount; });
      },
      fly: flyNote,
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hovered = false;
    let pointerStart = { x: 0, y: 0 };
    const toPointer = (event: PointerEvent) => {
      const bounds = renderer.domElement.getBoundingClientRect();
      pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
    };
    const pointerDown = (event: PointerEvent) => { pointerStart = { x: event.clientX, y: event.clientY }; };
    const pointerMove = (event: PointerEvent) => {
      toPointer(event);
      hovered = raycaster.intersectObject(jar, true).length > 0;
      renderer.domElement.style.cursor = hovered ? "pointer" : "grab";
    };
    const pointerLeave = () => { hovered = false; };
    const pointerUp = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 6) return;
      toPointer(event);
      if (raycaster.intersectObject(jar, true).length) pickRef.current();
    };
    renderer.domElement.addEventListener("pointerdown", pointerDown);
    renderer.domElement.addEventListener("pointermove", pointerMove);
    renderer.domElement.addEventListener("pointerleave", pointerLeave);
    renderer.domElement.addEventListener("pointerup", pointerUp);

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();

    let frame = 0;
    let previous = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      const still = reducedRef.current;

      jar.position.y = still ? 0 : Math.sin(now / 900) * 0.03;
      jar.scale.setScalar(THREE.MathUtils.lerp(jar.scale.x, hovered && !still ? 1.035 : 1, 0.12));
      controls.update();

      for (let i = flights.length - 1; i >= 0; i--) {
        const flight = flights[i];
        const t = Math.min((now - flight.start) / flight.duration, 1);
        const e = easeOut(t);
        flight.mesh.position.lerpVectors(JAR_MOUTH, TRAY_LANDING, e);
        flight.mesh.position.y += Math.sin(Math.PI * e) * 1.4;
        flight.mesh.rotation.y += dt * 8;
        if (t >= 1) {
          scene.remove(flight.mesh);
          flight.mesh.geometry.dispose();
          (flight.mesh.material as THREE.Material).dispose();
          flights.splice(i, 1);
          if (!still) spawnBurst();
        }
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const burst = bursts[i];
        const t = (now - burst.start) / 900;
        const position = burst.points.geometry.getAttribute("position") as THREE.BufferAttribute;
        burst.velocities.forEach((v, j) => {
          v.y -= 2.4 * dt;
          position.setXYZ(j, position.getX(j) + v.x * dt, position.getY(j) + v.y * dt, position.getZ(j) + v.z * dt);
        });
        position.needsUpdate = true;
        (burst.points.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - t);
        if (t >= 1) {
          scene.remove(burst.points);
          burst.points.geometry.dispose();
          (burst.points.material as THREE.Material).dispose();
          bursts.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      sceneRef.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener("pointerdown", pointerDown);
      renderer.domElement.removeEventListener("pointermove", pointerMove);
      renderer.domElement.removeEventListener("pointerleave", pointerLeave);
      renderer.domElement.removeEventListener("pointerup", pointerUp);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material: THREE.Material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [capacity]);

  useEffect(() => {
    sceneRef.current?.sync(remaining, taken);
  }, [remaining, taken, capacity]);

  useEffect(() => {
    if (pickSerial === seenSerial.current) return;
    seenSerial.current = pickSerial;
    sceneRef.current?.fly();
  }, [pickSerial]);

  return (
    <div className="jar-scene jar-scene-3d">
      <div className="jar-glow" />
      <div className="jar-canvas" ref={stage} aria-hidden="true" />
      {unavailable && <button className="reason-jar" onClick={onPick}>{remaining}<br /><small>alasan tersisa</small></button>}
      <button className="button button-primary jar-pick" onClick={onPick}>
        {remaining > 0 ? "Ambil alasan" : "Isi ulang stoples"} <span>♡</span>
      </button>
      <span className="jar-caption">
        {remaining > 0 ? `${remaining} alasan masih di dalam stoples · geser untuk memutar` : "Semua sudah terambil. Ketuk untuk mengisi ulang."}
      </span>
    </div>
  );
}
