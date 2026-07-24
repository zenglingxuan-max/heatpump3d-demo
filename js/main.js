// Main scene: high-temperature heat-pump process demo (3D schematic).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createCompressor, createGasWaterHX, createWaterTank, createPump,
  createEvaporator, createCondenser, createRefCompressor, createExpansionValve,
  createPTC, createDesiccantWheel, createCoil, createBlower, createUnitFrame,
} from './equipment.js';
import { makePipe, updateFlows, FLOW_COLORS as C } from './pipes.js';
import { makeLabel, makeTempTag } from './labels.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- renderer / scene ----------
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1020);
scene.fog = new THREE.Fog(0x0b1020, 34, 70);

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 200);
camera.position.set(6.0, 9.5, 16.5);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0.8, 0.6, 0.4);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 4;
controls.maxDistance = 40;

// ---------- lights ----------
scene.add(new THREE.HemisphereLight(0x9db8ff, 0x1a2030, 0.85));
const sun = new THREE.DirectionalLight(0xfff2df, 1.5);
sun.position.set(8, 14, 7);
scene.add(sun);
const rim = new THREE.DirectionalLight(0x6f9bff, 0.7);
rim.position.set(-9, 6, -8);
scene.add(rim);

// ---------- ground ----------
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(30, 64),
  new THREE.MeshStandardMaterial({ color: 0x101828, roughness: 0.9, metalness: 0.1 })
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);
const grid = new THREE.GridHelper(48, 48, 0x2a3a5e, 0x1a2540);
grid.position.y = 0.005;
grid.material.transparent = true;
grid.material.opacity = 0.4;
scene.add(grid);

// ---------- layout ----------
// Water loop on the left, heat-pump unit center, air loop right, coil loop front.
const comp1 = createCompressor(); comp1.position.set(-6.5, 0, -1.6); scene.add(comp1);
const comp2 = createCompressor(); comp2.position.set(-6.5, 0, 1.4);  scene.add(comp2);
const gwhx  = createGasWaterHX(); gwhx.position.set(-4.2, 0, 0);     scene.add(gwhx);
const tank  = createWaterTank();  tank.position.set(-2.0, 0, 0);     scene.add(tank);
const pump  = createPump();       pump.position.set(-0.6, 0, 1.9);   scene.add(pump);

const unit = new THREE.Group(); unit.position.set(1.6, 0, 0); scene.add(unit);
unit.add(createUnitFrame(4.6, 2.6));
const evap = createEvaporator();      evap.position.set(-1.2, 0, -0.3); unit.add(evap);
const cond = createCondenser();       cond.position.set(1.25, 0, -0.2); unit.add(cond);
const rcomp = createRefCompressor();  rcomp.position.set(0.1, 0, -0.85); unit.add(rcomp);
const exv  = createExpansionValve();  exv.position.set(0.15, 0, 0.75);  unit.add(exv);

const ptc   = createPTC();            ptc.position.set(5.4, 0, -0.3);  scene.add(ptc);
const wheel = createDesiccantWheel(); wheel.position.set(7.6, 0, -0.3); scene.add(wheel);
const blower120 = createBlower(0xd845c4); blower120.position.set(3.9, 0, -0.3); scene.add(blower120);

const coil  = createCoil();           coil.position.set(2.4, 0, 3.1);  scene.add(coil);
const blower60 = createBlower(0xb455d8); blower60.position.set(2.4, 0, 2.0); blower60.scale.setScalar(0.85); scene.add(blower60);
const blowerFresh = createBlower(0x4a86e8); blowerFresh.position.set(5.2, 0, 3.1); blowerFresh.scale.setScalar(0.8); scene.add(blowerFresh);

// ---------- pipes ----------
// 120℃ compressed air: two compressors → gas-water HX
scene.add(makePipe([V3(-6.15, 1.15, -1.6), V3(-5.5, 1.5, -1.2), V3(-4.85, 1.65, -0.25), V3(-4.68, 1.65, 0)], C.compressedAir, { radius: 0.07, speed: 1.3 }));
scene.add(makePipe([V3(-6.15, 1.15, 1.4),  V3(-5.5, 1.5, 1.1),  V3(-4.85, 0.55, 0.25),  V3(-4.68, 0.45, 0)], C.compressedAir, { radius: 0.07, speed: 1.3 }));

// 70℃ hot water: HX → tank
scene.add(makePipe([V3(-3.72, 1.65, 0), V3(-3.1, 1.8, 0), V3(-2.62, 1.7, 0)], C.hotWater, { radius: 0.08, speed: 1.0 }));
// 70℃ hot water: tank top → pump → evaporator
scene.add(makePipe([V3(-2.0, 1.95, 0.35), V3(-1.5, 2.2, 1.2), V3(-0.9, 1.6, 1.85), V3(-0.55, 0.5, 1.9)], C.hotWater, { radius: 0.08, speed: 1.0 }));
scene.add(makePipe([V3(-0.15, 0.32, 1.9), V3(0.5, 0.5, 1.4), V3(0.9, 1.35, 0.5), V3(0.4, 1.35, -0.3)], C.hotWater, { radius: 0.08, speed: 1.0 }));
// 63℃ return: evaporator → tank (long way, blue)
scene.add(makePipe([V3(-0.6, 1.35, -0.3), V3(-1.8, 1.5, -1.6), V3(-3.4, 1.3, -1.6), V3(-4.4, 0.5, -1.2), V3(-5.2, 0.25, 0.4), V3(-3.4, 0.25, 0.6), V3(-2.0, 0.35, 0.45)], C.returnWater, { radius: 0.08, speed: 0.8 }));

// Refrigerant loop (green): evaporator → compressor → condenser → expansion valve → evaporator
scene.add(makePipe([V3(0.4, 0.75, -0.3), V3(1.3, 0.75, -0.85), V3(1.7, 0.6, -0.85)], C.refrigerant, { radius: 0.06, speed: 1.5 }));
scene.add(makePipe([V3(1.7, 0.65, -0.85), V3(2.3, 0.9, -0.75), V3(2.85, 1.1, -0.35)], C.refrigerant, { radius: 0.06, speed: 1.5 }));
scene.add(makePipe([V3(2.85, 0.4, 0.1), V3(2.3, 0.35, 0.75), V3(1.75, 0.35, 0.75)], C.refrigerant, { radius: 0.06, speed: 1.5 }));
scene.add(makePipe([V3(1.75, 0.3, 0.75), V3(1.0, 0.3, 0.9), V3(0.4, 0.45, 0.35)], C.refrigerant, { radius: 0.06, speed: 1.5 }));

// Air loop right: condenser → blower120 → PTC → wheel
scene.add(makePipe([V3(2.85, 1.5, -0.2), V3(3.4, 1.7, -0.3), V3(3.75, 1.25, -0.3)], C.superAir, { radius: 0.1, speed: 1.2 }));
scene.add(makePipe([V3(4.35, 1.15, -0.3), V3(4.9, 1.1, -0.3), V3(5.15, 0.75, -0.3)], C.superAir, { radius: 0.1, speed: 1.2 }));
scene.add(makePipe([V3(5.95, 0.8, -0.3), V3(6.6, 0.95, -0.3), V3(6.95, 1.25, -0.3)], C.superAir, { radius: 0.1, speed: 1.4 }));

// Fresh air 35℃ → coil → 60℃ blower → condenser bottom
scene.add(makePipe([V3(4.75, 0.7, 3.1), V3(4.0, 0.7, 3.1), V3(3.0, 0.6, 3.1)], C.freshAir, { radius: 0.09, speed: 1.0 }));
scene.add(makePipe([V3(2.4, 0.9, 2.95), V3(2.4, 1.25, 2.5)], C.hotAir, { radius: 0.09, speed: 1.1 }));
scene.add(makePipe([V3(2.75, 1.35, 1.85), V3(2.85, 1.6, 1.0), V3(2.85, 0.9, 0.35)], C.hotAir, { radius: 0.09, speed: 1.1 }));

// 70℃ hot water branch to coil; 63℃ return from coil
scene.add(makePipe([V3(-0.55, 0.35, 2.1), V3(0.6, 0.25, 3.4), V3(1.6, 0.3, 3.35), V3(2.0, 0.45, 3.2)], C.hotWater, { radius: 0.07, speed: 1.0 }));
scene.add(makePipe([V3(2.4, 0.25, 3.45), V3(0.6, 0.15, 4.3), V3(-2.6, 0.15, 4.3), V3(-4.9, 0.2, 3.0), V3(-5.4, 0.3, 1.0)], C.returnWater, { radius: 0.07, speed: 0.8 }));

// ---------- labels ----------
function tag(text, color, pos, scale = 1) {
  const s = makeTempTag(text, color, scale);
  s.position.copy(pos);
  scene.add(s);
  return s;
}
function name(text, pos, scale = 1, color = '#eaf2ff') {
  const s = makeLabel(text, { scale, color });
  s.position.copy(pos);
  scene.add(s);
  return s;
}

name('空压机 1', V3(-6.5, 2.05, -1.6), 0.9);
name('空压机 2', V3(-6.5, 2.05, 1.4), 0.9);
tag('120℃ 压缩空气', C.compressedAir, V3(-5.4, 2.35, -0.7), 0.85);
name('气水换热器', V3(-4.2, 2.55, 0), 0.95);
name('储热水箱', V3(-2.0, 2.75, 0), 0.95);
name('热水泵', V3(-0.6, 1.05, 2.15), 0.85);
tag('70℃ 热水', C.hotWater, V3(-3.1, 2.25, 0), 0.8);
tag('63℃ 热水', C.returnWater, V3(-3.4, 1.75, -1.6), 0.8);

name('高温热泵机组', V3(1.6, 2.75, 0), 1.25, '#8fb4ff');
name('蒸发器\n壳管式换热器', V3(0.4, 2.0, -0.3), 0.85);
name('冷凝器\n翅片式换热器', V3(2.85, 2.35, -0.2), 0.85);
tag('125℃ 高温冷媒\nR1233zd(E)', C.refrigerant, V3(1.6, 3.5, -0.5), 0.9);

name('PTC电加热\n至 145℃', V3(5.4, 1.75, -0.3), 0.85, '#ffb199');
name('除湿转轮', V3(7.6, 2.75, -0.3), 1.0, '#7df0a5');
tag('120℃ 高温热风', C.superAir, V3(4.4, 2.15, -0.3), 0.85);
tag('145℃', C.superAir, V3(6.5, 1.7, -0.3), 0.75);

tag('35℃ 新风', C.freshAir, V3(5.2, 1.35, 3.1), 0.85);
name('热水盘管', V3(2.4, 1.35, 3.3), 0.9);
tag('60℃ 热风', C.hotAir, V3(2.4, 1.9, 2.1), 0.8);
tag('70℃ 热水', C.hotWater, V3(0.7, 0.75, 3.5), 0.75);
tag('63℃ 热水', C.returnWater, V3(-2.6, 0.6, 4.3), 0.75);

// ---------- legend ----------
const legend = document.getElementById('legend');
const items = [
  [C.compressedAir, '120℃ 压缩空气（余热）'],
  [C.hotWater, '70℃ 热水'],
  [C.returnWater, '63℃ 回水'],
  [C.refrigerant, '冷媒 R1233zd(E)'],
  [C.freshAir, '35℃ 新风'],
  [C.hotAir, '60℃ 热风'],
  [C.superAir, '120→145℃ 高温热风'],
];
for (const [c, t] of items) {
  const row = document.createElement('div');
  row.className = 'row';
  const sw = document.createElement('div');
  sw.className = 'sw';
  sw.style.background = '#' + c.toString(16).padStart(6, '0');
  row.appendChild(sw);
  row.appendChild(document.createTextNode(t));
  legend.appendChild(row);
}

// ---------- animation ----------
const clock = new THREE.Clock();
const fanBlades = cond.userData.fan;
const wheelMesh = wheel.userData.wheel;

function tick() {
  requestAnimationFrame(tick);
  const t = clock.getElapsedTime();
  updateFlows(t);
  if (fanBlades) fanBlades.rotation.y = t * 6;
  if (wheelMesh) wheelMesh.rotation.y = t * 0.6;
  controls.update();
  renderer.render(scene, camera);
}
tick();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
