import * as THREE from 'three';

export interface SantaPose {
  /** 0 = standing still, >0 = walking phase intensity (0..1) */
  walkWeight: number;
  /** Continuous walk phase */
  walkPhase: number;
  /** 0..1 leaning/kneeling down toward floor/gift */
  bendDown: number;
  /** 0..1 carrying sack over right/left shoulder */
  carrySack: number;
  /** 0..1 reaching into sack / holding gift low */
  reachGift: number;
  /** 0..1 waving happily toward viewer */
  waveAmount: number;
  /** 0..1 holding & presenting gift box toward viewer */
  presentGift: number;
  /** Head yaw angle (radians) */
  headYaw: number;
}

export interface SantaController {
  group: THREE.Group;
  shoulderSackAnchor: THREE.Object3D;
  handGiftAnchor: THREE.Object3D;
  updatePose: (elapsed: number, pose: SantaPose) => void;
}

export function createSantaCharacter(): SantaController {
  const group = new THREE.Group();

  const redCoatMat = new THREE.MeshStandardMaterial({ color: 0xb61322, roughness: 0.68 });
  const furTrimMat = new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.92 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7c2a4, roughness: 0.62 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xe87b7b, roughness: 0.75 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x181312, roughness: 0.42 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf2c44d,
    metalness: 0.85,
    roughness: 0.25,
  });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x141824, roughness: 0.15 });

  // Hips root (allows vertical bob & bend-down squat)
  const hipsGroup = new THREE.Group();
  hipsGroup.position.y = 0.72;
  group.add(hipsGroup);

  // Legs
  const buildLeg = (sx: number): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(sx * 0.18, 0.02, 0);

    const trouser = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 6, 12), redCoatMat);
    trouser.position.y = -0.22;
    trouser.castShadow = true;
    legPivot.add(trouser);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.09, 12), furTrimMat);
    cuff.position.y = -0.44;
    legPivot.add(cuff);

    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.115, 0.22, 12), leatherMat);
    bootShaft.position.y = -0.56;
    bootShaft.castShadow = true;
    legPivot.add(bootShaft);

    const bootFoot = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.12, 6, 10), leatherMat);
    bootFoot.rotation.x = Math.PI / 2;
    bootFoot.position.set(0, -0.66, 0.06);
    bootFoot.castShadow = true;
    legPivot.add(bootFoot);

    hipsGroup.add(legPivot);
    return legPivot;
  };

  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // Upper Body / Torso Pivot
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.04;
  hipsGroup.add(torsoGroup);

  // Coat Skirt Hem (flared velvet + fur trim)
  const coatSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.44, 0.42, 18), redCoatMat);
  coatSkirt.position.y = 0.08;
  coatSkirt.castShadow = true;
  torsoGroup.add(coatSkirt);

  const skirtFur = new THREE.Mesh(new THREE.TorusGeometry(0.425, 0.06, 10, 24), furTrimMat);
  skirtFur.rotation.x = Math.PI / 2;
  skirtFur.position.y = -0.11;
  torsoGroup.add(skirtFur);

  // Jolly Plump Torso
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 18), redCoatMat);
  belly.scale.set(1.04, 1.18, 0.98);
  belly.position.y = 0.36;
  belly.castShadow = true;
  torsoGroup.add(belly);

  // White fur front vertical coat placket (flush with coat surface)
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.64, 0.06), furTrimMat);
  placket.position.set(0, 0.28, 0.34);
  torsoGroup.add(placket);

  // Black Leather Belt + Gold Buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.395, 0.11, 20), leatherMat);
  belt.position.y = 0.23;
  torsoGroup.add(belt);

  const buckleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.05), goldMat);
  buckleFrame.position.set(0, 0.23, 0.385);
  torsoGroup.add(buckleFrame);

  const buckleInner = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.06), leatherMat);
  buckleInner.position.set(0, 0.23, 0.39);
  torsoGroup.add(buckleInner);

  // Shoulder Fur Capelet
  const shoulderCape = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.075, 10, 20), furTrimMat);
  shoulderCape.rotation.x = Math.PI / 2;
  shoulderCape.position.y = 0.7;
  torsoGroup.add(shoulderCape);

  // Head & Expressive Face
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.86, 0.02);
  torsoGroup.add(headGroup);

  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 18), skinMat);
  headSphere.position.y = 0.08;
  headSphere.castShadow = true;
  headGroup.add(headSphere);

  // Rosy cheeks & jolly nose
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), blushMat);
    cheek.scale.set(1.1, 0.8, 0.5);
    cheek.position.set(sx * 0.1, 0.05, 0.175);
    headGroup.add(cheek);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), eyeMat);
    eye.position.set(sx * 0.068, 0.125, 0.185);
    headGroup.add(eye);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.045, 4, 8), furTrimMat);
    brow.rotation.z = Math.PI / 2 - sx * 0.15;
    brow.position.set(sx * 0.07, 0.168, 0.185);
    headGroup.add(brow);
  }

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), blushMat);
  nose.position.set(0, 0.08, 0.215);
  headGroup.add(nose);

  // Mustache & Full Flowing Beard
  for (const sx of [-1, 1]) {
    const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.075, 6, 8), furTrimMat);
    stache.rotation.z = Math.PI / 2 - sx * 0.25;
    stache.position.set(sx * 0.065, 0.032, 0.205);
    headGroup.add(stache);
  }

  const beardTop = new THREE.Mesh(new THREE.SphereGeometry(0.185, 14, 14), furTrimMat);
  beardTop.scale.set(1.05, 1.0, 0.75);
  beardTop.position.set(0, -0.04, 0.11);
  headGroup.add(beardTop);

  const beardLower = new THREE.Mesh(new THREE.ConeGeometry(0.165, 0.28, 14), furTrimMat);
  beardLower.rotation.x = Math.PI;
  beardLower.position.set(0, -0.13, 0.11);
  headGroup.add(beardLower);

  // Santa Hat with Articulated Pom-Pom Tip
  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.06, 10, 22), furTrimMat);
  hatBrim.rotation.x = Math.PI / 2;
  hatBrim.position.set(0, 0.22, -0.01);
  headGroup.add(hatBrim);

  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 16), redCoatMat);
  hatCone.position.set(0, 0.37, -0.03);
  hatCone.rotation.x = -0.22;
  headGroup.add(hatCone);

  const hatTipPivot = new THREE.Group();
  hatTipPivot.position.set(0, 0.51, -0.08);
  const hatTail = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 10), redCoatMat);
  hatTail.rotation.x = -Math.PI * 0.55;
  hatTail.position.set(0, -0.04, -0.09);
  hatTipPivot.add(hatTail);

  const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), furTrimMat);
  pomPom.position.set(0, -0.08, -0.19);
  hatTipPivot.add(pomPom);
  headGroup.add(hatTipPivot);

  // Articulated Arms (Shoulder -> Upper Arm -> Elbow -> Forearm -> Cuff -> Mitten)
  const buildArm = (sx: number) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(sx * 0.41, 0.65, 0.02);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.24, 6, 12), redCoatMat);
    upperArm.position.y = -0.14;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.28, 0);
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.22, 6, 12), redCoatMat);
    forearm.position.y = -0.13;
    forearm.castShadow = true;
    elbow.add(forearm);

    const wristCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.08, 12), furTrimMat);
    wristCuff.position.y = -0.26;
    elbow.add(wristCuff);

    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 12), leatherMat);
    mitten.scale.set(0.95, 1.15, 0.85);
    mitten.position.y = -0.35;
    elbow.add(mitten);

    torsoGroup.add(shoulder);
    return { shoulder, elbow, mitten };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Anchors for attaching the sack on Santa's shoulder or the gift box in front of Santa's hands
  const shoulderSackAnchor = new THREE.Object3D();
  shoulderSackAnchor.position.set(-0.28, 0.78, -0.22);
  torsoGroup.add(shoulderSackAnchor);

  const handGiftAnchor = new THREE.Object3D();
  handGiftAnchor.position.set(0, 0.42, 0.62);
  torsoGroup.add(handGiftAnchor);

  return {
    group,
    shoulderSackAnchor,
    handGiftAnchor,
    updatePose(elapsed: number, pose: SantaPose) {
      const {
        walkWeight,
        walkPhase,
        bendDown,
        carrySack,
        reachGift,
        waveAmount,
        presentGift,
        headYaw,
      } = pose;

      // Walking stride
      const swing = Math.sin(walkPhase) * 0.55 * walkWeight;
      leftLegPivot.rotation.x = swing;
      rightLegPivot.rotation.x = -swing;

      // Vertical bob during walk + squat when bending down
      const walkBob = Math.abs(Math.sin(walkPhase)) * 0.045 * walkWeight;
      hipsGroup.position.y = 0.72 + walkBob - bendDown * 0.24;
      torsoGroup.rotation.x = bendDown * 0.46;

      // Hat pom-pom playful bounce
      hatTipPivot.rotation.x = Math.sin(elapsed * 4.5) * 0.08 + walkWeight * Math.sin(walkPhase * 2) * 0.12;
      hatTipPivot.rotation.z = Math.cos(elapsed * 3.1) * 0.07;

      // Head orientation & cheerful nod
      headGroup.rotation.y = headYaw;
      headGroup.rotation.x = -bendDown * 0.18 + Math.sin(elapsed * 2.5) * 0.04 * waveAmount;

      // Left Arm: walk swing vs carrySack vs reach/present gift
      const walkArmL = -swing * 0.75;
      leftArm.shoulder.rotation.set(
        walkArmL * (1 - carrySack) +
          carrySack * -2.25 +
          reachGift * -0.78 +
          presentGift * -1.05,
        0,
        -0.22 + carrySack * 0.1 + presentGift * 0.15,
      );
      leftArm.elbow.rotation.set(
        -0.25 * walkWeight - carrySack * 0.95 - reachGift * 0.55 - presentGift * 0.55,
        0,
        0,
      );

      // Right Arm: walk swing vs wave vs reach/present gift
      const walkArmR = swing * 0.75;
      const waveSwing = Math.sin(elapsed * 8.5) * 0.36;
      rightArm.shoulder.rotation.set(
        walkArmR * (1 - waveAmount) +
          waveAmount * -0.35 +
          reachGift * -0.78 +
          presentGift * -1.05,
        0,
        0.22 + waveAmount * (2.15 + waveSwing * 0.45) - presentGift * 0.15,
      );
      rightArm.elbow.rotation.set(
        -0.25 * walkWeight - reachGift * 0.55 - presentGift * 0.55,
        0,
        -waveAmount * (0.45 + waveSwing),
      );
    },
  };
}
