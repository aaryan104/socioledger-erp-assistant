import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Interactive 3D WebGL Jewellery Crystal + Orbiting 24K Gold Rings.
 * Adapts to mobile & desktop with ResizeObserver, touch/pointer parallax,
 * and automatic fallback if WebGL is unavailable.
 */
export default function Jewel3DScene({ variant = 'hero', className = '' }) {
  const mountRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    const width = container.clientWidth || 320;
    const height = container.clientHeight || 240;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, variant === 'login' ? 5.6 : 4.9);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio jewellery lighting
    const ambient = new THREE.AmbientLight(0xfff7e6, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffd98e, 2.8);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6ea8fe, 1.8);
    rimLight.position.set(-5, -2, 3);
    scene.add(rimLight);

    const warmPoint = new THREE.PointLight(0xd4a23a, 3.2, 16);
    warmPoint.position.set(0, 1.8, 2.8);
    scene.add(warmPoint);

    const group = new THREE.Group();
    scene.add(group);

    // Central faceted diamond/gem core
    const gemGeo = new THREE.OctahedronGeometry(variant === 'login' ? 1.18 : 1.05, 0);
    const gemMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7e7be,
      emissive: 0x3b2705,
      emissiveIntensity: 0.25,
      metalness: 0.18,
      roughness: 0.08,
      transmission: 0.45,
      thickness: 1.2,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      flatShading: true,
    });
    const gemMesh = new THREE.Mesh(gemGeo, gemMat);
    gemMesh.scale.set(1, 1.25, 1);
    group.add(gemMesh);

    // Wireframe faceted brilliance halo
    const wireGeo = new THREE.OctahedronGeometry(variant === 'login' ? 1.26 : 1.12, 0);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xf3be54,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    wireMesh.scale.set(1, 1.25, 1);
    group.add(wireMesh);

    // 24K brushed gold orbital rings (bangle motif)
    const ringGeo1 = new THREE.TorusGeometry(variant === 'login' ? 1.82 : 1.62, 0.045, 20, 96);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4a23a,
      metalness: 0.88,
      roughness: 0.2,
    });
    const ring1 = new THREE.Mesh(ringGeo1, goldMat);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.14;
    group.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(variant === 'login' ? 2.18 : 1.92, 0.025, 16, 96);
    const slateGoldMat = new THREE.MeshStandardMaterial({
      color: 0xf3be54,
      metalness: 0.82,
      roughness: 0.26,
    });
    const ring2 = new THREE.Mesh(ringGeo2, slateGoldMat);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.y = -Math.PI * 0.24;
    group.add(ring2);

    // Floating gold dust & micro-gem particles
    const particleCount = variant === 'login' ? 75 : 45;
    const pos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.9 + Math.random() * 1.9;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xf3be54,
      size: variant === 'login' ? 0.055 : 0.05,
      transparent: true,
      opacity: 0.85,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Interactive pointer parallax
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      pointer.targetX = Math.max(-1, Math.min(1, nx));
      pointer.targetY = Math.max(-1, Math.min(1, ny));
    };
    container.addEventListener('pointermove', onPointerMove, { passive: true });

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 240;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      gemMesh.rotation.y = t * 0.55 + pointer.x * 0.6;
      gemMesh.rotation.x = Math.sin(t * 0.65) * 0.14 - pointer.y * 0.35;
      wireMesh.rotation.y = gemMesh.rotation.y;
      wireMesh.rotation.x = gemMesh.rotation.x;

      ring1.rotation.z = t * 0.35;
      ring1.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.5) * 0.08 + pointer.y * 0.15;
      ring2.rotation.z = -t * 0.25;
      ring2.rotation.y = -Math.PI * 0.24 + pointer.x * 0.2;

      group.position.y = Math.sin(t * 1.4) * 0.12;
      particles.rotation.y = t * 0.08;
      particles.rotation.x = Math.sin(t * 0.25) * 0.08;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      gemGeo.dispose();
      gemMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      ringGeo1.dispose();
      ringGeo2.dispose();
      goldMat.dispose();
      slateGoldMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
    };
  }, [variant]);

  if (webglFailed) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div className="animate-float-3d relative flex h-32 w-32 items-center justify-center rounded-3xl border border-gold/40 bg-gradient-to-br from-amber-100/80 via-amber-300/30 to-slate-900/10 shadow-2xl">
          <div className="h-16 w-16 rotate-45 rounded-xl border border-amber-200/80 bg-gradient-to-tr from-gold-deep via-gold to-gold-bright shadow-lg" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`relative select-none touch-pan-y ${className}`}
    />
  );
}
