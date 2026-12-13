import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useAppState } from '../../context/AppStateContext';
import { applyBotCustomizationToRig } from './botAppearanceBuilder';
import {
  createMascotAnimationRuntime,
  MascotAnimationRuntime,
  updateMascotAnimation,
} from './mascotAnimator';
import { MascotSize, MascotState, VoiceBridgeMascotProps } from './mascotTypes';
import { buildVoiceBridgeRobot, disposeRobotRig, RobotRig } from './robotBuilder';

const SIZE_CLASSES: Record<MascotSize, string> = {
  compact: 'w-[230px] h-[230px] sm:w-[270px] sm:h-[270px]',
  medium: 'w-[300px] h-[300px] sm:w-[355px] sm:h-[355px] lg:w-[385px] lg:h-[385px]',
  hero: 'w-full max-w-[600px] h-[400px] sm:h-[490px] lg:h-[570px]',
  studio: 'w-full max-w-[460px] h-[240px] md:h-[380px] lg:h-[450px]',
};

const STATE_LABELS: Record<MascotState, string> = {
  idle: 'Ready',
  attentive: 'Attentive',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
  success: 'Done',
  error: 'Recovering',
};

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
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

export const VoiceBridgeMascot: React.FC<VoiceBridgeMascotProps> = ({
  state = 'idle',
  size = 'medium',
  waveOnMount = false,
  interactive = true,
  allowDragRotate = false,
  customization: customizationProp,
  scrollProgress = 0,
  reducedMotion: reducedMotionProp,
  showStateBadge = false,
  onClick,
  className = '',
}) => {
  const { accessibility, botCustomization } = useAppState();
  const reducedMotion = reducedMotionProp ?? accessibility.reducedMotion;
  const activeCustomization = customizationProp ?? botCustomization;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<RobotRig | null>(null);
  const customizationRef = useRef(activeCustomization);
  customizationRef.current = activeCustomization;

  const dragYawRef = useRef<{ target: number; current: number; active: boolean; lastX: number; moved: boolean }>({
    target: 0,
    current: 0,
    active: false,
    lastX: 0,
    moved: false,
  });

  const runtimeRef = useRef<MascotAnimationRuntime>(
    createMascotAnimationRuntime(state, waveOnMount, reducedMotion)
  );
  const [webglFailed, setWebglFailed] = useState(false);

  // Sync reactive props into mutable animation runtime without rebuilding Three.js scene
  useEffect(() => {
    runtimeRef.current.state = state;
    if (state === 'success' && !reducedMotion) {
      runtimeRef.current.waveTimer = Math.max(runtimeRef.current.waveTimer, 1.5);
    }
  }, [state, reducedMotion]);

  useEffect(() => {
    runtimeRef.current.reducedMotion = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    runtimeRef.current.scrollProgress = scrollProgress;
  }, [scrollProgress]);

  // Apply real-time 3D skin, outfit, eyewear, headwear, and accessory changes immediately
  useEffect(() => {
    if (rigRef.current) {
      applyBotCustomizationToRig(rigRef.current.appearanceRig, activeCustomization);
    }
  }, [activeCustomization]);

  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initWidth = mountEl.clientWidth || 320;
    const initHeight = mountEl.clientHeight || 320;
    renderer.setSize(initWidth, initHeight, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.background = 'transparent';
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = null;

    // Studio Environment Map (RoomEnvironment) for pearl ceramic, metallic trims & glass visor reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Camera framed closely for strong presence while keeping full head, tall hats, space helmet, arms & feet uncropped
    const initAspect = initWidth / initHeight;
    const getCameraZ = (aspect: number) =>
      aspect < 1 ? Math.min(5.25, Math.max(4.12, 3.15 / Math.max(aspect, 0.6))) : 4.12;

    const camera = new THREE.PerspectiveCamera(34, initAspect, 0.1, 30);
    camera.position.set(0, 0.08, getCameraZ(initAspect));
    camera.lookAt(0, 0.07, 0);

    // Three-point Studio Lighting Rig calibrated for dark navy background contrast
    const hemiLight = new THREE.HemisphereLight(0xf8f6ff, 0x1e1b4b, 1.12);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.28);
    keyLight.position.set(2.8, 3.8, 4.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 12;
      keyLight.shadow.camera.left = -2;
      keyLight.shadow.camera.right = 2;
      keyLight.shadow.camera.top = 2;
      keyLight.shadow.camera.bottom = -2;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    // Subtle purple & cyan rim lights for clean specular edge separation against dark navy
    const purpleRim = new THREE.DirectionalLight(0xb794f4, 0.85);
    purpleRim.position.set(-3.2, 1.8, -2.4);
    scene.add(purpleRim);

    const cyanRim = new THREE.DirectionalLight(0x38bdf8, 0.88);
    cyanRim.position.set(3.0, -0.5, -2.2);
    scene.add(cyanRim);

    // Build Procedural 3D Robot + Apply Current Customization Immediately
    const robotRig = buildVoiceBridgeRobot();
    robotRig.root.position.y = -0.1;
    applyBotCustomizationToRig(robotRig.appearanceRig, customizationRef.current);
    rigRef.current = robotRig;
    scene.add(robotRig.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver scheduled via rAF + deduplicated to prevent ResizeObserver loop errors
    let lastW = initWidth;
    let lastH = initHeight;
    let resizeRafId = 0;

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      const w = Math.max(1, Math.floor(entry.contentRect.width));
      const h = Math.max(1, Math.floor(entry.contentRect.height));
      if (w === lastW && h === lastH) return;

      window.cancelAnimationFrame(resizeRafId);
      resizeRafId = window.requestAnimationFrame(() => {
        if (disposed) return;
        lastW = w;
        lastH = h;
        const aspect = w / h;
        camera.aspect = aspect;
        camera.position.z = getCameraZ(aspect);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
    });
    resizeObserver.observe(mountEl);

    // WebGL context loss safety
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Animation loop with Software-WebGL afterDraw pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const syncState = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (syncState === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      dragYawRef.current.current = THREE.MathUtils.damp(
        dragYawRef.current.current,
        dragYawRef.current.target,
        10,
        Math.min(delta, 0.05)
      );
      robotRig.root.rotation.y = dragYawRef.current.current;

      updateMascotAnimation(robotRig, runtimeRef.current, elapsed, delta);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      rigRef.current = null;
      window.cancelAnimationFrame(frameId);
      window.cancelAnimationFrame(resizeRafId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      disposeRobotRig(robotRig);
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Global pointer tracking relative to mascot center + optional Studio drag-to-rotate
  useEffect(() => {
    if (!interactive && !allowDragRotate) return;

    const handleWindowPointerMove = (e: PointerEvent) => {
      if (allowDragRotate && dragYawRef.current.active) {
        const dx = e.clientX - dragYawRef.current.lastX;
        if (Math.abs(dx) > 2) dragYawRef.current.moved = true;
        dragYawRef.current.lastX = e.clientX;
        dragYawRef.current.target += dx * 0.012;
        return;
      }

      if (!interactive) return;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const normX = (e.clientX - centerX) / Math.max(window.innerWidth * 0.38, 280);
      const normY = -(e.clientY - centerY) / Math.max(window.innerHeight * 0.38, 260);
      runtimeRef.current.pointerX = THREE.MathUtils.clamp(normX, -1, 1);
      runtimeRef.current.pointerY = THREE.MathUtils.clamp(normY, -1, 1);
      runtimeRef.current.pointerActive = true;
    };

    const handleWindowPointerUp = () => {
      dragYawRef.current.active = false;
    };

    const handleWindowPointerLeave = () => {
      runtimeRef.current.pointerActive = false;
      dragYawRef.current.active = false;
    };

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', handleWindowPointerUp);
    document.addEventListener('mouseleave', handleWindowPointerLeave);

    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerUp);
      document.removeEventListener('mouseleave', handleWindowPointerLeave);
    };
  }, [interactive, allowDragRotate]);

  const triggerPlayfulReaction = () => {
    if (dragYawRef.current.moved) {
      dragYawRef.current.moved = false;
      return;
    }
    if (!interactive) return;
    if (!runtimeRef.current.reducedMotion) {
      runtimeRef.current.clickBounceTimer = 0.65;
      runtimeRef.current.waveTimer = 1.6;
    }
    onClick?.();
  };

  return (
    <div
      ref={containerRef}
      role={interactive ? 'button' : 'img'}
      tabIndex={interactive ? 0 : undefined}
      aria-label={`VoiceBridge 3D AI companion, currently ${STATE_LABELS[state].toLowerCase()}`}
      onPointerDown={(e) => {
        if (allowDragRotate) {
          dragYawRef.current.active = true;
          dragYawRef.current.lastX = e.clientX;
          dragYawRef.current.moved = false;
        }
      }}
      onDoubleClick={() => {
        if (allowDragRotate) {
          dragYawRef.current.target = 0;
        }
      }}
      onPointerEnter={() => {
        if (interactive) runtimeRef.current.isHovered = true;
      }}
      onPointerLeave={() => {
        if (interactive) runtimeRef.current.isHovered = false;
      }}
      onClick={triggerPlayfulReaction}
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          triggerPlayfulReaction();
        }
      }}
      className={`relative select-none flex items-center justify-center bg-transparent border-0 shadow-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-500 ${
        allowDragRotate ? 'cursor-grab active:cursor-grabbing' : interactive ? 'cursor-pointer' : ''
      } ${SIZE_CLASSES[size]} ${className}`}
    >
      {webglFailed ? (
        <div className="flex flex-col items-center justify-center text-center p-4 bg-transparent">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500/20 to-cyan-400/20 flex items-center justify-center mb-2">
            <span className="font-display font-bold text-lg text-slate-900 dark:text-white">
              VB
            </span>
          </div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
            VoiceBridge Companion · {STATE_LABELS[state]}
          </p>
        </div>
      ) : (
        <div ref={mountRef} className="absolute inset-0 w-full h-full bg-transparent" />
      )}

      {showStateBadge && (
        <span className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
          {STATE_LABELS[state]}
        </span>
      )}
    </div>
  );
};
