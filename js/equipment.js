// Procedural equipment models for the heat-pump demo.
import * as THREE from 'three';

const M = {
  paint: (c, r = 0.45, m = 0.25) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }),
  metal: (c = 0xb8c2cc, r = 0.3, m = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }),
  dark: () => new THREE.MeshStandardMaterial({ color: 0x2a3242, roughness: 0.6, metalness: 0.5 }),
  glow: (c, i = 0.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 }),
};

function baseBox(w, h, d, mat) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  body.position.y = h / 2;
  g.add(body);
  const skid = new THREE.Mesh(new THREE.BoxGeometry(w * 1.06, 0.12, d * 1.06), M.dark());
  skid.position.y = 0.06;
  g.add(skid);
  return g;
}

// ---- 空压机 (air compressor) ----
export function createCompressor(color = 0xf2a71b) {
  const g = baseBox(1.15, 1.25, 0.85, M.paint(color, 0.4, 0.3));
  // top motor
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.7, 20), M.metal(0x9aa7b5));
  motor.rotation.z = Math.PI / 2;
  motor.position.set(0, 1.35, 0);
  g.add(motor);
  // fan grill
  const grill = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 24), M.dark());
  grill.rotation.x = Math.PI / 2;
  grill.position.set(0, 0.75, 0.46);
  g.add(grill);
  // outlet flange
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.25, 12), M.metal());
  fl.position.set(0.35, 1.15, 0);
  g.add(fl);
  return g;
}

// ---- 气水换热器 (gas-water heat exchanger, tall plate) ----
export function createGasWaterHX() {
  const g = baseBox(0.75, 1.9, 0.55, M.paint(0x18b8b0, 0.35, 0.45));
  // plate ridges
  for (let i = 0; i < 7; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.79, 0.05, 0.59), M.metal(0x0e7d78, 0.4, 0.6));
    bar.position.y = 0.3 + i * 0.24;
    g.add(bar);
  }
  // nozzles (2 water + 2 gas)
  const nz = (x, y, z, c) => {
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 12), M.metal(c));
    n.position.set(x, y, z);
    if (z !== 0) n.rotation.x = Math.PI / 2;
    else n.rotation.z = Math.PI / 2;
    g.add(n);
  };
  nz(-0.47, 1.65, 0, 0xd92626); // hot gas in
  nz(-0.47, 0.45, 0, 0xd92626); // gas in 2
  nz(0.47, 1.65, 0, 0xe0486e);  // hot water out
  nz(0.47, 0.45, 0, 0x3d6fd8);  // return in
  return g;
}

// ---- 储热水箱 (hot water storage tank) ----
export function createWaterTank() {
  const g = new THREE.Group();
  const r = 0.62, h = 1.7;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), M.paint(0xe6486d, 0.35, 0.35));
  body.position.y = h / 2 + 0.12;
  g.add(body);
  const top = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.paint(0xf06a8a, 0.4, 0.3));
  top.position.y = h + 0.12;
  g.add(top);
  const bot = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.paint(0xc73a5c, 0.4, 0.3));
  bot.position.y = 0.12;
  g.add(bot);
  // legs
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.24, 8), M.dark());
    leg.position.set(Math.cos(a) * r * 0.7, 0.0, Math.sin(a) * r * 0.7);
    g.add(leg);
  }
  // temp strip
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, h * 0.7, 0.06), M.glow(0xffb703, 0.5));
  strip.position.set(r + 0.02, h / 2 + 0.12, 0);
  g.add(strip);
  return g;
}

// ---- 热水泵 (water pump) ----
export function createPump() {
  const g = new THREE.Group();
  const volute = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.22, 24), M.metal(0x7f8ea3, 0.35, 0.8));
  volute.rotation.x = Math.PI / 2;
  volute.position.y = 0.32;
  g.add(volute);
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 16), M.paint(0x3d6fd8, 0.4, 0.5));
  motor.rotation.z = Math.PI / 2;
  motor.position.set(0.42, 0.32, 0);
  g.add(motor);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.1, 0.4), M.dark());
  base.position.y = 0.05;
  g.add(base);
  return g;
}

// ---- 蒸发器：壳管式 (shell-and-tube evaporator, horizontal cylinder) ----
export function createEvaporator() {
  const g = new THREE.Group();
  const r = 0.45, L = 1.9;
  // gradient shell: red(hot top) → blue(cold bottom) via vertex colors
  const geo = new THREE.CylinderGeometry(r, r, L, 28, 24, false);
  geo.rotateZ(Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cTop = new THREE.Color(0xd8402a), cBot = new THREE.Color(0x2f7fd8);
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp((pos.getY(i) + r) / (2 * r), 0, 1);
    const c = cBot.clone().lerp(cTop, t);
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const shell = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.4 }));
  shell.position.y = 0.75;
  g.add(shell);
  // end caps
  for (const s of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.metal(0x8fa1b5, 0.35, 0.8));
    cap.rotation.z = s * Math.PI / 2;
    cap.position.set(s * L / 2, 0.75, 0);
    g.add(cap);
  }
  // saddles
  for (const s of [-0.55, 0.55]) {
    const sad = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.7), M.dark());
    sad.position.set(s, 0.16, 0);
    g.add(sad);
  }
  // tube nozzles on top (water in/out)
  for (const s of [-0.5, 0.5]) {
    const nz = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 12), M.metal());
    nz.position.set(s, 0.75 + r + 0.1, 0);
    g.add(nz);
  }
  return g;
}

// ---- 冷凝器：翅片式 (finned condenser box with fan) ----
export function createCondenser() {
  const g = baseBox(1.5, 1.35, 0.9, M.paint(0xe8641f, 0.4, 0.35));
  // fins (front face)
  for (let i = 0; i < 9; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.05, 0.04), M.metal(0xc9d4de, 0.35, 0.9));
    fin.position.set(0, 0.28 + i * 0.13, 0.47);
    g.add(fin);
  }
  // top fan
  const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 10, 28), M.dark());
  fanRing.rotation.x = Math.PI / 2;
  fanRing.position.y = 1.42;
  g.add(fanRing);
  const blades = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.12), M.metal(0x39445a, 0.5, 0.6));
    b.position.x = 0.16;
    const holder = new THREE.Group();
    holder.rotation.y = (i / 5) * Math.PI * 2;
    b.rotation.x = 0.5;
    holder.add(b);
    blades.add(holder);
  }
  blades.position.y = 1.42;
  g.add(blades);
  g.userData.fan = blades;
  return g;
}

// ---- 压缩机 (refrigerant compressor for heat-pump unit) ----
export function createRefCompressor() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.55, 20), M.paint(0x27c46a, 0.35, 0.5));
  body.position.y = 0.36;
  g.add(body);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.paint(0x1da457, 0.4, 0.4));
  dome.position.y = 0.635;
  g.add(dome);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.08, 20), M.dark());
  base.position.y = 0.04;
  g.add(base);
  return g;
}

// ---- 膨胀阀 (expansion valve) ----
export function createExpansionValve() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 4), M.metal(0xc9a227, 0.35, 0.8));
  body.position.y = 0.2;
  g.add(body);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 8), M.metal());
  stem.position.y = 0.42;
  g.add(stem);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 12), M.paint(0x27c46a, 0.4, 0.4));
  knob.position.y = 0.53;
  g.add(knob);
  return g;
}

// ---- PTC 电加热器 ----
export function createPTC() {
  const g = baseBox(1.0, 0.9, 0.7, M.paint(0xc22828, 0.4, 0.4));
  // heating fins visible on top
  for (let i = 0; i < 6; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.05), M.glow(0xff7b2d, 0.55));
    fin.position.set(0, 0.98, -0.25 + i * 0.1);
    g.add(fin);
  }
  return g;
}

// ---- 除湿转轮 (desiccant wheel, big green rotating disc) ----
export function createDesiccantWheel() {
  const g = new THREE.Group();
  const R = 1.15, W = 0.42;
  const wheel = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, W, 40, 1, false),
    M.paint(0x18b653, 0.55, 0.15)
  );
  wheel.rotation.x = Math.PI / 2;
  wheel.position.y = R + 0.1;
  g.add(wheel);
  // honeycomb hint: concentric rings on both faces
  for (const s of [-1, 1]) {
    for (let i = 1; i <= 4; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(R * i / 4.4, 0.018, 6, 48), M.paint(0x0d8a3c, 0.6, 0.1));
      ring.position.set(0, R + 0.1, s * (W / 2 + 0.012));
      g.add(ring);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 16), M.dark());
    hub.rotation.x = Math.PI / 2;
    hub.position.set(0, R + 0.1, s * (W / 2 + 0.02));
    g.add(hub);
  }
  // sector divider (process vs regeneration zone)
  const div = new THREE.Mesh(new THREE.BoxGeometry(0.05, R * 2, W + 0.1), M.paint(0x0d8a3c, 0.6, 0.1));
  div.position.y = R + 0.1;
  g.add(div);
  // frame
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, W + 0.3), M.dark());
  frame.position.y = 0.12;
  g.add(frame);
  g.userData.wheel = wheel;
  return g;
}

// ---- 热水盘管 (hot-water coil box) ----
export function createCoil() {
  const g = baseBox(1.1, 0.85, 0.65, M.paint(0xb455d8, 0.4, 0.35));
  // serpentine coil hint on front
  const coilMat = M.glow(0xe0486e, 0.45);
  for (let i = 0; i < 4; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 8, 20, Math.PI), coilMat);
    t.position.set(-0.3 + (i % 2) * 0.6 * (i < 2 ? 1 : 1), 0.25 + Math.floor(i / 2) * 0.3, 0.35);
    t.rotation.y = Math.PI / 2;
    g.add(t);
  }
  return g;
}

// ---- 风机 (snail blower fan) ----
export function createBlower(color = 0xd845c4) {
  const g = new THREE.Group();
  // volute: flattened sphere shell
  const volute = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), M.paint(color, 0.4, 0.35));
  volute.scale.set(1, 1, 0.55);
  volute.position.y = 0.55;
  g.add(volute);
  // inlet ring facing +z
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.05, 10, 24), M.dark());
  ring.position.set(0, 0.55, 0.28);
  g.add(ring);
  // outlet duct (up)
  const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 14), M.paint(color, 0.45, 0.3));
  duct.position.set(0.35, 1.05, 0);
  duct.rotation.z = -0.35;
  g.add(duct);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.6), M.dark());
  base.position.y = 0.05;
  g.add(base);
  return g;
}

// ---- 热泵机组围框 (unit enclosure frame) ----
export function createUnitFrame(w, d) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x2456c8, roughness: 0.4, metalness: 0.5 });
  const t = 0.08;
  for (const [x, z] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(t, 0.1, t), mat);
    post.position.set(x, 0.05, z);
    g.add(post);
  }
  // floor plate outline
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.04, d),
    new THREE.MeshStandardMaterial({ color: 0x14245c, roughness: 0.7, metalness: 0.3, transparent: true, opacity: 0.6 })
  );
  plate.position.y = 0.02;
  g.add(plate);
  // glowing edge
  const edge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.05, d + 0.06), M.glow(0x2f6bff, 0.35));
  edge.position.y = 0.001;
  g.add(edge);
  return g;
}
