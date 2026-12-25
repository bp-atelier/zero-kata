import * as THREE from 'three';

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function toTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createSlateTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 20 + Math.floor(Math.random() * 32);
    ctx.fillStyle = `rgba(${v}, ${v + 8}, ${v + 20}, 0.25)`;
    ctx.fillRect(x, y, 2, 2);
  }
  return toTexture(canvas, 2, 2, true);
}

export function createWoodTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#7c4a26';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const wave = Math.sin(y * 0.14) * 14 + Math.sin(y * 0.04) * 8;
    const shade = Math.floor(wave);
    ctx.fillStyle = `rgb(${120 + shade}, ${72 + Math.floor(shade * 0.6)}, ${38 + Math.floor(shade * 0.3)})`;
    ctx.fillRect(0, y, 256, 1);
  }
  ctx.strokeStyle = 'rgba(42, 22, 8, 0.28)';
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    const y0 = Math.random() * 256;
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(85, y0 + (Math.random() - 0.5) * 14, 170, y0 + (Math.random() - 0.5) * 14, 256, y0);
    ctx.stroke();
  }
  return toTexture(canvas, 2, 2, true);
}

export function createDroughtTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const [colorCanvas, cCtx] = makeCanvas(256);
  const [bumpCanvas, bCtx] = makeCanvas(256);

  cCtx.fillStyle = '#b47b3d';
  cCtx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = '#d8d8d8';
  bCtx.fillRect(0, 0, 256, 256);

  // Subtle clay speckles
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    cCtx.fillStyle = Math.random() > 0.5 ? 'rgba(92,55,20,0.18)' : 'rgba(220,175,115,0.18)';
    cCtx.fillRect(x, y, 3, 3);
  }

  // Cracked lines
  const drawCrack = (x0: number, y0: number, angle: number, len: number, depth: number) => {
    if (depth <= 0 || len < 6) return;
    const x1 = x0 + Math.cos(angle) * len;
    const y1 = y0 + Math.sin(angle) * len;
    cCtx.strokeStyle = '#3d240f';
    cCtx.lineWidth = Math.max(1, depth * 0.9);
    cCtx.beginPath();
    cCtx.moveTo(x0, y0);
    cCtx.lineTo(x1, y1);
    cCtx.stroke();

    bCtx.strokeStyle = '#141414';
    bCtx.lineWidth = Math.max(1.5, depth * 1.1);
    bCtx.beginPath();
    bCtx.moveTo(x0, y0);
    bCtx.lineTo(x1, y1);
    bCtx.stroke();

    drawCrack(x1, y1, angle + (Math.random() - 0.5) * 0.9, len * 0.72, depth - 1);
    if (Math.random() > 0.45) {
      drawCrack(x1, y1, angle + (Math.random() > 0.5 ? 0.85 : -0.85), len * 0.55, depth - 1);
    }
  };

  for (let i = 0; i < 14; i++) {
    drawCrack(Math.random() * 256, Math.random() * 256, Math.random() * Math.PI * 2, 26 + Math.random() * 18, 3);
  }

  return {
    map: toTexture(colorCanvas, 2, 2, true),
    bumpMap: toTexture(bumpCanvas, 2, 2, false),
  };
}

export function createMossTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#3f6212';
  ctx.fillRect(0, 0, 256, 256);
  const colors = ['#365314', '#4d7c0f', '#65a30d', '#2b4310', '#84cc16'];
  for (let i = 0; i < 3500; i++) {
    ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
    ctx.globalAlpha = 0.25 + Math.random() * 0.4;
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 1 + Math.random() * 3.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return toTexture(canvas, 2, 2, true);
}

export function createWaterBumpTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const n =
        Math.sin(x * 0.08 + y * 0.05) * 0.4 +
        Math.cos(x * 0.05 - y * 0.09) * 0.4 +
        Math.sin((x + y) * 0.06) * 0.2;
      const v = Math.floor(128 + n * 70);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  return toTexture(canvas, 2, 2, false);
}

export function createPoliceTapeTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#09090b';
  for (let i = -256; i < 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 32, 0);
    ctx.lineTo(i + 288, 256);
    ctx.lineTo(i + 256, 256);
    ctx.closePath();
    ctx.fill();
  }
  return toTexture(canvas, 6, 1, true);
}

export function createRoadDividerTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(20, 96, 110, 64);
  return toTexture(canvas, 5, 1, true);
}

export function createTempleRopeTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 22;
  for (let i = -128; i < 384; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 256);
    ctx.stroke();
  }
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 8;
  for (let i = -128; i < 384; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i + 20, 0);
    ctx.lineTo(i + 148, 256);
    ctx.stroke();
  }
  return toTexture(canvas, 6, 1, true);
}

export function createMarchingAntsTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(0, 0, 256, 256);

  // Draw repeating crisp ant silhouettes along the horizontal axis
  for (let i = 0; i < 4; i++) {
    const cx = i * 64 + 32;
    const cy = 128;
    ctx.fillStyle = '#f8fafc';
    // Abdomen, thorax, head
    ctx.beginPath();
    ctx.ellipse(cx - 14, cy, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, cy, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 10, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    for (const dx of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy);
      ctx.lineTo(cx + dx - 3, cy - 12);
      ctx.moveTo(cx + dx, cy);
      ctx.lineTo(cx + dx + 3, cy + 12);
      ctx.stroke();
    }
  }
  return toTexture(canvas, 5, 1, true);
}

export function createTronGridTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512);
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 3;
  const step = 64;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  return toTexture(canvas, 16, 16, true);
}
