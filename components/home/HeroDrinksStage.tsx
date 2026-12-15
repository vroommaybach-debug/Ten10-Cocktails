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
  extractBottleSilhouetteSlices,
  extractStudioCutout,
  type HeroDrinkSpec,
  type SilhouetteSlice,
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
  backMesh: THREE.Mesh;
  materials: THREE.Material[];
  frontTexture?: THREE.CanvasTexture;
}

interface DrinkCutoutAsset {
  texture: THREE.CanvasTexture;
  slices: SilhouetteSlice[];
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

async function buildDrinkCutoutAsset(
  src: string,
  maxAnisotropy: number
): Promise<DrinkCutoutAsset> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new window.Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Failed to load ${src}`));
    el.src = src;
  });

  const maxDim = 640;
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
  const slices = extractBottleSilhouetteSlices(imgData.data, w, bounds, 36);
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
  return {texture, slices};
}

function smoothRadii(slices: SilhouetteSlice[]): number[] {
  return slices.map((slice, idx) => {
    if (idx === 0 || idx === slices.length - 1) {
      return slice.rNorm;
    }
    return (
      slices[idx - 1].rNorm * 0.15 +
      slice.rNorm * 0.7 +
      slices[idx + 1].rNorm * 0.15
    );
  });
}

function buildSilhouetteBottleGeometries(
  slices: SilhouetteSlice[],
  targetHeight: number
): {frontGeo: THREE.BufferGeometry; backGeo: THREE.BufferGeometry} {
  const radii = smoothRadii(slices);
  const rows = slices.length;

  // Front curved label surface sculpted 1:1 to each bottle's true pixel silhouette
  const frontRadialSegs = 32;
  const frontThetaMax = Math.PI * 0.44;
  const sinMax = Math.sin(frontThetaMax);
  const frontPositions: number[] = [];
  const frontUvs: number[] = [];
  const frontIndices: number[] = [];

  for (let i = 0; i < rows; i++) {
    const slice = slices[i];
    const y = (slice.yNorm - 0.5) * targetHeight;
    const r = Math.max(0.015, radii[i] * targetHeight);
    const spanU = Math.max(0.02, slice.rightU - slice.leftU);
    const margin = Math.min(0.012, spanU * 0.045);
    const uStart = slice.leftU + margin;
    const uEnd = Math.max(uStart + 0.01, slice.rightU - margin);

    for (let j = 0; j <= frontRadialSegs; j++) {
      const ratio = j / frontRadialSegs;
      const theta = -frontThetaMax + ratio * (frontThetaMax * 2);
      const x = r * Math.sin(theta);
      const z = r * Math.cos(theta);
      frontPositions.push(x, y, z);

      const orthoT = 0.5 + 0.5 * (Math.sin(theta) / sinMax);
      const u = THREE.MathUtils.clamp(
        THREE.MathUtils.lerp(uStart, uEnd, orthoT),
        0.002,
        0.998
      );
      frontUvs.push(u, THREE.MathUtils.clamp(slice.yNorm, 0.002, 0.998));
    }
  }

  for (let i = 0; i < rows - 1; i++) {
    for (let j = 0; j < frontRadialSegs; j++) {
      const a = i * (frontRadialSegs + 1) + j;
      const b = a + 1;
      const c = (i + 1) * (frontRadialSegs + 1) + j;
      const d = c + 1;
      frontIndices.push(a, b, d, a, d, c);
    }
  }

  const frontGeo = new THREE.BufferGeometry();
  frontGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(frontPositions, 3)
  );
  frontGeo.setAttribute('uv', new THREE.Float32BufferAttribute(frontUvs, 2));
  frontGeo.setIndex(frontIndices);
  frontGeo.computeVertexNormals();

  // Slimmed rear hemisphere strictly tucked inside front contour so zero rim/bubble bulges appear
  const backRadialSegs = 24;
  const backThetaStart = frontThetaMax - 0.04;
  const backThetaSpan = Math.PI * 2 - backThetaStart * 2;
  const backPositions: number[] = [];
  const backIndices: number[] = [];

  for (let i = 0; i < rows; i++) {
    const slice = slices[i];
    const y = (slice.yNorm - 0.5) * targetHeight;
    const r = Math.max(0.012, radii[i] * targetHeight * 0.94);

    for (let j = 0; j <= backRadialSegs; j++) {
      const ratio = j / backRadialSegs;
      const theta = backThetaStart + ratio * backThetaSpan;
      const x = r * Math.sin(theta);
      const z = r * Math.cos(theta);
      backPositions.push(x, y, z);
    }
  }

  for (let i = 0; i < rows - 1; i++) {
    for (let j = 0; j < backRadialSegs; j++) {
      const a = i * (backRadialSegs + 1) + j;
      const b = a + 1;
      const c = (i + 1) * (backRadialSegs + 1) + j;
      const d = c + 1;
      backIndices.push(a, b, d, a, d, c);
    }
  }

  // Watertight slim bottom & top cap fans inside the silhouette radius
  const capSegs = 28;
  const bottomCenterIdx = backPositions.length / 3;
  const bottomY = (slices[0].yNorm - 0.5) * targetHeight;
  const bottomR = Math.max(0.012, radii[0] * targetHeight * 0.93);
  backPositions.push(0, bottomY, 0);
  const bottomRingStart = backPositions.length / 3;
  for (let j = 0; j <= capSegs; j++) {
    const theta = (j / capSegs) * Math.PI * 2;
    backPositions.push(bottomR * Math.sin(theta), bottomY, bottomR * Math.cos(theta));
  }
  for (let j = 0; j < capSegs; j++) {
    backIndices.push(bottomCenterIdx, bottomRingStart + j + 1, bottomRingStart + j);
  }

  const topCenterIdx = backPositions.length / 3;
  const topY = (slices[rows - 1].yNorm - 0.5) * targetHeight;
  const topR = Math.max(0.012, radii[rows - 1] * targetHeight * 0.93);
  backPositions.push(0, topY, 0);
  const topRingStart = backPositions.length / 3;
  for (let j = 0; j <= capSegs; j++) {
    const theta = (j / capSegs) * Math.PI * 2;
    backPositions.push(topR * Math.sin(theta), topY, topR * Math.cos(theta));
  }
  for (let j = 0; j < capSegs; j++) {
    backIndices.push(topCenterIdx, topRingStart + j, topRingStart + j + 1);
  }

  const backGeo = new THREE.BufferGeometry();
  backGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(backPositions, 3)
  );
  backGeo.setIndex(backIndices);
  backGeo.computeVertexNormals();

  return {frontGeo, backGeo};
}

function buildDrinkMeshRig(spec: HeroDrinkSpec): DrinkRig {
  const group = new THREE.Group();
  // Hidden until exact silhouette cutout & slices resolve — prevents any oversized placeholder flash
  group.visible = false;
  const materials: THREE.Material[] = [];

  const backMat = new THREE.MeshPhysicalMaterial({
    color: spec.glassColor,
    metalness: spec.metalness,
    roughness: Math.max(0.26, spec.roughness),
    clearcoat: 0.35,
    clearcoatRoughness: 0.22,
    envMapIntensity: 0.72,
    transparent: true,
    opacity: 0,
  });
  materials.push(backMat);

  const backMesh = new THREE.Mesh(new THREE.BufferGeometry(), backMat);
  backMesh.renderOrder = 1;
  group.add(backMesh);

  const frontMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: spec.id === 'heineken' ? 0.22 : 0.04,
    roughness: spec.id === 'heineken' ? 0.26 : 0.22,
    envMapIntensity: 0.72,
    transparent: true,
    opacity: 0,
    alphaTest: 0.42,
    side: THREE.FrontSide,
  });
  materials.push(frontMat);

  const frontMesh = new THREE.Mesh(new THREE.BufferGeometry(), frontMat);
  frontMesh.renderOrder = 2;
  group.add(frontMesh);

  return {
    spec,
    group,
    frontMesh,
    backMesh,
    materials,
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
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = false;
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
    camera.position.set(0, -0.05, 8.2);
    camera.lookAt(0, -0.05, 0);

    // Balanced studio lighting without harsh blown-out specular boxes
    const hemiLight = new THREE.HemisphereLight(0xf3eefb, 0x240944, 1.12);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.2);
    keyLight.position.set(3.6, 5.2, 5.4);
    scene.add(keyLight);

    const frontFillLight = new THREE.DirectionalLight(0xfaf8f5, 1.05);
    frontFillLight.position.set(0.1, 0.8, 6.4);
    scene.add(frontFillLight);

    const rimLight = new THREE.DirectionalLight(0x0cc75a, 1.25);
    rimLight.position.set(-4.0, 2.6, -3.2);
    scene.add(rimLight);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const rigs: DrinkRig[] = HERO_DRINKS.map((spec) => {
      const rig = buildDrinkMeshRig(spec);
      stageGroup.add(rig.group);
      return rig;
    });

    const maxAniso = renderer.capabilities.getMaxAnisotropy?.() ?? 4;
    let disposed = false;

    // Load studio images, flood-fill backdrop cleanly, and sculpt exact 1:1 silhouette meshes
    rigs.forEach((rig) => {
      void buildDrinkCutoutAsset(rig.spec.imageSrc, maxAniso)
        .then(({texture, slices}) => {
          if (disposed) {
            texture.dispose();
            return;
          }
          const targetHeight = rig.spec.id === 'heineken' ? 1.24 : 2.15;
          const {frontGeo, backGeo} = buildSilhouetteBottleGeometries(
            slices,
            targetHeight
          );

          rig.frontMesh.geometry.dispose();
          rig.frontMesh.geometry = frontGeo;
          rig.backMesh.geometry.dispose();
          rig.backMesh.geometry = backGeo;

          rig.frontTexture = texture;
          const frontMat = rig.frontMesh.material as THREE.MeshStandardMaterial;
          frontMat.map = texture;
          frontMat.needsUpdate = true;

          rig.group.visible = true;
        })
        .catch(() => {
          // Leave missing texture rig hidden cleanly if asset fails to load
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
      camera.position.z = w < 440 ? 9.3 : 8.2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    if (width < 440 || camera.aspect < 0.9) {
      camera.position.z = 9.3;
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
        rig.frontTexture?.dispose();
      }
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
