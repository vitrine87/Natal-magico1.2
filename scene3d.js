/* Cena 3D: céu com aurora, floresta nevada, árvore, estrela, solo e neve */
const Scene3D = (() => {
'use strict';
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('scene'), antialias: true });
const ratio = Math.min(devicePixelRatio || 1, 1.5);
renderer.setPixelRatio(ratio);
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x081737, .017);
const camera = new THREE.PerspectiveCamera(40, 1, .1, 200);
const mobile = Math.min(innerWidth, innerHeight) < 600;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = (a = 1, b = 0) => b + Math.random() * (a - b);
const clamp = v => Math.max(0, Math.min(1, v));
const back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;

function texture(size, paint) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  paint(c.getContext('2d')); return new THREE.CanvasTexture(c);
}
const glowTex = texture(64, g => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, '#fff'); r.addColorStop(.15, '#ffffffdd'); r.addColorStop(.45, '#ffffff30'); r.addColorStop(1, '#fff0');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
});
/* ramo de pinheiro desenhado agulha por agulha */
const sprig = snowy => texture(128, g => {
  g.lineCap = 'round';
  for (let i = 0; i < 360; i++) {
    const x = R(110, 4), w = (1 - x / 128) * 30 + 5, y = 64 + R(w, -w) * .5, a = R(1.1, -1.1), l = R(20, 9);
    g.strokeStyle = `hsl(${R(145, 110)},${R(75, 45)}%,${R(snowy ? 22 : 26, 7)}%)`; g.lineWidth = R(2.8, 1.3);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  if (snowy) for (let i = 0; i < 90; i++) {
    const x = R(105, 8); g.fillStyle = '#a4bfec'; g.beginPath(); g.arc(x, 58 - R(14) * (1 - x / 128), R(3.4, 1), 0, 7); g.fill();
  }
});

const leafGeo = new THREE.PlaneGeometry(1, .72).translate(.5, 0, 0);
function foliage(count, snowy) {
  const m = new THREE.InstancedMesh(leafGeo, new THREE.MeshLambertMaterial({ map: sprig(snowy), alphaTest: .4, side: THREE.DoubleSide, emissive: snowy ? 0x050a14 : 0x020a05 }), count);
  m.frustumCulled = false; scene.add(m); return m;
}
const o = new THREE.Object3D(); o.rotation.order = 'YZX';
function pine(mesh, start, cx, cz, h, rad, n) {
  for (let i = 0; i < n; i++) { /* ordem de baixo para cima: permite "brotar" */
    const t = 1 - Math.sqrt(1 - i / n * .995), r = rad * Math.pow(1 - t, .95) * (.8 + .2 * ((t * 9) % 1)) + .08;
    const s = .03 * h + r * R(.44, .3), a = R(6.283), d = Math.max(0, r - s * .85) * Math.pow(Math.random(), .3);
    o.position.set(cx + Math.cos(a) * d, h * .08 + t * h * .9 + R(.1, -.1), cz - Math.sin(a) * d);
    o.rotation.set(R(1.1, -1.1) - 1.1, a, -R(.75, .25)); o.scale.set(s, s, 1); o.updateMatrix();
    mesh.setMatrixAt(start + i, o.matrix);
  }
}

/* floresta */
const side = innerHeight > innerWidth ? .47 : 1, lit = [];
const woods = [[-9.4, -.5, 6.6, 2.1, 750], [9.4, -1, 6, 2, 700], [-7.6, -3.5, 3.8, 1.4, 320], [7.5, -4, 3.6, 1.3, 320]].map(([x, z, ...w]) => [x * side, z - (1 - side) * 7, ...w]);
woods.forEach(([x, z, h, rad]) => { for (let i = 0; i < 34; i++) { const t = R(.7, .04), a = R(6.283), r = rad * (1 - t) * .9; lit.push(x + Math.cos(a) * r, h * .08 + t * h * .9, z - Math.sin(a) * r); } });
for (let i = 0; i < 56; i++) {
  const a = i / 55 * Math.PI, d = R(24, 15), h = R(4.8, 2.4);
  woods.push([Math.cos(a) * d * 1.25, -Math.sin(a) * d, h, h * .3, mobile ? 60 : 100]);
}
const forest = foliage(woods.reduce((n, w) => n + w[4], 0), true);
woods.reduce((start, w) => (pine(forest, start, ...w), start + w[4]), 0);

/* árvore central */
const N = mobile ? 2200 : 3000, needles = foliage(N, false);
pine(needles, 0, 0, 0, 6.1, 2.55, N);
const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.18, .26, 1, 10), new THREE.MeshLambertMaterial({ color: 0x3a2413 }));
trunk.position.y = .4; scene.add(trunk);
const radius = t => 2.55 * Math.pow(1 - t, .95) + .1, height = t => .55 + t * 5.4;

const B = 64, baubles = new THREE.InstancedMesh(new THREE.SphereGeometry(.1, 18, 14), new THREE.MeshPhongMaterial({ shininess: 130, specular: 0xffffff, emissive: 0x2b1d05 }), B);
const tones = [0xf2b33d, 0xffd978, 0xeef3ff].map(c => new THREE.Color(c));
for (let i = 0; i < B; i++) {
  const t = .04 + i / B * .86, a = i * 2.39996, r = radius(t) * .92;
  o.position.set(Math.cos(a) * r, height(t), Math.sin(a) * r); o.rotation.set(0, 0, 0); o.scale.setScalar(R(1.25, .7) * (1 - t * .35)); o.updateMatrix();
  baubles.setMatrixAt(i, o.matrix); baubles.setColorAt(i, tones[i % 3]);
}
baubles.frustumCulled = false; scene.add(baubles);

/* pontos luminosos: luzes, estrelas e neve */
const U = { time: { value: 0 }, grow: { value: 0 }, boost: { value: 0 }, px: { value: 1 }, map: { value: glowTex } };
function points(pos, color, size, fall = 0, reveal = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('seed', new THREE.Float32BufferAttribute(Array.from({ length: pos.length / 3 }, Math.random), 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, color: { value: new THREE.Color(color) }, size: { value: size }, fall: { value: fall }, reveal: { value: reveal } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float seed; uniform float time,grow,boost,px,size,fall,reveal; varying float a;
      void main(){ vec3 p=position;
        if(fall>0.){p.y=mod(p.y-time*fall*(.5+seed),12.);p.x+=sin(time*.6+seed*30.)*.3;}
        float show=reveal>0.?step(p.y,grow):1.; float run=reveal*boost*pow(max(0.,sin(p.y*3.-time*9.)),8.);
        a=.72+.28*sin(time*2.4+seed*40.); vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_PointSize=size*px*show*(.6+.7*seed)*(1.+run*.9+reveal*boost*.15)/-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 color; varying float a; void main(){ gl_FragColor=texture2D(map,gl_PointCoord)*vec4(color,a); }`
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p);
}
const spiral = [], extra = [], sky = [], flakes = [];
for (let i = 0; i < 640; i++) {
  const t = i / 640 * .95, a = t * Math.PI * 6 + (i % 2) * Math.PI, r = radius(t) * 1.06;
  spiral.push(Math.cos(a) * r, height(t) + R(.04, -.04), Math.sin(a) * r);
}
for (let i = 0; i < 420; i++) { const t = 1 - Math.sqrt(R()), a = R(6.283), r = radius(t) * R(1.02, .8); extra.push(Math.cos(a) * r, height(t), Math.sin(a) * r); }
for (let i = 0; i < 1100; i++) { const a = R(6.283), y = R(.7, .02), k = Math.sqrt(1 - y * y) * 80; sky.push(Math.cos(a) * k, y * 80, Math.sin(a) * k); }
for (let i = 0; i < (mobile ? 350 : 750); i++) flakes.push(R(15, -15), R(12), R(9, -9));
points(spiral, 0xffa42a, .19, 0, 1); points(extra, 0xffcc5e, .11, 0, 1);
points(lit, 0xffb648, .22); points(sky, 0xcfe0ff, .5); points(flakes, 0xbcd4ff, .09, .55);

/* céu com aurora */
scene.add(new THREE.Mesh(new THREE.SphereGeometry(90, 40, 24), new THREE.ShaderMaterial({
  uniforms: { time: U.time }, side: THREE.BackSide, depthWrite: false,
  vertexShader: `varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float time; varying vec3 d; void main(){
    vec3 c=mix(vec3(.045,.13,.27),vec3(.008,.018,.065),smoothstep(-.02,.4,d.y)); float az=atan(d.x,-d.z);
    for(int i=0;i<3;i++){ float f=float(i);
      float y=d.y-(.07+.055*f+.08*sin(az*(3.+f)+time*.08+f*2.));
      float curtain=smoothstep(-.025,.02,y)*exp(-max(y,0.)*(12.-f*2.));
      float ray=.6+.4*sin(az*(42.+f*9.)+sin(az*8.+time*.25)*4.+time*.3);
      c+=mix(vec3(.04,.55,.4),vec3(.07,.28,.6),f*.5)*curtain*ray*smoothstep(-.3,.8,sin(az*4.3+f*2.1+time*.05))*.6; }
    gl_FragColor=vec4(c,1.); }`
})));

/* solo nevado e reflexo */
const floor = new THREE.PlaneGeometry(140, 90, 140, 90).rotateX(-Math.PI / 2), fp = floor.attributes.position;
for (let i = 0; i < fp.count; i++) {
  const x = fp.getX(i), z = fp.getZ(i);
  fp.setY(i, (Math.sin(x * .45) * Math.cos(z * .5) * .3 + Math.sin(x * 1.3 + z) * .05) * clamp((Math.hypot(x, z) - 2.5) / 4));
}
floor.computeVertexNormals();
scene.add(new THREE.Mesh(floor, new THREE.MeshStandardMaterial({ color: 0x33477f, roughness: .5, metalness: .15 })));
const shine = [[0, .6, 8, 5]];
for (let i = 0; i < 12; i++) shine.push([R(2.6, -2.6), R(5, 2.5), .18, R(3.5, 1.5)]);
const shines = shine.map(([x, z, w, l]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xffa728, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.position.set(x, .06, z); scene.add(m); return m;
});

/* estrela */
const shape = new THREE.Shape();
for (let i = 0; i < 16; i++) {
  const a = i / 16 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? .13 : i % 4 ? .28 : .55;
  shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
}
const star = new THREE.Group();
star.add(new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: .08, bevelEnabled: true, bevelSize: .02, bevelThickness: .03, bevelSegments: 1 }), new THREE.MeshBasicMaterial({ color: 0xffe59a, fog: false })));
[[2.6, 2.6, .8], [.14, 3.4, 1], [3, .1, 1]].forEach(([w, h, a]) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffc24d, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.set(w, h, 1); star.add(s);
});
star.position.y = 6.15; scene.add(star);

scene.add(new THREE.HemisphereLight(0x5f7fd0, 0x0c1430, .6));
const moon = new THREE.DirectionalLight(0x93b6ff, .75); moon.position.set(-6, 10, 6); scene.add(moon);
const front = new THREE.DirectionalLight(0xffd9a0, .22); front.position.set(2, 4, 10); scene.add(front);
const lamps = [[1.8, 2.8], [4.3, 1.9]].map(([y, z]) => { const l = new THREE.PointLight(0xffac38, .6, 7); l.position.set(0, y, z); scene.add(l); return l; });

/* câmera: arrastar para girar */
let T = 0, t0 = null, boost = 0, yaw = 0, vel = 0, drag = null, dist = 16;
const el = renderer.domElement;
el.addEventListener('pointerdown', e => { drag = e.clientX; el.setPointerCapture(e.pointerId); });
el.addEventListener('pointermove', e => { if (drag === null) return; vel = (e.clientX - drag) * -.004; yaw += vel; drag = e.clientX; });
el.addEventListener('pointerup', () => drag = null);
el.addEventListener('pointercancel', () => drag = null);

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  dist = Math.max(15.8, 6.1 / (camera.aspect * .728));
  U.px.value = innerHeight * ratio / .728;
}
addEventListener('resize', resize); resize();

function frame(dt) {
  T += dt; U.time.value = calm ? 0 : T;
  boost = Math.max(0, boost - dt / 4.5); U.boost.value = boost;
  const since = t0 === null ? 0 : (performance.now() - t0) / 1000;
  const k = t0 === null ? 0 : calm ? 1 : clamp((since - .3) / 3.4), e = 1 - (1 - k) ** 2;
  needles.count = Math.floor(N * e); baubles.count = Math.floor(B * e);
  U.grow.value = k ? .5 + e * 6 : 0;
  star.scale.setScalar(t0 === null ? 0 : (calm ? 1 : Math.max(0, back(clamp((since - 3.2) / .9)))) * (1 + boost * .3));
  lamps.forEach(l => l.intensity = e * (.55 + boost * .6));
  shines.forEach((m, i) => m.material.opacity = e * ((i ? .2 : .16) + .08 * Math.sin(T * 2 + i) + boost * .1));
  if (!drag) { yaw += vel; vel *= .92; }
  yaw = Math.max(-.55, Math.min(.55, yaw));
  const a = yaw + (calm ? 0 : Math.sin(T * .12) * .09);
  const zoom = 1 + (1 - clamp(k * 1.2)) * .25; /* aproximação na entrada */
  camera.position.set(Math.sin(a) * dist * zoom, 1.2, Math.cos(a) * dist * zoom);
  camera.lookAt(0, 4.1, 0);
  renderer.render(scene, camera);
}

return { frame, show() { t0 = performance.now(); }, boost() { boost = 1; } };
})();
