import * as THREE from 'three';
import { createClockDialTexture, createGlowTexture } from './textures';
import { clamp01, smoothstep } from './timeline';

export interface MidnightClockController {
  group: THREE.Group;
  update: (timelineTime: number, elapsed: number) => void;
}

export function createMidnightClock(): MidnightClockController {
  const group = new THREE.Group();
  group.position.set(0, 0, 2);

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x3b4459,
    roughness: 0.85,
  });
  const snowTrimMat = new THREE.MeshStandardMaterial({
    color: 0xeaf4ff,
    roughness: 0.65,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x4b2416,
    roughness: 0.48,
    metalness: 0.12,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xf2c14e,
    roughness: 0.25,
    metalness: 0.88,
    emissive: 0x3a2400,
    emissiveIntensity: 0.25,
  });

  // Snowy stone pedestal
  const step1 = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.25, 0.3, 16), stoneMat);
  step1.position.y = 0.15;
  step1.receiveShadow = true;
  group.add(step1);

  const step2 = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.72, 0.26, 16), stoneMat);
  step2.position.y = 0.43;
  step2.receiveShadow = true;
  group.add(step2);

  const snowRim = new THREE.Mesh(new THREE.TorusGeometry(1.64, 0.08, 8, 24), snowTrimMat);
  snowRim.rotation.x = Math.PI / 2;
  snowRim.position.y = 0.54;
  group.add(snowRim);

  // Grandfather Clock Base & Waist Cabinet
  const cabinetBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.7, 1.15), woodMat);
  cabinetBase.position.y = 0.9;
  cabinetBase.castShadow = true;
  cabinetBase.receiveShadow = true;
  group.add(cabinetBase);

  const cabinetWaist = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.75, 0.92), woodMat);
  cabinetWaist.position.y = 2.1;
  cabinetWaist.castShadow = true;
  group.add(cabinetWaist);

  // Glass front window recess for swinging pendulum
  const recessMat = new THREE.MeshStandardMaterial({ color: 0x1a0c07, roughness: 0.9 });
  const recess = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.35, 0.1), recessMat);
  recess.position.set(0, 2.08, 0.43);
  group.add(recess);

  const frameTrim = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.43, 0.04), brassMat);
  frameTrim.position.set(0, 2.08, 0.47);
  group.add(frameTrim);

  // Pendulum pivot
  const pendulumPivot = new THREE.Group();
  pendulumPivot.position.set(0, 2.65, 0.51);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.95, 8), brassMat);
  rod.position.y = -0.48;
  pendulumPivot.add(rod);
  const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 24), brassMat);
  bob.rotation.x = Math.PI / 2;
  bob.position.y = -0.98;
  pendulumPivot.add(bob);
  group.add(pendulumPivot);

  // Ornate Hood & Crown
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.45, 1.08), woodMat);
  hood.position.y = 3.62;
  hood.castShadow = true;
  group.add(hood);

  // Side decorative pillars on hood
  for (const sx of [-0.65, 0.65]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.38, 12), brassMat);
    pillar.position.set(sx, 3.62, 0.5);
    group.add(pillar);
  }

  // Carved pediment & finial
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.68, 4), woodMat);
  crown.rotation.y = Math.PI / 4;
  crown.position.y = 4.68;
  group.add(crown);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), brassMat);
  finial.position.y = 5.06;
  group.add(finial);

  // Snow dust resting on clock roof
  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(0.97, 0.25, 4), snowTrimMat);
  snowCap.rotation.y = Math.PI / 4;
  snowCap.position.y = 4.82;
  group.add(snowCap);

  // Clock Dial Assembly
  const dialCenterY = 3.62;
  const dialZ = 0.56;

  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.055, 16, 48), brassMat);
  bezel.position.set(0, dialCenterY, dialZ);
  group.add(bezel);

  const dialMat = new THREE.MeshStandardMaterial({
    map: createClockDialTexture(),
    emissive: 0xffd584,
    emissiveMap: createClockDialTexture(),
    emissiveIntensity: 0.12,
    roughness: 0.55,
  });
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.54, 48), dialMat);
  dial.position.set(0, dialCenterY, dialZ - 0.01);
  group.add(dial);

  // Clock Hands
  const handMat = new THREE.MeshStandardMaterial({
    color: 0x1a0e05,
    metalness: 0.5,
    roughness: 0.3,
  });
  const secHandMat = new THREE.MeshStandardMaterial({
    color: 0xb81d2c,
    emissive: 0x45050b,
    metalness: 0.4,
    roughness: 0.3,
  });

  const hourPivot = new THREE.Group();
  hourPivot.position.set(0, dialCenterY, dialZ + 0.015);
  const hourMesh = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.28, 0.014), handMat);
  hourMesh.position.y = 0.12;
  hourPivot.add(hourMesh);
  group.add(hourPivot);

  const minPivot = new THREE.Group();
  minPivot.position.set(0, dialCenterY, dialZ + 0.028);
  const minMesh = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.4, 0.014), handMat);
  minMesh.position.y = 0.17;
  minPivot.add(minMesh);
  group.add(minPivot);

  const secPivot = new THREE.Group();
  secPivot.position.set(0, dialCenterY, dialZ + 0.04);
  const secMesh = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.44, 0.01), secHandMat);
  secMesh.position.y = 0.18;
  secPivot.add(secMesh);
  group.add(secPivot);

  const centerPin = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 16), brassMat);
  centerPin.position.set(0, dialCenterY, dialZ + 0.048);
  group.add(centerPin);

  // Warm lantern light illuminating the clock gently
  const clockLight = new THREE.PointLight(0xffcb77, 1.1, 10, 1.6);
  clockLight.position.set(0, 3.8, 2.3);
  group.add(clockLight);

  // Midnight Magical Burst Particles (subtle crisp golden sparkles)
  const burstCount = 180;
  const burstPositions = new Float32Array(burstCount * 3);
  const burstDirs: THREE.Vector3[] = [];
  for (let i = 0; i < burstCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 1.2 + Math.random() * 3.8;
    burstDirs.push(
      new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.cos(phi) * speed + 0.8,
        Math.sin(phi) * Math.sin(theta) * speed,
      ),
    );
  }
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPositions, 3));
  const burstMat = new THREE.PointsMaterial({
    size: 0.18,
    map: createGlowTexture('#fffce6', '#ffd257'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const burstPoints = new THREE.Points(burstGeo, burstMat);
  burstPoints.position.set(0, dialCenterY, dialZ + 0.15);
  group.add(burstPoints);

  return {
    group,
    update(timelineTime: number, elapsed: number) {
      // Pendulum gentle tick-tock swing
      pendulumPivot.rotation.z = Math.sin(elapsed * Math.PI * 1.0) * 0.18;

      // Clock hands approach 12:00:00 at timelineTime = 10.0s
      // Start at 11:59:50 (10 seconds before midnight)
      const countdownT = clamp01(timelineTime / 10.0);
      const secondsRemaining = (1 - countdownT) * 10.0;

      // Smooth mechanical tick-step feel on second hand blended with continuous sweep
      const discreteSec = Math.floor(secondsRemaining);
      const fracSec = secondsRemaining - discreteSec;
      const tickCurve = Math.pow(1 - fracSec, 4);
      const smoothSecondsLeft = discreteSec + (1 - tickCurve);

      // Clockwise is negative Z rotation in Three.js
      secPivot.rotation.z = (smoothSecondsLeft / 60) * Math.PI * 2;
      minPivot.rotation.z = (smoothSecondsLeft / 3600) * Math.PI * 2;
      hourPivot.rotation.z = (smoothSecondsLeft / 43200) * Math.PI * 2;

      // Midnight strike magic burst (t = 10.0 .. 14.2)
      if (timelineTime >= 10.0 && timelineTime <= 14.5) {
        const bt = timelineTime - 10.0;
        const fade = 1 - smoothstep(1.2, 4.2, bt);
        burstMat.opacity = fade * 0.65;

        for (let i = 0; i < burstCount; i++) {
          const dir = burstDirs[i];
          burstPositions[i * 3] = dir.x * bt * 0.85;
          burstPositions[i * 3 + 1] = dir.y * bt * 0.78 - 0.16 * bt * bt;
          burstPositions[i * 3 + 2] = dir.z * bt * 0.85;
        }
        (burstGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;

        dialMat.emissiveIntensity = 0.14 + Math.sin(bt * 6) * 0.12 * fade;
        clockLight.intensity = 1.1 + 0.9 * Math.max(0, 1 - bt / 2.2);
      } else {
        burstMat.opacity = 0;
        dialMat.emissiveIntensity = 0.12 + Math.sin(elapsed * 2) * 0.015;
        clockLight.intensity = 1.1;
      }
    },
  };
}
