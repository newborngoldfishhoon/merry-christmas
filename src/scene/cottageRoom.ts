import * as THREE from 'three';
import { createGiftWrapTexture, createGlowTexture, createRugTexture, createWoodTexture } from './textures';

export interface CottageRoomController {
  group: THREE.Group;
  doorPivot: THREE.Group;
  fireLight: THREE.PointLight;
  roomGlowLight: THREE.PointLight;
  update: (elapsed: number, doorOpenAmount: number, isIndoorLit: boolean) => void;
}

export function createCottageRoom(): CottageRoomController {
  // Cottage centered around (18, 0, -18). Front wall at z = -13, back wall at z = -23.
  const group = new THREE.Group();
  group.position.set(18, 0, -18);

  const woodTex = createWoodTexture('#5c361d', '#3a1f0e');
  woodTex.repeat.set(3, 2);
  const floorTex = createWoodTexture('#4c2b17', '#2f180b');
  floorTex.repeat.set(4, 4);

  const wallMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.78,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.58,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x5c5b63,
    roughness: 0.92,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x3b2217,
    roughness: 0.85,
  });
  const snowRoofMat = new THREE.MeshStandardMaterial({
    color: 0xeef6ff,
    roughness: 0.65,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf0c24b,
    metalness: 0.85,
    roughness: 0.25,
  });

  // Floor (11 x 10)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.2, 10.4), floorMat);
  floor.position.y = 0.05;
  floor.receiveShadow = true;
  group.add(floor);

  // Exterior stone foundation porch step at front doorway (local x: +2.5, z: +5.3)
  const porchStep = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 1.3), stoneMat);
  porchStep.position.set(2.5, 0.06, 5.6);
  porchStep.receiveShadow = true;
  group.add(porchStep);

  // Back Wall (z = -5)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.2, 5.6, 0.25), wallMat);
  backWall.position.set(0, 2.8, -5.0);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Left Wall (x = -5.5)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5.6, 10.2), wallMat);
  leftWall.position.set(-5.5, 2.8, 0);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  // Right Wall (x = +5.5)
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5.6, 10.2), wallMat);
  rightWall.position.set(5.5, 2.8, 0);
  rightWall.receiveShadow = true;
  group.add(rightWall);

  // Front Wall (z = +5) built with Window Opening (x: -3.8..-1.2) & Doorway Opening (x: +1.5..+3.5)
  // Left corner pillar
  const fwLeft = new THREE.Mesh(new THREE.BoxGeometry(1.7, 5.6, 0.25), wallMat);
  fwLeft.position.set(-4.65, 2.8, 5.0);
  group.add(fwLeft);
  // Below window
  const fwWinBottom = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 0.25), wallMat);
  fwWinBottom.position.set(-2.5, 0.7, 5.0);
  group.add(fwWinBottom);
  // Above window
  const fwWinTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.6, 0.25), wallMat);
  fwWinTop.position.set(-2.5, 4.8, 5.0);
  group.add(fwWinTop);
  // Center wall between window & door
  const fwMid = new THREE.Mesh(new THREE.BoxGeometry(2.7, 5.6, 0.25), wallMat);
  fwMid.position.set(0.15, 2.8, 5.0);
  group.add(fwMid);
  // Above door
  const fwDoorTop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.7, 0.25), wallMat);
  fwDoorTop.position.set(2.5, 4.75, 5.0);
  group.add(fwDoorTop);
  // Right corner pillar
  const fwRight = new THREE.Mesh(new THREE.BoxGeometry(2.0, 5.6, 0.25), wallMat);
  fwRight.position.set(4.5, 2.8, 5.0);
  group.add(fwRight);

  // Frosted Window Mullions + Warm Glow Glass
  const winGlassMat = new THREE.MeshStandardMaterial({
    color: 0xffdf99,
    emissive: 0xffae3d,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.26,
    roughness: 0.2,
  });
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5), winGlassMat);
  winGlass.position.set(-2.5, 2.7, 5.0);
  group.add(winGlass);

  const mullionMat = new THREE.MeshStandardMaterial({ color: 0x3b1f0f, roughness: 0.7 });
  const mV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.6, 0.3), mullionMat);
  mV.position.set(-2.5, 2.7, 5.0);
  group.add(mV);
  const mH = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.3), mullionMat);
  mH.position.set(-2.5, 2.7, 5.0);
  group.add(mH);

  // Front Door Pivot (hinged at x = 1.5, z = 5.0)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(1.5, 0.1, 5.0);
  const doorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(1.96, 3.8, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x6e351c, roughness: 0.65 }),
  );
  doorPanel.position.set(0.98, 1.9, 0);
  doorPanel.castShadow = true;
  doorPivot.add(doorPanel);

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), goldMat);
  knob.position.set(1.78, 1.75, 0.1);
  doorPivot.add(knob);

  // Wreath on the front door exterior
  const wreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.38, 0.1, 10, 20),
    new THREE.MeshStandardMaterial({ color: 0x18522b, roughness: 0.85 }),
  );
  wreath.position.set(0.98, 2.55, 0.12);
  doorPivot.add(wreath);
  const wreathBow = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.14, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xb81424, roughness: 0.5 }),
  );
  wreathBow.position.set(0.98, 2.18, 0.16);
  doorPivot.add(wreathBow);

  group.add(doorPivot);

  // Exterior Porch Lantern next to Door
  const porchLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 12),
    new THREE.MeshStandardMaterial({
      color: 0xffebb0,
      emissive: 0xffb338,
      emissiveIntensity: 3.0,
    }),
  );
  porchLamp.position.set(3.9, 3.2, 5.3);
  group.add(porchLamp);

  const porchLight = new THREE.PointLight(0xffb44c, 3.5, 11, 1.6);
  porchLight.position.set(3.9, 3.2, 5.6);
  group.add(porchLight);

  // Pitched Snowy Roof & Chimney
  for (const sx of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.25, 11.8), roofMat);
    slope.position.set(sx * 3.0, 6.9, 0);
    slope.rotation.z = -sx * 0.48;
    group.add(slope);

    const snowSlope = new THREE.Mesh(new THREE.BoxGeometry(7.25, 0.18, 11.9), snowRoofMat);
    snowSlope.position.set(sx * 3.0, 7.1, 0);
    snowSlope.rotation.z = -sx * 0.48;
    group.add(snowSlope);
  }
  // Gable triangles front/back
  const gableGeo = new THREE.ConeGeometry(5.6, 2.7, 4);
  gableGeo.rotateY(Math.PI / 4);
  const gableFront = new THREE.Mesh(gableGeo, wallMat);
  gableFront.scale.set(1.38, 1, 0.08);
  gableFront.position.set(0, 6.85, 4.95);
  group.add(gableFront);

  // Stone Chimney on back wall
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.2, 1.4), stoneMat);
  chimney.position.set(0, 7.6, -4.5);
  group.add(chimney);

  // Interior Ceiling Beams
  for (const bz of [-3, 0, 3]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.24, 0.28), mullionMat);
    beam.position.set(0, 5.35, bz);
    group.add(beam);
  }

  // Festive Woven Christmas Rug on Center Floor
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 0.04, 4.4),
    new THREE.MeshStandardMaterial({ map: createRugTexture(), roughness: 0.92 }),
  );
  rug.position.set(-0.2, 0.16, -0.3);
  rug.receiveShadow = true;
  group.add(rug);

  // Grand Stone Fireplace (Back Center: local x = 0, z = -4.5)
  const fpGroup = new THREE.Group();
  fpGroup.position.set(0, 0.15, -4.45);

  const hearthBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 1.3), stoneMat);
  hearthBase.position.y = 0.14;
  hearthBase.receiveShadow = true;
  fpGroup.add(hearthBase);

  for (const sx of [-1.25, 1.25]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.3, 1.05), stoneMat);
    pillar.position.set(sx, 1.35, 0);
    pillar.castShadow = true;
    fpGroup.add(pillar);
  }
  const fpHeader = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.65, 1.08), stoneMat);
  fpHeader.position.set(0, 2.42, 0);
  fpGroup.add(fpHeader);

  const chimneyBreast = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.8, 0.9), stoneMat);
  chimneyBreast.position.set(0, 4.1, -0.05);
  fpGroup.add(chimneyBreast);

  const mantel = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.18, 1.25), mullionMat);
  mantel.position.set(0, 2.78, 0.08);
  fpGroup.add(mantel);

  // Firebox dark cavity & logs
  const fireboxBack = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 1.75, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x160a06, roughness: 0.95 }),
  );
  fireboxBack.position.set(0, 1.1, -0.35);
  fpGroup.add(fireboxBack);

  for (const lx of [-0.25, 0.25]) {
    const log = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 1.1, 10),
      new THREE.MeshStandardMaterial({ color: 0x2e170c, roughness: 0.95 }),
    );
    log.rotation.z = Math.PI / 2;
    log.rotation.y = lx * 0.4;
    log.position.set(0, 0.36, 0.02 + lx * 0.25);
    fpGroup.add(log);
  }

  // Animated Flame Cones
  const flames: THREE.Mesh[] = [];
  const flameSpecs = [
    { x: 0, h: 0.92, r: 0.28, c: 0xff7b1c },
    { x: -0.26, h: 0.68, r: 0.2, c: 0xffae2b },
    { x: 0.26, h: 0.72, r: 0.21, c: 0xff5a12 },
    { x: 0, h: 0.52, r: 0.15, c: 0xffe066 },
  ];
  for (const fs of flameSpecs) {
    const fm = new THREE.Mesh(
      new THREE.ConeGeometry(fs.r, fs.h, 10),
      new THREE.MeshBasicMaterial({ color: fs.c }),
    );
    fm.position.set(fs.x, 0.55 + fs.h * 0.35, 0.02);
    fpGroup.add(fm);
    flames.push(fm);
  }

  // Stockings hanging on Mantel
  const stockingColors = [0xb81424, 0x1c6936, 0xb81424];
  [-0.95, 0, 0.95].forEach((sx, i) => {
    const sBody = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.11, 0.28, 6, 10),
      new THREE.MeshStandardMaterial({ color: stockingColors[i], roughness: 0.85 }),
    );
    sBody.position.set(sx, 2.38, 0.66);
    fpGroup.add(sBody);
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.1, 10),
      new THREE.MeshStandardMaterial({ color: 0xf6f3eb, roughness: 0.9 }),
    );
    cuff.position.set(sx, 2.58, 0.66);
    fpGroup.add(cuff);
  });

  // Mantel Garland & Candles
  const garland = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 3.2, 10),
    new THREE.MeshStandardMaterial({ color: 0x154d29, roughness: 0.88 }),
  );
  garland.rotation.z = Math.PI / 2;
  garland.position.set(0, 2.92, 0.52);
  fpGroup.add(garland);

  for (const cx of [-1.3, 1.3]) {
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.065, 0.34, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff6e0, roughness: 0.4 }),
    );
    candle.position.set(cx, 3.04, 0.42);
    fpGroup.add(candle);
    const wickGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffcf56 }),
    );
    wickGlow.position.set(cx, 3.25, 0.42);
    fpGroup.add(wickGlow);
  }

  // Fire Light
  const fireLight = new THREE.PointLight(0xff8429, 7.5, 16, 1.35);
  fireLight.position.set(0, 1.25, 0.85);
  fireLight.castShadow = true;
  fpGroup.add(fireLight);

  group.add(fpGroup);

  // Decorated Christmas Tree (local x = -3.7, z = -2.7)
  const treeGroup = new THREE.Group();
  treeGroup.position.set(-3.7, 0.15, -2.7);

  const treeStand = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.32, 12), mullionMat);
  treeStand.position.y = 0.16;
  treeGroup.add(treeStand);

  const treeMat = new THREE.MeshStandardMaterial({ color: 0x0e4425, roughness: 0.85 });
  const tierSizes = [
    { y: 1.1, r: 1.45, h: 1.7 },
    { y: 2.0, r: 1.18, h: 1.5 },
    { y: 2.85, r: 0.9, h: 1.3 },
    { y: 3.6, r: 0.6, h: 1.05 },
  ];
  tierSizes.forEach((t, idx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 14), treeMat);
    cone.position.y = t.y;
    cone.castShadow = true;
    treeGroup.add(cone);

    // Ornaments around each tier
    const count = 8 - idx;
    for (let k = 0; k < count; k++) {
      const ang = (k / count) * Math.PI * 2 + idx * 0.45;
      const orbColor = k % 3 === 0 ? 0xe02034 : k % 3 === 1 ? 0xf7c948 : 0x2ca862;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 10, 10),
        new THREE.MeshStandardMaterial({
          color: orbColor,
          metalness: 0.65,
          roughness: 0.2,
          emissive: orbColor,
          emissiveIntensity: 0.22,
        }),
      );
      const rad = t.r * 0.84;
      orb.position.set(Math.cos(ang) * rad, t.y - t.h * 0.28, Math.sin(ang) * rad);
      treeGroup.add(orb);
    }
  });

  // Twinkling Fairy Lights on Tree
  const fairyLights: THREE.Mesh[] = [];
  for (let i = 0; i < 24; i++) {
    const hFrac = i / 24;
    const y = 0.7 + hFrac * 3.1;
    const r = (1 - hFrac * 0.75) * 1.25;
    const ang = i * 1.35;
    const bulbMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xffe488 : 0xff9248,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), bulbMat);
    bulb.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
    treeGroup.add(bulb);
    fairyLights.push(bulb);
  }

  // Glowing Golden Star Topper
  const starTopper = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.26, 0),
    new THREE.MeshStandardMaterial({
      color: 0xffe57f,
      emissive: 0xffc633,
      emissiveIntensity: 2.8,
      metalness: 0.5,
      roughness: 0.2,
    }),
  );
  starTopper.position.y = 4.32;
  treeGroup.add(starTopper);

  const treeLight = new THREE.PointLight(0xffd275, 2.8, 9, 1.6);
  treeLight.position.set(0, 2.6, 0.7);
  treeGroup.add(treeLight);

  // Decorative Presents under the Tree
  const underGifts = [
    { x: -0.75, z: 0.85, w: 0.56, h: 0.42, d: 0.56, c: '#176138' },
    { x: 0.65, z: 0.92, w: 0.64, h: 0.36, d: 0.48, c: '#a61224' },
    { x: 0.05, z: 1.12, w: 0.44, h: 0.34, d: 0.44, c: '#234a8a' },
  ];
  for (const ug of underGifts) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(ug.w, ug.h, ug.d),
      new THREE.MeshStandardMaterial({ map: createGiftWrapTexture(ug.c, '#ffd978'), roughness: 0.42 }),
    );
    box.position.set(ug.x, ug.h / 2, ug.z);
    box.rotation.y = ug.x * 0.5;
    box.castShadow = true;
    treeGroup.add(box);
  }

  group.add(treeGroup);

  // Cozy Armchair & Cookies Table on Right Side (local x = +3.6, z = -2.2)
  const chairGroup = new THREE.Group();
  chairGroup.position.set(3.65, 0.15, -2.35);
  chairGroup.rotation.y = -0.62;
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x7d1924, roughness: 0.88 });
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.46, 1.05), chairMat);
  cSeat.position.y = 0.25;
  cSeat.castShadow = true;
  chairGroup.add(cSeat);
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.92, 0.26), chairMat);
  cBack.position.set(0, 0.72, -0.4);
  chairGroup.add(cBack);
  for (const ax of [-0.52, 0.52]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 1.0), chairMat);
    arm.position.set(ax, 0.42, 0);
    chairGroup.add(arm);
  }
  group.add(chairGroup);

  // Side Table with Milk & Cookies
  const sideTable = new THREE.Group();
  sideTable.position.set(2.5, 0.15, -3.4);
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 16), mullionMat);
  tableTop.position.y = 0.68;
  sideTable.add(tableTop);
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.68, 10), mullionMat);
  tableLeg.position.y = 0.34;
  sideTable.add(tableLeg);

  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.17, 0.03, 16),
    new THREE.MeshStandardMaterial({ color: 0xfaf6ee, roughness: 0.2 }),
  );
  plate.position.set(-0.08, 0.73, 0.04);
  sideTable.add(plate);
  const glassMilk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.048, 0.16, 12),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 }),
  );
  glassMilk.position.set(0.2, 0.8, -0.06);
  sideTable.add(glassMilk);
  group.add(sideTable);

  // Warm Ambient Ceiling Fill Light (brightens smoothly when camera enters room)
  const roomGlowLight = new THREE.PointLight(0xffd291, 3.2, 16, 1.3);
  roomGlowLight.position.set(0, 4.4, 0.2);
  group.add(roomGlowLight);

  // Soft fireplace ember glow sprite
  const fireSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(255, 210, 120, 0.9)', 'rgba(255, 110, 30, 0.35)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  fireSprite.scale.set(2.4, 2.0, 1);
  fireSprite.position.set(0, 0.95, 0.1);
  fpGroup.add(fireSprite);

  return {
    group,
    doorPivot,
    fireLight,
    roomGlowLight,
    update(elapsed: number, doorOpenAmount: number, isIndoorLit: boolean) {
      // Smoothly swing door inward (-Y rotation swings inside cottage)
      doorPivot.rotation.y = -doorOpenAmount * (Math.PI * 0.52);

      // Flicker flames & firelight organically
      const flicker =
        Math.sin(elapsed * 11.3) * 0.12 +
        Math.sin(elapsed * 19.7) * 0.08 +
        Math.cos(elapsed * 7.1) * 0.08;

      flames.forEach((f, idx) => {
        f.scale.y = 0.88 + Math.sin(elapsed * (9 + idx * 2.3) + idx) * 0.22;
        f.scale.x = 0.92 + Math.cos(elapsed * (7.5 + idx * 1.7)) * 0.12;
      });

      fireLight.intensity = 4.6 + flicker * 2.4;
      fireSprite.scale.set(2.1 + flicker * 0.35, 1.7 + flicker * 0.4, 1);

      // Fairy lights twinkle
      fairyLights.forEach((b, i) => {
        const s = 0.75 + 0.45 * Math.sin(elapsed * 3.5 + i * 0.9);
        b.scale.setScalar(s);
      });
      starTopper.rotation.y = elapsed * 0.7;

      // Boost indoor fill slightly when inside for crisp character visibility
      roomGlowLight.intensity = isIndoorLit ? 2.6 : 1.6;
    },
  };
}
