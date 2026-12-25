import * as THREE from 'three';
import { createGlowTexture } from './textures';

interface ReindeerRig {
  root: THREE.Group;
  headGroup: THREE.Group;
  legFL: THREE.Group;
  legFR: THREE.Group;
  legBL: THREE.Group;
  legBR: THREE.Group;
  phaseOffset: number;
}

export interface SleighController {
  group: THREE.Group;
  santaDummyInSleigh: THREE.Group;
  sackInSleigh: THREE.Mesh;
  update: (
    elapsed: number,
    dt: number,
    gallopSpeed: number,
    emitTrail: boolean,
    showSeatedSanta: boolean,
  ) => void;
}

function createReindeer(isRudolph: boolean, phaseOffset: number): ReindeerRig {
  const root = new THREE.Group();

  const furMat = new THREE.MeshStandardMaterial({
    color: 0x7c4f2b,
    roughness: 0.78,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0xc29b75,
    roughness: 0.85,
  });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x1b1410, roughness: 0.6 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0xd9c29c, roughness: 0.6 });
  const harnessMat = new THREE.MeshStandardMaterial({
    color: 0xaa1824,
    roughness: 0.45,
  });
  const bellMat = new THREE.MeshStandardMaterial({
    color: 0xf7ca4d,
    metalness: 0.88,
    roughness: 0.25,
    emissive: 0x453000,
    emissiveIntensity: 0.3,
  });

  // Torso (oriented facing +Z)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.56, 8, 14), furMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.y = 0.72;
  torso.castShadow = true;
  root.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), bellyMat);
  chest.position.set(0, 0.72, 0.24);
  chest.scale.set(0.95, 0.98, 1.1);
  root.add(chest);

  // Tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 8), bellyMat);
  tail.rotation.x = -Math.PI * 0.65;
  tail.position.set(0, 0.84, -0.44);
  root.add(tail);

  // Collar + Golden Bells
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.04, 8, 16), harnessMat);
  collar.position.set(0, 0.78, 0.3);
  collar.rotation.x = Math.PI * 0.18;
  root.add(collar);

  for (const angle of [-0.5, 0, 0.5]) {
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), bellMat);
    bell.position.set(Math.sin(angle) * 0.22, 0.64, 0.36 + Math.cos(angle) * 0.05);
    root.add(bell);
  }

  // Head & Neck
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.84, 0.32);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.42, 10), furMat);
  neck.position.set(0, 0.18, 0.1);
  neck.rotation.x = Math.PI * 0.18;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), furMat);
  head.position.set(0, 0.38, 0.22);
  head.scale.set(0.9, 0.95, 1.28);
  headGroup.add(head);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), bellyMat);
  snout.position.set(0, 0.33, 0.38);
  headGroup.add(snout);

  // Nose (Rudolph glows bright warm red!)
  const noseMat = isRudolph
    ? new THREE.MeshStandardMaterial({
        color: 0xff2438,
        emissive: 0xff1e2d,
        emissiveIntensity: 3.2,
        roughness: 0.2,
      })
    : new THREE.MeshStandardMaterial({ color: 0x1e130e, roughness: 0.5 });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(isRudolph ? 0.062 : 0.045, 12, 12), noseMat);
  nose.position.set(0, 0.35, 0.46);
  headGroup.add(nose);

  if (isRudolph) {
    const noseGlow = new THREE.PointLight(0xff2c3a, 2.2, 5.5);
    noseGlow.position.set(0, 0.35, 0.54);
    headGroup.add(noseGlow);
  }

  // Ears & Antlers
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 6), furMat);
    ear.position.set(sx * 0.13, 0.46, 0.14);
    ear.rotation.z = -sx * 0.9;
    headGroup.add(ear);

    const antlerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.36, 6), antlerMat);
    antlerBase.position.set(sx * 0.09, 0.62, 0.16);
    antlerBase.rotation.z = -sx * 0.36;
    antlerBase.rotation.x = -0.15;
    headGroup.add(antlerBase);

    const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.18, 6), antlerMat);
    tine.position.set(sx * 0.17, 0.68, 0.22);
    tine.rotation.x = 0.55;
    tine.rotation.z = -sx * 0.2;
    headGroup.add(tine);
  }

  root.add(headGroup);

  // 4 Articulated Legs
  const buildLeg = (x: number, z: number): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, 0.62, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.52, 8), furMat);
    upper.position.y = -0.26;
    upper.castShadow = true;
    legPivot.add(upper);

    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.1, 8), hoofMat);
    hoof.position.y = -0.56;
    legPivot.add(hoof);
    root.add(legPivot);
    return legPivot;
  };

  const legFL = buildLeg(-0.13, 0.24);
  const legFR = buildLeg(0.13, 0.24);
  const legBL = buildLeg(-0.14, -0.26);
  const legBR = buildLeg(0.14, -0.26);

  return { root, headGroup, legFL, legFR, legBL, legBR, phaseOffset };
}

export function createSleighAndReindeer(): SleighController {
  const group = new THREE.Group();

  const redWoodMat = new THREE.MeshStandardMaterial({
    color: 0x9b111e,
    roughness: 0.34,
    metalness: 0.2,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf4c44e,
    metalness: 0.86,
    roughness: 0.24,
    emissive: 0x3b2700,
    emissiveIntensity: 0.22,
  });
  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0x5c0812,
    roughness: 0.85,
  });

  // Sleigh Carriage Group (centered around z = -1.6, facing +Z)
  const sleighBody = new THREE.Group();
  sleighBody.position.set(0, 0, -1.65);

  // Curved Runners
  for (const sx of [-0.62, 0.62]) {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.35), goldTrimMat);
    runner.position.set(sx, 0.12, -0.05);
    sleighBody.add(runner);

    const frontCurl = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.042, 10, 20, Math.PI * 1.1),
      goldTrimMat,
    );
    frontCurl.rotation.y = Math.PI / 2;
    frontCurl.position.set(sx, 0.36, 1.12);
    sleighBody.add(frontCurl);

    // Runner struts
    for (const sz of [-0.65, 0.45]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.42, 8), goldTrimMat);
      strut.position.set(sx, 0.32, sz);
      sleighBody.add(strut);
    }
  }

  // Sleigh Floor & Sides
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.12, 1.95), redWoodMat);
  floor.position.set(0, 0.52, -0.08);
  floor.castShadow = true;
  sleighBody.add(floor);

  const backRest = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.78, 0.14), redWoodMat);
  backRest.position.set(0, 0.94, -1.0);
  backRest.rotation.x = -0.18;
  backRest.castShadow = true;
  sleighBody.add(backRest);

  const backGoldRim = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 12), goldTrimMat);
  backGoldRim.rotation.z = Math.PI / 2;
  backGoldRim.position.set(0, 1.32, -1.06);
  sleighBody.add(backGoldRim);

  for (const sx of [-0.64, 0.64]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 1.85), redWoodMat);
    side.position.set(sx, 0.8, -0.08);
    side.castShadow = true;
    sleighBody.add(side);

    const sideGold = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 1.9), goldTrimMat);
    sideGold.position.set(sx, 1.07, -0.08);
    sleighBody.add(sideGold);
  }

  // Front Curved Dashboard
  const dash = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 1.34, 16, 1, false, 0, Math.PI), redWoodMat);
  dash.rotation.z = Math.PI / 2;
  dash.rotation.y = Math.PI / 2;
  dash.position.set(0, 0.62, 0.82);
  sleighBody.add(dash);

  // Velvet Bench Seat
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.24, 0.62), velvetMat);
  seat.position.set(0, 0.7, -0.25);
  sleighBody.add(seat);

  // Brass Side Lanterns with warm glow
  for (const sx of [-0.72, 0.72]) {
    const lanternHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.22, 8), goldTrimMat);
    lanternHousing.position.set(sx, 1.18, 0.68);
    sleighBody.add(lanternHousing);

    const lanternGlass = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0xffeba8,
        emissive: 0xffb838,
        emissiveIntensity: 3.2,
      }),
    );
    lanternGlass.position.set(sx, 1.18, 0.68);
    sleighBody.add(lanternGlass);
  }

  const sleighLight = new THREE.PointLight(0xffb852, 4.0, 14, 1.5);
  sleighLight.position.set(0, 1.5, 0.3);
  sleighBody.add(sleighLight);

  // Overflowing Sack in the Sleigh back
  const sackInSleigh = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0x8c0f1c, roughness: 0.82 }),
  );
  sackInSleigh.scale.set(1.05, 1.25, 0.9);
  sackInSleigh.position.set(0, 1.05, -0.74);
  sleighBody.add(sackInSleigh);

  // Seated Santa silhouette inside Sleigh (visible when flying/landing/departing)
  const santaDummyInSleigh = new THREE.Group();
  santaDummyInSleigh.position.set(0, 0.82, -0.22);

  const coatMat = new THREE.MeshStandardMaterial({ color: 0xb81424, roughness: 0.7 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.9 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf8c6a8, roughness: 0.65 });

  const sTorso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 14), coatMat);
  sTorso.scale.set(1.08, 1.15, 0.95);
  sTorso.position.y = 0.28;
  santaDummyInSleigh.add(sTorso);

  const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), skinMat);
  sHead.position.y = 0.72;
  santaDummyInSleigh.add(sHead);

  const sBeard = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 12), trimMat);
  sBeard.rotation.x = Math.PI;
  sBeard.position.set(0, 0.56, 0.1);
  santaDummyInSleigh.add(sBeard);

  const sHatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 10, 18), trimMat);
  sHatBrim.rotation.x = Math.PI / 2;
  sHatBrim.position.y = 0.84;
  santaDummyInSleigh.add(sHatBrim);

  const sHatCone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 12), coatMat);
  sHatCone.position.set(0, 1.0, -0.05);
  sHatCone.rotation.x = -0.28;
  santaDummyInSleigh.add(sHatCone);

  const sPom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), trimMat);
  sPom.position.set(0, 1.15, -0.14);
  santaDummyInSleigh.add(sPom);

  sleighBody.add(santaDummyInSleigh);
  group.add(sleighBody);

  // 4 Reindeer Team in front (+Z)
  const reindeerCoords: Array<{ x: number; z: number; rudolph: boolean; phase: number }> = [
    { x: -0.58, z: 1.55, rudolph: false, phase: 0.0 },
    { x: 0.58, z: 1.55, rudolph: false, phase: 0.9 },
    { x: -0.55, z: 3.35, rudolph: false, phase: 0.45 },
    { x: 0.55, z: 3.35, rudolph: true, phase: 1.35 },
  ];

  const reindeerRigs: ReindeerRig[] = reindeerCoords.map((cfg) => {
    const r = createReindeer(cfg.rudolph, cfg.phase);
    r.root.position.set(cfg.x, 0.15, cfg.z);
    group.add(r.root);
    return r;
  });

  // Glowing Golden Reins linking sleigh dashboard to reindeer
  const reinMat = new THREE.MeshBasicMaterial({ color: 0xffd670 });
  for (const cfg of reindeerCoords) {
    const start = new THREE.Vector3(cfg.x * 0.45, 0.95, -0.78);
    const end = new THREE.Vector3(cfg.x, 0.92, cfg.z + 0.28);
    const dist = start.distanceTo(end);
    const rein = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, dist, 6), reinMat);
    rein.position.copy(start).lerp(end, 0.5);
    rein.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
    group.add(rein);
  }

  // Magical Stardust Trail System (world-space points updated cleanly)
  const trailCount = 240;
  const trailPositions = new Float32Array(trailCount * 3);
  const trailColors = new Float32Array(trailCount * 3);
  const trailAlphas = new Float32Array(trailCount);
  let trailCursor = 0;

  for (let i = 0; i < trailCount; i++) {
    trailPositions[i * 3 + 1] = -999;
    trailColors[i * 3] = 1.0;
    trailColors[i * 3 + 1] = 0.85;
    trailColors[i * 3 + 2] = 0.42;
  }

  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
  trailGeo.setAttribute('color', new THREE.BufferAttribute(trailColors, 3));
  const trailMat = new THREE.PointsMaterial({
    size: 0.65,
    map: createGlowTexture('#ffffff', '#ffd268'),
    transparent: true,
    opacity: 0.88,
    vertexColors: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const trailPoints = new THREE.Points(trailGeo, trailMat);
  // Note: trailPoints will be added to the root scene via group.parent or kept updated in local space.
  // Better: compute world-to-local or emit in local coordinates if attached? Wait: if attached to group, moving group moves trail!
  // Instead, let's expose trailPoints or keep trail positions in world space and reset inverse matrix? Even cleaner: attach trailPoints directly inside group? No, sleigh moves! Let's add trailPoints to parent when mounted, OR transform emitted points into group local space? No, let's expose `trailPoints`? Wait: let's add `trailPoints` as an exported property on SleighController or simply add a world-space helper! Let's check: putting `trailPoints` on SleighController and adding `sleigh.trailPoints` to `scene` is super clean and zero overhead!

  const worldLeftRunner = new THREE.Vector3();
  const worldRightRunner = new THREE.Vector3();

  return {
    group,
    santaDummyInSleigh,
    sackInSleigh,
    update(elapsed: number, dt: number, gallopSpeed: number, emitTrail: boolean, showSeatedSanta: boolean) {
      santaDummyInSleigh.visible = showSeatedSanta;
      sackInSleigh.visible = showSeatedSanta;

      // Animate Reindeer galloping legs & stride
      for (const r of reindeerRigs) {
        if (gallopSpeed > 0.05) {
          const t = elapsed * (7.5 * gallopSpeed) + r.phaseOffset;
          const amp = 0.55 * Math.min(1.2, gallopSpeed);
          r.legFL.rotation.x = Math.sin(t) * amp;
          r.legFR.rotation.x = Math.sin(t + 0.45) * amp;
          r.legBL.rotation.x = -Math.sin(t + 0.25) * amp;
          r.legBR.rotation.x = -Math.sin(t + 0.7) * amp;
          r.headGroup.rotation.x = Math.sin(t) * 0.14;
          r.root.position.y = 0.15 + Math.abs(Math.sin(t)) * 0.14 * Math.min(1, gallopSpeed);
        } else {
          // Gentle breathing/idle wait outside cottage
          const idle = Math.sin(elapsed * 2 + r.phaseOffset);
          r.legFL.rotation.x = 0;
          r.legFR.rotation.x = 0;
          r.legBL.rotation.x = 0;
          r.legBR.rotation.x = 0;
          r.headGroup.rotation.x = idle * 0.06;
          r.root.position.y = 0.15;
        }
      }

      // Subtle sleigh sway in flight
      if (gallopSpeed > 0.2) {
        sleighBody.rotation.z = Math.sin(elapsed * 2.6) * 0.035;
      } else {
        sleighBody.rotation.z = 0;
      }

      // Emit trailing stardust behind sleigh runners
      if (emitTrail && group.parent) {
        if (!trailPoints.parent) {
          group.parent.add(trailPoints);
        }
        group.updateMatrixWorld();
        for (const sx of [-0.62, 0.62]) {
          worldLeftRunner.set(sx, 0.25, -2.65).applyMatrix4(group.matrixWorld);
          const idx = trailCursor % trailCount;
          trailPositions[idx * 3] = worldLeftRunner.x + (Math.random() - 0.5) * 0.35;
          trailPositions[idx * 3 + 1] = worldLeftRunner.y + (Math.random() - 0.5) * 0.35;
          trailPositions[idx * 3 + 2] = worldLeftRunner.z + (Math.random() - 0.5) * 0.35;
          trailAlphas[idx] = 1.0;
          const isCyan = idx % 3 === 0;
          trailColors[idx * 3] = isCyan ? 0.55 : 1.0;
          trailColors[idx * 3 + 1] = isCyan ? 0.92 : 0.84;
          trailColors[idx * 3 + 2] = isCyan ? 1.0 : 0.38;
          trailCursor++;
        }
      }

      // Drift & fade existing trail particles
      for (let i = 0; i < trailCount; i++) {
        if (trailAlphas[i] > 0) {
          trailAlphas[i] = Math.max(0, trailAlphas[i] - dt * 0.45);
          trailPositions[i * 3 + 1] += dt * 0.35;
          const fade = trailAlphas[i];
          trailColors[i * 3] *= 0.985;
          trailColors[i * 3 + 1] *= 0.985;
          trailColors[i * 3 + 2] *= 0.985;
          if (fade <= 0.01) {
            trailPositions[i * 3 + 1] = -999;
          }
        }
      }
      (trailGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (trailGeo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
      void worldRightRunner;
    },
  };
}
