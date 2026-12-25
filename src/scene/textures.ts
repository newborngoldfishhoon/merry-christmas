import * as THREE from 'three';

/** Soft radial glow sprite texture for stars, magic dust, fire embers, and moon halo */
export function createGlowTexture(innerColor = '#ffffff', midColor = '#ffd875'): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.28, midColor);
  grad.addColorStop(0.62, 'rgba(255, 210, 110, 0.18)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp snowflake sprite texture */
export function createSnowflakeTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.45, 'rgba(235, 246, 255, 0.78)');
  grad.addColorStop(1, 'rgba(220, 238, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** High-resolution ornate vintage clock dial with Roman numerals */
export function createClockDialTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Warm parchment / ivory dial radial shading
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.48);
  bg.addColorStop(0, '#fffaf0');
  bg.addColorStop(0.75, '#f6e7c8');
  bg.addColorStop(0.95, '#dfc08d');
  bg.addColorStop(1, '#b68944');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.49, 0, Math.PI * 2);
  ctx.fill();

  // Outer minute track rings
  ctx.strokeStyle = '#3a2310';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.41, 0, Math.PI * 2);
  ctx.stroke();

  // Inner filigree ring
  ctx.strokeStyle = '#8e6224';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.25, 0, Math.PI * 2);
  ctx.stroke();

  // 60 minute ticks
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const r1 = size * (isHour ? 0.405 : 0.418);
    const r2 = size * 0.436;
    ctx.strokeStyle = isHour ? '#231307' : '#5e401e';
    ctx.lineWidth = isHour ? 6 : 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
    ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
    ctx.stroke();
  }

  // Roman numerals
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#241206';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  numerals.forEach((num, idx) => {
    const angle = (idx / 12) * Math.PI * 2 - Math.PI / 2;
    const r = size * 0.335;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(num, 0, 0);
    ctx.restore();
  });

  // Vintage maker inscription
  ctx.fillStyle = '#6c491b';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('North Pole Observatory', cx, cy - 115);
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText('NOEL • MIDNIGHT', cx, cy + 122);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Rich woven Christmas rug texture */
export function createRugTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6f111c';
  ctx.fillRect(0, 0, w, h);

  // Border frame
  ctx.strokeStyle = '#d4a342';
  ctx.lineWidth = 18;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.strokeStyle = '#1c4d2e';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  ctx.strokeStyle = '#ebd083';
  ctx.lineWidth = 3;
  ctx.strokeRect(66, 66, w - 132, h - 132);

  // Subtle woven diamond motifs
  ctx.strokeStyle = 'rgba(235, 200, 118, 0.28)';
  ctx.lineWidth = 2;
  for (let y = 96; y <= h - 96; y += 64) {
    for (let x = 96; x <= w - 96; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y - 16);
      ctx.lineTo(x + 16, y);
      ctx.lineTo(x, y + 16);
      ctx.lineTo(x - 16, y);
      ctx.closePath();
      ctx.stroke();
    }
  }

  // Subtle fabric noise
  for (let i = 0; i < 6000; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Festive golden-flecked crimson gift wrap texture */
export function createGiftWrapTexture(baseHex = '#a61224', stripeHex = '#f5cb5c'): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle diagonal damask sheen
  ctx.strokeStyle = 'rgba(255, 224, 140, 0.16)';
  ctx.lineWidth = 4;
  for (let i = -size; i < size * 2; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }

  // Tiny gold stars
  ctx.fillStyle = stripeHex;
  for (let y = 16; y < size; y += 32) {
    for (let x = 16; x < size; x += 32) {
      ctx.beginPath();
      ctx.arc(x + ((y / 32) % 2) * 16, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Warm wood plank texture for cottage walls & floors */
export function createWoodTexture(base = '#5a361e', grain = '#3d2211'): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 32) {
    ctx.fillStyle = grain;
    ctx.fillRect(0, y, size, 2);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = 'rgba(30, 14, 5, 0.16)';
      ctx.fillRect(0, y + Math.random() * 30, size, 1 + Math.random() * 1.5);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
