'use client';

import {
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import Image from 'next/image';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  HERO_DRINKS,
  computeDrinkTransform,
  extractStudioCutout,
  type HeroDrinkSpec,
} from '@/lib/hero-drinks';
import {useReducedMotion} from '@/hooks/use-reduced-motion';
import {cn} from '@/lib/utils';

interface HeroDrinksStageProps {
  scrollProgressRef: MutableRefObject<number>;
  className?: string;
}

interface DrinkRig {
  spec: HeroDrinkSpec;
  group: THREE.Group;
  frontMesh: THREE.Mesh;
  materials: THREE.Material[];
  shadowMaterial: THREE.MeshBasicMaterial;
  frontTexture?: THREE.CanvasTexture;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      4,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(6, 1, 14, 0.72)');
    grad.addColorStop(0.55, 'rgba(10, 2, 22, 0.32)');
    grad.addColorStop(1, 'rgba(10, 2, 22, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

async function buildDrinkCutoutTexture(
  src: string,
  maxAnisotropy: number
): Promise<THREE.CanvasTexture> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new window.Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Failed to load ${src}`));
    el.src = src;
  });

  const maxDim = 560;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(32, Math.round(img.naturalWidth * scale));
  const h = Math.max(32, Math.round(img.naturalHeight * scale));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = w;
  workCanvas.height = h;
  const workCtx = workCanvas.getContext('2d', {willReadFrequently: true});
  if (!workCtx) {
    throw new Error('2D context unavailable');
  }

  workCtx.drawImage(img, 0, 0, w, h);
  const imgData = workCtx.getImageData(0, 0, w, h);
  const bounds = extractStudioCutout(imgData.data, w, h);
  workCtx.putImageData(imgData, 0, 0);

  const cropW = Math.max(8, bounds.maxX - bounds.minX + 1);
  const cropH = Math.max(8, bounds.maxY - bounds.minY + 1);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = cropW;
  outCanvas.height = cropH;
  const outCtx = outCanvas.getContext('2d');
  if (outCtx) {
    outCtx.drawImage(
      workCanvas,
      bounds.minX,
      bounds.minY,
      cropW,
      cropH,
      0,
      0,
      cropW,
      cropH
    );
  }

  const texture = new THREE.CanvasTexture(outCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  texture.needsUpdate = true;
  return texture;
}

function buildDrinkMeshRig(
  spec: HeroDrinkSpec,
  shadowTexture: THREE.CanvasTexture
): DrinkRig {
  const group = new THREE.Group();
  const materials: THREE.Material[] = [];

  const points = spec.profile.map((p) => new THREE.Vector2(p.r, p.y));
  const maxR = Math.max(...spec.profile.map((p) => p.r));
  const maxY = Math.max(...spec.profile.map((p) => p.y));

  // Part 1: Full 360-degree PBR glass / brushed aluminum bottle shell
  const bodyGeo = new THREE.LatheGeometry(points, 36);
  bodyGeo.computeVertexNormals();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: spec.glassColor,
    metalness: spec.metalness,
    roughness: spec.roughness,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.35,
    transparent: true,
    opacity: 0,
  });
  materials.push(bodyMat);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyMesh.renderOrder = 1;
  group.add(bodyMesh);

  // Part 2: Curved front-hemisphere artwork shell with planar orthographic UVs
  const frontPoints = spec.profile.map(
    (p) => new THREE.Vector2(p.r > 0.01 ? p.r * 1.022 : p.r, p.y)
  );
  const frontGeo = new THREE.LatheGeometry(
    frontPoints,
    30,
    -Math.PI * 0.44,
    Math.PI * 0.88
  );
  const posAttr = frontGeo.attributes.position;
  const uvAttr = frontGeo.attributes.uv;
  // Don Julio cutout includes the cork knob above the glass lip, so crop UV top cleanly to the lip
  const texTopRatio = spec.capStyle === 'cork' ? 0.855 : 1.0;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const u = THREE.MathUtils.clamp(0.5 + vx / (2 * maxR), 0.005, 0.995);
    const v = THREE.MathUtils.clamp((vy / maxY) * texTopRatio, 0.005, 0.995);
    uvAttr.setXY(i, u, v);
  }
  uvAttr.needsUpdate = true;
  frontGeo.computeVertexNormals();

  const frontMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: spec.id === 'heineken' ? 0.26 : 0.05,
    roughness: spec.id === 'heineken' ? 0.28 : 0.24,
    envMapIntensity: 0.9,
    transparent: true,
    opacity: 0,
    alphaTest: 0.08,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  frontMat.userData.isArtwork = true;
  materials.push(frontMat);

  const frontMesh = new THREE.Mesh(frontGeo, frontMat);
  frontMesh.renderOrder = 3;
  frontMesh.visible = false;
  group.add(frontMesh);

  // Part 3 & 4: Sculpted 3D cap / cork / foil / metallic aluminum lid
  const capMat = new THREE.MeshStandardMaterial({
    color: spec.capColor,
    metalness:
      spec.capStyle === 'cork' ? 0.08 : spec.capStyle === 'can-lid' ? 0.92 : 0.72,
    roughness:
      spec.capStyle === 'cork' ? 0.48 : spec.capStyle === 'can-lid' ? 0.18 : 0.24,
    envMapIntensity: 1.25,
    transparent: true,
    opacity: 0,
  });
  materials.push(capMat);

  if (spec.capStyle === 'cork') {
    const woodKnob = new THREE.Mesh(
      new THREE.SphereGeometry(0.195, 24, 18),
      capMat
    );
    woodKnob.scale.set(1, 0.72, 1);
    woodKnob.position.y = maxY + 0.12;
    group.add(woodKnob);

    const neckBandMat = new THREE.MeshStandardMaterial({
      color: 0x161f38,
      metalness: 0.25,
      roughness: 0.4,
      transparent: true,
      opacity: 0,
    });
    materials.push(neckBandMat);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.156, 0.156, 0.22, 24, 1, true),
      neckBandMat
    );
    band.position.y = maxY - 0.19;
    group.add(band);
  } else if (spec.capStyle === 'can-lid') {
    const topRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.255, 0.014, 10, 32),
      capMat
    );
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = maxY;
    group.add(topRim);

    const topPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.252, 0.252, 0.012, 32),
      capMat
    );
    topPlate.position.y = maxY - 0.01;
    group.add(topPlate);

    const bottomRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.244, 0.012, 10, 32),
      capMat
    );
    bottomRim.rotation.x = Math.PI / 2;
    bottomRim.position.y = 0.01;
    group.add(bottomRim);
  } else if (spec.capStyle === 'foil') {
    const foil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.124, 0.165, 0.56, 28),
      capMat
    );
    foil.position.y = maxY - 0.27;
    group.add(foil);
  } else if (spec.capStyle === 'crown') {
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.128, 0.132, 0.075, 16),
      capMat
    );
    crown.position.y = maxY - 0.01;
    group.add(crown);
  } else {
    const screw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.34, 24),
      capMat
    );
    screw.position.y = maxY - 0.16;
    group.add(screw);
  }

  // Contact shadow disc grounded under bottle pivot
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(
    new THREE.CircleGeometry(maxR * 1.45, 24),
    shadowMaterial
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.01;
  group.add(shadowMesh);

  return {
    spec,
    group,
    frontMesh,
    materials,
    shadowMaterial,
  };
}

export function HeroDrinksStage({
  scrollProgressRef,
  className,
}: HeroDrinksStageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
    } catch {
      window.setTimeout(() => setWebglFallback(true), 0);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(240, mount.clientWidth);
    const height = Math.max(260, mount.clientHeight);
    renderer.setSize(width, height, false);
    renderer.domElement.className = 'block h-full w-full';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, -0.18, 8.2);
    camera.lookAt(0, -0.18, 0);

    // Three-point warm/cool studio lighting rig + crisp front fill for labels
    const hemiLight = new THREE.HemisphereLight(0xefe9f7, 0x240944, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4df, 2.45);
    keyLight.position.set(3.8, 5.4, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const frontFillLight = new THREE.DirectionalLight(0xf6f4ee, 0.95);
    frontFillLight.position.set(0.2, 1.0, 6.2);
    scene.add(frontFillLight);

    const rimLight = new THREE.DirectionalLight(0x0cc75a, 1.55);
    rimLight.position.set(-4.2, 2.8, -3.5);
    scene.add(rimLight);

    const goldAccentLight = new THREE.PointLight(0xffd42b, 1.6, 12);
    goldAccentLight.position.set(2.2, 1.6, 3.2);
    scene.add(goldAccentLight);

    const shadowTex = createContactShadowTexture();
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const rigs: DrinkRig[] = HERO_DRINKS.map((spec) => {
      const rig = buildDrinkMeshRig(spec, shadowTex);
      stageGroup.add(rig.group);
      return rig;
    });

    const maxAniso = renderer.capabilities.getMaxAnisotropy?.() ?? 4;
    let disposed = false;

    // Load and flood-fill cutout textures cleanly from local user images
    rigs.forEach((rig) => {
      void buildDrinkCutoutTexture(rig.spec.imageSrc, maxAniso)
        .then((tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          rig.frontTexture = tex;
          for (const mat of rig.materials) {
            if (mat.userData.isArtwork && mat instanceof THREE.MeshStandardMaterial) {
              mat.map = tex;
              mat.needsUpdate = true;
            }
          }
          rig.frontMesh.visible = true;
        })
        .catch(() => {
          // Keeps physical tinted bottle fallback cleanly visible if texture fails
        });
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerSmoothX = 0;
    let pointerSmoothY = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTargetX = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTargetY = THREE.MathUtils.clamp(ny, -1, 1);
    };
    const onPointerLeave = () => {
      pointerTargetX = 0;
      pointerTargetY = 0;
    };
    mount.addEventListener('pointermove', onPointerMove);
    mount.addEventListener('pointerleave', onPointerLeave);

    const onResize = () => {
      if (!mount || disposed) return;
      const w = Math.max(240, mount.clientWidth);
      const h = Math.max(280, mount.clientHeight);
      camera.aspect = w / h;
      camera.position.z = w < 440 ? 9.1 : 8.2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    if (width < 440 || camera.aspect < 0.9) {
      camera.position.z = 9.1;
      camera.updateProjectionMatrix();
    }
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mount);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const startMs = performance.now();
    let lastMs = startMs;
    let frameId = 0;
    let smoothScroll = scrollProgressRef.current;
    let lastStageState = '';

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (sync) gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (sync && state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      const nowMs = performance.now();
      const delta = Math.min(0.15, Math.max(0.001, (nowMs - lastMs) / 1000));
      const elapsed = (nowMs - startMs) / 1000;
      lastMs = nowMs;

      // Wall-clock driven load progress so slow software WebGL still lands cleanly at ~1.05s
      const loadProgress = reducedMotion ? 1 : Math.min(1, elapsed / 1.05);

      smoothScroll = reducedMotion
        ? scrollProgressRef.current
        : THREE.MathUtils.damp(smoothScroll, scrollProgressRef.current, 10, delta);

      const stageState =
        smoothScroll > 0.12
          ? 'hovering-scroll'
          : loadProgress >= 1
            ? 'hovering'
            : 'entering';
      if (rootRef.current && stageState !== lastStageState) {
        rootRef.current.dataset.stageState = stageState;
        lastStageState = stageState;
      }

      pointerSmoothX = THREE.MathUtils.damp(
        pointerSmoothX,
        pointerTargetX,
        6,
        delta
      );
      pointerSmoothY = THREE.MathUtils.damp(
        pointerSmoothY,
        pointerTargetY,
        6,
        delta
      );

      stageGroup.rotation.y = pointerSmoothX * 0.14;
      stageGroup.rotation.x = pointerSmoothY * 0.06;

      for (let i = 0; i < rigs.length; i++) {
        const rig = rigs[i];
        const state = computeDrinkTransform({
          spec: rig.spec,
          loadProgress,
          scrollOut: smoothScroll,
          elapsed: reducedMotion ? 0 : elapsed,
          index: i,
        });

        rig.group.position.set(
          state.position[0],
          state.position[1],
          state.position[2]
        );
        rig.group.rotation.set(
          state.rotation[0],
          state.rotation[1],
          state.rotation[2]
        );
        rig.group.scale.setScalar(state.scale);

        for (const mat of rig.materials) {
          mat.opacity = state.opacity;
          mat.visible = state.opacity > 0.015;
        }
        rig.shadowMaterial.opacity = state.opacity * 0.42;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      tick();
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      mount.removeEventListener('pointermove', onPointerMove);
      mount.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      for (const rig of rigs) {
        rig.group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
          }
        });
        for (const mat of rig.materials) {
          mat.dispose();
        }
        rig.shadowMaterial.dispose();
        rig.frontTexture?.dispose();
      }
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, scrollProgressRef]);

  return (
    <div
      ref={rootRef}
      data-hero-3d-ready={!webglFallback ? 'true' : 'fallback'}
      data-stage-state="entering"
      data-drinks-persistent="true"
      className={cn(
        'relative flex h-[340px] w-full min-w-0 items-center justify-center sm:h-[420px] lg:h-[470px]',
        className
      )}
    >
      {/* Ambient aubergine/emerald stage backdrop */}
      <div
        aria-hidden="true"
        className="glow-purple-spot pointer-events-none absolute inset-4 rounded-full opacity-95"
      />

      {/* Big Ten10 Cocktails crest logo centered inside the hovering 3D drinks ring */}
      <div className="pointer-events-none relative z-10 -translate-y-4 sm:-translate-y-5">
        <Image
          src="/brand/logo.png"
          alt="Ten10 Cocktails crest"
          width={260}
          height={260}
          priority
          className="h-44 w-44 object-contain drop-shadow-[0_18px_36px_rgba(6,1,14,0.65)] sm:h-56 sm:w-56 lg:h-64 lg:w-64"
        />
      </div>

      {webglFallback ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-between px-3 sm:px-6"
        >
          <div className="flex flex-col gap-3">
            {HERO_DRINKS.slice(0, 2).map((drink) => (
              <div
                key={drink.id}
                className="relative h-28 w-16 overflow-hidden rounded-xl border border-cream/15 bg-purple-soft/60 p-1 sm:h-36 sm:w-20"
              >
                <Image
                  src={drink.imageSrc}
                  alt={drink.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-3">
            {HERO_DRINKS.slice(2, 4).map((drink) => (
              <div
                key={drink.id}
                className="relative h-28 w-16 overflow-hidden rounded-xl border border-cream/15 bg-purple-soft/60 p-1 sm:h-36 sm:w-20"
              >
                <Image
                  src={drink.imageSrc}
                  alt={drink.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div
          ref={canvasMountRef}
          aria-label="3D drinks hovering persistently around the Ten10 Cocktails logo"
          className="absolute inset-0 z-20 h-full w-full min-w-0 overflow-hidden"
        />
      )}
    </div>
  );
}
