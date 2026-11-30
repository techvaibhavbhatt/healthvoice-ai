import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const STATE_PALETTES = {
  idle: { primary: 0x108a54, accent: 0x34d399, glow: 0x6ee7b7 },
  listening: { primary: 0x059669, accent: 0x2dd4bf, glow: 0x99f6e4 },
  speaking: { primary: 0x0d7a4a, accent: 0x4ade80, glow: 0xbbf7d0 },
  thinking: { primary: 0x0f766e, accent: 0x5eead4, glow: 0x99f6e4 },
  RED: { primary: 0xdc2626, accent: 0xf87171, glow: 0xfecaca },
  YELLOW: { primary: 0xd97706, accent: 0xfbbf24, glow: 0xfde68a },
  GREEN: { primary: 0x15803d, accent: 0x4ade80, glow: 0xbbf7d0 },
};

/**
 * Interactive Three.js 3D Swasthya Mitra Companion
 * Reacts in real time to voice state (idle, listening, speaking, thinking)
 * and triage urgency (RED, YELLOW, GREEN). Supports drag-to-rotate.
 */
export default function SwasthyaCompanion3D({
  mode = 'idle',
  triageLevel = null,
  onTap,
  compact = false,
}) {
  const containerRef = useRef(null);
  const stateRef = useRef({ mode, triageLevel });
  const onTapRef = useRef(onTap);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    stateRef.current = { mode, triageLevel };
  }, [mode, triageLevel]);

  useEffect(() => {
    onTapRef.current = onTap;
  }, [onTap]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      setWebglReady(false);
      return undefined;
    }

    const width = container.clientWidth || 280;
    const height = container.clientHeight || 168;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 4.7);

    // Warm studio lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x34d399, 2.2, 12);
    rimLight.position.set(-2.5, 1.8, 2.5);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    // 1. Friendly Pearl-White Companion Head/Body
    const bodyGeo = new THREE.SphereGeometry(0.92, 40, 32);
    bodyGeo.scale(1, 0.94, 0.94);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.22,
      metalness: 0.08,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    root.add(bodyMesh);

    // 2. Emerald Care Collar / Base Ring
    const collarGeo = new THREE.TorusGeometry(0.68, 0.11, 20, 48);
    const collarMat = new THREE.MeshStandardMaterial({
      color: 0x108a54,
      roughness: 0.3,
      metalness: 0.2,
    });
    const collarMesh = new THREE.Mesh(collarGeo, collarMat);
    collarMesh.rotation.x = Math.PI / 2;
    collarMesh.position.y = -0.68;
    root.add(collarMesh);

    // 3. Visor Plate (dark emerald glass)
    const visorGeo = new THREE.SphereGeometry(0.76, 32, 24, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.32, Math.PI * 0.34);
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x0b291c,
      roughness: 0.15,
      metalness: 0.35,
    });
    const visorMesh = new THREE.Mesh(visorGeo, visorMat);
    visorMesh.rotation.y = -Math.PI / 2;
    visorMesh.position.z = 0.2;
    root.add(visorMesh);

    // 4. Expressive Glowing Eyes
    const eyeGeo = new THREE.SphereGeometry(0.095, 20, 16);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x6ee7b7 });
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.24, 0.08, 0.91);
    rightEye.position.set(0.24, 0.08, 0.91);
    root.add(leftEye, rightEye);

    // 5. Voice Waveform Bars on Face (3 small capsules)
    const voiceBars = [];
    const barGeo = new THREE.CapsuleGeometry(0.032, 0.09, 6, 12);
    const barMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    for (let i = -1; i <= 1; i += 1) {
      const bar = new THREE.Mesh(barGeo, barMat);
      bar.position.set(i * 0.11, -0.15, 0.92);
      root.add(bar);
      voiceBars.push(bar);
    }

    // 6. 3D Medical Plus Emblem on Forehead Crest
    const crestGroup = new THREE.Group();
    crestGroup.position.set(0, 0.64, 0.66);
    crestGroup.rotation.x = -0.35;
    const plusMat = new THREE.MeshStandardMaterial({
      color: 0x108a54,
      emissive: 0x065f46,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.3, 0.08), plusMat);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.11, 0.08), plusMat);
    crestGroup.add(vBar, hBar);
    root.add(crestGroup);

    // 7. Side Ear-Pod Sound Receivers
    const earGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.14, 24);
    const earMat = new THREE.MeshStandardMaterial({
      color: 0x108a54,
      roughness: 0.28,
      metalness: 0.25,
    });
    const leftEar = new THREE.Mesh(earGeo, earMat);
    leftEar.rotation.z = Math.PI / 2;
    leftEar.position.set(-0.96, 0.02, 0);
    const rightEar = new THREE.Mesh(earGeo, earMat);
    rightEar.rotation.z = Math.PI / 2;
    rightEar.position.set(0.96, 0.02, 0);
    root.add(leftEar, rightEar);

    // 8. Orbiting 3D Soundwave Halo Rings
    const ring1Geo = new THREE.TorusGeometry(1.38, 0.026, 14, 64);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.65,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 2.6;
    ring1.rotation.y = 0.25;
    scene.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(1.58, 0.018, 12, 64);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x6ee7b7,
      transparent: true,
      opacity: 0.38,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = Math.PI / 2.2;
    ring2.rotation.y = -0.3;
    scene.add(ring2);

    // 9. Floating Healing Orbs / Particles
    const orbGroup = new THREE.Group();
    const orbGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const orbMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const orbs = [];
    for (let i = 0; i < 6; i += 1) {
      const orb = new THREE.Mesh(orbGeo, orbMat);
      const angle = (i / 6) * Math.PI * 2;
      orb.userData = { angle, radius: 1.45, speed: 0.7 + (i % 3) * 0.2 };
      orbGroup.add(orb);
      orbs.push(orb);
    }
    scene.add(orbGroup);

    // Touch / pointer drag interaction
    let isDragging = false;
    let pointerStartX = 0;
    let pointerMoved = false;
    let targetRotY = 0;
    let currentRotY = 0;

    const dom = renderer.domElement;
    dom.style.touchAction = 'pan-y';
    dom.style.cursor = 'grab';

    const onPointerDown = (e) => {
      isDragging = true;
      pointerMoved = false;
      pointerStartX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      dom.style.cursor = 'grabbing';
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const x = e.clientX ?? e.touches?.[0]?.clientX ?? pointerStartX;
      const dx = x - pointerStartX;
      if (Math.abs(dx) > 4) pointerMoved = true;
      targetRotY = Math.max(-1.2, Math.min(1.2, dx * 0.012));
    };

    const onPointerUp = () => {
      if (isDragging && !pointerMoved && onTapRef.current) {
        onTapRef.current();
      }
      isDragging = false;
      targetRotY = 0;
      dom.style.cursor = 'grab';
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 280;
      const h = container.clientHeight || 168;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop
    let animId = 0;
    const clock = new THREE.Clock();
    const targetPrimary = new THREE.Color();
    const targetAccent = new THREE.Color();
    const targetGlow = new THREE.Color();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const { mode: curMode, triageLevel: curTriage } = stateRef.current;
      const paletteKey = curTriage && curMode === 'result' ? curTriage : curMode;
      const palette = STATE_PALETTES[paletteKey] || STATE_PALETTES.idle;

      targetPrimary.setHex(palette.primary);
      targetAccent.setHex(palette.accent);
      targetGlow.setHex(palette.glow);

      collarMat.color.lerp(targetPrimary, 0.08);
      earMat.color.lerp(targetPrimary, 0.08);
      plusMat.color.lerp(targetPrimary, 0.08);
      plusMat.emissive.lerp(targetPrimary, 0.08);
      eyeMat.color.lerp(targetGlow, 0.12);
      barMat.color.lerp(targetAccent, 0.12);
      ring1Mat.color.lerp(targetAccent, 0.08);
      ring2Mat.color.lerp(targetGlow, 0.08);
      orbMat.color.lerp(targetAccent, 0.08);
      rimLight.color.lerp(targetAccent, 0.08);

      // Float & rotation
      const floatSpeed = curMode === 'listening' ? 3.2 : 1.7;
      const floatAmp = curMode === 'listening' ? 0.09 : 0.055;
      root.position.y = Math.sin(t * floatSpeed) * floatAmp;

      const idleSway = Math.sin(t * 0.9) * 0.14;
      currentRotY += (targetRotY + idleSway - currentRotY) * 0.1;
      root.rotation.y = currentRotY;
      root.rotation.x = curMode === 'listening' ? 0.08 : Math.sin(t * 1.1) * 0.03;

      // Eye blink every ~3.8s
      const blinkCycle = t % 3.8;
      const blinkScaleY = blinkCycle > 3.65 ? 0.15 : curMode === 'listening' ? 1.18 : 1.0;
      leftEye.scale.set(1, blinkScaleY, 1);
      rightEye.scale.set(1, blinkScaleY, 1);

      // Voice bars animation
      voiceBars.forEach((bar, idx) => {
        if (curMode === 'speaking') {
          bar.scale.y = 0.8 + Math.abs(Math.sin(t * 11 + idx * 1.1)) * 1.6;
        } else if (curMode === 'listening') {
          bar.scale.y = 0.7 + Math.abs(Math.sin(t * 7 + idx * 0.8)) * 0.9;
        } else if (curMode === 'thinking') {
          bar.scale.y = 0.6 + Math.abs(Math.sin(t * 5 + idx * 1.5)) * 0.6;
        } else {
          bar.scale.y = 0.55;
        }
      });

      // Rings pulse
      const ringPulse =
        curMode === 'listening'
          ? 1 + Math.sin(t * 5) * 0.09
          : curMode === 'result' && curTriage === 'RED'
            ? 1 + Math.sin(t * 6) * 0.1
            : 1 + Math.sin(t * 2) * 0.03;
      ring1.scale.setScalar(ringPulse);
      ring1.rotation.z = t * (curMode === 'listening' ? 1.1 : 0.35);
      ring2.scale.setScalar(1 + Math.cos(t * 2.4) * 0.04);
      ring2.rotation.z = -t * 0.28;

      // Orbiting healing orbs
      orbs.forEach((orb, idx) => {
        const a = orb.userData.angle + t * orb.userData.speed * (curMode === 'listening' ? 1.8 : 0.7);
        const r = orb.userData.radius + Math.sin(t * 2 + idx) * 0.06;
        orb.position.set(
          Math.cos(a) * r,
          Math.sin(t * 1.6 + idx * 1.2) * 0.32,
          Math.sin(a) * r * 0.65
        );
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      bodyGeo.dispose();
      bodyMat.dispose();
      collarGeo.dispose();
      collarMat.dispose();
      visorGeo.dispose();
      visorMat.dispose();
      eyeGeo.dispose();
      eyeMat.dispose();
      barGeo.dispose();
      barMat.dispose();
      plusMat.dispose();
      earGeo.dispose();
      earMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      orbGeo.dispose();
      orbMat.dispose();
      renderer.dispose();
    };
  }, []);

  const heightClass = compact ? 'h-28' : 'h-40';

  if (!webglReady) {
    const bgColor =
      triageLevel === 'RED' && mode === 'result'
        ? 'bg-red-600'
        : triageLevel === 'YELLOW' && mode === 'result'
          ? 'bg-amber-500'
          : 'bg-emerald-700';
    return (
      <div
        onClick={onTap}
        className={`relative flex w-full items-center justify-center ${heightClass} cursor-pointer select-none`}
      >
        <div
          className={`flex h-28 w-28 items-center justify-center rounded-full ${bgColor} text-white shadow-lg ring-8 ring-emerald-200/70`}
        >
          <span className="text-3xl font-extrabold">+</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex w-full flex-col items-center">
      <div
        ref={containerRef}
        className={`w-full max-w-[300px] ${heightClass} select-none`}
        aria-label="3D Swasthya Mitra health assistant companion"
      />
      <span className=" -mt-2 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 shadow-xs ring-1 ring-emerald-200">
        3D Swasthya Mitra • Drag to rotate
      </span>
    </div>
  );
}
