import * as THREE from 'three';
import {
  ACCESSORY_OPTIONS,
  EYEWEAR_OPTIONS,
  HEADWEAR_OPTIONS,
  OUTFIT_OPTIONS,
  SKIN_COLOR_OPTIONS,
} from '../../data/botCustomizationOptions';
import {
  BotAccessoryId,
  BotCustomization,
  BotEyewearId,
  BotHeadwearId,
  BotOutfitId,
} from '../../types/botCustomization';

export interface BotAppearanceRig {
  skinTargets: {
    pearlWhiteMat: THREE.MeshPhysicalMaterial;
    metallicLavenderMat: THREE.MeshPhysicalMaterial;
    chestShellMat: THREE.MeshPhysicalMaterial;
    limbGradientMat: THREE.MeshPhysicalMaterial;
  };
  outfitGroups: Record<Exclude<BotOutfitId, 'none'>, THREE.Group>;
  leftSleeveGroups: Record<Exclude<BotOutfitId, 'none'>, THREE.Group>;
  rightSleeveGroups: Record<Exclude<BotOutfitId, 'none'>, THREE.Group>;
  eyewearGroups: Record<Exclude<BotEyewearId, 'none'>, THREE.Group>;
  headwearGroups: Record<Exclude<BotHeadwearId, 'none'>, THREE.Group>;
  accessoryGroups: {
    headphones: THREE.Group;
    'bow-tie': THREE.Group;
    backpack: THREE.Group;
    'neck-scarf': THREE.Group;
    'chest-badge': THREE.Group;
    'wrist-accessories-left': THREE.Group;
    'wrist-accessories-right': THREE.Group;
  };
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

function createStarShape(outerR: number, innerR: number, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const px = Math.cos(angle) * r;
    const py = -Math.sin(angle) * r;
    if (i === 0) shape.moveTo(px, py);
    else shape.lineTo(px, py);
  }
  shape.closePath();
  return shape;
}

function getTorsoRadiusAtY(y: number): number {
  const pts: [number, number][] = [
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
  if (y <= pts[0][0]) return pts[0][1];
  if (y >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [y0, r0] = pts[i];
    const [y1, r1] = pts[i + 1];
    if (y >= y0 && y <= y1) {
      const t = (y - y0) / (y1 - y0);
      return r0 + (r1 - r0) * t;
    }
  }
  return 0.31;
}

function createPartyStripeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#fde047';
    for (let y = 0; y < 128; y += 32) {
      ctx.fillRect(0, y, 128, 12);
    }
    ctx.fillStyle = '#38bdf8';
    for (let y = 16; y < 128; y += 32) {
      ctx.fillRect(0, y, 128, 6);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function buildBotAppearanceRig(params: {
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArmGroup: THREE.Group;
  rightArmGroup: THREE.Group;
  pearlWhiteMat: THREE.MeshPhysicalMaterial;
  metallicLavenderMat: THREE.MeshPhysicalMaterial;
  chestShellMat: THREE.MeshPhysicalMaterial;
  metallicSilverMat: THREE.MeshPhysicalMaterial;
  limbGradientMat: THREE.MeshPhysicalMaterial;
}): BotAppearanceRig {
  const {
    bodyGroup,
    headGroup,
    leftArmGroup,
    rightArmGroup,
    pearlWhiteMat,
    metallicLavenderMat,
    chestShellMat,
    metallicSilverMat,
    limbGradientMat,
  } = params;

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

  const torsoYOffset = -0.26;

  // Helper to build a fitted garment shell around the robot's torso
  const buildTorsoShellGeo = (
    yMin: number,
    yMax: number,
    thickness: number,
    pufferWaves = 0
  ): THREE.LatheGeometry => {
    const steps = 16;
    const profile: THREE.Vector2[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = yMin + (yMax - yMin) * t;
      const baseR = getTorsoRadiusAtY(y);
      const puff = pufferWaves > 0 ? Math.abs(Math.sin(t * Math.PI * pufferWaves)) * 0.018 : 0;
      const r = Math.max(0.05, baseR + thickness + puff);
      profile.push(new THREE.Vector2(r, y));
    }
    return trackGeo(new THREE.LatheGeometry(profile, 40));
  };

  // Helper to build fitted arm sleeves on leftArmGroup / rightArmGroup
  const buildSleeveGeo = (endY: number, radiusOffset: number): THREE.LatheGeometry => {
    const armPts: [number, number][] = [
      [0.0, 0.058],
      [-0.03, 0.072],
      [-0.09, 0.09],
      [-0.17, 0.091],
      [-0.24, 0.08],
      [-0.29, 0.064],
    ];
    const filtered: THREE.Vector2[] = [];
    armPts.forEach(([y, r]) => {
      if (y >= endY) {
        filtered.push(new THREE.Vector2(r + radiusOffset, y));
      }
    });
    if (filtered.length < 2) {
      filtered.push(new THREE.Vector2(0.09 + radiusOffset, endY));
    }
    // Lathe expects bottom-to-top or smooth order
    return trackGeo(new THREE.LatheGeometry(filtered.reverse(), 24));
  };

  // Shared outfit materials helper
  const makeFabricMat = (hex: string, roughness = 0.64, metalness = 0.04, clearcoat = 0.1) =>
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(hex),
        roughness,
        metalness,
        clearcoat,
        side: THREE.DoubleSide,
      })
    );

  const outfitGroups = {} as Record<Exclude<BotOutfitId, 'none'>, THREE.Group>;
  const leftSleeveGroups = {} as Record<Exclude<BotOutfitId, 'none'>, THREE.Group>;
  const rightSleeveGroups = {} as Record<Exclude<BotOutfitId, 'none'>, THREE.Group>;

  const registerOutfit = (id: Exclude<BotOutfitId, 'none'>) => {
    const torsoGrp = new THREE.Group();
    torsoGrp.visible = false;
    bodyGroup.add(torsoGrp);
    outfitGroups[id] = torsoGrp;

    const lGrp = new THREE.Group();
    lGrp.visible = false;
    leftArmGroup.add(lGrp);
    leftSleeveGroups[id] = lGrp;

    const rGrp = new THREE.Group();
    rGrp.visible = false;
    rightArmGroup.add(rGrp);
    rightSleeveGroups[id] = rGrp;

    return { torsoGrp, lGrp, rGrp };
  };

  // --- OUTFIT 1: Cute Hoodie ---
  {
    const opt = OUTFIT_OPTIONS.find((o) => o.id === 'hoodie')!;
    const mainMat = makeFabricMat(opt.primaryColor, 0.68, 0.03, 0.08);
    const accentMat = makeFabricMat(opt.accentColor, 0.4, 0.1, 0.35);
    const cordMat = makeFabricMat('#f8fafc', 0.5, 0.02, 0.15);
    const { torsoGrp, lGrp, rGrp } = registerOutfit('hoodie');

    const shell = new THREE.Mesh(buildTorsoShellGeo(-0.23, 0.25, 0.022), mainMat);
    shell.position.y = torsoYOffset;
    shell.castShadow = true;
    torsoGrp.add(shell);

    // Ribbed bottom waistband
    const hemGeo = trackGeo(new THREE.TorusGeometry(0.245, 0.024, 14, 36));
    const hem = new THREE.Mesh(hemGeo, mainMat);
    hem.rotation.x = Math.PI / 2;
    hem.position.y = torsoYOffset - 0.22;
    torsoGrp.add(hem);

    // Cozy hood collar & back hood drape
    const collarGeo = trackGeo(new THREE.TorusGeometry(0.195, 0.042, 16, 32));
    const collar = new THREE.Mesh(collarGeo, mainMat);
    collar.rotation.x = Math.PI / 2 + 0.15;
    collar.position.set(0, 0.015, -0.02);
    torsoGrp.add(collar);

    const hoodBackGeo = trackGeo(new THREE.SphereGeometry(0.19, 24, 20));
    const hoodBack = new THREE.Mesh(hoodBackGeo, mainMat);
    hoodBack.scale.set(1.12, 0.72, 0.85);
    hoodBack.position.set(0, -0.04, -0.25);
    hoodBack.castShadow = true;
    torsoGrp.add(hoodBack);

    // Kangaroo pocket (positioned proudly outside hoodie shell)
    const pocketShape = createRoundedRectShape(0.24, 0.11, 0.035);
    const pocketGeo = trackGeo(
      new THREE.ExtrudeGeometry(pocketShape, {
        depth: 0.036,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.01,
        bevelSegments: 4,
      })
    );
    pocketGeo.center();
    const pocket = new THREE.Mesh(pocketGeo, mainMat);
    pocket.position.set(0, torsoYOffset - 0.11, 0.342);
    pocket.rotation.x = 0.24;
    torsoGrp.add(pocket);

    // Hoodie drawstrings + cyan tips
    ([-1, 1] as const).forEach((side) => {
      const cordGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.15, 10));
      const cord = new THREE.Mesh(cordGeo, cordMat);
      cord.position.set(side * 0.068, torsoYOffset + 0.14, 0.332);
      cord.rotation.x = -0.32;
      cord.rotation.z = side * -0.08;
      torsoGrp.add(cord);

      const aglet = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.028, 10)),
        accentMat
      );
      aglet.position.set(side * 0.075, torsoYOffset + 0.068, 0.354);
      aglet.rotation.x = -0.32;
      torsoGrp.add(aglet);
    });

    // Long cozy sleeves
    const sleeveGeo = buildSleeveGeo(-0.24, 0.016);
    const cuffGeo = trackGeo(new THREE.TorusGeometry(0.086, 0.015, 12, 24));
    [lGrp, rGrp].forEach((grp) => {
      const sleeve = new THREE.Mesh(sleeveGeo, mainMat);
      sleeve.scale.set(1.0, 1.0, 0.88);
      sleeve.castShadow = true;
      grp.add(sleeve);

      const cuff = new THREE.Mesh(cuffGeo, accentMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.scale.set(1.0, 0.88, 1.0);
      cuff.position.y = -0.235;
      grp.add(cuff);
    });
  }

  // --- OUTFIT 2: Oversized Sweatshirt ---
  {
    const opt = OUTFIT_OPTIONS.find((o) => o.id === 'sweatshirt')!;
    const mainMat = makeFabricMat(opt.primaryColor, 0.72, 0.02, 0.05);
    const ribMat = makeFabricMat(opt.accentColor, 0.62, 0.03, 0.1);
    const { torsoGrp, lGrp, rGrp } = registerOutfit('sweatshirt');

    const shell = new THREE.Mesh(buildTorsoShellGeo(-0.24, 0.25, 0.03), mainMat);
    shell.position.y = torsoYOffset;
    shell.castShadow = true;
    torsoGrp.add(shell);

    const crewCollar = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.18, 0.032, 16, 32)),
      ribMat
    );
    crewCollar.rotation.x = Math.PI / 2;
    crewCollar.position.set(0, 0.012, 0);
    torsoGrp.add(crewCollar);

    const waistRib = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.255, 0.028, 14, 36)),
      ribMat
    );
    waistRib.rotation.x = Math.PI / 2;
    waistRib.position.y = torsoYOffset - 0.22;
    torsoGrp.add(waistRib);

    // Subtle varsity chest stripe
    const stripeGeo = trackGeo(new THREE.CylinderGeometry(0.354, 0.354, 0.032, 36, 1, true));
    const stripe = new THREE.Mesh(stripeGeo, ribMat);
    stripe.position.y = torsoYOffset + 0.02;
    torsoGrp.add(stripe);

    const sleeveGeo = buildSleeveGeo(-0.25, 0.024);
    const cuffGeo = trackGeo(new THREE.TorusGeometry(0.092, 0.018, 12, 24));
    [lGrp, rGrp].forEach((grp) => {
      const sleeve = new THREE.Mesh(sleeveGeo, mainMat);
      sleeve.scale.set(1.0, 1.0, 0.9);
      sleeve.castShadow = true;
      grp.add(sleeve);

      const cuff = new THREE.Mesh(cuffGeo, ribMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.scale.set(1.0, 0.9, 1.0);
      cuff.position.y = -0.245;
      grp.add(cuff);
    });
  }

  // --- OUTFIT 3: Formal Suit ---
  {
    const opt = OUTFIT_OPTIONS.find((o) => o.id === 'formal-suit')!;
    const suitMat = makeFabricMat(opt.primaryColor, 0.52, 0.08, 0.16);
    const shirtMat = makeFabricMat(opt.accentColor, 0.45, 0.02, 0.18);
    const buttonMat = makeFabricMat('#d4af37', 0.25, 0.78, 0.7);
    const { torsoGrp, lGrp, rGrp } = registerOutfit('formal-suit');

    const jacket = new THREE.Mesh(buildTorsoShellGeo(-0.23, 0.25, 0.02), suitMat);
    jacket.position.y = torsoYOffset;
    jacket.castShadow = true;
    torsoGrp.add(jacket);

    // Crisp white shirt front V-panel (outside suit shell)
    const shirtShape = new THREE.Shape();
    shirtShape.moveTo(-0.085, 0.14);
    shirtShape.lineTo(0.085, 0.14);
    shirtShape.lineTo(0.0, -0.07);
    shirtShape.closePath();
    const shirtGeo = trackGeo(
      new THREE.ExtrudeGeometry(shirtShape, {
        depth: 0.038,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.006,
        bevelSegments: 3,
      })
    );
    const shirt = new THREE.Mesh(shirtGeo, shirtMat);
    shirt.position.set(0, torsoYOffset + 0.11, 0.305);
    shirt.rotation.x = -0.36;
    torsoGrp.add(shirt);

    // Sculpted suit lapels
    ([-1, 1] as const).forEach((side) => {
      const lapelGeo = trackGeo(new THREE.BoxGeometry(0.058, 0.18, 0.028));
      const lapel = new THREE.Mesh(lapelGeo, suitMat);
      lapel.position.set(side * 0.072, torsoYOffset + 0.15, 0.334);
      lapel.rotation.set(-0.34, side * 0.24, side * 0.28);
      torsoGrp.add(lapel);
    });

    // Gold suit buttons
    [0.01, -0.07].forEach((by) => {
      const btn = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.017, 12, 12)), buttonMat);
      btn.scale.set(1, 1, 0.55);
      btn.position.set(0, torsoYOffset + by, 0.365);
      torsoGrp.add(btn);
    });

    // Tailored suit sleeves + crisp white shirt cuffs
    const sleeveGeo = buildSleeveGeo(-0.23, 0.015);
    const shirtCuffGeo = trackGeo(new THREE.TorusGeometry(0.084, 0.012, 12, 24));
    [lGrp, rGrp].forEach((grp) => {
      const sleeve = new THREE.Mesh(sleeveGeo, suitMat);
      sleeve.scale.set(1.0, 1.0, 0.88);
      sleeve.castShadow = true;
      grp.add(sleeve);

      const cuff = new THREE.Mesh(shirtCuffGeo, shirtMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.scale.set(1.0, 0.88, 1.0);
      cuff.position.y = -0.235;
      grp.add(cuff);
    });
  }

  // --- OUTFIT 4: Casual T-shirt ---
  {
    const opt = OUTFIT_OPTIONS.find((o) => o.id === 'tshirt')!;
    const teeMat = makeFabricMat(opt.primaryColor, 0.62, 0.04, 0.12);
    const trimMat = makeFabricMat(opt.accentColor, 0.35, 0.15, 0.45);
    const { torsoGrp, lGrp, rGrp } = registerOutfit('tshirt');

    const tee = new THREE.Mesh(buildTorsoShellGeo(-0.2, 0.25, 0.018), teeMat);
    tee.position.y = torsoYOffset;
    tee.castShadow = true;
    torsoGrp.add(tee);

    const collar = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.175, 0.019, 14, 32)),
      trimMat
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.012, 0);
    torsoGrp.add(collar);

    // Graphic chest accent ring & stripe
    const graphic = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.088, 0.015, 12, 28)),
      trimMat
    );
    graphic.position.set(0, torsoYOffset + 0.12, 0.348);
    graphic.rotation.x = -0.34;
    torsoGrp.add(graphic);

    // Short sporty sleeves
    const shortSleeveGeo = buildSleeveGeo(-0.14, 0.014);
    [lGrp, rGrp].forEach((grp) => {
      const sleeve = new THREE.Mesh(shortSleeveGeo, teeMat);
      sleeve.scale.set(1.0, 1.0, 0.88);
      sleeve.castShadow = true;
      grp.add(sleeve);
    });
  }

  // --- OUTFIT 5: Winter Jacket ---
  {
    const opt = OUTFIT_OPTIONS.find((o) => o.id === 'winter-jacket')!;
    const parkaMat = makeFabricMat(opt.primaryColor, 0.48, 0.08, 0.25);
    const furMat = makeFabricMat(opt.accentColor, 0.88, 0.0, 0.02);
    const { torsoGrp, lGrp, rGrp } = registerOutfit('winter-jacket');

    const puffer = new THREE.Mesh(buildTorsoShellGeo(-0.24, 0.25, 0.028, 3), parkaMat);
    puffer.position.y = torsoYOffset;
    puffer.castShadow = true;
    torsoGrp.add(puffer);

    // Plush snow-white shearling collar
    const furCollar = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.195, 0.044, 16, 32)),
      furMat
    );
    furCollar.rotation.x = Math.PI / 2;
    furCollar.position.set(0, 0.016, 0);
    torsoGrp.add(furCollar);

    // Center metallic zip track
    const zipTrack = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.026, 0.3, 0.032)),
      metallicSilverMat
    );
    zipTrack.position.set(0, torsoYOffset + 0.01, 0.368);
    zipTrack.rotation.x = 0.04;
    torsoGrp.add(zipTrack);

    const sleeveGeo = buildSleeveGeo(-0.24, 0.026);
    const furCuffGeo = trackGeo(new THREE.TorusGeometry(0.094, 0.022, 12, 24));
    [lGrp, rGrp].forEach((grp) => {
      const sleeve = new THREE.Mesh(sleeveGeo, parkaMat);
      sleeve.scale.set(1.0, 1.0, 0.9);
      sleeve.castShadow = true;
      grp.add(sleeve);

      const furCuff = new THREE.Mesh(furCuffGeo, furMat);
      furCuff.rotation.x = Math.PI / 2;
      furCuff.scale.set(1.0, 0.9, 1.0);
      furCuff.position.y = -0.24;
      grp.add(furCuff);
    });
  }

  // --- OUTFIT 6: Space Explorer Suit ---
  {
    const opt = OUTFIT_OPTIONS.find((o) => o.id === 'space-suit')!;
    const suitMat = makeFabricMat(opt.primaryColor, 0.28, 0.14, 0.55);
    const orangeMat = makeFabricMat(opt.accentColor, 0.38, 0.12, 0.38);
    const { torsoGrp, lGrp, rGrp } = registerOutfit('space-suit');

    const evaShell = new THREE.Mesh(buildTorsoShellGeo(-0.24, 0.25, 0.024), suitMat);
    evaShell.position.y = torsoYOffset;
    evaShell.castShadow = true;
    torsoGrp.add(evaShell);

    // Orange chest harness & utility waist belt
    const belt = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.326, 0.024, 14, 36)),
      orangeMat
    );
    belt.rotation.x = Math.PI / 2;
    belt.position.y = torsoYOffset - 0.09;
    torsoGrp.add(belt);

    const neckRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.185, 0.026, 14, 32)),
      metallicSilverMat
    );
    neckRing.rotation.x = Math.PI / 2;
    neckRing.position.y = 0.015;
    torsoGrp.add(neckRing);

    // Mission chest module plate
    const plate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.18, 0.11, 0.038)),
      orangeMat
    );
    plate.position.set(0, torsoYOffset + 0.11, 0.348);
    plate.rotation.x = -0.3;
    torsoGrp.add(plate);

    const sleeveGeo = buildSleeveGeo(-0.24, 0.02);
    const ringGeo = trackGeo(new THREE.TorusGeometry(0.095, 0.012, 12, 24));
    [lGrp, rGrp].forEach((grp) => {
      const sleeve = new THREE.Mesh(sleeveGeo, suitMat);
      sleeve.scale.set(1.0, 1.0, 0.9);
      sleeve.castShadow = true;
      grp.add(sleeve);

      const stripe = new THREE.Mesh(ringGeo, orangeMat);
      stripe.rotation.x = Math.PI / 2;
      stripe.scale.set(1.0, 0.9, 1.0);
      stripe.position.y = -0.14;
      grp.add(stripe);
    });
  }

  // --- OUTFIT 7: School Uniform ---
  {
    const opt = OUTFIT_OPTIONS.find((o) => o.id === 'school-uniform')!;
    const blazerMat = makeFabricMat(opt.primaryColor, 0.56, 0.06, 0.14);
    const crestMat = makeFabricMat(opt.accentColor, 0.3, 0.55, 0.5);
    const whiteMat = makeFabricMat('#f8fafc', 0.48, 0.02, 0.15);
    const { torsoGrp, lGrp, rGrp } = registerOutfit('school-uniform');

    const blazer = new THREE.Mesh(buildTorsoShellGeo(-0.23, 0.25, 0.019), blazerMat);
    blazer.position.y = torsoYOffset;
    blazer.castShadow = true;
    torsoGrp.add(blazer);

    // Crisp white collar tabs
    ([-1, 1] as const).forEach((side) => {
      const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.082, 0.06, 0.028)), whiteMat);
      col.position.set(side * 0.062, torsoYOffset + 0.23, 0.258);
      col.rotation.set(-0.42, side * 0.3, side * 0.35);
      torsoGrp.add(col);
    });

    // Gold hem piping & preppy chest crest
    const hemStripe = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.246, 0.014, 12, 36)),
      crestMat
    );
    hemStripe.rotation.x = Math.PI / 2;
    hemStripe.position.y = torsoYOffset - 0.22;
    torsoGrp.add(hemStripe);

    const crest = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.034, 0.024, 6)), crestMat);
    crest.rotation.x = Math.PI / 2 - 0.28;
    crest.position.set(0.14, torsoYOffset + 0.11, 0.336);
    torsoGrp.add(crest);

    const sleeveGeo = buildSleeveGeo(-0.23, 0.014);
    const cuffGeo = trackGeo(new THREE.TorusGeometry(0.084, 0.01, 12, 24));
    [lGrp, rGrp].forEach((grp) => {
      const sleeve = new THREE.Mesh(sleeveGeo, blazerMat);
      sleeve.scale.set(1.0, 1.0, 0.88);
      sleeve.castShadow = true;
      grp.add(sleeve);

      const cuff = new THREE.Mesh(cuffGeo, crestMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.scale.set(1.0, 0.88, 1.0);
      cuff.position.y = -0.225;
      grp.add(cuff);
    });
  }

  // --- OUTFIT 8: Futuristic Cyber Outfit ---
  {
    const opt = OUTFIT_OPTIONS.find((o) => o.id === 'cyber-outfit')!;
    const armorMat = makeFabricMat(opt.primaryColor, 0.24, 0.55, 0.65);
    const neonTrimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(opt.accentColor),
        emissive: new THREE.Color(opt.accentColor),
        emissiveIntensity: 1.5,
        roughness: 0.2,
      })
    );
    const { torsoGrp, lGrp, rGrp } = registerOutfit('cyber-outfit');

    const armor = new THREE.Mesh(buildTorsoShellGeo(-0.22, 0.25, 0.022), armorMat);
    armor.position.y = torsoYOffset;
    armor.castShadow = true;
    torsoGrp.add(armor);

    // Illuminated cyan tech ribs & collar circuit
    const collarRail = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.18, 0.015, 12, 32)),
      neonTrimMat
    );
    collarRail.rotation.x = Math.PI / 2;
    collarRail.position.y = 0.015;
    torsoGrp.add(collarRail);

    const chestRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.09, 0.014, 12, 32)),
      neonTrimMat
    );
    chestRing.position.set(0, torsoYOffset + 0.125, 0.354);
    chestRing.rotation.x = -0.34;
    torsoGrp.add(chestRing);

    ([-1, 1] as const).forEach((side) => {
      const strip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.24, 0.028)), neonTrimMat);
      strip.position.set(side * 0.155, torsoYOffset + 0.04, 0.336);
      strip.rotation.set(-0.12, side * 0.42, side * -0.14);
      torsoGrp.add(strip);
    });

    const sleeveGeo = buildSleeveGeo(-0.23, 0.018);
    const bracerRingGeo = trackGeo(new THREE.TorusGeometry(0.094, 0.01, 12, 24));
    [lGrp, rGrp].forEach((grp, idx) => {
      const side = idx === 0 ? -1 : 1;
      const sleeve = new THREE.Mesh(sleeveGeo, armorMat);
      sleeve.scale.set(1.0, 1.0, 0.88);
      sleeve.castShadow = true;
      grp.add(sleeve);

      // Sleek shoulder pauldron
      const pauldron = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.085, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.55)),
        armorMat
      );
      pauldron.position.set(side * 0.01, 0.015, 0);
      pauldron.rotation.z = side * -0.35;
      grp.add(pauldron);

      const rail = new THREE.Mesh(bracerRingGeo, neonTrimMat);
      rail.rotation.x = Math.PI / 2;
      rail.scale.set(1.0, 0.88, 1.0);
      rail.position.y = -0.16;
      grp.add(rail);
    });
  }

  // --- EYEWEAR (Attached directly to headGroup at visor plane z ~ 0.43) ---
  const eyewearGroups = {} as Record<Exclude<BotEyewearId, 'none'>, THREE.Group>;
  const addTempleArms = (grp: THREE.Group, mat: THREE.Material, yOffset = 0.04) => {
    ([-1, 1] as const).forEach((side) => {
      const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.02, 0.022, 0.34)), mat);
      arm.position.set(side * 0.42, yOffset, 0.25);
      arm.rotation.y = side * -0.22;
      grp.add(arm);
    });
  };

  // 1. Round Glasses
  {
    const opt = EYEWEAR_OPTIONS.find((e) => e.id === 'round-glasses')!;
    const frameMat = makeFabricMat(opt.frameColor, 0.2, 0.85, 0.8);
    const lensMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(opt.lensColor),
        transparent: true,
        opacity: 0.24,
        roughness: 0.05,
        clearcoat: 1.0,
        depthWrite: false,
      })
    );
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    eyewearGroups['round-glasses'] = grp;

    ([-1, 1] as const).forEach((side) => {
      const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.116, 0.016, 14, 32)), frameMat);
      rim.position.set(side * 0.156, 0.032, 0.442);
      grp.add(rim);

      const lens = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.108, 28)), lensMat);
      lens.position.set(side * 0.156, 0.032, 0.438);
      grp.add(lens);
    });

    const bridge = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.046, 0.012, 10, 20, Math.PI)),
      frameMat
    );
    bridge.position.set(0, 0.045, 0.444);
    grp.add(bridge);
    addTempleArms(grp, frameMat);
  }

  // 2. Cool Sunglasses
  {
    const opt = EYEWEAR_OPTIONS.find((e) => e.id === 'cool-sunglasses')!;
    const frameMat = makeFabricMat(opt.frameColor, 0.25, 0.22, 0.85);
    const lensMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(opt.lensColor),
        transparent: true,
        opacity: 0.82,
        roughness: 0.04,
        metalness: 0.25,
        clearcoat: 1.0,
      })
    );
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    eyewearGroups['cool-sunglasses'] = grp;

    const shadeShape = createRoundedRectShape(0.22, 0.14, 0.035);
    const shadeFrameGeo = trackGeo(
      new THREE.ExtrudeGeometry(shadeShape, {
        depth: 0.022,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 4,
      })
    );
    shadeFrameGeo.center();

    ([-1, 1] as const).forEach((side) => {
      const lens = new THREE.Mesh(shadeFrameGeo, lensMat);
      lens.position.set(side * 0.155, 0.032, 0.435);
      lens.rotation.z = side * -0.05;
      grp.add(lens);

      const topBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.23, 0.024, 0.028)), frameMat);
      topBar.position.set(side * 0.155, 0.1, 0.436);
      topBar.rotation.z = side * -0.05;
      grp.add(topBar);
    });

    const bridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.026, 0.026)), frameMat);
    bridge.position.set(0, 0.088, 0.44);
    grp.add(bridge);
    addTempleArms(grp, frameMat, 0.085);
  }

  // 3. Futuristic Blue Goggles
  {
    const opt = EYEWEAR_OPTIONS.find((e) => e.id === 'futuristic-goggles')!;
    const frameMat = makeFabricMat(opt.frameColor, 0.22, 0.45, 0.85);
    const glowLensMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(opt.lensColor),
        emissive: new THREE.Color('#06b6d4'),
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.48,
        roughness: 0.06,
        clearcoat: 1.0,
        depthWrite: false,
      })
    );
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    eyewearGroups['futuristic-goggles'] = grp;

    const goggleShape = createRoundedRectShape(0.58, 0.2, 0.075);
    const housingGeo = trackGeo(
      new THREE.ExtrudeGeometry(goggleShape, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.015,
        bevelSegments: 5,
      })
    );
    housingGeo.center();
    const housing = new THREE.Mesh(housingGeo, glowLensMat);
    housing.position.set(0, 0.035, 0.438);
    grp.add(housing);

    // Metallic goggle rim border
    const rimBarTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.6, 0.026, 0.065)), frameMat);
    rimBarTop.position.set(0, 0.135, 0.438);
    grp.add(rimBarTop);

    const rimBarBottom = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.022, 0.062)), frameMat);
    rimBarBottom.position.set(0, -0.065, 0.438);
    grp.add(rimBarBottom);

    // Goggle head strap wrapping around head
    const strap = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.45, 0.026, 12, 40)), frameMat);
    strap.rotation.x = Math.PI / 2;
    strap.scale.set(1.18, 0.86, 1.0);
    strap.position.set(0, 0.04, 0.01);
    grp.add(strap);
  }

  // 4. Pink Glasses
  {
    const opt = EYEWEAR_OPTIONS.find((e) => e.id === 'pink-glasses')!;
    const frameMat = makeFabricMat(opt.frameColor, 0.22, 0.15, 0.9);
    const lensMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(opt.lensColor),
        transparent: true,
        opacity: 0.32,
        roughness: 0.05,
        clearcoat: 1.0,
        depthWrite: false,
      })
    );
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    eyewearGroups['pink-glasses'] = grp;

    ([-1, 1] as const).forEach((side) => {
      const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.112, 0.016, 14, 32)), frameMat);
      rim.scale.set(1.12, 0.95, 1.0);
      rim.position.set(side * 0.158, 0.032, 0.435);
      rim.rotation.z = side * 0.08;
      grp.add(rim);

      const lens = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.104, 28)), lensMat);
      lens.scale.set(1.12, 0.95, 1.0);
      lens.position.set(side * 0.158, 0.032, 0.431);
      grp.add(lens);
    });

    const bridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.085, 0.018, 0.02)), frameMat);
    bridge.position.set(0, 0.048, 0.436);
    grp.add(bridge);
    addTempleArms(grp, frameMat);
  }

  // 5. Transparent Glasses
  {
    const opt = EYEWEAR_OPTIONS.find((e) => e.id === 'transparent-glasses')!;
    const crystalFrameMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(opt.frameColor),
        transparent: true,
        opacity: 0.62,
        roughness: 0.08,
        clearcoat: 1.0,
      })
    );
    const lensMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(opt.lensColor),
        transparent: true,
        opacity: 0.16,
        roughness: 0.03,
        clearcoat: 1.0,
        depthWrite: false,
      })
    );
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    eyewearGroups['transparent-glasses'] = grp;

    ([-1, 1] as const).forEach((side) => {
      const rim = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.114, 0.018, 14, 32)),
        crystalFrameMat
      );
      rim.scale.set(1.14, 0.92, 1.0);
      rim.position.set(side * 0.158, 0.032, 0.435);
      grp.add(rim);

      const lens = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.104, 28)), lensMat);
      lens.scale.set(1.14, 0.92, 1.0);
      lens.position.set(side * 0.158, 0.032, 0.432);
      grp.add(lens);
    });

    const bridge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.085, 0.02, 0.022)),
      crystalFrameMat
    );
    bridge.position.set(0, 0.045, 0.436);
    grp.add(bridge);
    addTempleArms(grp, crystalFrameMat);
  }

  // 6. Cyber Visor
  {
    const opt = EYEWEAR_OPTIONS.find((e) => e.id === 'cyber-visor')!;
    const frameMat = makeFabricMat(opt.frameColor, 0.2, 0.65, 0.85);
    const shieldMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(opt.lensColor),
        emissive: new THREE.Color('#22d3ee'),
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.46,
        roughness: 0.04,
        clearcoat: 1.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    eyewearGroups['cyber-visor'] = grp;

    const arcGeo = trackGeo(
      new THREE.CylinderGeometry(0.45, 0.45, 0.16, 32, 1, true, -Math.PI * 0.32, Math.PI * 0.64)
    );
    const shield = new THREE.Mesh(arcGeo, shieldMat);
    shield.scale.set(1.16, 1.0, 0.98);
    shield.position.set(0, 0.035, 0.02);
    grp.add(shield);

    ([-1, 1] as const).forEach((side) => {
      const mount = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 20)), frameMat);
      mount.rotation.z = Math.PI / 2;
      mount.position.set(side * 0.51, 0.035, 0.16);
      grp.add(mount);
    });
  }

  // --- CAPS & HEADWEAR (Attached cleanly on top of headGroup) ---
  const headwearGroups = {} as Record<Exclude<BotHeadwearId, 'none'>, THREE.Group>;

  // 1. Baseball Cap
  {
    const opt = HEADWEAR_OPTIONS.find((h) => h.id === 'baseball-cap')!;
    const capMat = makeFabricMat(opt.primaryColor, 0.58, 0.05, 0.15);
    const accentMat = makeFabricMat(opt.accentColor, 0.35, 0.15, 0.45);
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    headwearGroups['baseball-cap'] = grp;

    const dome = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.44, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.54)),
      capMat
    );
    dome.scale.set(1.14, 0.72, 0.92);
    dome.position.set(0, 0.31, -0.02);
    dome.castShadow = true;
    grp.add(dome);

    // Curved front visor brim
    const brimGeo = trackGeo(
      new THREE.CylinderGeometry(0.44, 0.48, 0.024, 32, 1, false, -Math.PI * 0.38, Math.PI * 0.76)
    );
    const brim = new THREE.Mesh(brimGeo, accentMat);
    brim.scale.set(0.95, 1.0, 1.15);
    brim.position.set(0, 0.315, 0.18);
    brim.rotation.x = 0.08;
    brim.castShadow = true;
    grp.add(brim);

    const btn = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.035, 16, 16)), accentMat);
    btn.position.set(0, 0.625, -0.02);
    grp.add(btn);
  }

  // 2. Cute Beanie
  {
    const opt = HEADWEAR_OPTIONS.find((h) => h.id === 'beanie')!;
    const knitMat = makeFabricMat(opt.primaryColor, 0.85, 0.01, 0.02);
    const pomMat = makeFabricMat(opt.accentColor, 0.9, 0.0, 0.02);
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    headwearGroups['beanie'] = grp;

    const cuff = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.445, 0.068, 16, 36)), knitMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.scale.set(1.14, 0.88, 1.0);
    cuff.position.set(0, 0.34, -0.01);
    cuff.castShadow = true;
    grp.add(cuff);

    const crown = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.435, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      knitMat
    );
    crown.scale.set(1.1, 0.82, 0.86);
    crown.position.set(0, 0.34, -0.01);
    crown.castShadow = true;
    grp.add(crown);

    const pom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 20, 20)), pomMat);
    pom.position.set(0, 0.71, -0.02);
    pom.castShadow = true;
    grp.add(pom);
  }

  // 3. Bucket Hat
  {
    const opt = HEADWEAR_OPTIONS.find((h) => h.id === 'bucket-hat')!;
    const hatMat = makeFabricMat(opt.primaryColor, 0.68, 0.03, 0.08);
    const bandMat = makeFabricMat(opt.accentColor, 0.48, 0.05, 0.2);
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    headwearGroups['bucket-hat'] = grp;

    const crown = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.39, 0.44, 0.23, 36)),
      hatMat
    );
    crown.scale.set(1.14, 1.0, 0.88);
    crown.position.set(0, 0.45, -0.01);
    crown.castShadow = true;
    grp.add(crown);

    const band = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.428, 0.44, 0.045, 36)), bandMat);
    band.scale.set(1.14, 1.0, 0.88);
    band.position.set(0, 0.37, -0.01);
    grp.add(band);

    const brim = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.44, 0.6, 0.022, 40, 1, false)),
      hatMat
    );
    brim.scale.set(1.12, 1.0, 0.92);
    brim.position.set(0, 0.345, 0.01);
    brim.rotation.x = 0.06;
    brim.castShadow = true;
    grp.add(brim);
  }

  // 4. Graduation Cap
  {
    const opt = HEADWEAR_OPTIONS.find((h) => h.id === 'graduation-cap')!;
    const capMat = makeFabricMat(opt.primaryColor, 0.54, 0.06, 0.14);
    const goldMat = makeFabricMat(opt.accentColor, 0.24, 0.72, 0.65);
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    headwearGroups['graduation-cap'] = grp;

    const skullCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.41, 0.44, 0.16, 32)),
      capMat
    );
    skullCap.scale.set(1.12, 1.0, 0.86);
    skullCap.position.set(0, 0.41, -0.01);
    grp.add(skullCap);

    const board = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.032, 0.76)), capMat);
    board.position.set(0, 0.51, -0.01);
    board.rotation.set(-0.04, Math.PI / 4, 0);
    board.castShadow = true;
    grp.add(board);

    const centerBtn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.024, 16)), goldMat);
    centerBtn.position.set(0, 0.53, -0.01);
    grp.add(centerBtn);

    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.4, 10)), goldMat);
    cord.position.set(0.24, 0.525, 0.06);
    cord.rotation.z = Math.PI / 2 - 0.05;
    cord.rotation.y = -0.25;
    grp.add(cord);

    const tassel = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.034, 0.14, 14)), goldMat);
    tassel.position.set(0.45, 0.42, 0.11);
    grp.add(tassel);
  }

  // 5. Party Hat
  {
    const opt = HEADWEAR_OPTIONS.find((h) => h.id === 'party-hat')!;
    const stripeTex = createPartyStripeTexture();
    textures.push(stripeTex);
    const coneMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: stripeTex,
        roughness: 0.35,
        clearcoat: 0.4,
      })
    );
    const pomMat = makeFabricMat(opt.accentColor, 0.85, 0.02, 0.05);
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    headwearGroups['party-hat'] = grp;

    const hatHolder = new THREE.Group();
    hatHolder.position.set(0.06, 0.38, 0.02);
    hatHolder.rotation.z = -0.14;
    grp.add(hatHolder);

    const cone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.21, 0.46, 32)), coneMat);
    cone.position.y = 0.21;
    cone.castShadow = true;
    hatHolder.add(cone);

    const trimRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.21, 0.024, 12, 32)), pomMat);
    trimRing.rotation.x = Math.PI / 2;
    hatHolder.add(trimRing);

    const pom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.072, 18, 18)), pomMat);
    pom.position.y = 0.46;
    hatHolder.add(pom);
  }

  // 6. Winter Cap (Cozy Ear-Flap Trapper Cap)
  {
    const opt = HEADWEAR_OPTIONS.find((h) => h.id === 'winter-cap')!;
    const shellMat = makeFabricMat(opt.primaryColor, 0.72, 0.02, 0.05);
    const fleeceMat = makeFabricMat(opt.accentColor, 0.9, 0.0, 0.02);
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    headwearGroups['winter-cap'] = grp;

    const crown = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.45, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      shellMat
    );
    crown.scale.set(1.13, 0.8, 0.9);
    crown.position.set(0, 0.32, -0.01);
    crown.castShadow = true;
    grp.add(crown);

    const frontFlap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.14, 0.08)), fleeceMat);
    frontFlap.position.set(0, 0.38, 0.35);
    frontFlap.rotation.x = -0.18;
    grp.add(frontFlap);

    // Side ear flaps tucked gently beside the head
    ([-1, 1] as const).forEach((side) => {
      const flap = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.09, 0.16, 10, 16)), shellMat);
      flap.scale.set(0.42, 1.0, 1.25);
      flap.position.set(side * 0.51, 0.19, 0.04);
      flap.rotation.z = side * 0.14;
      grp.add(flap);
    });
  }

  // 7. Space Helmet (Translucent Crystal Orbital Dome)
  {
    const opt = HEADWEAR_OPTIONS.find((h) => h.id === 'space-helmet')!;
    const ringMat = makeFabricMat(opt.primaryColor, 0.22, 0.42, 0.7);
    const accentMat = makeFabricMat(opt.accentColor, 0.25, 0.3, 0.7);
    const glassDomeMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#e0f2fe'),
        transparent: true,
        opacity: 0.22,
        roughness: 0.04,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        depthWrite: false,
      })
    );
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    headwearGroups['space-helmet'] = grp;

    const dome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.68, 40, 32)), glassDomeMat);
    dome.scale.set(1.06, 0.92, 0.92);
    dome.position.set(0, 0.04, 0.0);
    dome.renderOrder = 12;
    grp.add(dome);

    const neckSeal = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.45, 0.045, 16, 40)),
      ringMat
    );
    neckSeal.rotation.x = Math.PI / 2;
    neckSeal.position.set(0, -0.37, 0.0);
    grp.add(neckSeal);

    const commsPin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.14, 12)), accentMat);
    commsPin.position.set(0.66, 0.16, -0.02);
    commsPin.rotation.z = -0.2;
    grp.add(commsPin);
  }

  // --- ADDITIONAL ACCESSORIES (Multi-select toggleable) ---
  const accessoryGroups = {} as BotAppearanceRig['accessoryGroups'];

  // 1. Headphones (attached to headGroup)
  {
    const opt = ACCESSORY_OPTIONS.find((a) => a.id === 'headphones')!;
    const cupMat = makeFabricMat(opt.primaryColor, 0.25, 0.35, 0.75);
    const glowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(opt.accentColor),
        emissive: new THREE.Color(opt.accentColor),
        emissiveIntensity: 1.4,
        roughness: 0.2,
      })
    );
    const grp = new THREE.Group();
    grp.visible = false;
    headGroup.add(grp);
    accessoryGroups.headphones = grp;

    const band = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.49, 0.032, 16, 40, Math.PI * 1.08)),
      cupMat
    );
    band.scale.set(1.18, 0.94, 1.0);
    band.position.set(0, 0.04, -0.01);
    band.rotation.z = -Math.PI * 0.04;
    grp.add(band);

    ([-1, 1] as const).forEach((side) => {
      const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 28)), cupMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(side * 0.59, 0.01, -0.01);
      cup.castShadow = true;
      grp.add(cup);

      const ledRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.1, 0.012, 12, 28)), glowMat);
      ledRing.rotation.y = Math.PI / 2;
      ledRing.position.set(side * 0.638, 0.01, -0.01);
      grp.add(ledRing);
    });
  }

  // 2. Bow Tie (attached to bodyGroup neck)
  {
    const opt = ACCESSORY_OPTIONS.find((a) => a.id === 'bow-tie')!;
    const bowMat = makeFabricMat(opt.primaryColor, 0.38, 0.08, 0.35);
    const grp = new THREE.Group();
    grp.visible = false;
    bodyGroup.add(grp);
    accessoryGroups['bow-tie'] = grp;

    const bowHolder = new THREE.Group();
    bowHolder.position.set(0, 0.015, 0.258);
    grp.add(bowHolder);

    ([-1, 1] as const).forEach((side) => {
      const wing = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.055, 0.11, 20)), bowMat);
      wing.scale.set(0.65, 1.0, 0.45);
      wing.rotation.z = side * (Math.PI / 2);
      wing.position.x = side * 0.055;
      bowHolder.add(wing);
    });
    const knot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 16, 16)), bowMat);
    bowHolder.add(knot);
  }

  // 3. Small Backpack (attached to bodyGroup back)
  {
    const opt = ACCESSORY_OPTIONS.find((a) => a.id === 'backpack')!;
    const packMat = makeFabricMat(opt.primaryColor, 0.42, 0.15, 0.35);
    const pocketMat = makeFabricMat(opt.accentColor, 0.35, 0.18, 0.45);
    const grp = new THREE.Group();
    grp.visible = false;
    bodyGroup.add(grp);
    accessoryGroups.backpack = grp;

    const packShape = createRoundedRectShape(0.32, 0.36, 0.09);
    const packGeo = trackGeo(
      new THREE.ExtrudeGeometry(packShape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.025,
        bevelSegments: 6,
      })
    );
    packGeo.center();
    const packBody = new THREE.Mesh(packGeo, packMat);
    packBody.position.set(0, torsoYOffset + 0.02, -0.37);
    packBody.castShadow = true;
    grp.add(packBody);

    const frontPocketShape = createRoundedRectShape(0.22, 0.15, 0.045);
    const frontPocketGeo = trackGeo(
      new THREE.ExtrudeGeometry(frontPocketShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.012,
        bevelSegments: 4,
      })
    );
    frontPocketGeo.center();
    const frontPocket = new THREE.Mesh(frontPocketGeo, pocketMat);
    frontPocket.position.set(0, torsoYOffset - 0.05, -0.475);
    grp.add(frontPocket);

    const handle = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.055, 0.014, 12, 20, Math.PI)),
      pocketMat
    );
    handle.position.set(0, torsoYOffset + 0.22, -0.37);
    grp.add(handle);

    ([-1, 1] as const).forEach((side) => {
      const strap = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.18, 0.018, 10, 24, Math.PI * 0.85)),
        packMat
      );
      strap.rotation.y = Math.PI / 2;
      strap.position.set(side * 0.18, torsoYOffset + 0.09, -0.15);
      grp.add(strap);
    });
  }

  // 4. Neck Scarf (attached to bodyGroup collar)
  {
    const opt = ACCESSORY_OPTIONS.find((a) => a.id === 'neck-scarf')!;
    const scarfMat = makeFabricMat(opt.primaryColor, 0.82, 0.02, 0.04);
    const stripeMat = makeFabricMat(opt.accentColor, 0.78, 0.02, 0.04);
    const grp = new THREE.Group();
    grp.visible = false;
    bodyGroup.add(grp);
    accessoryGroups['neck-scarf'] = grp;

    const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.2, 0.052, 16, 36)), scarfMat);
    ring.rotation.x = Math.PI / 2;
    ring.scale.set(1.08, 0.94, 1.0);
    ring.position.set(0, 0.028, 0.01);
    ring.castShadow = true;
    grp.add(ring);

    const tail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.115, 0.25, 0.036)), scarfMat);
    tail.position.set(0.095, -0.095, 0.345);
    tail.rotation.set(-0.28, 0.24, 0.12);
    tail.castShadow = true;
    grp.add(tail);

    const tailTip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.118, 0.036, 0.038)), stripeMat);
    tailTip.position.set(0.108, -0.188, 0.372);
    tailTip.rotation.set(-0.28, 0.24, 0.12);
    grp.add(tailTip);
  }

  // 5. Chest Badge (attached to bodyGroup chest)
  {
    const opt = ACCESSORY_OPTIONS.find((a) => a.id === 'chest-badge')!;
    const goldMat = makeFabricMat(opt.primaryColor, 0.2, 0.76, 0.8);
    const rimMat = makeFabricMat('#ffffff', 0.25, 0.4, 0.6);
    const grp = new THREE.Group();
    grp.visible = false;
    bodyGroup.add(grp);
    accessoryGroups['chest-badge'] = grp;

    const badgeHolder = new THREE.Group();
    badgeHolder.position.set(-0.145, torsoYOffset + 0.155, 0.342);
    badgeHolder.rotation.set(-0.28, -0.44, 0);
    grp.add(badgeHolder);

    const backing = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.014, 24)),
      rimMat
    );
    backing.rotation.x = Math.PI / 2;
    badgeHolder.add(backing);

    const starShape = createStarShape(0.04, 0.018);
    const starGeo = trackGeo(
      new THREE.ExtrudeGeometry(starShape, {
        depth: 0.014,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.003,
        bevelSegments: 2,
      })
    );
    starGeo.center();
    const star = new THREE.Mesh(starGeo, goldMat);
    star.position.z = 0.01;
    badgeHolder.add(star);
  }

  // 6. Wrist Accessories (attached to leftArmGroup and rightArmGroup)
  {
    const opt = ACCESSORY_OPTIONS.find((a) => a.id === 'wrist-accessories')!;
    const bandMat = makeFabricMat(opt.primaryColor, 0.25, 0.45, 0.7);
    const gemMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(opt.accentColor),
        emissive: new THREE.Color(opt.accentColor),
        emissiveIntensity: 1.5,
        roughness: 0.18,
      })
    );

    const buildWrist = (armGrp: THREE.Group, key: 'wrist-accessories-left' | 'wrist-accessories-right') => {
      const grp = new THREE.Group();
      grp.visible = false;
      armGrp.add(grp);
      accessoryGroups[key] = grp;

      const band = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.086, 0.017, 12, 28)), bandMat);
      band.rotation.x = Math.PI / 2;
      band.scale.set(1.0, 0.88, 1.0);
      band.position.y = -0.258;
      grp.add(band);

      const node = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.024, 14, 14)), gemMat);
      node.position.set(0, -0.258, 0.086);
      grp.add(node);
    };

    buildWrist(leftArmGroup, 'wrist-accessories-left');
    buildWrist(rightArmGroup, 'wrist-accessories-right');
  }

  return {
    skinTargets: {
      pearlWhiteMat,
      metallicLavenderMat,
      chestShellMat,
      limbGradientMat,
    },
    outfitGroups,
    leftSleeveGroups,
    rightSleeveGroups,
    eyewearGroups,
    headwearGroups,
    accessoryGroups,
    disposables: {
      geometries,
      materials,
      textures,
    },
  };
}

export function applyBotCustomizationToRig(
  rig: BotAppearanceRig,
  customization: BotCustomization
): void {
  // 1. Update Skin / Body Color materials in real time across head, torso, arms & feet
  const skin =
    SKIN_COLOR_OPTIONS.find((s) => s.id === customization.skinColor) ?? SKIN_COLOR_OPTIONS[0];

  rig.skinTargets.pearlWhiteMat.color.set(skin.bodyHex);
  rig.skinTargets.pearlWhiteMat.metalness = skin.metalness;
  rig.skinTargets.pearlWhiteMat.roughness = skin.roughness;
  rig.skinTargets.pearlWhiteMat.clearcoat = skin.clearcoat;

  rig.skinTargets.metallicLavenderMat.color.set(skin.trimHex);
  rig.skinTargets.chestShellMat.color.set(skin.chestHex);
  rig.skinTargets.limbGradientMat.color.set(
    skin.id === 'pearl-white'
      ? '#ffffff'
      : skin.id === 'midnight-black'
      ? '#434d6e'
      : skin.bodyHex
  );
  rig.skinTargets.limbGradientMat.metalness = Math.max(0.36, skin.metalness);
  rig.skinTargets.limbGradientMat.roughness = skin.roughness + 0.06;

  // 2. Toggle Fitted Outfits & Arm Sleeves
  (Object.keys(rig.outfitGroups) as Exclude<BotOutfitId, 'none'>[]).forEach((id) => {
    const active = customization.outfit === id;
    rig.outfitGroups[id].visible = active;
    rig.leftSleeveGroups[id].visible = active;
    rig.rightSleeveGroups[id].visible = active;
  });

  // 3. Toggle Eyewear (Goggles & Glasses)
  (Object.keys(rig.eyewearGroups) as Exclude<BotEyewearId, 'none'>[]).forEach((id) => {
    rig.eyewearGroups[id].visible = customization.eyewear === id;
  });

  // 4. Toggle Headwear (Caps & Helmets)
  (Object.keys(rig.headwearGroups) as Exclude<BotHeadwearId, 'none'>[]).forEach((id) => {
    rig.headwearGroups[id].visible = customization.headwear === id;
  });

  // 5. Toggle Multi-Select Accessories
  const has = (id: BotAccessoryId) => customization.accessories.includes(id);
  rig.accessoryGroups.headphones.visible = has('headphones');
  rig.accessoryGroups['bow-tie'].visible = has('bow-tie');
  rig.accessoryGroups.backpack.visible = has('backpack');
  rig.accessoryGroups['neck-scarf'].visible = has('neck-scarf');
  rig.accessoryGroups['chest-badge'].visible = has('chest-badge');
  const wristActive = has('wrist-accessories');
  rig.accessoryGroups['wrist-accessories-left'].visible = wristActive;
  rig.accessoryGroups['wrist-accessories-right'].visible = wristActive;
}
