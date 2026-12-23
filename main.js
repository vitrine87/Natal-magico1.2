/* Fluxo (presente → árvore → fogos) e fogos com foguete, rastro e explosão */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const cv = $('fx'), ctx = cv.getContext('2d');
const TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W, H, opened = false, next = 7;

const h1 = document.querySelector('h1');
h1.setAttribute('aria-label', h1.textContent);
h1.innerHTML = [...h1.textContent].map((l, i) => `<span style="--i:${i}" aria-hidden="true">${l === ' ' ? '&nbsp;' : l}</span>`).join('');

const colors = [[255, 196, 90], [255, 220, 140], [255, 165, 55], [255, 245, 215]];
const sprites = new Map(colors.map(c => {
  const s = document.createElement('canvas'); s.width = s.height = 64;
  const x = s.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#fff'); g.addColorStop(.18, `rgba(${c},1)`); g.addColorStop(.4, `rgba(${c},.3)`); g.addColorStop(1, `rgba(${c},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return [c, s];
}));
const pick = () => colors[(Math.random() * colors.length) | 0];
const rockets = [], parts = [], MAX = 900;

function launch(delay) {
  if (rockets.length > 7) return;
  rockets.push({ x: W * (Math.random() < .5 ? rand(.08, .3) : rand(.7, .92)), y: H + 8, vx: rand(-30, 30), vy: -H * rand(.85, 1.1), ty: H * (W < H ? rand(.3, .46) : rand(.22, .42)), delay, c: pick(), c2: pick() });
}
function burst(x, y, cols) {
  const ks = Math.max(.6, H / 800), count = W < 768 ? 60 : 90;
  for (let i = 0; i < count && parts.length < MAX; i++) {
    const a = Math.random() * TAU, sp = (80 + 260 * Math.random() ** .6) * ks, life = rand(1.1, 2);
    parts.push({ x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life, max: life, size: rand(1.6, 2.8), c: cols[(Math.random() * cols.length) | 0], g: 140 * ks });
  }
}
function fireworks(dt) {
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    if (r.delay > 0) { r.delay -= dt; continue; }
    r.x += r.vx * dt; r.y += r.vy * dt;
    if (parts.length < MAX) parts.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: rand(-12, 12), vy: rand(10, 40), life: .35, max: .35, size: 1.6, c: colors[1], g: 0 });
    if (r.y <= r.ty) { burst(r.x, r.y, [r.c, r.c, r.c, r.c2, colors[3]]); rockets.splice(i, 1); }
  }
  const drag = Math.exp(-1.7 * dt);
  ctx.clearRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt;
    if (p.life <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
    p.px = p.x; p.py = p.y; p.vx *= drag; p.vy = p.vy * drag + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    const a = Math.min(1, p.life / p.max), s = p.size * 7 * (.4 + .6 * a);
    ctx.globalAlpha = a * .8; ctx.strokeStyle = `rgb(${p.c})`; ctx.lineWidth = Math.max(.6, p.size * a);
    ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.globalAlpha = a; ctx.drawImage(sprites.get(p.c), p.x - s / 2, p.y - s / 2, s, s);
  }
  ctx.globalAlpha = 1;
}
const salute = list => list.forEach(launch);

$('gift').addEventListener('click', () => {
  if (opened) return;
  opened = true;
  $('welcome').classList.add('hide');
  document.body.classList.add('show');
  Scene3D.show();
  if (!calm) salute([3.6, 3.9, 4.4]);
});
$('magic').addEventListener('click', () => { Scene3D.boost(); salute([0, .28, .55, .8, 1.15]); });

function resize() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', resize); resize();
let last = performance.now();
requestAnimationFrame(function loop(now) {
  const real = Math.max(0, (now - last) / 1000), dt = Math.min(.05, real); last = now;
  Scene3D.frame(Math.min(.25, real));
  if (opened && !calm && (next -= dt) < 0) { launch(0); next = rand(3, 5.5); }
  fireworks(dt);
  requestAnimationFrame(loop);
});
})();
