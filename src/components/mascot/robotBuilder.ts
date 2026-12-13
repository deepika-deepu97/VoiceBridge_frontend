import * as THREE from 'three';
import { BotAppearanceRig, buildBotAppearanceRig } from './botAppearanceBuilder';

export interface RobotRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArmGroup: THREE.Group;
  rightArmGroup: THREE.Group;
  leftFootGroup: THREE.Group;
  rightFootGroup: THREE.Group;
  eyesContainer: THREE.Group;
  eyeLeftGroup: THREE.Group;
  eyeRightGroup: THREE.Group;
  eyeLeftPupilGroup: THREE.Group;
  eyeRightPupilGroup: THREE.Group;
  eyeLeftOpenGroup: THREE.Group;
  eyeRightOpenGroup: THREE.Group;
  eyeLeftHappyMesh: THREE.Mesh;
  eyeRightHappyMesh: THREE.Mesh;
  eyeGlowMat: THREE.MeshStandardMaterial;
  mouthGroup: THREE.Group;
  mouthMesh: THREE.Mesh;
  speakingMouthMesh: THREE.Mesh;
  mouthMat: THREE.MeshStandardMaterial;
  chestCoreMat: THREE.MeshStandardMaterial;
  earGlowMat: THREE.MeshStandardMaterial;
  reticleMat: THREE.MeshBasicMaterial;
  shadowMesh: THREE.Mesh;
  appearanceRig: BotAppearanceRig;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  return shape;
}

/**
 * Computes compact torso radius at local height `y` (within [-0.32, 0.28])
 * so the front vertical chest strip wraps flush along the torso curvature.
 */
function getTorsoRadiusAtY(y: number): number {
  const points: [number, number][] = [
    [-0.32, 0.0],
    [-0.3, 0.13],
    [-0.24, 0.22],
    [-0.14, 0.29],
    [-0.02, 0.33],
    [0.1, 0.33],
    [0.2, 0.28],
    [0.27, 0.18],
    [0.3, 0.0],
  ];
  if (y <= points[0][0]) return points[0][1];
  if (y >= points[points.length - 1][0]) return points[points.length - 1][1];
  for (let i = 0; i < points.length - 1; i++) {
    const [y0, r0] = points[i];
    const [y1, r1] = points[i + 1];
    if (y >= y0 && y <= y1) {
      const t = (y - y0) / (y1 - y0);
      return r0 + (r1 - r0) * t;
    }
  }
  return 0.31;
}

/**
 * Procedural metallic gradient texture: metallic lavender -> brushed silver -> soft blue.
 */
function createLimbGradientTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#b5a2ff'); // Metallic lavender top
    grad.addColorStop(0.42, '#e2e8f5'); // Brushed silver mid
    grad.addColorStop(0.75, '#9bc6ff'); // Soft blue lower
    grad.addColorStop(1.0, '#78b8ff'); // Soft cyan-blue tip
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.05,
      size / 2,
      size / 2,
      size * 0.48
    );
    gradient.addColorStop(0, 'rgba(15, 23, 42, 0.38)');
    gradient.addColorStop(0.45, 'rgba(49, 46, 129, 0.2)');
    gradient.addColorStop(0.78, 'rgba(56, 189, 248, 0.08)');
    gradient.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildVoiceBridgeRobot(): RobotRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // --- Dark-Theme Complementary Materials (Balanced, Realistic Reflections, No Harsh Neon) ---
  // Main body & head: glossy pearl white with a subtle lavender tint
  const pearlWhiteMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf7f4ff,
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      envMapIntensity: 1.2,
    })
  );

  // Head trim, ear pods, ear fins: soft metallic lavender
  const metallicLavenderMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbdaeff,
      roughness: 0.22,
      metalness: 0.36,
      clearcoat: 0.82,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.25,
    })
  );

  // Upper chest dome & front tab: soft metallic lavender-blue blend
  const chestShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x9ebcff,
      roughness: 0.22,
      metalness: 0.26,
      clearcoat: 0.86,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.2,
    })
  );

  // Arms & legs: smooth metallic lavender -> silver -> soft blue gradient
  const limbGradientTex = createLimbGradientTexture();
  textures.push(limbGradientTex);
  const limbGradientMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: limbGradientTex,
      roughness: 0.22,
      metalness: 0.42,
      clearcoat: 0.8,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.25,
    })
  );

  // Soft silver accent for inner collars & soles
  const metallicSilverMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbe3f3,
      roughness: 0.22,
      metalness: 0.48,
      clearcoat: 0.65,
      envMapIntensity: 1.2,
    })
  );

  // Face display: deep charcoal / nearly black glass
  const visorGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x070912,
      roughness: 0.035,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.85,
    })
  );

  const visorBezelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1b2136,
      roughness: 0.28,
      metalness: 0.36,
      envMapIntensity: 1.15,
    })
  );

  // Eyes: bright glowing cyan-blue (controlled brightness, never blown out)
  const eyeGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.65,
      roughness: 0.18,
    })
  );

  const eyeHighlightMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
    })
  );

  const mouthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.45,
      roughness: 0.2,
    })
  );

  const speakingMouthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.55,
      roughness: 0.2,
    })
  );

  // Chest light: soft electric cyan glow
  const chestCoreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.6,
      roughness: 0.18,
    })
  );

  const earGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.95,
      roughness: 0.24,
    })
  );

  const reticleMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.58,
    })
  );

  const root = new THREE.Group();
  root.name = 'VoiceBridgeRobotRoot';

  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'BodyGroup';
  root.add(bodyGroup);

  // --- 1. Compact Cute Rounded Torso (Balanced Proportions, Smaller Than Head) ---
  const torsoYOffset = -0.26;

  const torsoProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.32),
    new THREE.Vector2(0.13, -0.3),
    new THREE.Vector2(0.22, -0.24),
    new THREE.Vector2(0.29, -0.14),
    new THREE.Vector2(0.33, -0.02),
    new THREE.Vector2(0.33, 0.1),
    new THREE.Vector2(0.28, 0.2),
    new THREE.Vector2(0.18, 0.27),
    new THREE.Vector2(0.0, 0.3),
  ];
  const torsoGeo = trackGeo(new THREE.LatheGeometry(torsoProfile, 44));
  const torsoMesh = new THREE.Mesh(torsoGeo, pearlWhiteMat);
  torsoMesh.position.y = torsoYOffset;
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  bodyGroup.add(torsoMesh);

  // Upper soft metallic lavender-blue chest shell
  const upperChestProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.332, 0.04),
    new THREE.Vector2(0.34, 0.06),
    new THREE.Vector2(0.334, 0.115),
    new THREE.Vector2(0.286, 0.205),
    new THREE.Vector2(0.188, 0.275),
    new THREE.Vector2(0.0, 0.306),
  ];
  const upperChestGeo = trackGeo(new THREE.LatheGeometry(upperChestProfile, 44));
  const upperChestMesh = new THREE.Mesh(upperChestGeo, chestShellMat);
  upperChestMesh.position.y = torsoYOffset;
  upperChestMesh.castShadow = true;
  upperChestMesh.receiveShadow = true;
  bodyGroup.add(upperChestMesh);

  // Vertical rounded front chest strip hugging the compact torso
  const chestTabGeo = trackGeo(new THREE.CapsuleGeometry(0.084, 0.21, 16, 28));
  const tabPos = chestTabGeo.attributes.position;
  for (let i = 0; i < tabPos.count; i++) {
    const vx = tabPos.getX(i);
    const vy = tabPos.getY(i);
    const vz = tabPos.getZ(i);
    const localTorsoY = vy - 0.08;
    const r = getTorsoRadiusAtY(localTorsoY);
    const surfaceZ = Math.sqrt(Math.max(0.01, r * r - vx * vx));
    tabPos.setZ(i, surfaceZ + vz * 0.36 + 0.005);
  }
  chestTabGeo.computeVertexNormals();
  const chestTabMesh = new THREE.Mesh(chestTabGeo, chestShellMat);
  chestTabMesh.position.set(0, torsoYOffset - 0.08, 0);
  chestTabMesh.castShadow = true;
  bodyGroup.add(chestTabMesh);

  // Soft electric cyan chest core framed by metallic silver ring
  const chestHaloGeo = trackGeo(new THREE.TorusGeometry(0.074, 0.015, 16, 36));
  const chestHaloMesh = new THREE.Mesh(chestHaloGeo, metallicSilverMat);
  chestHaloMesh.position.set(0, torsoYOffset + 0.125, 0.32);
  chestHaloMesh.rotation.x = -0.32;
  bodyGroup.add(chestHaloMesh);

  const chestCoreGeo = trackGeo(new THREE.SphereGeometry(0.064, 28, 20));
  const chestCoreMesh = new THREE.Mesh(chestCoreGeo, chestCoreMat);
  chestCoreMesh.scale.set(1.0, 1.0, 0.26);
  chestCoreMesh.position.set(0, torsoYOffset + 0.125, 0.322);
  chestCoreMesh.rotation.x = -0.32;
  bodyGroup.add(chestCoreMesh);

  // Subtle metallic lavender neck collar
  const neckGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.06, 24));
  const neckMesh = new THREE.Mesh(neckGeo, metallicLavenderMat);
  neckMesh.position.set(0, 0.04, 0);
  bodyGroup.add(neckMesh);

  // --- 2. Small Rounded Arms (Gradient of Metallic Lavender, Silver & Soft Blue) ---
  const createCompactArm = (): THREE.Group => {
    const armGroup = new THREE.Group();

    const shoulderGeo = trackGeo(new THREE.SphereGeometry(0.066, 24, 24));
    const shoulderMesh = new THREE.Mesh(shoulderGeo, metallicLavenderMat);
    shoulderMesh.castShadow = true;
    armGroup.add(shoulderMesh);

    const armProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.062, -0.02),
      new THREE.Vector2(0.086, -0.09),
      new THREE.Vector2(0.088, -0.18),
      new THREE.Vector2(0.072, -0.27),
      new THREE.Vector2(0.042, -0.33),
      new THREE.Vector2(0.0, -0.35),
    ];
    const armGeo = trackGeo(new THREE.LatheGeometry(armProfile, 32));
    const armMesh = new THREE.Mesh(armGeo, limbGradientMat);
    armMesh.scale.set(1.0, 1.0, 0.86);
    armMesh.castShadow = true;
    armGroup.add(armMesh);

    const cuffGeo = trackGeo(new THREE.TorusGeometry(0.082, 0.009, 12, 28));
    const cuffMesh = new THREE.Mesh(cuffGeo, metallicSilverMat);
    cuffMesh.rotation.x = Math.PI / 2;
    cuffMesh.scale.set(1.0, 0.86, 1.0);
    cuffMesh.position.y = -0.12;
    armGroup.add(cuffMesh);

    return armGroup;
  };

  const leftArmGroup = createCompactArm();
  leftArmGroup.position.set(-0.37, -0.08, 0.02);
  bodyGroup.add(leftArmGroup);

  const rightArmGroup = createCompactArm();
  rightArmGroup.position.set(0.37, -0.08, 0.02);
  bodyGroup.add(rightArmGroup);

  // --- 3. Small Rounded Legs & Feet (Gradient of Metallic Lavender, Silver & Soft Blue) ---
  const createCompactFoot = (xOffset: number): THREE.Group => {
    const footGroup = new THREE.Group();
    footGroup.position.set(xOffset, -0.61, 0.02);

    const legStemGeo = trackGeo(new THREE.CylinderGeometry(0.044, 0.052, 0.075, 20));
    const legStemMesh = new THREE.Mesh(legStemGeo, metallicLavenderMat);
    legStemMesh.position.y = 0.045;
    footGroup.add(legStemMesh);

    const footPodGeo = trackGeo(new THREE.SphereGeometry(0.08, 24, 24));
    const footPodMesh = new THREE.Mesh(footPodGeo, limbGradientMat);
    footPodMesh.scale.set(0.95, 0.72, 1.24);
    footPodMesh.castShadow = true;
    footGroup.add(footPodMesh);

    const soleGeo = trackGeo(new THREE.CylinderGeometry(0.07, 0.066, 0.022, 24));
    const soleMesh = new THREE.Mesh(soleGeo, metallicSilverMat);
    soleMesh.scale.set(0.95, 1, 1.18);
    soleMesh.position.y = -0.042;
    footGroup.add(soleMesh);

    return footGroup;
  };

  const leftFootGroup = createCompactFoot(-0.13);
  const rightFootGroup = createCompactFoot(0.13);
  bodyGroup.add(leftFootGroup);
  bodyGroup.add(rightFootGroup);

  // --- 4. Slightly Oversized Cute Cushion Head + Deep Charcoal Glass Face Display ---
  const headGroup = new THREE.Group();
  headGroup.name = 'HeadGroup';
  headGroup.position.set(0, 0.42, 0.02);
  bodyGroup.add(headGroup);

  const headShape = createRoundedRectShape(0.76, 0.54, 0.21);
  const headShellGeo = trackGeo(
    new THREE.ExtrudeGeometry(headShape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.19,
      bevelSize: 0.145,
      bevelSegments: 14,
      curveSegments: 24,
    })
  );
  headShellGeo.center();
  const headShellMesh = new THREE.Mesh(headShellGeo, pearlWhiteMat);
  headShellMesh.castShadow = true;
  headShellMesh.receiveShadow = true;
  headGroup.add(headShellMesh);

  // Soft metallic lavender visor trim bezel
  const bezelShape = createRoundedRectShape(0.74, 0.51, 0.14);
  const bezelGeo = trackGeo(
    new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.02,
      bevelSegments: 6,
      curveSegments: 20,
    })
  );
  bezelGeo.center();
  const bezelMesh = new THREE.Mesh(bezelGeo, visorBezelMat);
  bezelMesh.position.set(0, 0.0, 0.342);
  headGroup.add(bezelMesh);

  // Deep charcoal / nearly black glass visor
  const visorShape = createRoundedRectShape(0.7, 0.47, 0.125);
  const visorGeo = trackGeo(
    new THREE.ExtrudeGeometry(visorShape, {
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.016,
      bevelSegments: 8,
      curveSegments: 20,
    })
  );
  visorGeo.center();
  const visorMesh = new THREE.Mesh(visorGeo, visorGlassMat);
  visorMesh.position.set(0, 0.0, 0.355);
  headGroup.add(visorMesh);

  // Subtle cyan corner brackets inside dark glass display
  const addCornerBracket = (sx: -1 | 1, sy: -1 | 1) => {
    const cx = sx * 0.295;
    const cy = sy * 0.185;
    const armLen = 0.04;
    const thickness = 0.008;

    const hBar = trackGeo(new THREE.PlaneGeometry(armLen, thickness));
    const hMesh = new THREE.Mesh(hBar, reticleMat);
    hMesh.position.set(cx - sx * (armLen / 2 - thickness / 2), cy, 0.397);
    headGroup.add(hMesh);

    const vBar = trackGeo(new THREE.PlaneGeometry(thickness, armLen));
    const vMesh = new THREE.Mesh(vBar, reticleMat);
    vMesh.position.set(cx, cy - sy * (armLen / 2 - thickness / 2), 0.397);
    headGroup.add(vMesh);
  };
  addCornerBracket(-1, 1);
  addCornerBracket(1, 1);
  addCornerBracket(-1, -1);
  addCornerBracket(1, -1);

  // Soft metallic lavender ear pods + tapered ear fins
  const finProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.12),
    new THREE.Vector2(0.025, -0.095),
    new THREE.Vector2(0.046, -0.015),
    new THREE.Vector2(0.044, 0.07),
    new THREE.Vector2(0.026, 0.13),
    new THREE.Vector2(0.0, 0.155),
  ];
  const sharedFinGeo = trackGeo(new THREE.LatheGeometry(finProfile, 28));

  ([-1, 1] as const).forEach((side) => {
    const earGroup = new THREE.Group();
    earGroup.position.set(side * 0.54, 0.01, -0.01);

    const baseRingGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.145, 0.024, 32));
    const baseRingMesh = new THREE.Mesh(baseRingGeo, metallicSilverMat);
    baseRingMesh.rotation.z = Math.PI / 2;
    earGroup.add(baseRingMesh);

    const earDomeGeo = trackGeo(new THREE.SphereGeometry(0.128, 32, 24));
    const earDomeMesh = new THREE.Mesh(earDomeGeo, metallicLavenderMat);
    earDomeMesh.scale.set(0.55, 1.0, 1.0);
    earDomeMesh.position.x = side * 0.022;
    earDomeMesh.castShadow = true;
    earGroup.add(earDomeMesh);

    const earRingGeo = trackGeo(new THREE.TorusGeometry(0.078, 0.0085, 12, 32));
    const earRingMesh = new THREE.Mesh(earRingGeo, earGlowMat);
    earRingMesh.rotation.y = Math.PI / 2;
    earRingMesh.position.x = side * 0.08;
    earGroup.add(earRingMesh);

    const finMesh = new THREE.Mesh(sharedFinGeo, metallicLavenderMat);
    finMesh.scale.set(1.0, 1.0, 0.68);
    finMesh.position.set(side * 0.064, 0.205, -0.01);
    finMesh.rotation.z = side * -0.36;
    finMesh.castShadow = true;
    earGroup.add(finMesh);

    headGroup.add(earGroup);
  });

  // --- 5. Bright Glowing Cyan-Blue Eyes & Tiny Friendly Smile ---
  const eyesContainer = new THREE.Group();
  eyesContainer.position.set(0, 0.03, 0.402);
  headGroup.add(eyesContainer);

  const createVisorEye = (xOffset: number) => {
    const group = new THREE.Group();
    group.position.set(xOffset, 0, 0);

    const pupilGroup = new THREE.Group();
    group.add(pupilGroup);

    const openGroup = new THREE.Group();
    pupilGroup.add(openGroup);

    const eyeCoreGeo = trackGeo(new THREE.CapsuleGeometry(0.056, 0.034, 14, 24));
    const eyeCoreMesh = new THREE.Mesh(eyeCoreGeo, eyeGlowMat);
    eyeCoreMesh.scale.set(1.06, 1.0, 0.28);
    openGroup.add(eyeCoreMesh);

    const sparkleMainGeo = trackGeo(new THREE.SphereGeometry(0.017, 12, 12));
    const sparkleMainMesh = new THREE.Mesh(sparkleMainGeo, eyeHighlightMat);
    sparkleMainMesh.scale.set(1, 1, 0.35);
    sparkleMainMesh.position.set(-0.02, 0.028, 0.016);
    openGroup.add(sparkleMainMesh);

    const sparkleSubGeo = trackGeo(new THREE.SphereGeometry(0.008, 10, 10));
    const sparkleSubMesh = new THREE.Mesh(sparkleSubGeo, eyeHighlightMat);
    sparkleSubMesh.scale.set(1, 1, 0.35);
    sparkleSubMesh.position.set(0.02, -0.022, 0.015);
    openGroup.add(sparkleSubMesh);

    const happyCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.078, -0.025, 0),
      new THREE.Vector3(-0.042, 0.03, 0),
      new THREE.Vector3(0.0, 0.045, 0),
      new THREE.Vector3(0.042, 0.03, 0),
      new THREE.Vector3(0.078, -0.025, 0),
    ]);
    const happyGeo = trackGeo(new THREE.TubeGeometry(happyCurve, 28, 0.018, 12, false));
    const happyMesh = new THREE.Mesh(happyGeo, eyeGlowMat);
    happyMesh.scale.set(1, 1, 0.35);
    happyMesh.visible = false;
    pupilGroup.add(happyMesh);

    return { group, pupilGroup, openGroup, happyMesh };
  };

  const leftEye = createVisorEye(-0.152);
  const rightEye = createVisorEye(0.152);
  eyesContainer.add(leftEye.group);
  eyesContainer.add(rightEye.group);

  // Tiny friendly cyan-blue smile
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, -0.108, 0.402);
  headGroup.add(mouthGroup);

  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.054, 0.015, 0),
    new THREE.Vector3(-0.022, -0.008, 0.004),
    new THREE.Vector3(0.022, -0.008, 0.004),
    new THREE.Vector3(0.054, 0.015, 0),
  ]);
  const mouthGeo = trackGeo(new THREE.TubeGeometry(smileCurve, 24, 0.0095, 10, false));
  const mouthMesh = new THREE.Mesh(mouthGeo, mouthMat);
  mouthGroup.add(mouthMesh);

  const speakingMouthGeo = trackGeo(new THREE.CapsuleGeometry(0.024, 0.026, 10, 20));
  const speakingMouthMesh = new THREE.Mesh(speakingMouthGeo, speakingMouthMat);
  speakingMouthMesh.rotation.z = Math.PI / 2;
  speakingMouthMesh.scale.set(1.0, 1.0, 0.32);
  speakingMouthMesh.position.set(0, -0.002, 0.004);
  speakingMouthMesh.visible = false;
  mouthGroup.add(speakingMouthMesh);

  // --- 6. Soft Ground Contact Shadow Beneath Rounded Feet ---
  const shadowTexture = createSoftShadowTexture();
  textures.push(shadowTexture);
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(1.36, 1.36));
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = -0.85;
  root.add(shadowMesh);

  // --- 7. Fitted 3D Customization Layers (Skins, Clothes, Eyewear, Caps & Accessories) ---
  const appearanceRig = buildBotAppearanceRig({
    bodyGroup,
    headGroup,
    leftArmGroup,
    rightArmGroup,
    pearlWhiteMat,
    metallicLavenderMat,
    chestShellMat,
    metallicSilverMat,
    limbGradientMat,
  });

  return {
    root,
    bodyGroup,
    headGroup,
    leftArmGroup,
    rightArmGroup,
    leftFootGroup,
    rightFootGroup,
    eyesContainer,
    eyeLeftGroup: leftEye.group,
    eyeRightGroup: rightEye.group,
    eyeLeftPupilGroup: leftEye.pupilGroup,
    eyeRightPupilGroup: rightEye.pupilGroup,
    eyeLeftOpenGroup: leftEye.openGroup,
    eyeRightOpenGroup: rightEye.openGroup,
    eyeLeftHappyMesh: leftEye.happyMesh,
    eyeRightHappyMesh: rightEye.happyMesh,
    eyeGlowMat,
    mouthGroup,
    mouthMesh,
    speakingMouthMesh,
    mouthMat,
    chestCoreMat,
    earGlowMat,
    reticleMat,
    shadowMesh,
    appearanceRig,
    disposables: {
      geometries,
      materials,
      textures,
    },
  };
}

export function disposeRobotRig(rig: RobotRig): void {
  rig.disposables.geometries.forEach((g) => g.dispose());
  rig.disposables.materials.forEach((m) => m.dispose());
  rig.disposables.textures.forEach((t) => t.dispose());
  rig.appearanceRig.disposables.geometries.forEach((g) => g.dispose());
  rig.appearanceRig.disposables.materials.forEach((m) => m.dispose());
  rig.appearanceRig.disposables.textures.forEach((t) => t.dispose());
}
