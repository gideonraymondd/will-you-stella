"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function ReasonJar({ onPick, reducedMotion = false }: { onPick: () => void; reducedMotion?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const pickRef = useRef(onPick);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => { pickRef.current = onPick; }, [onPick]);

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
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(3.4, 2.1, 5.5);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.1, 0);
    controls.enableDamping = !reducedMotion;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = Math.PI / 4;
    controls.maxPolarAngle = Math.PI / 1.75;
    controls.update();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb8d9ef, 2.8));
    const light = new THREE.DirectionalLight(0xffffff, 3);
    light.position.set(3, 5, 4);
    scene.add(light);
    const rim = new THREE.DirectionalLight(0x92cfff, 2);
    rim.position.set(-3, 2, -3);
    scene.add(rim);

    const jar = new THREE.Group();
    scene.add(jar);
    const points = [[0, -1.15], [0.66, -1.15], [0.82, -1.07], [0.88, -0.9], [0.88, 0.48], [0.84, 0.7], [0.68, 0.87], [0.66, 1.05], [0.71, 1.08]].map(([x, y]) => new THREE.Vector2(x, y));
    const glass = new THREE.Mesh(new THREE.LatheGeometry(points, 64), new THREE.MeshPhysicalMaterial({ color: 0xc1e9ff, transparent: true, opacity: 0.3, roughness: 0.08, metalness: 0.05, side: THREE.DoubleSide, depthWrite: false }));
    glass.renderOrder = 3;
    jar.add(glass);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.18, 64), new THREE.MeshStandardMaterial({ color: 0x8bc4e8, roughness: 0.35, metalness: 0.2 }));
    lid.position.y = 1.12;
    jar.add(lid);
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.035, 10, 64), new THREE.MeshStandardMaterial({ color: 0xe2f3ff }));
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 1.02;
    jar.add(trim);
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.685, 0.685, 0.12, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x5ca9da, side: THREE.DoubleSide }));
    ribbon.position.y = 0.91;
    jar.add(ribbon);
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerStart = { x: 0, y: 0 };
    const pointerDown = (event: PointerEvent) => { pointerStart = { x: event.clientX, y: event.clientY }; };
    const pointerUp = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 6) return;
      const bounds = renderer.domElement.getBoundingClientRect();
      pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.intersectObject(jar, true).length) pickRef.current();
    };
    renderer.domElement.addEventListener("pointerdown", pointerDown);
    renderer.domElement.addEventListener("pointerup", pointerUp);
    const colors = [0xf5b6c8, 0xffdf9f, 0xb9def6, 0xe0c9f3, 0xfff3dc];
    for (let i = 0; i < 28; i++) {
      const angle = i * 2.39996;
      const radius = 0.57 * Math.sqrt((i % 7 + 1) / 7);
      const note = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.2, 0.07), new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.8 }));
      note.position.set(Math.cos(angle) * radius, -0.91 + Math.floor(i / 7) * 0.32, Math.sin(angle) * radius);
      note.rotation.set(Math.sin(i * 2) * 0.7, angle, Math.cos(i * 3) * 0.65);
      jar.add(note);
    }
    const base = new THREE.Mesh(new THREE.CircleGeometry(1.03, 64), new THREE.MeshBasicMaterial({ color: 0x6ba5c7, transparent: true, opacity: 0.12 }));
    base.rotation.x = -Math.PI / 2;
    base.position.y = -1.17;
    scene.add(base);

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.render(scene, camera);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    let frame = 0;
    const render = () => {
      controls.update();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    render();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener("pointerdown", pointerDown);
      renderer.domElement.removeEventListener("pointerup", pointerUp);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material: THREE.Material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reducedMotion]);

  return <div className="jar-scene jar-scene-3d">
    <div className="jar-glow"/>
    <div className="jar-canvas" ref={stage} aria-hidden="true"/>
    {unavailable && <button className="reason-jar" onClick={onPick}>1000<br/><small>hal kecil tentangmu</small></button>}
    <button className="button button-primary jar-pick" onClick={onPick}>Ambil alasan <span>♡</span></button>
    <span className="jar-caption">Geser untuk memutar, ketuk untuk mengambil alasan</span>
  </div>;
}
