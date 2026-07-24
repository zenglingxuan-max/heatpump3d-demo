// Canvas-based CJK text sprites (no font loading needed)
import * as THREE from 'three';

export function makeLabel(text, {
  fontSize = 44,
  color = '#ffffff',
  bg = 'rgba(8,14,30,0.72)',
  border = 'rgba(140,170,255,0.55)',
  padX = 22, padY = 12,
  scale = 1,
  weight = 600,
} = {}) {
  const lines = String(text).split('\n');
  const font = `${weight} ${fontSize}px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif`;
  const cv = document.createElement('canvas');
  const ctx = cv.getContext('2d');
  ctx.font = font;
  let w = 0;
  for (const ln of lines) w = Math.max(w, ctx.measureText(ln).width);
  const lineH = fontSize * 1.28;
  cv.width = Math.ceil(w + padX * 2);
  cv.height = Math.ceil(lineH * lines.length + padY * 2);
  // repaint after resize
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // rounded bg
  const r = Math.min(18, cv.height / 2 - 1);
  ctx.beginPath();
  ctx.roundRect(1.5, 1.5, cv.width - 3, cv.height - 3, r);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = border;
  ctx.stroke();
  ctx.fillStyle = color;
  lines.forEach((ln, i) => {
    ctx.fillText(ln, cv.width / 2, padY + lineH * (i + 0.5));
  });
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sp = new THREE.Sprite(mat);
  const k = 0.0062 * scale;
  sp.scale.set(cv.width * k, cv.height * k, 1);
  sp.renderOrder = 20;
  return sp;
}

// Temperature tag: colored pill, e.g. "70℃热水"
export function makeTempTag(text, colorHex, scale = 1) {
  const c = new THREE.Color(colorHex);
  const bgc = `rgba(${(c.r * 255) | 0},${(c.g * 255) | 0},${(c.b * 255) | 0},0.92)`;
  return makeLabel(text, {
    fontSize: 40, color: '#ffffff', bg: bgc,
    border: 'rgba(255,255,255,0.35)', scale,
  });
}
