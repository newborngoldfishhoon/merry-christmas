import * as THREE from 'three';
import { createGiftWrapTexture, createGlowTexture } from './textures';
import { clamp01, lerp, smoothstep } from './timeline';

export interface GiftBoxController {
  group: THREE.Group;
  update: (elapsed: number, openProgress: number) => void;
}

function createTeddyBear(): THREE.Group {
  const bear = new THREE.Group();

  const furMat = new THREE.MeshStandardMaterial({ color: 0xb87a44, roughness: 0.92 });
  const snoutMat = new THREE.MeshStandardMaterial({ color: 0xe3b98c, roughness: 0.88 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x120b07, roughness: 0.2, metalness: 0.3 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xe87b86, roughness: 0.8 });
  const bowMat = new THREE.MeshStandardMaterial({ color: 0xc21528, roughness: 0.42 });

  // Plump sitting body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), furMat);
  body.scale.set(1.0, 1.08, 0.9);
  body.position.y = 0.1;
  bear.add(body);

  const bellyPatch = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), snoutMat);
  bellyPatch.position.set(0, 0.095, 0.062);
  bear.add(bellyPatch);

  // Cute sitting legs (tucked neatly forward without sticking too far out)
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.045, 6, 10), furMat);
    leg.rotation.x = Math.PI / 2.3;
    leg.rotation.z = -sx * 0.24;
    leg.position.set(sx * 0.068, 0.042, 0.068);
    bear.add(leg);

    const pawPad = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), snoutMat);
    pawPad.position.set(sx * 0.082, 0.045, 0.105);
    bear.add(pawPad);

    // Chubby arms
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.06, 6, 10), furMat);
    arm.rotation.z = sx * 0.52;
    arm.rotation.x = -0.3;
    arm.position.set(sx * 0.108, 0.14, 0.035);
    bear.add(arm);
  }

  // Round head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), furMat);
  head.position.set(0, 0.245, 0.01);
  bear.add(head);

  // Ears
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), furMat);
    ear.position.set(sx * 0.074, 0.315, 0.0);
    bear.add(ear);

    const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), blushMat);
    innerEar.position.set(sx * 0.074, 0.315, 0.02);
    bear.add(innerEar);
  }

  // Snout, Nose, Eyes & Rosy Cheeks
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), snoutMat);
  snout.scale.set(1.15, 0.9, 0.9);
  snout.position.set(0, 0.228, 0.082);
  bear.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), eyeMat);
  nose.position.set(0, 0.24, 0.118);
  bear.add(nose);

  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), eyeMat);
    eye.position.set(sx * 0.034, 0.265, 0.084);
    bear.add(eye);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), blushMat);
    cheek.scale.set(1.2, 0.8, 0.5);
    cheek.position.set(sx * 0.052, 0.232, 0.074);
    bear.add(cheek);
  }

  // Festive Red Ribbon Bow
  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), bowMat);
  bowCenter.position.set(0, 0.172, 0.09);
  bear.add(bowCenter);
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.05, 6), bowMat);
    wing.rotation.z = (sx * Math.PI) / 2;
    wing.position.set(sx * 0.03, 0.172, 0.09);
    bear.add(wing);
  }

  return bear;
}

function createBunnyPlushie(): THREE.Group {
  const bunny = new THREE.Group();

  const plushMat = new THREE.MeshStandardMaterial({ color: 0xf7efe8, roughness: 0.92 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf092a4, roughness: 0.82 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x17100c, roughness: 0.2 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0x1f6e3d, roughness: 0.75 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), plushMat);
  body.scale.set(0.95, 1.1, 0.9);
  body.position.y = 0.085;
  bunny.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.074, 14, 14), plushMat);
  head.position.set(0, 0.205, 0.01);
  bunny.add(head);

  // Cute bunny ears (proportioned cleanly to stay inside closed box)
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.075, 6, 8), plushMat);
    ear.position.set(sx * 0.034, 0.295, -0.005);
    ear.rotation.z = -sx * 0.18;
    ear.rotation.x = 0.1;
    bunny.add(ear);

    const earIn = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.055, 4, 6), pinkMat);
    earIn.position.set(sx * 0.034, 0.295, 0.009);
    earIn.rotation.z = -sx * 0.18;
    earIn.rotation.x = 0.1;
    bunny.add(earIn);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), eyeMat);
    eye.position.set(sx * 0.027, 0.22, 0.07);
    bunny.add(eye);
  }

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), pinkMat);
  nose.position.set(0, 0.198, 0.081);
  bunny.add(nose);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.017, 8, 14), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.set(0, 0.148, 0.01);
  bunny.add(scarf);

  return bunny;
}

function createChocolatesAssortment(): THREE.Group {
  const chocoGroup = new THREE.Group();

  // Raised golden chocolate box tray with crimson rim
  const trayRimMat = new THREE.MeshStandardMaterial({
    color: 0x6e0e1a,
    roughness: 0.45,
  });
  const trayMat = new THREE.MeshStandardMaterial({
    color: 0xd9a838,
    metalness: 0.65,
    roughness: 0.32,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.24), trayRimMat);
  base.position.y = 0.025;
  chocoGroup.add(base);

  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.21), trayMat);
  tray.position.y = 0.055;
  chocoGroup.add(tray);

  const darkChoco = new THREE.MeshStandardMaterial({ color: 0x2b1208, roughness: 0.28, metalness: 0.08 });
  const milkChoco = new THREE.MeshStandardMaterial({ color: 0x633217, roughness: 0.3, metalness: 0.08 });
  const goldFoil = new THREE.MeshStandardMaterial({ color: 0xf0be42, metalness: 0.8, roughness: 0.25 });
  const redFoil = new THREE.MeshStandardMaterial({ color: 0xc81c2e, metalness: 0.65, roughness: 0.25 });
  const whiteDrizzle = new THREE.MeshStandardMaterial({ color: 0xfff0d4, roughness: 0.35 });

  // 2 rows x 6 columns = 12 distinct delicious chocolates
  const cols = [-0.2, -0.12, -0.04, 0.04, 0.12, 0.2];
  const rows = [-0.048, 0.048];

  rows.forEach((rz, ri) => {
    cols.forEach((cx, ci) => {
      const idx = ri * 6 + ci;
      if (idx % 4 === 0) {
        // Gold-foil wrapped truffle
        const truffle = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 12), goldFoil);
        truffle.position.set(cx, 0.086, rz);
        chocoGroup.add(truffle);
      } else if (idx % 4 === 1) {
        // Dark chocolate praline with white drizzle
        const praline = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.032, 12), darkChoco);
        praline.position.set(cx, 0.082, rz);
        chocoGroup.add(praline);
        const drizzle = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.004, 6, 10), whiteDrizzle);
        drizzle.rotation.x = Math.PI / 2;
        drizzle.position.set(cx, 0.099, rz);
        chocoGroup.add(drizzle);
      } else if (idx % 4 === 2) {
        // Milk chocolate bar square with hazelnut top
        const sq = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.028, 0.044), milkChoco);
        sq.position.set(cx, 0.08, rz);
        chocoGroup.add(sq);
        const nut = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), darkChoco);
        nut.position.set(cx, 0.097, rz);
        chocoGroup.add(nut);
      } else {
        // Crimson foil-wrapped cherry cordial / candy
        const bonbon = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), redFoil);
        bonbon.scale.set(1.05, 0.88, 1.05);
        bonbon.position.set(cx, 0.085, rz);
        chocoGroup.add(bonbon);
      }
    });
  });

  return chocoGroup;
}

export function createMagicalGiftBox(): GiftBoxController {
  const group = new THREE.Group();

  const wrapTex = createGiftWrapTexture('#aa1225', '#f7cd63');
  const boxMat = new THREE.MeshStandardMaterial({
    map: wrapTex,
    roughness: 0.4,
    metalness: 0.06,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0xfff5e4,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xf7c948,
    metalness: 0.72,
    roughness: 0.25,
    emissive: 0x3b2600,
    emissiveIntensity: 0.18,
  });

  // Generous box dimensions so toys + chocolates fit cleanly with zero clipping when closed
  const w = 0.86;
  const h = 0.46;
  const d = 0.72;
  const t = 0.026;

  const bottomPanel = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), boxMat);
  bottomPanel.position.y = t / 2;
  bottomPanel.castShadow = true;
  group.add(bottomPanel);

  // Inner velvet cushion
  const velvetPad = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.06, 0.04, d - 0.06),
    new THREE.MeshStandardMaterial({ color: 0x5c0c16, roughness: 0.92 }),
  );
  velvetPad.position.y = 0.042;
  group.add(velvetPad);

  // Front, Back, Left, Right walls
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), boxMat);
  frontWall.position.set(0, h / 2, d / 2 - t / 2);
  frontWall.castShadow = true;
  group.add(frontWall);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), boxMat);
  backWall.position.set(0, h / 2, -d / 2 + t / 2);
  backWall.castShadow = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(t, h, d - t * 2), boxMat);
  leftWall.position.set(-w / 2 + t / 2, h / 2, 0);
  leftWall.castShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(t, h, d - t * 2), boxMat);
  rightWall.position.set(w / 2 - t / 2, h / 2, 0);
  rightWall.castShadow = true;
  group.add(rightWall);

  const innerBack = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.04), innerMat);
  innerBack.position.set(0, h / 2, -d / 2 + t + 0.002);
  group.add(innerBack);

  // Gold ribbon bands around box exterior
  const bandX = new THREE.Mesh(new THREE.BoxGeometry(w + 0.015, h - 0.02, 0.075), ribbonMat);
  bandX.position.set(0, h / 2, 0);
  group.add(bandX);
  const bandZ = new THREE.Mesh(new THREE.BoxGeometry(0.075, h - 0.02, d + 0.015), ribbonMat);
  bandZ.position.set(0, h / 2, 0);
  group.add(bandZ);

  // --- Contents inside the Gift Box: Separated Plushies (back) + Chocolates (front) ---
  const contentsGroup = new THREE.Group();
  contentsGroup.position.set(0, 0.04, 0);

  const teddy = createTeddyBear();
  teddy.position.set(-0.19, 0.0, -0.14);
  teddy.rotation.y = 0.18;
  teddy.scale.setScalar(0.92);
  contentsGroup.add(teddy);

  const bunny = createBunnyPlushie();
  bunny.position.set(0.19, 0.0, -0.14);
  bunny.rotation.y = -0.2;
  bunny.scale.setScalar(0.92);
  contentsGroup.add(bunny);

  // Chocolates tray clearly in the front compartment with zero overlap
  const chocolates = createChocolatesAssortment();
  chocolates.position.set(0, 0.05, 0.15);
  chocolates.scale.setScalar(1.0);
  contentsGroup.add(chocolates);

  group.add(contentsGroup);

  // --- Hinged Lid Pivot (pivots from back edge at z = -d/2, y = h) ---
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, h, -d / 2);

  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0, d / 2);

  const lidTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.045, d + 0.04), boxMat);
  lidTop.position.y = 0.04;
  lidTop.castShadow = true;
  lidGroup.add(lidTop);

  const lidRim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.045, 0.075, d + 0.045), boxMat);
  lidRim.position.y = 0.005;
  lidGroup.add(lidRim);

  // Ribbon & Sculpted Bow on Lid
  const lidBandX = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.09, 0.08), ribbonMat);
  lidBandX.position.y = 0.02;
  lidGroup.add(lidBandX);
  const lidBandZ = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, d + 0.06), ribbonMat);
  lidBandZ.position.y = 0.02;
  lidGroup.add(lidBandZ);

  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), ribbonMat);
  bowKnot.position.y = 0.095;
  lidGroup.add(bowKnot);
  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 16), ribbonMat);
    loop.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
    loop.rotation.x = Math.PI / 3;
    loop.position.set(Math.cos(loop.rotation.y) * 0.06, 0.11, Math.sin(loop.rotation.y) * 0.06);
    lidGroup.add(loop);
  }

  lidPivot.add(lidGroup);
  group.add(lidPivot);

  // Gentle Warm Light above box so teddy, bunny & chocolates stay crisp
  const giftGlow = new THREE.PointLight(0xffdf9a, 0, 4.5, 1.6);
  giftGlow.position.set(0, 1.15, 0.45);
  group.add(giftGlow);

  // Outer Halo Sparkles (ring around/above box so they don't obscure the gifts)
  const sparkCount = 60;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkSeeds = Array.from({ length: sparkCount }, () => ({
    angle: Math.random() * Math.PI * 2,
    radius: 0.44 + Math.random() * 0.28,
    speed: 0.4 + Math.random() * 0.85,
    phase: Math.random(),
  }));

  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    size: 0.06,
    map: createGlowTexture('#fffdf0', '#ffd257'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  group.add(sparkPoints);

  return {
    group,
    update(elapsed: number, openProgress: number) {
      const p = clamp01(openProgress);
      const lift = smoothstep(0.0, 0.4, p);
      const swing = smoothstep(0.22, 1.0, p);

      // Lid lifts cleanly and tilts back
      lidPivot.position.y = h + lift * 0.12;
      lidPivot.rotation.x = -swing * Math.PI * 0.58;

      // Plushies & chocolates sit safely tucked inside when closed, then rise smoothly once open
      const pop = smoothstep(0.35, 0.95, p);
      contentsGroup.position.y = lerp(0.03, 0.22, pop);
      teddy.scale.setScalar(lerp(0.88, 1.12, pop));
      bunny.scale.setScalar(lerp(0.88, 1.12, pop));
      chocolates.position.y = lerp(0.04, 0.11, pop);
      chocolates.scale.setScalar(lerp(0.92, 1.05, pop));

      teddy.rotation.z = Math.sin(elapsed * 2.4) * 0.035 * pop;
      bunny.rotation.z = Math.cos(elapsed * 2.1) * 0.035 * pop;

      // Soft warm radiance & gentle floating sparkles around the box
      giftGlow.intensity = pop * (0.62 + Math.sin(elapsed * 4.0) * 0.06);
      sparkMat.opacity = pop * 0.44;

      if (pop > 0.01) {
        for (let i = 0; i < sparkCount; i++) {
          const s = sparkSeeds[i];
          const life = (elapsed * s.speed * 0.42 + s.phase) % 1;
          const r = s.radius * (0.85 + life * 0.55);
          const a = s.angle + elapsed * 0.7;
          sparkPos[i * 3] = Math.cos(a) * r;
          sparkPos[i * 3 + 1] = 0.5 + life * 0.95;
          sparkPos[i * 3 + 2] = Math.sin(a) * r;
        }
        (sparkGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      }
    },
  };
}
