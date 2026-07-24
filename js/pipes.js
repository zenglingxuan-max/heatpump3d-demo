// Pipe network: colored tubes with animated flow dashes along curves.
import * as THREE from 'three';

export const FLOW_COLORS = {
  compressedAir: 0xd92626, // 120℃ 压缩空气
  hotWater: 0xe0486e,      // 70℃ 热水
  returnWater: 0x3d6fd8,   // 63℃ 回水
  refrigerant: 0x27c46a,   // 冷媒 R1233zd(E) 125℃
  hotAir: 0xd845c4,        // 60℃ 热风
  freshAir: 0x4a86e8,      // 35℃ 新风
  superAir: 0xff5a1f,      // 120→145℃ 高温热风
};

const _flowMats = [];

function flowMaterial(colorHex, speed = 1.0) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uTime: { value: 0 },
      uSpeed: { value: speed },
    },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor;
      uniform float uTime;
      uniform float uSpeed;
      varying vec2 vUv;
      void main() {
        // base translucent pipe glow
        float base = 0.28;
        // moving dashes along tube length (uv.x)
        float p = fract(vUv.x * 14.0 - uTime * uSpeed);
        float dash = smoothstep(0.0, 0.18, p) * smoothstep(0.55, 0.30, p);
        float a = base + dash * 0.85;
        vec3 col = uColor * (0.75 + dash * 0.9);
        gl_FragColor = vec4(col, a);
      }`,
  });
  _flowMats.push(mat);
  return mat;
}

export function updateFlows(t) {
  for (const m of _flowMats) m.uniforms.uTime.value = t;
}

// Build one pipe run from waypoints (Vector3[]); returns a Group.
export function makePipe(points, colorHex, { radius = 0.09, speed = 1.0, dashed = true } = {}) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.08);
  const len = curve.getLength();
  const segs = Math.max(24, Math.floor(len * 14));
  const geo = new THREE.TubeGeometry(curve, segs, radius, 12, false);

  const g = new THREE.Group();
  // solid under-pipe for body
  const solid = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex).multiplyScalar(0.55),
      roughness: 0.5, metalness: 0.35,
    })
  );
  g.add(solid);
  // animated overlay
  if (dashed) {
    const flow = new THREE.Mesh(geo.clone(), flowMaterial(colorHex, speed));
    flow.scale.setScalar(1.06);
    flow.renderOrder = 5;
    g.add(flow);
  }

  // arrow head at the end, oriented along tangent
  const end = curve.getPointAt(1);
  const tan = curve.getTangentAt(1).normalize();
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 2.6, radius * 7, 14),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.2, emissive: new THREE.Color(colorHex).multiplyScalar(0.35) })
  );
  cone.position.copy(end).addScaledVector(tan, radius * 3.2);
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
  g.add(cone);
  return g;
}

// Elbow helper: pipe that goes horizontally from A then turns (smooth via curve)
export function pipeFromTo(a, b, colorHex, opts = {}) {
  const pts = [a.clone()];
  const midA = a.clone().lerp(b, 0.35);
  const midB = a.clone().lerp(b, 0.65);
  if (opts.viaY !== undefined) { midA.y = opts.viaY; midB.y = opts.viaY; }
  if (opts.via) pts.push(...opts.via.map(v => v.clone()));
  else pts.push(midA, midB);
  pts.push(b.clone());
  return makePipe(pts, colorHex, opts);
}
