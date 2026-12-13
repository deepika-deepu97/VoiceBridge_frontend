import * as THREE from 'three';
import { MascotState } from './mascotTypes';
import { RobotRig } from './robotBuilder';

export interface MascotAnimationRuntime {
  pointerX: number;
  pointerY: number;
  pointerActive: boolean;
  smoothedPointerX: number;
  smoothedPointerY: number;
  isHovered: boolean;
  hoverBoost: number;
  waveTimer: number;
  clickBounceTimer: number;
  blinkTimer: number;
  nextBlinkAt: number;
  blinkAmount: number;
  scrollProgress: number;
  state: MascotState;
  reducedMotion: boolean;
}

const COLOR_CYAN = new THREE.Color(0x22d3ee);
const COLOR_IDLE_EYE = new THREE.Color(0x38bdf8);
const COLOR_ATTENTIVE = new THREE.Color(0x67e8f9);
const COLOR_THINKING = new THREE.Color(0xa78bfa);
const COLOR_SUCCESS = new THREE.Color(0x34d399);
const COLOR_ERROR = new THREE.Color(0xfbbf24);

const _targetEyeColor = new THREE.Color();
const _targetCoreColor = new THREE.Color();

export function createMascotAnimationRuntime(
  initialState: MascotState,
  waveOnMount: boolean,
  reducedMotion: boolean
): MascotAnimationRuntime {
  return {
    pointerX: 0,
    pointerY: 0,
    pointerActive: false,
    smoothedPointerX: 0,
    smoothedPointerY: 0,
    isHovered: false,
    hoverBoost: 0,
    waveTimer: waveOnMount && !reducedMotion ? 2.6 : 0,
    clickBounceTimer: 0,
    blinkTimer: 0,
    nextBlinkAt: 2.6,
    blinkAmount: 0,
    scrollProgress: 0,
    state: initialState,
    reducedMotion,
  };
}

function setHappyEyes(rig: RobotRig, showHappy: boolean): void {
  rig.eyeLeftOpenGroup.visible = !showHappy;
  rig.eyeRightOpenGroup.visible = !showHappy;
  rig.eyeLeftHappyMesh.visible = showHappy;
  rig.eyeRightHappyMesh.visible = showHappy;
}

export function updateMascotAnimation(
  rig: RobotRig,
  rt: MascotAnimationRuntime,
  elapsed: number,
  delta: number
): void {
  const dt = Math.min(delta, 0.05);
  const damp = THREE.MathUtils.damp;

  // --- Reduced Motion Static Calm Pose ---
  if (rt.reducedMotion) {
    rig.bodyGroup.position.set(0, 0, 0);
    rig.bodyGroup.rotation.set(0, 0, 0);
    rig.headGroup.rotation.set(0, 0, -0.04);
    rig.leftArmGroup.rotation.set(-0.18, 0, -2.2);
    rig.rightArmGroup.rotation.set(-0.04, 0, 0.36);
    rig.leftFootGroup.position.set(-0.13, -0.61, 0.02);
    rig.rightFootGroup.position.set(0.13, -0.61, 0.02);
    rig.leftFootGroup.rotation.set(0, 0, 0);
    rig.rightFootGroup.rotation.set(0, 0, 0);
    rig.eyeLeftPupilGroup.position.set(0, 0, 0);
    rig.eyeRightPupilGroup.position.set(0, 0, 0);
    rig.eyeLeftGroup.scale.set(1, 1, 1);
    rig.eyeRightGroup.scale.set(1, 1, 1);
    rig.eyeLeftGroup.rotation.z = rt.state === 'error' ? -0.18 : 0;
    rig.eyeRightGroup.rotation.z = rt.state === 'error' ? 0.18 : 0;
    setHappyEyes(rig, rt.state === 'success');

    rig.mouthMesh.visible = true;
    rig.mouthMesh.scale.set(1, rt.state === 'error' ? -0.65 : 1, 1);
    rig.speakingMouthMesh.visible = false;

    if (rt.state === 'listening' || rt.state === 'attentive') {
      _targetEyeColor.copy(COLOR_CYAN);
      _targetCoreColor.copy(COLOR_CYAN);
      rig.eyeGlowMat.emissiveIntensity = 1.85;
    } else if (rt.state === 'thinking') {
      _targetEyeColor.copy(COLOR_THINKING);
      _targetCoreColor.copy(COLOR_THINKING);
      rig.eyeGlowMat.emissiveIntensity = 1.55;
    } else if (rt.state === 'speaking') {
      _targetEyeColor.copy(COLOR_IDLE_EYE);
      _targetCoreColor.copy(COLOR_CYAN);
      rig.eyeGlowMat.emissiveIntensity = 1.75;
    } else if (rt.state === 'success') {
      _targetEyeColor.copy(COLOR_SUCCESS);
      _targetCoreColor.copy(COLOR_SUCCESS);
      rig.eyeGlowMat.emissiveIntensity = 1.85;
    } else if (rt.state === 'error') {
      _targetEyeColor.copy(COLOR_ERROR);
      _targetCoreColor.copy(COLOR_ERROR);
      rig.eyeGlowMat.emissiveIntensity = 1.45;
    } else {
      _targetEyeColor.copy(COLOR_IDLE_EYE);
      _targetCoreColor.copy(COLOR_CYAN);
      rig.eyeGlowMat.emissiveIntensity = 1.65;
    }

    rig.eyeGlowMat.color.copy(_targetEyeColor);
    rig.eyeGlowMat.emissive.copy(_targetEyeColor);
    rig.mouthMat.color.copy(_targetEyeColor);
    rig.mouthMat.emissive.copy(_targetEyeColor);
    rig.chestCoreMat.color.copy(_targetCoreColor);
    rig.chestCoreMat.emissive.copy(_targetCoreColor);
    rig.earGlowMat.color.copy(_targetCoreColor);
    rig.earGlowMat.emissive.copy(_targetCoreColor);
    return;
  }

  // --- Timers ---
  if (rt.waveTimer > 0) rt.waveTimer = Math.max(0, rt.waveTimer - dt);
  if (rt.clickBounceTimer > 0) rt.clickBounceTimer = Math.max(0, rt.clickBounceTimer - dt);

  rt.hoverBoost = damp(rt.hoverBoost, rt.isHovered ? 1 : 0, 8, dt);

  // Smooth cursor tracking (returns gently to center when cursor leaves)
  const targetPX = rt.pointerActive ? THREE.MathUtils.clamp(rt.pointerX, -1, 1) : 0;
  const targetPY = rt.pointerActive ? THREE.MathUtils.clamp(rt.pointerY, -1, 1) : 0;
  rt.smoothedPointerX = damp(rt.smoothedPointerX, targetPX, 5.5, dt);
  rt.smoothedPointerY = damp(rt.smoothedPointerY, targetPY, 5.5, dt);

  // Natural blink scheduler
  rt.blinkTimer += dt;
  if (rt.blinkTimer >= rt.nextBlinkAt) {
    rt.blinkTimer = 0;
    rt.nextBlinkAt = 2.6 + Math.random() * 2.5;
    rt.blinkAmount = 1;
  }
  if (rt.blinkAmount > 0) {
    rt.blinkAmount = Math.max(0, rt.blinkAmount - dt * 5.8);
  }
  const blinkWave = rt.blinkAmount > 0 ? Math.sin(rt.blinkAmount * Math.PI) : 0;

  // --- Gentle Floating & Breathing ---
  const floatSpeed = rt.state === 'speaking' ? 2.1 : rt.state === 'listening' ? 1.8 : 1.45;
  const floatAmp = rt.state === 'success' ? 0.062 : 0.048;
  const floatY = Math.sin(elapsed * floatSpeed) * floatAmp;
  const breathScale = 1 + Math.sin(elapsed * 1.9) * 0.011;
  const clickHop =
    rt.clickBounceTimer > 0 ? Math.sin((rt.clickBounceTimer / 0.65) * Math.PI) * 0.085 : 0;

  const scrollLift = rt.scrollProgress * 0.04;
  const scrollYaw = rt.scrollProgress * 0.16;

  const targetBodyY = floatY + clickHop + rt.hoverBoost * 0.035 + scrollLift;
  rig.bodyGroup.position.y = damp(rig.bodyGroup.position.y, targetBodyY, 7, dt);
  rig.bodyGroup.scale.set(
    1 + (breathScale - 1) * 0.35,
    breathScale,
    1 + (breathScale - 1) * 0.35
  );

  // Ground contact shadow responds subtly to floating height
  const shadowScale = 1 - rig.bodyGroup.position.y * 0.16;
  rig.shadowMesh.scale.setScalar(THREE.MathUtils.clamp(shadowScale, 0.85, 1.12));

  // --- Small Rounded Feet Gentle Sway ---
  const footSwing = Math.sin(elapsed * 2.0) * 0.07;
  const footBounce = rt.state === 'success' ? Math.abs(Math.sin(elapsed * 6.0)) * 0.024 : 0;
  rig.leftFootGroup.position.y = damp(
    rig.leftFootGroup.position.y,
    -0.61 + footBounce + Math.sin(elapsed * 2.0) * 0.01,
    8,
    dt
  );
  rig.rightFootGroup.position.y = damp(
    rig.rightFootGroup.position.y,
    -0.61 + footBounce - Math.sin(elapsed * 2.0) * 0.01,
    8,
    dt
  );
  rig.leftFootGroup.rotation.x = damp(rig.leftFootGroup.rotation.x, 0.08 + footSwing, 8, dt);
  rig.rightFootGroup.rotation.x = damp(rig.rightFootGroup.rotation.x, 0.08 - footSwing, 8, dt);

  // --- Body & Head Orientation (Friendly Slight Head Tilt + Cursor Tracking) ---
  let targetBodyRotX = -rt.smoothedPointerY * 0.06;
  let targetBodyRotY = rt.smoothedPointerX * 0.18 + scrollYaw;
  let targetBodyRotZ = -rt.smoothedPointerX * 0.045;

  let targetHeadRotX = -rt.smoothedPointerY * 0.17;
  let targetHeadRotY = rt.smoothedPointerX * 0.28;
  let targetHeadRotZ = -0.035 - rt.smoothedPointerX * 0.045;

  if (rt.state === 'attentive') {
    targetBodyRotX += 0.07;
    targetHeadRotX += 0.05;
    targetHeadRotZ += 0.06;
  } else if (rt.state === 'listening') {
    targetBodyRotX += 0.09;
    targetHeadRotX += 0.04;
    targetHeadRotZ += 0.08;
  } else if (rt.state === 'thinking') {
    targetHeadRotZ += 0.15 + Math.sin(elapsed * 1.4) * 0.03;
    targetHeadRotX -= 0.08;
    targetHeadRotY += Math.sin(elapsed * 0.9) * 0.08;
  } else if (rt.state === 'speaking') {
    targetHeadRotX += Math.sin(elapsed * 6.0) * 0.04;
    targetHeadRotY += Math.sin(elapsed * 2.4) * 0.055;
    targetBodyRotZ += Math.sin(elapsed * 2.4) * 0.025;
  } else if (rt.state === 'success') {
    targetBodyRotX -= 0.04;
    targetHeadRotZ += Math.sin(elapsed * 4.5) * 0.06;
  } else if (rt.state === 'error') {
    targetHeadRotZ -= 0.1;
    targetHeadRotX += 0.07 + Math.sin(elapsed * 2.2) * 0.02;
    targetBodyRotX += 0.04;
  }

  rig.bodyGroup.rotation.x = damp(rig.bodyGroup.rotation.x, targetBodyRotX, 6, dt);
  rig.bodyGroup.rotation.y = damp(rig.bodyGroup.rotation.y, targetBodyRotY, 6, dt);
  rig.bodyGroup.rotation.z = damp(rig.bodyGroup.rotation.z, targetBodyRotZ, 6, dt);

  rig.headGroup.rotation.x = damp(rig.headGroup.rotation.x, targetHeadRotX, 7.5, dt);
  rig.headGroup.rotation.y = damp(rig.headGroup.rotation.y, targetHeadRotY, 7.5, dt);
  rig.headGroup.rotation.z = damp(rig.headGroup.rotation.z, targetHeadRotZ, 7.5, dt);

  // --- Visor Glowing Cyan-Blue Eyes (Gaze Tracking + State Expressions) ---
  let pupilLookX = rt.smoothedPointerX * 0.04;
  let pupilLookY = rt.smoothedPointerY * 0.03;

  if (rt.state === 'thinking') {
    pupilLookX += 0.034 * Math.cos(elapsed * 1.25);
    pupilLookY += 0.024;
  } else if (rt.state === 'attentive') {
    pupilLookY -= 0.01;
  }

  rig.eyeLeftPupilGroup.position.x = damp(rig.eyeLeftPupilGroup.position.x, pupilLookX, 11, dt);
  rig.eyeLeftPupilGroup.position.y = damp(rig.eyeLeftPupilGroup.position.y, pupilLookY, 11, dt);
  rig.eyeRightPupilGroup.position.x = damp(rig.eyeRightPupilGroup.position.x, pupilLookX, 11, dt);
  rig.eyeRightPupilGroup.position.y = damp(rig.eyeRightPupilGroup.position.y, pupilLookY, 11, dt);

  const showHappyCrescents = rt.state === 'success' || rt.clickBounceTimer > 0.12;
  setHappyEyes(rig, showHappyCrescents);

  const targetEyeScaleX = 1.0 + rt.hoverBoost * 0.05;
  let targetLeftScaleY = 1.0 - blinkWave * 0.92;
  let targetRightScaleY = 1.0 - blinkWave * 0.92;
  let targetEyeLeftTilt = 0;
  let targetEyeRightTilt = 0;

  if (showHappyCrescents) {
    targetLeftScaleY = 1.06 - blinkWave * 0.45;
    targetRightScaleY = 1.06 - blinkWave * 0.45;
  } else if (rt.state === 'error') {
    targetLeftScaleY = 0.82 - blinkWave * 0.65;
    targetRightScaleY = 0.82 - blinkWave * 0.65;
    targetEyeLeftTilt = -0.22;
    targetEyeRightTilt = 0.22;
  } else if (rt.state === 'thinking') {
    targetLeftScaleY = 1.08 - blinkWave * 0.88;
    targetRightScaleY = 0.78 - blinkWave * 0.65;
  } else if (rt.state === 'listening' || rt.state === 'attentive') {
    targetLeftScaleY = 1.1 - blinkWave * 0.92;
    targetRightScaleY = 1.1 - blinkWave * 0.92;
  }

  rig.eyeLeftGroup.scale.y = damp(rig.eyeLeftGroup.scale.y, Math.max(0.08, targetLeftScaleY), 15, dt);
  rig.eyeRightGroup.scale.y = damp(rig.eyeRightGroup.scale.y, Math.max(0.08, targetRightScaleY), 15, dt);
  rig.eyeLeftGroup.scale.x = damp(rig.eyeLeftGroup.scale.x, targetEyeScaleX, 10, dt);
  rig.eyeRightGroup.scale.x = damp(rig.eyeRightGroup.scale.x, targetEyeScaleX, 10, dt);
  rig.eyeLeftGroup.rotation.z = damp(rig.eyeLeftGroup.rotation.z, targetEyeLeftTilt, 10, dt);
  rig.eyeRightGroup.rotation.z = damp(rig.eyeRightGroup.rotation.z, targetEyeRightTilt, 10, dt);

  // --- Tiny Friendly Smile & Subtle Speaking Mouth Animation ---
  if (rt.state === 'speaking') {
    const speakOpen = 0.4 + Math.abs(Math.sin(elapsed * 11.0)) * 0.9;
    const speakWidth = 0.92 + Math.sin(elapsed * 7.2) * 0.22;
    rig.speakingMouthMesh.visible = true;
    rig.speakingMouthMesh.scale.set(speakWidth, speakOpen, 0.35);
    rig.mouthMesh.visible = false;
  } else {
    rig.speakingMouthMesh.visible = false;
    rig.mouthMesh.visible = true;

    let targetMouthScaleY = 1.0;
    let targetMouthScaleX = 1.0 + rt.hoverBoost * 0.12;
    if (rt.state === 'success' || rt.clickBounceTimer > 0.12) {
      targetMouthScaleX = 1.24;
      targetMouthScaleY = 1.28;
    } else if (rt.state === 'error') {
      targetMouthScaleY = -0.68;
      targetMouthScaleX = 0.88;
    } else if (rt.state === 'listening' || rt.state === 'attentive') {
      targetMouthScaleX = 0.92;
      targetMouthScaleY = 1.05;
    } else if (rt.state === 'thinking') {
      targetMouthScaleX = 0.72;
      targetMouthScaleY = 0.82;
    }

    rig.mouthMesh.scale.x = damp(rig.mouthMesh.scale.x, targetMouthScaleX, 12, dt);
    rig.mouthMesh.scale.y = damp(rig.mouthMesh.scale.y, targetMouthScaleY, 14, dt);
  }

  // --- Controlled Soft Glow Intensities (No Harsh Neon) ---
  let targetEyeIntensity = 1.65;
  let targetCoreIntensity = 1.55;

  if (rt.state === 'attentive') {
    _targetEyeColor.copy(COLOR_ATTENTIVE);
    _targetCoreColor.copy(COLOR_CYAN);
    targetEyeIntensity = 1.8 + Math.sin(elapsed * 3.5) * 0.15;
    targetCoreIntensity = 1.7 + Math.sin(elapsed * 3.5) * 0.2;
  } else if (rt.state === 'listening') {
    _targetEyeColor.copy(COLOR_CYAN);
    _targetCoreColor.copy(COLOR_CYAN);
    targetEyeIntensity = 1.95 + Math.sin(elapsed * 4.5) * 0.25;
    targetCoreIntensity = 1.85 + Math.sin(elapsed * 4.5) * 0.3;
  } else if (rt.state === 'thinking') {
    _targetEyeColor.copy(COLOR_THINKING);
    _targetCoreColor.copy(COLOR_THINKING);
    targetEyeIntensity = 1.6 + Math.sin(elapsed * 3.0) * 0.2;
    targetCoreIntensity = 1.65 + Math.sin(elapsed * 5.0) * 0.3;
  } else if (rt.state === 'speaking') {
    _targetEyeColor.copy(COLOR_IDLE_EYE);
    _targetCoreColor.copy(COLOR_CYAN);
    targetEyeIntensity = 1.75 + Math.abs(Math.sin(elapsed * 9)) * 0.25;
    targetCoreIntensity = 1.7 + Math.abs(Math.sin(elapsed * 9)) * 0.4;
  } else if (rt.state === 'success') {
    _targetEyeColor.copy(COLOR_SUCCESS);
    _targetCoreColor.copy(COLOR_SUCCESS);
    targetEyeIntensity = 1.85;
    targetCoreIntensity = 1.8;
  } else if (rt.state === 'error') {
    _targetEyeColor.copy(COLOR_ERROR);
    _targetCoreColor.copy(COLOR_ERROR);
    targetEyeIntensity = 1.5;
    targetCoreIntensity = 1.35 + Math.sin(elapsed * 3.5) * 0.2;
  } else {
    _targetEyeColor.copy(COLOR_IDLE_EYE);
    _targetCoreColor.copy(COLOR_CYAN);
    targetEyeIntensity = 1.65 + rt.hoverBoost * 0.2;
    targetCoreIntensity = 1.5 + Math.sin(elapsed * 2.0) * 0.15 + rt.hoverBoost * 0.2;
  }

  rig.eyeGlowMat.color.lerp(_targetEyeColor, dt * 8);
  rig.eyeGlowMat.emissive.lerp(_targetEyeColor, dt * 8);
  rig.eyeGlowMat.emissiveIntensity = damp(rig.eyeGlowMat.emissiveIntensity, targetEyeIntensity, 8, dt);

  rig.mouthMat.color.lerp(_targetEyeColor, dt * 8);
  rig.mouthMat.emissive.lerp(_targetEyeColor, dt * 8);
  rig.mouthMat.emissiveIntensity = damp(rig.mouthMat.emissiveIntensity, targetEyeIntensity * 0.85, 8, dt);

  rig.chestCoreMat.color.lerp(_targetCoreColor, dt * 8);
  rig.chestCoreMat.emissive.lerp(_targetCoreColor, dt * 8);
  rig.chestCoreMat.emissiveIntensity = damp(
    rig.chestCoreMat.emissiveIntensity,
    targetCoreIntensity,
    8,
    dt
  );

  rig.earGlowMat.color.lerp(_targetCoreColor, dt * 8);
  rig.earGlowMat.emissive.lerp(_targetCoreColor, dt * 8);
  rig.earGlowMat.emissiveIntensity = damp(
    rig.earGlowMat.emissiveIntensity,
    targetCoreIntensity * 0.65,
    8,
    dt
  );

  // --- Small Rounded Arms Waving & Expressive Poses ---
  const activeWave = rt.waveTimer > 0 || rt.state === 'success' || rt.isHovered;
  let targetLeftArmZ = -2.2 + Math.sin(elapsed * 2.8) * 0.11;
  let targetLeftArmX = -0.18;
  let targetRightArmZ = 0.36 + Math.sin(elapsed * 1.8) * 0.04;
  let targetRightArmX = -0.04;

  if (activeWave) {
    targetLeftArmZ = -2.26 + Math.sin(elapsed * 8.5) * 0.22;
    targetLeftArmX = -0.22;
    targetRightArmZ = 0.42 + Math.sin(elapsed * 3.0) * 0.06;
  } else if (rt.state === 'attentive' || rt.state === 'listening') {
    targetLeftArmZ = -2.08 + Math.sin(elapsed * 2.2) * 0.07;
    targetLeftArmX = -0.22;
    targetRightArmZ = 0.32;
    targetRightArmX = -0.16;
  } else if (rt.state === 'speaking') {
    targetLeftArmZ = -2.12 + Math.sin(elapsed * 4.5) * 0.15;
    targetLeftArmX = -0.2;
    targetRightArmZ = 0.36 + Math.cos(elapsed * 4.2) * 0.1;
    targetRightArmX = -0.16 + Math.cos(elapsed * 3.1) * 0.1;
  } else if (rt.state === 'thinking') {
    targetLeftArmZ = -1.86 + Math.sin(elapsed * 1.6) * 0.06;
    targetRightArmZ = 0.72;
    targetRightArmX = -0.44;
  } else if (rt.state === 'error') {
    targetLeftArmZ = -1.6 + Math.sin(elapsed * 1.8) * 0.05;
    targetRightArmZ = 0.3;
    targetRightArmX = -0.1;
  }

  rig.leftArmGroup.rotation.z = damp(rig.leftArmGroup.rotation.z, targetLeftArmZ, 8, dt);
  rig.leftArmGroup.rotation.x = damp(rig.leftArmGroup.rotation.x, targetLeftArmX, 8, dt);
  rig.rightArmGroup.rotation.z = damp(rig.rightArmGroup.rotation.z, targetRightArmZ, 8, dt);
  rig.rightArmGroup.rotation.x = damp(rig.rightArmGroup.rotation.x, targetRightArmX, 8, dt);
}
