import * as THREE from 'three';

/**
 * Composite procedural 3D model builders.
 * Every hero prop and actor is assembled as a multi-part THREE.Group (3–10+ parts)
 * with varied roughness/metalness and grounded bottom-center pivots.
 */

export interface PlayerRig {
  group: THREE.Group;
  core: THREE.Mesh;
  innerRing: THREE.Mesh;
  outerRing: THREE.Mesh;
  shieldDome: THREE.Mesh;
  pulseHalo: THREE.Mesh;
  pylons: THREE.Mesh[];
  glowLight: THREE.PointLight;
}

export function createPlayerAvatar(contactShadowTex: THREE.CanvasTexture): PlayerRig {
  const group = new THREE.Group();

  // Contact shadow disc grounded at Y=0.02
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.6),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  // Lower hover base collar
  const hoverBase = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.05, 0),
        new THREE.Vector2(0.45, 0.08),
        new THREE.Vector2(0.55, 0.25),
        new THREE.Vector2(0.28, 0.42),
        new THREE.Vector2(0.18, 0.52),
      ],
      16
    ),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.85,
      roughness: 0.22,
    })
  );
  hoverBase.position.y = 0.35;
  hoverBase.castShadow = true;
  group.add(hoverBase);

  // Core luminous crystalline vessel
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.48, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.4,
      roughness: 0.12,
      metalness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );
  core.position.y = 1.42;
  core.castShadow = true;
  group.add(core);

  // Articulated upper crown cap
  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.55, 6),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.9,
      roughness: 0.2,
    })
  );
  crown.position.y = 2.1;
  group.add(crown);

  // Gyroscopic inner & outer energy rings
  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.032, 10, 48),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.2,
      metalness: 0.8,
      roughness: 0.2,
    })
  );
  innerRing.position.y = 1.42;
  group.add(innerRing);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.02, 0.022, 10, 56),
    new THREE.MeshStandardMaterial({
      color: 0xc4b5fd,
      emissive: 0x8b5cf6,
      emissiveIntensity: 1.0,
      metalness: 0.85,
      roughness: 0.25,
    })
  );
  outerRing.position.y = 1.42;
  outerRing.rotation.x = Math.PI / 3;
  group.add(outerRing);

  // 3 floating shoulder stabilizer pylons
  const pylons: THREE.Mesh[] = [];
  const pylonGeo = new THREE.BoxGeometry(0.12, 0.48, 0.16);
  const pylonMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.78,
    roughness: 0.28,
    emissive: 0x0e7490,
    emissiveIntensity: 0.35,
  });
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(pylonGeo, pylonMat);
    const angle = (i * Math.PI * 2) / 3;
    p.position.set(Math.cos(angle) * 0.72, 1.38, Math.sin(angle) * 0.72);
    group.add(p);
    pylons.push(p);
  }

  // Pulse ground halo ring
  const pulseHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.08, 48),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  pulseHalo.rotation.x = -Math.PI / 2;
  pulseHalo.position.y = 0.08;
  group.add(pulseHalo);

  // HRV Energy Shield Dome (toggles visible/opacity with shieldHarmony)
  const shieldDome = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.55, 2),
    new THREE.MeshPhysicalMaterial({
      color: 0xa78bfa,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.7,
      transparent: true,
      opacity: 0.0,
      wireframe: false,
      roughness: 0.1,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  shieldDome.position.y = 1.35;
  shieldDome.renderOrder = 5;
  group.add(shieldDome);

  const glowLight = new THREE.PointLight(0x22d3ee, 2.8, 12, 1.6);
  glowLight.position.y = 1.6;
  group.add(glowLight);

  return { group, core, innerRing, outerRing, shieldDome, pulseHalo, pylons, glowLight };
}

export interface CrystalNodeRig {
  group: THREE.Group;
  shard: THREE.Mesh;
  ring: THREE.Mesh;
  collected: boolean;
  basePos: THREE.Vector3;
  requiredRevealSignal?: 'pulse' | 'breath' | 'hrv' | 'expression';
  revealed: boolean;
}

export function createCollectibleCrystal(
  colorHex: number,
  position: THREE.Vector3,
  requiredRevealSignal?: 'pulse' | 'breath' | 'hrv' | 'expression'
): CrystalNodeRig {
  const group = new THREE.Group();
  group.position.copy(position);

  // Stone dais pedestal (bottom at local Y=0)
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.58, 0.28, 6),
    new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.8,
      metalness: 0.2,
    })
  );
  plinth.position.y = 0.14;
  plinth.receiveShadow = true;
  group.add(plinth);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.38, 0.1, 6),
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.35,
      metalness: 0.8,
    })
  );
  collar.position.y = 0.32;
  group.add(collar);

  // Main hovering crystal shard
  const shard = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.48, 0),
    new THREE.MeshPhysicalMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: requiredRevealSignal ? 0.2 : 1.35,
      roughness: 0.12,
      metalness: 0.15,
      clearcoat: 1,
      transparent: true,
      opacity: requiredRevealSignal ? 0.22 : 0.96,
    })
  );
  shard.scale.set(0.75, 1.55, 0.75);
  shard.position.y = 1.4;
  shard.castShadow = true;
  group.add(shard);

  // Orbiting resonance halo
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.028, 8, 32),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: requiredRevealSignal ? 0.15 : 1.1,
      transparent: true,
      opacity: requiredRevealSignal ? 0.25 : 0.85,
    })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 1.4;
  group.add(ring);

  return {
    group,
    shard,
    ring,
    collected: false,
    basePos: position.clone(),
    requiredRevealSignal,
    revealed: !requiredRevealSignal,
  };
}

export interface PortalRig {
  group: THREE.Group;
  vortex: THREE.Mesh;
  outerRing: THREE.Mesh;
  innerRing: THREE.Mesh;
  coreLight: THREE.PointLight;
  chargeGlow: THREE.Mesh;
  position: THREE.Vector3;
}

export function createAncientPortal(
  accentHex: number,
  secondaryHex: number,
  stoneTex: THREE.CanvasTexture,
  position: THREE.Vector3
): PortalRig {
  const group = new THREE.Group();
  group.position.copy(position);

  // Stepped circular dais (bottom flush at Y=0)
  const step1 = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.8, 0.45, 12),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      map: stoneTex,
      roughness: 0.78,
      metalness: 0.25,
    })
  );
  step1.position.y = 0.225;
  step1.receiveShadow = true;
  group.add(step1);

  const step2 = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.6, 0.35, 12),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.55,
      metalness: 0.55,
    })
  );
  step2.position.y = 0.625;
  step2.receiveShadow = true;
  group.add(step2);

  // Twin beveled stone monolith pillars
  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0x172033,
    map: stoneTex,
    roughness: 0.7,
    metalness: 0.38,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.7,
    roughness: 0.25,
    metalness: 0.8,
  });

  for (const side of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 5.8, 1.05), pillarMat);
    pillar.position.set(side * 2.55, 3.65, 0);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    group.add(pillar);

    const buttress = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.6, 1.45), pillarMat);
    buttress.position.set(side * 2.85, 1.4, 0);
    group.add(buttress);

    const runeStrip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.8, 1.1), trimMat);
    runeStrip.position.set(side * 2.15, 3.6, 0);
    group.add(runeStrip);
  }

  // Arched capstone lintel
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.42, 10, 28, Math.PI),
    pillarMat
  );
  arch.position.y = 6.2;
  arch.castShadow = true;
  group.add(arch);

  // Rotating energy portal rings
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.45, 0.11, 12, 64),
    new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.0,
      metalness: 0.9,
      roughness: 0.18,
    })
  );
  outerRing.position.y = 3.8;
  group.add(outerRing);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.95, 0.065, 10, 48),
    new THREE.MeshStandardMaterial({
      color: secondaryHex,
      emissive: secondaryHex,
      emissiveIntensity: 1.1,
      metalness: 0.85,
      roughness: 0.2,
    })
  );
  innerRing.position.y = 3.8;
  group.add(innerRing);

  // Portal vortex energy shader disc
  const vortexMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uActive: { value: 0 },
      uColorA: { value: new THREE.Color(accentHex) },
      uColorB: { value: new THREE.Color(secondaryHex) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uActive;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float a = atan(p.y, p.x);
        float swirl = sin(a * 4.0 + r * 9.0 - uTime * (1.8 + uActive * 3.0)) * 0.5 + 0.5;
        float pulse = sin(r * 14.0 - uTime * 3.2) * 0.5 + 0.5;
        vec3 col = mix(uColorB, uColorA, swirl * 0.7 + pulse * 0.3);
        float edge = smoothstep(1.0, 0.65, r);
        float alpha = edge * (0.14 + uActive * 0.78) * (0.55 + swirl * 0.45);
        gl_FragColor = vec4(col * (0.6 + uActive * 1.1), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  const vortex = new THREE.Mesh(new THREE.CircleGeometry(2.35, 48), vortexMat);
  vortex.position.y = 3.8;
  group.add(vortex);

  // Charge progress halo around dais floor
  const chargeGlow = new THREE.Mesh(
    new THREE.RingGeometry(2.75, 3.15, 48),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  chargeGlow.rotation.x = -Math.PI / 2;
  chargeGlow.position.y = 0.82;
  group.add(chargeGlow);

  const coreLight = new THREE.PointLight(accentHex, 2.2, 18, 1.5);
  coreLight.position.set(0, 3.8, 1.2);
  group.add(coreLight);

  return { group, vortex, outerRing, innerRing, coreLight, chargeGlow, position: position.clone() };
}

export function createBioTree(
  position: THREE.Vector3,
  scale: number,
  leafHex: number,
  glowHex: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.copy(position);
  group.scale.setScalar(scale);

  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.88,
    metalness: 0.12,
  });

  // Twisted organic trunk
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.2, 1.8, 0.1),
    new THREE.Vector3(-0.15, 3.6, -0.15),
    new THREE.Vector3(0.05, 5.2, 0),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.28, 7, false), trunkMat);
  trunk.castShadow = true;
  group.add(trunk);

  // Roots seated at ground
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const root = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.25, 5), trunkMat);
    root.position.set(Math.cos(a) * 0.45, 0.28, Math.sin(a) * 0.45);
    root.rotation.z = -Math.cos(a) * 0.65;
    root.rotation.x = Math.sin(a) * 0.65;
    group.add(root);
  }

  // Layered glowing crystal canopies
  const canopyMat = new THREE.MeshStandardMaterial({
    color: leafHex,
    emissive: glowHex,
    emissiveIntensity: 0.55,
    roughness: 0.42,
    metalness: 0.2,
  });
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 2.2, 1.3, 7), canopyMat);
  tier1.position.y = 4.6;
  group.add(tier1);

  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 1.55, 1.25, 7), canopyMat);
  tier2.position.y = 5.6;
  group.add(tier2);

  // Bioluminescent hanging pods
  const podMat = new THREE.MeshBasicMaterial({ color: glowHex });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI * 2) / 4 + 0.4;
    const pod = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), podMat);
    pod.position.set(Math.cos(a) * 1.4, 3.85 + (i % 2) * 0.25, Math.sin(a) * 1.4);
    group.add(pod);
  }

  return group;
}

export function createFloatingIsland(
  radius: number,
  height: number,
  topHex: number,
  rockHex: number,
  accentHex: number
): THREE.Group {
  const group = new THREE.Group();

  // Tapered underside spire
  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(radius, height, 8),
    new THREE.MeshStandardMaterial({
      color: rockHex,
      roughness: 0.88,
      metalness: 0.14,
      flatShading: true,
    })
  );
  spire.rotation.x = Math.PI;
  spire.position.y = -height / 2;
  group.add(spire);

  // Layered deck slab flush at Y=0
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.02, radius * 0.94, 0.55, 8),
    new THREE.MeshStandardMaterial({
      color: topHex,
      roughness: 0.62,
      metalness: 0.22,
    })
  );
  deck.position.y = -0.25;
  deck.receiveShadow = true;
  group.add(deck);

  // Luminous trim ring
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.99, 0.06, 6, 32),
    new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.8,
      roughness: 0.25,
      metalness: 0.8,
    })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.02;
  group.add(rim);

  return group;
}

export function createShadowBarrierArch(
  position: THREE.Vector3,
  width: number,
  accentHex: number
): { group: THREE.Group; field: THREE.Mesh; activated: boolean } {
  const group = new THREE.Group();
  group.position.copy(position);

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x0b1020,
    roughness: 0.55,
    metalness: 0.65,
  });

  for (const side of [-1, 1]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.8, 0.6), stoneMat);
    col.position.set(side * (width / 2), 1.9, 0);
    col.castShadow = true;
    group.add(col);

    const emitter = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: 1.2,
      })
    );
    emitter.position.set(side * (width / 2), 3.95, 0);
    group.add(emitter);
  }

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 0.38, 0.68), stoneMat);
  lintel.position.y = 3.85;
  group.add(lintel);

  const field = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.3, 3.5),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  field.position.y = 1.9;
  group.add(field);

  return { group, field, activated: false };
}

export function createDiscoveryMonolith(
  position: THREE.Vector3,
  accentHex: number,
  signal: 'pulse' | 'breath' | 'hrv' | 'expression'
): {
  group: THREE.Group;
  core: THREE.Mesh;
  halo: THREE.Mesh;
  signal: 'pulse' | 'breath' | 'hrv' | 'expression';
  discovered: boolean;
} {
  const group = new THREE.Group();
  group.position.copy(position);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.25, 0.4, 6),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.72,
      metalness: 0.35,
    })
  );
  base.position.y = 0.2;
  group.add(base);

  const obelisk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.65, 3.2, 6),
    new THREE.MeshStandardMaterial({
      color: 0x162036,
      roughness: 0.55,
      metalness: 0.58,
    })
  );
  obelisk.position.y = 1.9;
  obelisk.castShadow = true;
  group.add(obelisk);

  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 0),
    new THREE.MeshPhysicalMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.25,
      roughness: 0.14,
      metalness: 0.2,
      clearcoat: 1,
    })
  );
  core.position.y = 4.1;
  group.add(core);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.045, 8, 40),
    new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.45,
    })
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 4.1;
  group.add(halo);

  return { group, core, halo, signal, discovered: false };
}
