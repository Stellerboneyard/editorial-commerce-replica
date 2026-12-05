"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface AnatomyWebGLEngineProps {
  progressRef: React.MutableRefObject<number>;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function bell(p: number, start: number, peakStart: number, peakEnd: number, end: number) {
  if (p <= start || p >= end) return 0;
  if (p < peakStart) return smoothstep(start, peakStart, p);
  if (p > peakEnd) return 1 - smoothstep(peakEnd, end, p);
  return 1;
}

function createTwillTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#a8a8a8";
  ctx.lineWidth = 2;
  for (let i = -128; i < 256; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

function createCanvasGridTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#122138";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "rgba(96, 175, 255, 0.38)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 128; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(128, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(215, 236, 255, 1)");
  grad.addColorStop(0.35, "rgba(105, 180, 255, 0.55)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function AnatomyWebGLEngine({ progressRef }: AnatomyWebGLEngineProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      alpha: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x03060c);
    scene.fog = new THREE.FogExp2(0x03060c, 0.065);

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / container.clientHeight,
      0.1,
      80
    );
    camera.position.set(0, 0.35, 6.4);

    // Volumetric Cold Cobalt + Crisp Key Studio Lighting
    const ambient = new THREE.AmbientLight(0x10223c, 1.3);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xeef6ff, 2.3);
    keyLight.position.set(2.5, 4.5, 4.0);
    scene.add(keyLight);

    const rimLeft = new THREE.SpotLight(0x2d8cff, 16, 18, Math.PI / 4, 0.65, 1.2);
    rimLeft.position.set(-4.2, 2.4, -2.5);
    scene.add(rimLeft);

    const rimRight = new THREE.SpotLight(0x3b9eff, 16, 18, Math.PI / 4, 0.65, 1.2);
    rimRight.position.set(4.2, 2.2, -2.5);
    scene.add(rimRight);

    const backHalo = new THREE.PointLight(0x1d74ff, 8, 12, 1.4);
    backHalo.position.set(0, 0.6, -2.2);
    scene.add(backHalo);

    // Reflective Obsidian Horizon Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 46),
      new THREE.MeshStandardMaterial({
        color: 0x040812,
        roughness: 0.18,
        metalness: 0.68,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.05;
    scene.add(floor);

    const horizonGlow = new THREE.Mesh(
      new THREE.RingGeometry(0.15, 2.6, 64),
      new THREE.MeshBasicMaterial({
        color: 0x2d8cff,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
      })
    );
    horizonGlow.rotation.x = -Math.PI / 2;
    horizonGlow.position.y = -2.03;
    scene.add(horizonGlow);

    // 3D Dust Particle Field
    const dustCount = 260;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 14;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.08,
      map: createGlowSpriteTexture(),
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // =========================================================================
    // MASTER SUIT RIG (Continuous Shared Coordinate Space)
    // =========================================================================
    const suitRig = new THREE.Group();
    scene.add(suitRig);

    const twillTex = createTwillTexture();
    const canvasTex = createCanvasGridTexture();

    // 1. CH00 — Holographic Fresnel Anatomical Figure
    const holoGroup = new THREE.Group();
    const holoMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uOpacity: { value: 1.0 },
        uTime: { value: 0.0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vWorldPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vWorldPos;
        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPos);
          float fresnel = pow(1.0 - abs(dot(N, V)), 2.3);
          float scan = 0.72 + 0.28 * sin(vWorldPos.y * 28.0 - uTime * 2.2);
          vec3 col = mix(vec3(0.06, 0.30, 0.72), vec3(0.45, 0.80, 1.0), fresnel);
          float alpha = (0.14 + fresnel * 0.92) * scan * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const holoHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 24), holoMat);
    holoHead.scale.set(0.88, 1.12, 0.92);
    holoHead.position.y = 1.28;
    const holoNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.26, 20), holoMat);
    holoNeck.position.y = 0.98;
    const holoTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.36, 1.15, 32), holoMat);
    holoTorso.scale.set(1.08, 1, 0.64);
    holoTorso.position.y = 0.32;
    const holoArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 1.05, 16), holoMat);
    holoArmL.position.set(-0.62, 0.28, 0);
    holoArmL.rotation.z = -0.14;
    const holoArmR = holoArmL.clone();
    holoArmR.position.x = 0.62;
    holoArmR.rotation.z = 0.14;
    const holoLegL = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.10, 1.45, 18), holoMat);
    holoLegL.position.set(-0.21, -1.05, 0);
    const holoLegR = holoLegL.clone();
    holoLegR.position.x = 0.21;
    holoGroup.add(holoHead, holoNeck, holoTorso, holoArmL, holoArmR, holoLegL, holoLegR);
    suitRig.add(holoGroup);

    // 2. CH01 — Exploded Egyptian Cotton Dress Shirt
    const shirtGroup = new THREE.Group();
    const cottonMat = new THREE.MeshPhysicalMaterial({
      color: 0xdfe9f7,
      roughness: 0.62,
      metalness: 0.02,
      sheen: 0.6,
      sheenColor: new THREE.Color(0x9acaff),
      bumpMap: twillTex,
      bumpScale: 0.008,
      transparent: true,
      opacity: 1,
    });

    const shirtTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.38, 1.12, 32), cottonMat);
    shirtTorso.scale.set(1.06, 1, 0.62);
    shirtTorso.position.y = 0.32;

    const shirtCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.21, 0.17, 24, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0xf4f8ff,
        roughness: 0.5,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1,
      })
    );
    shirtCollar.position.set(0, 0.93, 0.02);

    const shirtSleeveL = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.095, 0.88, 20), cottonMat);
    const shirtSleeveR = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.095, 0.88, 20), cottonMat);
    const shirtCuffL = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.18, 20), cottonMat);
    const shirtCuffR = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.18, 20), cottonMat);

    shirtGroup.add(shirtTorso, shirtCollar, shirtSleeveL, shirtSleeveR, shirtCuffL, shirtCuffR);
    suitRig.add(shirtGroup);

    // 3. CH02 — Tailored 5-Button Waistcoat & Bias Silk Tie
    const waistcoatGroup = new THREE.Group();
    const waistcoatMat = new THREE.MeshStandardMaterial({
      color: 0x0b1019,
      roughness: 0.52,
      metalness: 0.14,
      bumpMap: twillTex,
      bumpScale: 0.015,
      transparent: true,
      opacity: 1,
    });
    const waistcoatBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.485, 0.39, 0.94, 32),
      waistcoatMat
    );
    waistcoatBody.scale.set(1.07, 1, 0.645);
    waistcoatBody.position.y = 0.26;
    waistcoatGroup.add(waistcoatBody);

    // Silk Tie Knot + Blade
    const silkMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d131f,
      roughness: 0.24,
      metalness: 0.28,
      clearcoat: 0.45,
      transparent: true,
      opacity: 1,
    });
    const tieKnot = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.15, 4), silkMat);
    tieKnot.rotation.z = Math.PI;
    tieKnot.rotation.y = Math.PI / 4;
    tieKnot.position.set(0, 0.80, 0.31);
    const tieBlade = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.58, 0.03), silkMat);
    tieBlade.position.set(0, 0.46, 0.315);
    waistcoatGroup.add(tieKnot, tieBlade);

    // 5 Horn Buttons
    const hornMat = new THREE.MeshPhysicalMaterial({
      color: 0x161b24,
      roughness: 0.14,
      metalness: 0.35,
      clearcoat: 0.9,
      transparent: true,
      opacity: 1,
    });
    for (let b = 0; b < 5; b++) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 16), hornMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, 0.38 - b * 0.115, 0.33);
      waistcoatGroup.add(btn);
    }
    suitRig.add(waistcoatGroup);

    // 4. CH03 & CH04 — Full-Canvas Exploded Jacket Layers + Assembled Suit
    const jacketGroup = new THREE.Group();
    const woolMat = new THREE.MeshStandardMaterial({
      color: 0x090f1b,
      roughness: 0.64,
      metalness: 0.12,
      bumpMap: twillTex,
      bumpScale: 0.02,
      transparent: true,
      opacity: 1,
    });
    const canvasLayerMat = new THREE.MeshStandardMaterial({
      map: canvasTex,
      color: 0x264878,
      roughness: 0.72,
      metalness: 0.08,
      transparent: true,
      opacity: 1,
    });

    const jacketPanelL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.15, 0.36), woolMat);
    const jacketPanelR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.15, 0.36), woolMat);
    const canvasChestL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.68, 0.06), canvasLayerMat);
    const canvasChestR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.68, 0.06), canvasLayerMat);
    const padL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.28), canvasLayerMat);
    const padR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.28), canvasLayerMat);
    const jacketSleeveL = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.11, 1.02, 22), woolMat);
    const jacketSleeveR = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.11, 1.02, 22), woolMat);

    // Crisp White Pocket Square
    const pocketSquare = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.045, 0.02),
      new THREE.MeshBasicMaterial({ color: 0xf4f7fc, transparent: true, opacity: 1 })
    );
    pocketSquare.position.set(0.24, 0.56, 0.35);
    pocketSquare.rotation.z = 0.08;

    jacketGroup.add(
      jacketPanelL,
      jacketPanelR,
      canvasChestL,
      canvasChestR,
      padL,
      padR,
      jacketSleeveL,
      jacketSleeveR,
      pocketSquare
    );
    suitRig.add(jacketGroup);

    // 5. CH05 & CH06 — Nocturnal Street Procession (4 Tailored Figures + Streetlamp Bokeh)
    const processionGroup = new THREE.Group();
    scene.add(processionGroup);

    const figureSpecs = [
      { x: -1.45, z: -1.2, color: 0x6c7c90, scale: 0.94 }, // Slate Grey
      { x: 0.0, z: 0.2, color: 0x0a0f18, scale: 1.05 },   // Central Midnight Obsidian
      { x: 1.45, z: -1.1, color: 0xd9e1ec, scale: 0.94 }, // Pearl Ivory
      { x: 2.65, z: -2.3, color: 0x3f1820, scale: 0.90 }, // Deep Burgundy
    ];

    const processionFigures: THREE.Group[] = [];
    for (const fs of figureSpecs) {
      const fig = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color: fs.color,
        roughness: 0.52,
        metalness: 0.15,
        transparent: true,
        opacity: 1,
      });
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 1.18, 24), mat);
      torso.scale.set(1.06, 1, 0.62);
      torso.position.y = 0.32;
      const shirtV = new THREE.Mesh(
        new THREE.ConeGeometry(0.15, 0.42, 3),
        new THREE.MeshStandardMaterial({ color: 0xeaf1fa, roughness: 0.4 })
      );
      shirtV.rotation.z = Math.PI;
      shirtV.position.set(0, 0.66, 0.28);
      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 1.45, 16), mat);
      legL.position.set(-0.20, -1.0, 0);
      const legR = legL.clone();
      legR.position.x = 0.20;
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.21, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.85 })
      );
      head.position.y = 1.24;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.025, 28), mat);
      brim.position.y = 1.36;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.18, 24), mat);
      crown.position.y = 1.45;
      fig.add(torso, shirtV, legL, legR, head, brim, crown);
      fig.position.set(fs.x, 0, fs.z);
      fig.scale.setScalar(fs.scale);
      processionGroup.add(fig);
      processionFigures.push(fig);
    }

    // Streetlamp Bokeh Glow Orbs
    for (let i = 0; i < 8; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 16, 16),
        new THREE.MeshBasicMaterial({
          color: 0x8bc3ff,
          transparent: true,
          opacity: 0.55,
        })
      );
      lamp.position.set(side * (3.2 + (i % 3) * 0.8), 1.65, -2.5 - i * 2.1);
      processionGroup.add(lamp);
    }

    // 6. CH07 — Macro Sleeve Cuff, Pick-Stitching & 4 Horn Buttons
    const macroGroup = new THREE.Group();
    scene.add(macroGroup);

    const macroWoolSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.49, 2.4, 48),
      new THREE.MeshStandardMaterial({
        color: 0x0b1220,
        roughness: 0.58,
        metalness: 0.14,
        bumpMap: twillTex,
        bumpScale: 0.045,
      })
    );
    macroWoolSleeve.rotation.z = -0.36;

    const macroSatinCuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.47, 0.46, 0.72, 48),
      new THREE.MeshPhysicalMaterial({
        color: 0xdee9f8,
        roughness: 0.22,
        metalness: 0.08,
        clearcoat: 0.35,
      })
    );
    macroSatinCuff.rotation.z = -0.36;
    macroSatinCuff.position.set(-0.56, -1.35, 0);

    // 4 Glossy Hand-Shanked Horn Buttons along Cuff Vent
    for (let b = 0; b < 4; b++) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.036, 32), hornMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0.08 + b * 0.14, -0.58 + b * 0.24, 0.50);
      macroGroup.add(btn);
    }

    // Obsidian & Silver Cufflink
    const cufflink = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.045, 32),
      new THREE.MeshPhysicalMaterial({
        color: 0x060a12,
        roughness: 0.1,
        metalness: 0.8,
        clearcoat: 1.0,
      })
    );
    cufflink.rotation.x = Math.PI / 2;
    cufflink.position.set(-0.42, -1.32, 0.48);

    // Pick-Stitching Dash Highlights
    for (let s = 0; s < 14; s++) {
      const stitch = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.014, 0.015),
        new THREE.MeshBasicMaterial({ color: 0x8cc3ff, transparent: true, opacity: 0.65 })
      );
      stitch.position.set(-0.48 + s * 0.095, -0.78 + s * 0.035, 0.50);
      stitch.rotation.z = 0.36;
      macroGroup.add(stitch);
    }

    macroGroup.add(macroWoolSleeve, macroSatinCuff, cufflink);
    macroGroup.position.set(0.35, 0.2, 0.5);

    // =========================================================================
    // CONTINUOUS 60/120FPS CHOREOGRAPHY LOOP
    // =========================================================================
    let smoothedP = 0;
    let raf = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      const targetP = clamp01(progressRef.current);
      smoothedP += (targetP - smoothedP) * 0.10;
      const p = smoothedP;

      holoMat.uniforms.uTime.value = t;

      // Ambient Dust Motion
      dustPoints.rotation.y = p * 0.9 + t * 0.025;
      dustPoints.position.y = Math.sin(t * 0.4) * 0.08;

      // Continuous Camera Dolly & Choreography
      let camX = 0;
      let camY = 0.35;
      let camZ = 6.4;
      let lookY = 0.25;

      if (p < 0.58) {
        // Chapters 00..04: Intimate garment assembly dolly
        camX = Math.sin(p * Math.PI * 2.5) * 0.22;
        camY = 0.35 + smoothstep(0.0, 0.25, p) * 0.12 - smoothstep(0.45, 0.58, p) * 0.15;
        camZ = 6.4 - smoothstep(0.05, 0.22, p) * 1.15 + smoothstep(0.30, 0.44, p) * 0.65 - smoothstep(0.46, 0.58, p) * 0.8;
      } else if (p < 0.83) {
        // Chapters 05..06: Pull back and push through nocturnal procession
        const walkT = smoothstep(0.58, 0.82, p);
        camX = Math.sin(walkT * Math.PI) * 0.35;
        camY = 0.15 - walkT * 0.10;
        camZ = 5.1 + walkT * 2.2 - smoothstep(0.72, 0.82, p) * 3.1;
        lookY = 0.20;
      } else {
        // Chapter 07..08: Macro dolly onto sleeve cuff & horn buttons
        const macroT = smoothstep(0.82, 0.92, p);
        camX = 0.28 * macroT;
        camY = 0.2 - 0.35 * macroT;
        camZ = 4.2 - 1.45 * macroT + smoothstep(0.93, 1.0, p) * 1.8;
        lookY = -0.35 * macroT;
      }

      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, lookY, 0);

      // 1. CH00 Hologram visibility (0.00 -> 0.14)
      const holoVis = 1 - smoothstep(0.07, 0.15, p);
      holoMat.uniforms.uOpacity.value = holoVis;
      holoGroup.visible = holoVis > 0.01;
      holoGroup.rotation.y = Math.sin(t * 0.5) * 0.08 + p * 0.6;
      horizonGlow.material.opacity = 0.28 * holoVis;

      // 2. CH01 Shirt visibility & sleeve/cuff explosion
      const shirtVis = bell(p, 0.08, 0.13, 0.54, 0.62);
      shirtGroup.visible = shirtVis > 0.01;
      cottonMat.opacity = shirtVis;
      (shirtCollar.material as THREE.MeshPhysicalMaterial).opacity = shirtVis;

      // Explosion peaks around p = 0.16, snaps inward by p = 0.26
      const shirtExplode = bell(p, 0.09, 0.14, 0.19, 0.27);
      shirtSleeveL.position.set(-0.62 - shirtExplode * 0.72, 0.24 + shirtExplode * 0.08, 0);
      shirtSleeveL.rotation.z = -0.14 - shirtExplode * 0.22;
      shirtSleeveR.position.set(0.62 + shirtExplode * 0.72, 0.24 + shirtExplode * 0.08, 0);
      shirtSleeveR.rotation.z = 0.14 + shirtExplode * 0.22;
      shirtCuffL.position.set(-0.74 - shirtExplode * 0.82, -0.28 - shirtExplode * 0.45, 0);
      shirtCuffR.position.set(0.74 + shirtExplode * 0.82, -0.28 - shirtExplode * 0.45, 0);

      // 3. CH02 Waistcoat & Tie assembly (0.20 -> 0.58)
      const waistVis = bell(p, 0.20, 0.25, 0.53, 0.61);
      waistcoatGroup.visible = waistVis > 0.01;
      waistcoatMat.opacity = waistVis;
      silkMat.opacity = waistVis;
      hornMat.opacity = Math.max(waistVis, bell(p, 0.82, 0.86, 0.94, 0.99));
      const waistFly = 1 - smoothstep(0.21, 0.28, p);
      waistcoatGroup.position.set(0, waistFly * -0.4, waistFly * 1.1);

      // 4. CH03 & CH04 Full-Canvas Jacket Exploded -> Locked (0.31 -> 0.61)
      const jacketVis = bell(p, 0.31, 0.36, 0.55, 0.62);
      jacketGroup.visible = jacketVis > 0.01;
      woolMat.opacity = jacketVis;
      canvasLayerMat.opacity = jacketVis * (1 - smoothstep(0.46, 0.54, p) * 0.85);
      (pocketSquare.material as THREE.MeshBasicMaterial).opacity = jacketVis * smoothstep(0.42, 0.50, p);

      const jExplode = bell(p, 0.31, 0.38, 0.45, 0.52);
      jacketPanelL.position.set(-0.24 - jExplode * 0.48, 0.28, jExplode * 0.15);
      jacketPanelR.position.set(0.24 + jExplode * 0.48, 0.28, jExplode * 0.15);
      canvasChestL.position.set(-0.22 - jExplode * 0.28, 0.34, 0.24 + jExplode * 0.58);
      canvasChestR.position.set(0.22 + jExplode * 0.28, 0.34, 0.24 + jExplode * 0.58);
      padL.position.set(-0.42 - jExplode * 0.32, 0.84 + jExplode * 0.52, 0);
      padR.position.set(0.42 + jExplode * 0.32, 0.84 + jExplode * 0.52, 0);
      jacketSleeveL.position.set(-0.66 - jExplode * 0.85, 0.26, -jExplode * 0.15);
      jacketSleeveL.rotation.z = -0.14 - jExplode * 0.22;
      jacketSleeveR.position.set(0.66 + jExplode * 0.85, 0.26, -jExplode * 0.15);
      jacketSleeveR.rotation.z = 0.14 + jExplode * 0.22;

      suitRig.rotation.y = Math.sin(p * Math.PI * 3) * 0.16;

      // 5. CH05 & CH06 Nocturnal Procession (0.57 -> 0.84)
      const procVis = bell(p, 0.57, 0.62, 0.80, 0.85);
      processionGroup.visible = procVis > 0.01;
      const walkAdvance = smoothstep(0.58, 0.82, p);
      processionFigures.forEach((fig, idx) => {
        const spec = figureSpecs[idx];
        fig.position.z = spec.z + walkAdvance * (idx === 1 ? 3.2 : 2.2);
        fig.position.y = Math.abs(Math.sin(walkAdvance * Math.PI * 4 + idx)) * 0.04;
        fig.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
            obj.material.opacity = procVis;
          }
        });
      });

      // 6. CH07 Macro Sleeve Cuff & Horn Buttons (0.81 -> 0.99)
      const macroVis = bell(p, 0.81, 0.86, 0.94, 1.0);
      macroGroup.visible = macroVis > 0.01;
      macroGroup.rotation.y = -0.25 + smoothstep(0.82, 0.95, p) * 0.45;
      macroGroup.rotation.x = 0.12;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="h-full w-full bg-[#03060C]"
    />
  );
}
