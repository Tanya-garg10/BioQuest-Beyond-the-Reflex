import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { REALMS, type RealmId } from '../../integrations/presage/signalTypes';
import { useGameStore } from '../../stores/gameStore';
import { bioAudio } from '../../utils/audioEngine';
import {
  createAncientPortal,
  createBioTree,
  createCollectibleCrystal,
  createDiscoveryMonolith,
  createFloatingIsland,
  createPlayerAvatar,
  createShadowBarrierArch,
  type CrystalNodeRig,
  type PlayerRig,
  type PortalRig,
} from '../models';
import {
  createAlienGroundTexture,
  createContactShadowTexture,
  createGlowSpriteTexture,
  createStoneMonolithTexture,
} from '../proceduralTextures';
import { REALM_THEMES } from '../realms/realmConfigs';
import { manualSignalInputs, triggerExpressionFlash } from '../systems/manualInputRef';
import { sharedSignalEngine } from '../systems/signalEngine';

const _vec3 = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => {
          disposeMaterialTextures(m);
          m.dispose();
        });
      } else {
        disposeMaterialTextures(mesh.material);
        mesh.material.dispose();
      }
    }
  });
}

function disposeMaterialTextures(mat: THREE.Material): void {
  const m = mat as THREE.MeshStandardMaterial;
  m.map?.dispose();
  m.normalMap?.dispose();
  m.roughnessMap?.dispose();
  m.metalnessMap?.dispose();
  m.emissiveMap?.dispose();
}

export function BioVerseCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const currentRealm = useGameStore((s) => s.currentRealm);
  const realmResetNonce = useGameStore((s) => s.realmResetNonce);
  const reducedEffects = useGameStore((s) => s.reducedEffects);
  const [webglError, setWebglError] = useState<string | null>(null);

  const realmRef = useRef<RealmId>(currentRealm);
  const resetNonceRef = useRef<number>(realmResetNonce);
  const reducedRef = useRef<boolean>(reducedEffects);

  useEffect(() => {
    realmRef.current = currentRealm;
  }, [currentRealm]);

  useEffect(() => {
    resetNonceRef.current = realmResetNonce;
  }, [realmResetNonce]);

  useEffect(() => {
    reducedRef.current = reducedEffects;
  }, [reducedEffects]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable in this browser. Enable hardware acceleration to enter BioVerse.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('Graphics context was temporarily lost. Waiting to restore…');
    };
    const handleContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      56,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      240
    );

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const contactShadowTex = createContactShadowTexture();
    const glowSpriteTex = createGlowSpriteTexture('#a5f3fc');

    // Persistent lighting rig tuned per realm
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x050b16, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xcffafe, 2.1);
    keyLight.position.set(16, 28, 18);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -28;
    keyLight.shadow.camera.right = 28;
    keyLight.shadow.camera.top = 28;
    keyLight.shadow.camera.bottom = -28;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 75;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8b5cf6, 1.0);
    rimLight.position.set(-18, 14, -22);
    scene.add(rimLight);

    // Player avatar (persists across realms)
    const player: PlayerRig = createPlayerAvatar(contactShadowTex);
    scene.add(player.group);

    // Instanced distant starfield
    const starCount = 260;
    const starGeo = new THREE.OctahedronGeometry(0.16, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const stars = new THREE.InstancedMesh(starGeo, starMat, starCount);
    for (let i = 0; i < starCount; i++) {
      const radius = 55 + Math.random() * 75;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45 + 0.08;
      _dummy.position.set(
        Math.cos(theta) * Math.sin(phi) * radius,
        Math.cos(phi) * radius + 8,
        Math.sin(theta) * Math.sin(phi) * radius
      );
      _dummy.scale.setScalar(0.5 + Math.random() * 1.4);
      _dummy.updateMatrix();
      stars.setMatrixAt(i, _dummy.matrix);
    }
    stars.instanceMatrix.needsUpdate = true;
    stars.computeBoundingSphere();
    scene.add(stars);

    // Active realm group state
    let worldGroup: THREE.Group | null = null;
    let portal: PortalRig | null = null;
    let crystals: CrystalNodeRig[] = [];
    let breathPlatforms: { group: THREE.Group; baseY: number; liftAmount: number }[] = [];
    let shadowBarriers: { group: THREE.Group; field: THREE.Mesh; activated: boolean }[] = [];
    let discoveryMonoliths: {
      group: THREE.Group;
      core: THREE.Mesh;
      halo: THREE.Mesh;
      signal: 'pulse' | 'breath' | 'hrv' | 'expression';
      discovered: boolean;
    }[] = [];
    let particles: THREE.Points | null = null;
    let particleBaseY: Float32Array | null = null;
    let trees: THREE.Group[] = [];
    let gateCharge = 0;
    let portalTransitionLocked = false;
    let lastBuiltKey = '';

    // Player physics & camera orbit state
    const playerPos = new THREE.Vector3(0, 0, 12);
    const playerVel = new THREE.Vector3();
    let playerYaw = Math.PI;
    let camYaw = 0;
    let camPitch = 0.34;
    let camDist = 11.5;
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;

    // Input state
    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      keys.add(code);
      if (code === 'KeyE' || code === 'Digit1') {
        if (!manualSignalInputs.pulseHold) bioAudio.playPulseResonance();
        manualSignalInputs.pulseHold = true;
      }
      if (code === 'KeyQ' || code === 'Digit2') {
        if (!manualSignalInputs.breathHold) bioAudio.playBreathLift();
        manualSignalInputs.breathHold = true;
      }
      if (code === 'KeyF' || code === 'Digit3') {
        manualSignalInputs.shieldActive = !manualSignalInputs.shieldActive;
        bioAudio.playShieldToggle(manualSignalInputs.shieldActive);
      }
      if (code === 'KeyR' || code === 'Digit4') {
        bioAudio.playExpressionPulse();
        triggerExpressionFlash(900);
      }
      if (code === 'Escape' && useGameStore.getState().screen === 'bioverse') {
        useGameStore.getState().togglePause();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      keys.delete(code);
      if (code === 'KeyE' || code === 'Digit1') manualSignalInputs.pulseHold = false;
      if (code === 'KeyQ' || code === 'Digit2') manualSignalInputs.breathHold = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.target !== renderer.domElement) return;
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      camYaw -= dx * 0.0055;
      camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.004, 0.14, 0.88);
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      camDist = THREE.MathUtils.clamp(camDist + e.deltaY * 0.008, 6.5, 20);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    function buildRealm(realmId: RealmId) {
      if (worldGroup) {
        scene.remove(worldGroup);
        disposeObjectTree(worldGroup);
        worldGroup = null;
      }

      const theme = REALM_THEMES[realmId];
      scene.background = new THREE.Color(theme.bgHex);
      scene.fog = new THREE.FogExp2(theme.fogHex, theme.fogDensity);

      keyLight.color.setHex(theme.keyLightHex);
      keyLight.intensity = theme.keyLightIntensity;
      hemiLight.color.setHex(theme.hemiSkyHex);
      hemiLight.groundColor.setHex(theme.hemiGroundHex);
      hemiLight.intensity = theme.hemiIntensity;
      rimLight.color.setHex(theme.secondaryHex);

      worldGroup = new THREE.Group();
      crystals = [];
      breathPlatforms = [];
      shadowBarriers = [];
      discoveryMonoliths = [];
      trees = [];
      gateCharge = 0;
      portalTransitionLocked = false;
      sharedSignalEngine.reset();

      const groundTex = createAlienGroundTexture(
        theme.groundBaseHex,
        theme.groundLineHex,
        theme.groundAccentHex,
        maxAniso
      );
      const stoneTex = createStoneMonolithTexture(
        theme.stoneBaseHex,
        theme.stoneVeinHex,
        maxAniso
      );

      // Extended ground plane fading into horizon fog (never a tiny floating square box)
      const groundGeo = new THREE.CylinderGeometry(78, 82, 1.2, 48);
      const groundMat = new THREE.MeshStandardMaterial({
        map: groundTex,
        roughness: 0.72,
        metalness: 0.25,
      });
      const ground = new THREE.Mesh(groundGeo, groundMat);
      ground.position.y = realmId === 'sky-kingdom' ? -10 : -0.6;
      ground.receiveShadow = true;
      worldGroup.add(ground);

      // Central sanctuary path stone discs leading to the portal
      const pathMat = new THREE.MeshStandardMaterial({
        color: 0x132038,
        roughness: 0.6,
        metalness: 0.4,
      });
      const trimMat = new THREE.MeshStandardMaterial({
        color: theme.accentHex,
        emissive: theme.accentHex,
        emissiveIntensity: 0.5,
        roughness: 0.3,
        metalness: 0.7,
      });

      if (realmId !== 'sky-kingdom') {
        for (let z = 10; z >= -18; z -= 4) {
          const tile = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 2.2), pathMat);
          tile.position.set(0, 0.04, z);
          tile.receiveShadow = true;
          worldGroup.add(tile);

          const strip = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.06, 0.14), trimMat);
          strip.position.set(0, 0.1, z);
          worldGroup.add(strip);
        }
      }

      // Realm-specific architecture & interactive challenges
      if (realmId === 'crystal-forest') {
        // Bioluminescent crystal forest ring
        const treeCoords: [number, number, number][] = [
          [-15, 0, 12],
          [-18, 0, 2],
          [-14, 0, -7],
          [-17, 0, -16],
          [15, 0, 11],
          [19, 0, 0],
          [14, 0, -8],
          [17, 0, -17],
          [-8, 0, -25],
          [8, 0, -25],
        ];
        for (const [x, y, z] of treeCoords) {
          const scale = 0.85 + Math.random() * 0.45;
          const tree = createBioTree(new THREE.Vector3(x, y, z), scale, 0x0e7490, 0x22d3ee);
          trees.push(tree);
          worldGroup.add(tree);
        }
        // Decorative rocky outcrop border
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          const r = 30 + (i % 3) * 4;
          const rock = new THREE.Mesh(
            new THREE.DodecahedronGeometry(2.4 + (i % 2) * 1.4, 0),
            new THREE.MeshStandardMaterial({ color: 0x0c1629, roughness: 0.9, metalness: 0.1 })
          );
          rock.position.set(Math.cos(a) * r, 0.9, Math.sin(a) * r - 4);
          rock.rotation.set(i, i * 0.7, 0);
          worldGroup.add(rock);
        }
      } else if (realmId === 'sky-kingdom') {
        // Main spawn island & portal island
        const spawnIsle = createFloatingIsland(7.5, 9, 0x162b4d, 0x0b1628, 0x38bdf8);
        spawnIsle.position.set(0, 0, 12);
        worldGroup.add(spawnIsle);

        const portalIsle = createFloatingIsland(8.5, 11, 0x162b4d, 0x0b1628, 0x2dd4bf);
        portalIsle.position.set(0, 0, -24);
        worldGroup.add(portalIsle);

        // Side islands hosting sky crystals
        const sideCoords: [number, number, number][] = [
          [-10, 0.3, 4],
          [10, 0.6, 2],
          [-8, 0.8, -11],
          [8, 1.0, -12],
        ];
        for (const [x, y, z] of sideCoords) {
          const isle = createFloatingIsland(4.6, 6.5, 0x1e3a5f, 0x0d1b33, 0x7dd3fc);
          isle.position.set(x, y, z);
          worldGroup.add(isle);
        }

        // Breath-responsive floating wind bridge platforms
        const bridgeCoords: [number, number, number][] = [
          [0, -1.8, 3],
          [0, -2.1, -4],
          [0, -1.7, -11],
          [0, -1.4, -17],
        ];
        for (const [x, y, z] of bridgeCoords) {
          const plat = createFloatingIsland(3.1, 2.2, 0x0f2d4a, 0x091a2e, 0x38bdf8);
          plat.position.set(x, y, z);
          worldGroup.add(plat);
          breathPlatforms.push({ group: plat, baseY: y, liftAmount: 2.0 });
        }

        // Distant ambient floating spires
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.3;
          const spire = createFloatingIsland(3.2, 8.5, 0x241942, 0x100c21, 0xfbbf24);
          spire.position.set(Math.cos(a) * 32, -2 + (i % 3) * 4, Math.sin(a) * 32 - 5);
          worldGroup.add(spire);
        }

        // Purple atmospheric cloud banks below the floating islands
        const cloudMat = new THREE.MeshStandardMaterial({
          color: 0x4c2b85,
          emissive: 0x2e1065,
          emissiveIntensity: 0.45,
          roughness: 0.95,
          metalness: 0.0,
          transparent: true,
          opacity: 0.42,
        });
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2;
          const r = 18 + (i % 3) * 10;
          const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(4.8 + (i % 2) * 2.5, 1), cloudMat);
          puff.scale.set(2.2, 0.52, 1.5);
          puff.position.set(Math.cos(a) * r, -5.8 - (i % 2) * 1.4, Math.sin(a) * r - 5);
          worldGroup.add(puff);
        }
      } else if (realmId === 'shadow-vault') {
        // Monolithic obsidian pillars framing the chamber
        for (let i = 0; i < 10; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const z = 10 - Math.floor(i / 2) * 8;
          const col = new THREE.Mesh(
            new THREE.BoxGeometry(1.8, 12, 1.8),
            new THREE.MeshStandardMaterial({
              color: 0x0e091c,
              map: stoneTex,
              roughness: 0.55,
              metalness: 0.65,
            })
          );
          col.position.set(side * 14, 6, z);
          col.castShadow = true;
          worldGroup.add(col);
        }

        // 3 HRV Energy Shield Barrier Arches blocking the central sanctum path
        const barrierZs = [4, -4, -12];
        for (const z of barrierZs) {
          const barrier = createShadowBarrierArch(new THREE.Vector3(0, 0, z), 7.5, 0x9270ff);
          shadowBarriers.push(barrier);
          worldGroup.add(barrier.group);
        }
      } else if (realmId === 'unknown-realm') {
        // Four veiled discovery monoliths — each responds to one distinct signal!
        const specs: {
          pos: [number, number, number];
          hex: number;
          sig: 'pulse' | 'breath' | 'hrv' | 'expression';
        }[] = [
          { pos: [-10.5, 0, 5.5], hex: 0x42e8ff, sig: 'pulse' },
          { pos: [10.5, 0, 5.5], hex: 0x526dff, sig: 'breath' },
          { pos: [-10.5, 0, -7.5], hex: 0x9270ff, sig: 'hrv' },
          { pos: [10.5, 0, -7.5], hex: 0x34d399, sig: 'expression' },
        ];
        for (const s of specs) {
          const mono = createDiscoveryMonolith(new THREE.Vector3(...s.pos), s.hex, s.sig);
          discoveryMonoliths.push(mono);
          worldGroup.add(mono.group);
        }

        // Circular sanctum ring inscribed on the floor
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(13.5, 14.2, 64),
          new THREE.MeshBasicMaterial({
            color: 0x9270ff,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(0, 0.05, -2);
        worldGroup.add(ring);

        // Colossal abstract cosmic rings suspended in the sky
        const cosmicRing1 = new THREE.Mesh(
          new THREE.TorusGeometry(28, 0.28, 10, 96),
          new THREE.MeshStandardMaterial({
            color: 0x42e8ff,
            emissive: 0x42e8ff,
            emissiveIntensity: 0.9,
            roughness: 0.2,
            metalness: 0.8,
          })
        );
        cosmicRing1.position.set(0, 12, -16);
        cosmicRing1.rotation.set(Math.PI / 3.2, 0.25, 0);
        worldGroup.add(cosmicRing1);

        const cosmicRing2 = new THREE.Mesh(
          new THREE.TorusGeometry(34, 0.22, 10, 96),
          new THREE.MeshStandardMaterial({
            color: 0x9270ff,
            emissive: 0x9270ff,
            emissiveIntensity: 0.85,
            roughness: 0.2,
            metalness: 0.8,
          })
        );
        cosmicRing2.position.set(0, 14, -18);
        cosmicRing2.rotation.set(-Math.PI / 4, -0.35, 0.4);
        worldGroup.add(cosmicRing2);
      }

      // Collectible Energy Crystals (veiled in Unknown Realm until respective signal fires)
      const revealOrder: ('pulse' | 'breath' | 'hrv' | 'expression')[] = [
        'pulse',
        'breath',
        'hrv',
        'expression',
      ];
      theme.crystalPositions.forEach((pos, idx) => {
        const node = createCollectibleCrystal(
          theme.crystalHex,
          new THREE.Vector3(...pos),
          realmId === 'unknown-realm' ? revealOrder[idx] : undefined
        );
        crystals.push(node);
        worldGroup!.add(node.group);
      });

      // Destination Ancient Portal
      portal = createAncientPortal(
        theme.accentHex,
        theme.secondaryHex,
        stoneTex,
        new THREE.Vector3(...theme.portalPos)
      );
      worldGroup.add(portal.group);

      // Atmospheric drifting particles
      const pCount = reducedRef.current ? 120 : 320;
      const pPos = new Float32Array(pCount * 3);
      particleBaseY = new Float32Array(pCount);
      for (let i = 0; i < pCount; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 60;
        const py = Math.random() * 14 + 0.5;
        pPos[i * 3 + 1] = py;
        particleBaseY[i] = py;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 60 - 6;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const pMat = new THREE.PointsMaterial({
        size: 0.45,
        map: glowSpriteTex,
        color: theme.particleHex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      particles = new THREE.Points(pGeo, pMat);
      worldGroup.add(particles);

      scene.add(worldGroup);

      // Place player at spawn point
      playerPos.set(...theme.spawnPos);
      playerVel.set(0, 0, 0);
      playerYaw = Math.PI;
      camYaw = 0;
      player.group.position.copy(playerPos);
      player.group.rotation.y = playerYaw;
    }

    buildRealm(realmRef.current);
    lastBuiltKey = `${realmRef.current}:${resetNonceRef.current}`;

    if (!isSoftwareGl) {
      try {
        renderer.compile(scene, camera);
      } catch {
        // Ignore shader pre-warm quirks
      }
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let lastHudSyncMs = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const store = useGameStore.getState();

      // Check realm switch or restart
      const targetKey = `${realmRef.current}:${resetNonceRef.current}`;
      if (targetKey !== lastBuiltKey) {
        buildRealm(realmRef.current);
        lastBuiltKey = targetKey;
      }

      if (!store.paused && store.screen === 'bioverse') {
        // 1. Step centralized SignalEngine
        const mapped = sharedSignalEngine.step(
          dt,
          store.rawSignals,
          manualSignalInputs,
          store.sdkSessionActive && store.inputMode === 'live-sdk'
        );

        // Throttled store sync (~12 Hz) to keep React ultra-fast
        if (performance.now() - lastHudSyncMs > 85) {
          lastHudSyncMs = performance.now();
          store.setMappedSignals(mapped);
        }

        // Track discovered abilities
        if (mapped.pulseBurstActive) store.discoverAbility('pulse');
        if (mapped.breathLevel > 0.35) store.discoverAbility('breath');
        if (mapped.shieldActive) store.discoverAbility('hrv');
        if (mapped.expressionTriggerActive) store.discoverAbility('expression');

        // 2. Player movement relative to camera yaw
        let moveX = 0;
        let moveZ = 0;
        if (keys.has('KeyW') || keys.has('ArrowUp')) moveZ -= 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) moveZ += 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) moveX -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) moveX += 1;

        const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 13.5 : 8.5;
        if (moveX !== 0 || moveZ !== 0) {
          const len = Math.hypot(moveX, moveZ);
          moveX /= len;
          moveZ /= len;
          const sinY = Math.sin(camYaw);
          const cosY = Math.cos(camYaw);
          const worldDx = moveX * cosY + moveZ * sinY;
          const worldDz = -moveX * sinY + moveZ * cosY;
          playerVel.x = THREE.MathUtils.damp(playerVel.x, worldDx * speed, 10, dt);
          playerVel.z = THREE.MathUtils.damp(playerVel.z, worldDz * speed, 10, dt);
          const targetYaw = Math.atan2(worldDx, worldDz);
          let deltaYaw = targetYaw - playerYaw;
          while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
          while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
          playerYaw += deltaYaw * Math.min(1, dt * 11);
        } else {
          playerVel.x = THREE.MathUtils.damp(playerVel.x, 0, 9, dt);
          playerVel.z = THREE.MathUtils.damp(playerVel.z, 0, 9, dt);
        }

        const nextX = THREE.MathUtils.clamp(playerPos.x + playerVel.x * dt, -22, 22);
        const nextZ = THREE.MathUtils.clamp(playerPos.z + playerVel.z * dt, -26.5, 19);

        // Shadow Vault barrier check — pass smoothly when shield is engaged
        let blocked = false;
        if (store.currentRealm === 'shadow-vault') {
          for (const barrier of shadowBarriers) {
            const distZ = Math.abs(nextZ - barrier.group.position.z);
            const inLane = Math.abs(nextX) < 4.2;
            if (distZ < 0.75 && inLane && !barrier.activated) {
              if (mapped.shieldActive || mapped.shieldHarmony > 0.35) {
                barrier.activated = true;
                (barrier.field.material as THREE.MeshBasicMaterial).color.setHex(0x34d399);
                (barrier.field.material as THREE.MeshBasicMaterial).opacity = 0.08;
                bioAudio.playShieldToggle(true);
                store.setContextualHint('Harmonic barrier tuned! Proceed toward the Vault Seal.');
              } else {
                blocked = true;
                store.setContextualHint('Barrier locked. Engage HRV Energy Shield [F] to pass.');
              }
            }
          }
        }

        if (!blocked) {
          playerPos.x = nextX;
          playerPos.z = nextZ;
        }
        playerPos.y = Math.sin(elapsed * 2.2) * 0.09;

        player.group.position.copy(playerPos);
        player.group.rotation.y = playerYaw;

        // 3. Animate player avatar driven by smoothed signals
        player.core.rotation.y += dt * (1.2 + mapped.pulsePower * 3.8);
        player.core.scale.setScalar(1 + mapped.pulsePower * 0.22 + Math.sin(elapsed * 4) * 0.03);
        player.innerRing.rotation.x += dt * (0.9 + mapped.breathLevel * 2.2);
        player.innerRing.rotation.z += dt * 0.6;
        player.outerRing.rotation.y -= dt * (0.7 + mapped.shieldHarmony * 2.6);
        player.pulseHalo.scale.setScalar(1 + mapped.pulsePower * 0.95);
        (player.pulseHalo.material as THREE.MeshBasicMaterial).opacity =
          0.22 + mapped.pulsePower * 0.55;

        const shieldMat = player.shieldDome.material as THREE.MeshPhysicalMaterial;
        const targetShieldOp = mapped.shieldActive ? 0.34 : mapped.shieldHarmony * 0.22;
        shieldMat.opacity = THREE.MathUtils.damp(shieldMat.opacity, targetShieldOp, 8, dt);
        player.shieldDome.rotation.y += dt * 0.55;
        player.glowLight.intensity = 2.4 + mapped.pulsePower * 2.2 + (mapped.expressionTriggerActive ? 1.8 : 0);

        player.pylons.forEach((p, idx) => {
          const a = elapsed * 1.1 + (idx * Math.PI * 2) / 3;
          p.position.set(
            Math.cos(a) * (0.72 + mapped.breathLevel * 0.28),
            1.38 + Math.sin(elapsed * 3 + idx) * 0.14,
            Math.sin(a) * (0.72 + mapped.breathLevel * 0.28)
          );
        });

        // 4. Realm-specific environmental reactivity
        const realmMeta = REALMS.find((r) => r.id === store.currentRealm);
        const targetCrystals = realmMeta?.crystalTarget ?? 4;

        // Trees sway with Breath Control
        for (const t of trees) {
          t.rotation.z = Math.sin(elapsed * 1.4 + t.position.x * 0.2) * (0.015 + mapped.breathLevel * 0.045);
        }

        // Sky Kingdom floating wind bridge lift
        for (let i = 0; i < breathPlatforms.length; i++) {
          const plat = breathPlatforms[i];
          const lift = plat.baseY + mapped.breathLevel * plat.liftAmount + Math.sin(elapsed * 1.5 + i) * 0.18;
          plat.group.position.y = THREE.MathUtils.damp(plat.group.position.y, lift, 4.5, dt);
        }

        // Unknown Realm discovery monoliths
        if (store.currentRealm === 'unknown-realm') {
          for (const mono of discoveryMonoliths) {
            if (!mono.discovered) {
              const dist = playerPos.distanceTo(mono.group.position);
              const sigMatch =
                (mono.signal === 'pulse' && mapped.pulseBurstActive) ||
                (mono.signal === 'breath' && mapped.breathLevel > 0.35) ||
                (mono.signal === 'hrv' && mapped.shieldActive) ||
                (mono.signal === 'expression' && mapped.expressionTriggerActive);
              if (sigMatch && dist < 14) {
                mono.discovered = true;
                (mono.core.material as THREE.MeshPhysicalMaterial).emissiveIntensity = 1.8;
                (mono.halo.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.5;
                bioAudio.playPortalOpen();
                store.setContextualHint(`Discovered ${mono.signal.toUpperCase()} Echo! Hidden crystal revealed.`);
                const matchCrystal = crystals.find((c) => c.requiredRevealSignal === mono.signal);
                if (matchCrystal) {
                  matchCrystal.revealed = true;
                  const sMat = matchCrystal.shard.material as THREE.MeshPhysicalMaterial;
                  sMat.opacity = 0.96;
                  sMat.emissiveIntensity = 1.4;
                  const rMat = matchCrystal.ring.material as THREE.MeshStandardMaterial;
                  rMat.opacity = 0.9;
                  rMat.emissiveIntensity = 1.2;
                }
              }
            } else {
              mono.core.rotation.y += dt * 1.9;
              mono.halo.rotation.z += dt * 1.4;
            }
          }
        }

        // 5. Collectible crystals rotation & pickup
        for (const c of crystals) {
          if (c.collected) continue;
          c.shard.rotation.y += dt * 1.45;
          c.shard.position.y = 1.4 + Math.sin(elapsed * 2.5 + c.basePos.x) * 0.22;
          c.ring.rotation.z -= dt * 1.1;

          const dist = playerPos.distanceTo(c.basePos);
          if (c.revealed && dist < 2.15) {
            c.collected = true;
            c.group.visible = false;
            store.collectCrystal(store.currentRealm);
          }
        }

        // 6. Ancient Portal charge & activation
        const collectedCount = store.realmCrystals[store.currentRealm] ?? 0;
        const hasAllCrystals = collectedCount >= targetCrystals;

        if (portal) {
          const distPortal = playerPos.distanceTo(portal.position);
          if (hasAllCrystals) {
            const charging =
              store.currentRealm === 'crystal-forest'
                ? mapped.pulsePower > 0.2 || mapped.pulseBurstActive || distPortal < 5.5
                : store.currentRealm === 'sky-kingdom'
                  ? mapped.breathLevel > 0.2 || distPortal < 5.5
                  : store.currentRealm === 'shadow-vault'
                    ? mapped.shieldActive || mapped.shieldHarmony > 0.2 || distPortal < 5.5
                    : mapped.expressionTriggerActive || distPortal < 6;

            if (charging) {
              gateCharge = Math.min(1, gateCharge + dt * 0.65);
            } else {
              gateCharge = Math.min(1, gateCharge + dt * 0.16);
            }
            if (gateCharge >= 1) {
              store.unlockPortal(store.currentRealm);
            }
          }

          const portalActive = store.realmPortalUnlocked[store.currentRealm] ? 1 : gateCharge;
          const vMat = portal.vortex.material as THREE.ShaderMaterial;
          vMat.uniforms.uTime.value = elapsed;
          vMat.uniforms.uActive.value = THREE.MathUtils.damp(
            vMat.uniforms.uActive.value,
            portalActive,
            5,
            dt
          );

          portal.outerRing.rotation.z += dt * (0.35 + portalActive * 1.8);
          portal.innerRing.rotation.z -= dt * (0.55 + portalActive * 2.2);
          portal.coreLight.intensity = 1.8 + portalActive * 4.5;
          (portal.chargeGlow.material as THREE.MeshBasicMaterial).opacity =
            0.2 + portalActive * 0.65;

          // Step into awakened portal to complete realm!
          if (
            store.realmPortalUnlocked[store.currentRealm] &&
            distPortal < 3.0 &&
            !portalTransitionLocked
          ) {
            portalTransitionLocked = true;
            store.completeRealm(store.currentRealm);
          }
        }

        // 7. Atmospheric particles drift
        if (particles && particleBaseY) {
          const arr = (particles.geometry.attributes.position as THREE.BufferAttribute)
            .array as Float32Array;
          for (let i = 0; i < particleBaseY.length; i++) {
            arr[i * 3 + 1] =
              particleBaseY[i] +
              Math.sin(elapsed * 0.7 + i * 0.3) * 0.45 +
              mapped.breathPhase * mapped.breathLevel * 0.55;
          }
          (particles.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
        }
      }

      // Smooth damped third-person camera orbit
      const camX = playerPos.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
      const camY = playerPos.y + Math.sin(camPitch) * camDist + 1.8;
      const camZ = playerPos.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist;
      _targetCamPos.set(camX, camY, camZ);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 7, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 7, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 7, dt);

      _lookTarget.copy(playerPos).add(_vec3.set(0, 1.8, -0.8));
      camera.lookAt(_lookTarget);

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      if (worldGroup) disposeObjectTree(worldGroup);
      disposeObjectTree(player.group);
      starGeo.dispose();
      starMat.dispose();
      envTexture.dispose();
      contactShadowTex.dispose();
      glowSpriteTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#03060f] p-8 text-center">
        <div className="max-w-md border border-cyan-500/30 bg-[#070d1d] p-8 rounded-xl">
          <h2 className="font-display text-xl font-semibold text-cyan-300">
            3D Viewport Unavailable
          </h2>
          <p className="mt-3 text-sm text-slate-300">{webglError}</p>
        </div>
      </div>
    );
  }

  return <div ref={containerRef} className="absolute inset-0 h-full w-full" />;
}
