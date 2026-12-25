import * as THREE from 'three';
import { createGlowTexture, createSnowflakeTexture } from './textures';

export interface SnowyEnvironment {
  group: THREE.Group;
  moonLight: THREE.DirectionalLight;
  auroraUniforms: { uTime: { value: number } };
  snowPoints: THREE.Points;
  snowPositions: Float32Array;
  snowVelocities: Float32Array;
  starPoints: THREE.Points;
  starBaseAlphas: Float32Array;
  update: (elapsed: number, dt: number, stormIntensity: number) => void;
}

function terrainHeight(x: number, z: number): number {
  // Keep central clock clearing & cottage landing pad flat and welcoming
  const distClock = Math.hypot(x - 0, z - 2);
  const distCottage = Math.hypot(x - 16, z + 14);
  const flatMask =
    Math.min(1, Math.max(0, (distClock - 4.5) / 5.5)) *
    Math.min(1, Math.max(0, (distCottage - 11.0) / 7.0));

  const wave =
    Math.sin(x * 0.08) * Math.cos(z * 0.08) * 1.6 +
    Math.sin(x * 0.19 + 1.2) * Math.sin(z * 0.16) * 0.65;
  return Math.max(0, wave * flatMask);
}

function createSnowyPineTree(scale = 1, seed = 0): THREE.Group {
  const tree = new THREE.Group();

  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x3b2618,
    roughness: 0.92,
  });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.24 * scale, 1.3 * scale, 8), trunkMat);
  trunk.position.y = 0.65 * scale;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0x103524,
    roughness: 0.88,
  });
  const snowCapMat = new THREE.MeshStandardMaterial({
    color: 0xedf6ff,
    roughness: 0.68,
    metalness: 0.04,
  });

  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const radius = (1.55 - t * 0.9) * scale;
    const height = (1.9 - t * 0.55) * scale;
    const y = (1.45 + i * 1.05) * scale;

    const cone = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 9), foliageMat);
    cone.position.y = y;
    cone.rotation.y = seed + i * 0.4;
    cone.castShadow = true;
    cone.receiveShadow = true;
    tree.add(cone);

    // Snow cap resting slightly higher on the pine boughs
    const snowCone = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.84, height * 0.55, 9), snowCapMat);
    snowCone.position.y = y + height * 0.25;
    snowCone.rotation.y = cone.rotation.y;
    snowCone.receiveShadow = true;
    tree.add(snowCone);
  }

  return tree;
}

export function createSnowyEnvironment(): SnowyEnvironment {
  const group = new THREE.Group();

  // Deep starry sky dome with vertical twilight gradient
  const skyGeo = new THREE.SphereGeometry(220, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {},
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPos;
      void main() {
        float h = clamp((vWorldPos.y + 10.0) / 140.0, 0.0, 1.0);
        vec3 horizon = vec3(0.06, 0.11, 0.25);
        vec3 mid = vec3(0.025, 0.055, 0.145);
        vec3 zenith = vec3(0.008, 0.016, 0.05);
        vec3 col = mix(horizon, mid, smoothstep(0.0, 0.38, h));
        col = mix(col, zenith, smoothstep(0.38, 1.0, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  group.add(new THREE.Mesh(skyGeo, skyMat));

  // Twinkling Starfield
  const starCount = 1400;
  const starPos = new Float32Array(starCount * 3);
  const starBaseAlphas = new Float32Array(starCount);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.46; // upper hemisphere
    const r = 175 + Math.random() * 25;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 4;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    starBaseAlphas[i] = Math.random() * Math.PI * 2;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    size: 1.5,
    map: createGlowTexture('#ffffff', '#cce4ff'),
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const starPoints = new THREE.Points(starGeo, starMat);
  group.add(starPoints);

  // Glowing Full Moon + Volumetric Halo
  const moonGroup = new THREE.Group();
  moonGroup.position.set(16, 28, -96);
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(6.2, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff8df }),
  );
  moonGroup.add(moonMesh);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(255,250,225,0.9)', 'rgba(180,210,255,0.35)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  moonHalo.scale.set(38, 38, 1);
  moonGroup.add(moonHalo);
  group.add(moonGroup);

  // Moonlight directional light
  const moonLight = new THREE.DirectionalLight(0xb8d4ff, 1.35);
  moonLight.position.set(18, 32, -45);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(2048, 2048);
  moonLight.shadow.camera.near = 5;
  moonLight.shadow.camera.far = 120;
  moonLight.shadow.camera.left = -36;
  moonLight.shadow.camera.right = 36;
  moonLight.shadow.camera.top = 36;
  moonLight.shadow.camera.bottom = -36;
  moonLight.shadow.bias = -0.0005;
  group.add(moonLight);

  const hemiLight = new THREE.HemisphereLight(0x6e8fd4, 0x162238, 0.72);
  group.add(hemiLight);

  // Subtle Northern Lights (Aurora Borealis ribbon)
  const auroraUniforms = { uTime: { value: 0 } };
  const auroraGeo = new THREE.PlaneGeometry(180, 36, 64, 8);
  const auroraMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: auroraUniforms,
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.z += sin(p.x * 0.06 + uTime * 0.45) * 6.0;
        p.y += cos(p.x * 0.04 - uTime * 0.3) * 2.2;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float wave = sin(vUv.x * 10.0 + uTime * 0.5) * 0.5 + 0.5;
        float vertical = sin(vUv.y * 3.14159);
        float edge = sin(vUv.x * 3.14159);
        vec3 c1 = vec3(0.14, 0.85, 0.68);
        vec3 c2 = vec3(0.32, 0.48, 0.95);
        vec3 col = mix(c1, c2, wave);
        float alpha = pow(vertical, 1.8) * edge * (0.14 + 0.1 * sin(vUv.x * 18.0 - uTime * 0.8));
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.28));
      }
    `,
  });
  const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
  auroraMesh.position.set(-10, 38, -110);
  auroraMesh.rotation.x = 0.25;
  group.add(auroraMesh);

  // Rolling Snow Ground Plane
  const groundGeo = new THREE.PlaneGeometry(240, 240, 110, 110);
  groundGeo.rotateX(-Math.PI / 2);
  const posAttr = groundGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    posAttr.setY(i, terrainHeight(x, z));
  }
  groundGeo.computeVertexNormals();

  const snowGroundMat = new THREE.MeshStandardMaterial({
    color: 0xdce8fa,
    roughness: 0.78,
    metalness: 0.04,
  });
  const groundMesh = new THREE.Mesh(groundGeo, snowGroundMat);
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  // Snow-covered Alpine Mountain Ring
  const mountainMat = new THREE.MeshStandardMaterial({
    color: 0x1d2e4d,
    roughness: 0.92,
    flatShading: true,
  });
  const snowPeakMat = new THREE.MeshStandardMaterial({
    color: 0xdce9ff,
    roughness: 0.72,
    flatShading: true,
  });

  const mountainSpecs = [
    { x: -62, z: -86, r: 28, h: 34 },
    { x: -34, z: -96, r: 32, h: 42 },
    { x: -4, z: -102, r: 36, h: 38 },
    { x: 32, z: -94, r: 34, h: 46 },
    { x: 64, z: -84, r: 30, h: 36 },
    { x: -86, z: -56, r: 26, h: 28 },
    { x: 86, z: -58, r: 28, h: 31 },
    { x: -48, z: -64, r: 22, h: 22 },
    { x: 48, z: -66, r: 24, h: 25 },
  ];

  for (const m of mountainSpecs) {
    const mGroup = new THREE.Group();
    mGroup.position.set(m.x, 0, m.z);

    const body = new THREE.Mesh(new THREE.ConeGeometry(m.r, m.h, 7), mountainMat);
    body.position.y = m.h * 0.45;
    body.rotation.y = m.x * 0.13;
    body.receiveShadow = true;
    mGroup.add(body);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(m.r * 0.44, m.h * 0.44, 7), snowPeakMat);
    cap.position.y = m.h * 0.73;
    cap.rotation.y = body.rotation.y;
    mGroup.add(cap);

    group.add(mGroup);
  }

  // Pine Trees Framing the Valley (avoiding clock center & cottage interior/front path)
  const treeCoords: Array<[number, number, number]> = [
    [-12, -8, 1.25],
    [-16, -2, 1.05],
    [-10, -18, 1.35],
    [-20, -14, 1.5],
    [-7, -14, 1.0],
    [-25, -24, 1.7],
    [-15, -28, 1.4],
    [-4, -26, 1.25],
    [6, -24, 1.15],
    [32, -20, 1.4],
    [34, -10, 1.15],
    [29, -4, 1.05],
    [13, 6, 0.95],
    [-11, 6, 1.0],
    [-22, 4, 1.3],
    [24, 4, 1.2],
    [2, -34, 1.55],
    [-18, -38, 1.6],
    [24, -34, 1.45],
  ];

  treeCoords.forEach(([x, z, sc], idx) => {
    const tree = createSnowyPineTree(sc, idx * 0.7);
    tree.position.set(x, terrainHeight(x, z) - 0.1, z);
    group.add(tree);
  });

  // Gently Falling Snow Particles (3D wrapping volume)
  const snowCount = 1900;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowVelocities = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = (Math.random() - 0.5) * 84;
    snowPositions[i * 3 + 1] = Math.random() * 34;
    snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 84 - 10;

    snowVelocities[i * 3] = (Math.random() - 0.5) * 0.55;
    snowVelocities[i * 3 + 1] = -(0.9 + Math.random() * 1.45);
    snowVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.55;
  }

  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowMat = new THREE.PointsMaterial({
    size: 0.34,
    map: createSnowflakeTexture(),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  group.add(snowPoints);

  return {
    group,
    moonLight,
    auroraUniforms,
    snowPoints,
    snowPositions,
    snowVelocities,
    starPoints,
    starBaseAlphas,
    update(elapsed: number, dt: number, stormIntensity: number) {
      auroraUniforms.uTime.value = elapsed;

      const windX = Math.sin(elapsed * 0.35) * (0.45 + stormIntensity * 0.8);
      const speedMult = 1 + stormIntensity * 0.55;

      for (let i = 0; i < snowCount; i++) {
        const ix = i * 3;
        snowPositions[ix] += (snowVelocities[ix] + windX) * dt;
        snowPositions[ix + 1] += snowVelocities[ix + 1] * speedMult * dt;
        snowPositions[ix + 2] += snowVelocities[ix + 2] * dt;

        // Keep snow outside the cozy cottage interior box (x: 12.2..23.8, z: -23.3..-12.7, y: < 6.0)
        const sx = snowPositions[ix];
        const sy = snowPositions[ix + 1];
        const sz = snowPositions[ix + 2];
        if (sx > 12.2 && sx < 23.8 && sz > -23.3 && sz < -12.7 && sy < 6.2) {
          snowPositions[ix + 1] = 28 + Math.random() * 6;
        }

        if (snowPositions[ix + 1] < 0) {
          snowPositions[ix] = (Math.random() - 0.5) * 84;
          snowPositions[ix + 1] = 32 + Math.random() * 4;
          snowPositions[ix + 2] = (Math.random() - 0.5) * 84 - 10;
        }
      }
      (snowGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;

      starMat.opacity = 0.78 + Math.sin(elapsed * 1.4) * 0.14;
    },
  };
}
