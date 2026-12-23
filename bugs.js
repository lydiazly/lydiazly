// The bugs in the hero. They crawl on a canvas above the page; catch one to read about a real bug fixed in the shop.
// Each leg plants its foot, stays there while the body moves on, and steps when it is stretched too far.
// The knee comes from two-bone inverse kinematics.
{
const BUGS = [
  ['The book that kept growing', 'The canvas took its size from its box, and the box took its size from the canvas. The book grew until it filled the space.'],
  ['The missing today', 'A local variable had the same name as the function today(). The home page didn’t render at all.'],
  ['The write that never came back', 'One stuck database write blocked every write after it. Now each one gets 25 seconds.'],
  ['The microphone that gave up', 'In Safari, a moment of silence was treated as a browser that can’t listen.'],
  ['The orders that rewrote history', 'Adding one product reshuffled every past order in the demo back office. Now each order depends only on its date and number.'],
  ['The sideways portraits', 'The oval pictures on some book covers were lying on their side, turned by 90 degrees.'],
  ['The 700 insides', 'A text converter turned 700公里 (700 km) into 700公裡, with the character for “inside”.'],
];
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = document.querySelector('.hero'), cv = $('bugs'), g = cv.getContext('2d'), art = $('portrait');
const INK = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

let W = 0, H = 0, keepOut = [], small = false, bugs = [], next = 0, caught = 0, mouse = null, raf = 0, last = 0, onScreen = true;

// ---------- where they may walk: anywhere in the hero except over the words ----------
const measure = () => {
  const h = hero.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  W = h.width; H = h.height; small = W < 821;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  keepOut = [...hero.querySelectorAll('nav, .intro > *, .note')].map(e => {
    const r = e.getBoundingClientRect(), p = small ? 14 : 24;
    return { l: r.left - h.left - p, t: r.top - h.top - p, r: r.right - h.left + p, b: r.bottom - h.top + p };
  });
};
const blocked = (x, y) => x < 18 || y < 18 || x > W - 18 || y > H - 18 || keepOut.some(k => x > k.l && x < k.r && y > k.t && y < k.b);
const freeSpot = () => {
  for (let i = 0; i < 300; i++) {
    const x = rnd(24, W - 24), y = rnd(24, H - 24);
    if (!blocked(x, y) && bugs.every(b => Math.hypot(b.x - x, b.y - y) > 70)) return [x, y];
  }
  return [W - 40, H - 40];
};

// ---------- one bug ----------
const KINDS = [
  { len: 15, wide: 9, fill: 1, legs: 14, ant: 9 },             // beetle
  { len: 11, wide: 5, waist: 1, legs: 16, ant: 12 },           // ant
  { len: 12, wide: 10, spots: 1, legs: 11, ant: 6 },           // ladybird
  { len: 21, wide: 4, legs: 19, ant: 16 },                     // stick insect
];
const make = id => {
  const k = KINDS[id % KINDS.length], [x, y] = freeSpot();
  const b = { id, k, x, y, s: small ? .95 : 1.15, a: rnd(0, TAU), want: 0, v: 0, rest: 0, think: 0, fly: null, legs: [] };
  b.want = b.a;
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1, row = (i >> 1) - 1;            // row: back, middle, front
    const l = { side, hx: row * k.len * .3 + 2, hy: side * k.wide * .4, rx: row * k.legs * .75 + 2, ry: side * (k.wide * .4 + k.legs * .72), group: ((i >> 1) + (i % 2)) % 2, t: 1 };
    [l.x, l.y] = place(b, l.rx, l.ry); b.legs.push(l);
  }
  return b;
};
const place = (b, x, y) => { const c = Math.cos(b.a) * b.s, s = Math.sin(b.a) * b.s; return [b.x + x * c - y * s, b.y + x * s + y * c]; };

const walk = (b, dt) => {
  b.think -= dt;
  if (b.think < 0) { b.think = rnd(.5, 2.2); b.want = b.a + rnd(-1, 1); b.rest = Math.random() < .22 ? rnd(.4, 1.3) : 0; }
  b.rest -= dt;
  let speed = b.rest > 0 ? 0 : 34;
  if (mouse) {
    const dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy);
    if (d < 95) { b.want = Math.atan2(dy, dx); speed = 105; b.rest = 0; }
  }
  // look ahead; when the way is blocked, take the nearest open direction
  if (blocked(b.x + Math.cos(b.want) * 30, b.y + Math.sin(b.want) * 30)) {
    for (let i = 1; i <= 8; i++) {
      const p = [1, -1].map(s => b.want + s * i * Math.PI / 8).find(a => !blocked(b.x + Math.cos(a) * 34, b.y + Math.sin(a) * 34));
      if (p !== undefined) { b.want = p; break; }
    }
  }
  b.a += clamp(turnTo(b.a, b.want), -6 * dt, 6 * dt);
  b.v += (speed - b.v) * Math.min(1, dt * 8);
  const nx = b.x + Math.cos(b.a) * b.v * dt, ny = b.y + Math.sin(b.a) * b.v * dt;
  if (!blocked(nx, ny) || blocked(b.x, b.y)) { b.x = nx; b.y = ny; }
  step(b, dt);
};
const step = (b, dt) => {
  const busy = [0, 1].map(n => b.legs.some(l => l.group === n && l.t < 1)), reach = b.k.legs * .55 * b.s;
  for (const l of b.legs) {
    const lead = clamp(b.v / 100, 0, 1) * 8, [tx, ty] = place(b, l.rx + lead, l.ry), d = Math.hypot(tx - l.x, ty - l.y);
    if (d > 60) { l.x = tx; l.y = ty; l.t = 1; }
    if (l.t >= 1 && d > reach && !busy[1 - l.group]) { l.t = 0; l.fx = l.x; l.fy = l.y; }
    if (l.t < 1) { l.t = Math.min(1, l.t + dt * (b.v > 60 ? 16 : 9)); l.x = l.fx + (tx - l.fx) * l.t; l.y = l.fy + (ty - l.fy) * l.t; }
  }
};

const draw = b => {
  const { k, s } = b;
  g.strokeStyle = g.fillStyle = INK; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 1.7 * s;
  g.beginPath();
  for (const l of b.legs) {
    const [hx, hy] = place(b, l.hx, l.hy), dx = l.x - hx, dy = l.y - hy, L = k.legs * .62 * s;
    const d = Math.min(Math.hypot(dx, dy), L * 1.98), up = Math.sqrt(Math.max(0, L * L - d * d / 4)), a = Math.atan2(dy, dx);
    const bend = l.rx < 0 ? l.side : -l.side;                    // back knees point back, front knees point forward
    g.moveTo(hx, hy);
    g.lineTo(hx + Math.cos(a) * d / 2 - Math.sin(a) * up * bend * -1, hy + Math.sin(a) * d / 2 + Math.cos(a) * up * bend * -1);
    g.lineTo(l.x, l.y);
  }
  g.stroke();
  g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.scale(s, s); g.lineWidth = 1.7;
  const paper = '#eeeff7', oval = (x, y, rx, ry, full) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = full ? INK : paper; g.fill(); g.stroke(); };
  const front = k.len * .5;
  g.beginPath(); for (const q of [-1, 1]) { g.moveTo(front + 4, q); g.quadraticCurveTo(front + 4 + k.ant * .5, q * 2, front + 3 + k.ant, q * (4 + k.ant * .25)); } g.stroke();
  if (k.waist) { oval(-k.len * .55, 0, k.len * .5, k.wide * .75, 1); oval(1, 0, 4, 2.6, 1); }
  else oval(-1, 0, k.len * .62, k.wide * .62, k.fill);
  oval(front + 3, 0, 3.4, Math.min(3.6, k.wide * .6), 1);
  if (!k.waist) { g.strokeStyle = k.fill ? paper : INK; g.lineWidth = 1.2; g.beginPath(); g.moveTo(front - 1, 0); g.lineTo(-k.len * .62, 0); g.stroke(); }
  if (k.spots) { g.fillStyle = INK; for (const [x, y] of [[2, 3], [2, -3], [-4, 2.8], [-4, -2.8]]) { g.beginPath(); g.arc(x, y, 1.4, 0, TAU); g.fill(); } }
  g.restore();
};

// ---------- catching ----------
const near = (x, y, r) => { let hit = null; for (const b of bugs) { const d = Math.hypot(b.x - x, b.y - y); if (!b.fly && d < r) { r = d; hit = b; } } return hit; };
const tell = b => {
  caught++;
  const [title, text] = BUGS[b.id], all = caught === BUGS.length;
  $('bug-count').textContent = all ? 'All caught. For now.' : `${caught} of ${BUGS.length} caught`;
  $('bug-title').textContent = title; $('bug-text').textContent = text;
  $('bug-go').textContent = all ? 'Let them go' : 'Catch another for me';
  art.classList.remove('flash'); void art.offsetWidth; art.classList.add('flash');
};
const grab = b => {
  if (calm) { bugs = bugs.filter(x => x !== b); tell(b); refill(); paint(); return; }
  b.fly = { t: 0, x: b.x, y: b.y, s: b.s }; wake();
};
const flight = (b, dt) => {
  const h = hero.getBoundingClientRect(), r = art.getBoundingClientRect(), f = b.fly;
  const tx = r.left - h.left + r.width * .82, ty = r.top - h.top + r.height * .45;   // the laptop's screen
  f.t = Math.min(1, f.t + dt / .7); const e = f.t * f.t * (3 - 2 * f.t);
  b.x = f.x + (tx - f.x) * e; b.y = f.y + (ty - f.y) * e - Math.sin(Math.PI * f.t) * 70; b.s = f.s * (1 - e * .75); b.a += dt * 9;
  for (const l of b.legs) [l.x, l.y] = place(b, l.rx * .8, l.ry * .8);
  if (f.t === 1) { bugs = bugs.filter(x => x !== b); tell(b); refill(); }
};
const refill = () => { while (next < BUGS.length && bugs.length < (small ? 4 : BUGS.length)) bugs.push(make(next++)); };
const release = () => {
  bugs = []; next = caught = 0; refill();
  $('bug-count').textContent = `${BUGS.length} bugs on the loose`; $('bug-title').textContent = 'Free again';
  $('bug-text').textContent = 'Nature lover first, bug catcher second.'; $('bug-go').textContent = 'Catch one for me'; paint();
};

// ---------- the loop runs only while the hero is on screen ----------
const paint = () => { g.clearRect(0, 0, W, H); for (const b of bugs) draw(b); };
const frame = now => {
  raf = 0; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  for (const b of [...bugs]) b.fly ? flight(b, dt) : walk(b, dt);
  paint(); wake();
};
const wake = () => { if (!raf && onScreen && !calm && !document.hidden) raf = requestAnimationFrame(frame); };

let aim = null;
const at = e => { const h = hero.getBoundingClientRect(); return [e.clientX - h.left, e.clientY - h.top]; };
hero.addEventListener('pointerdown', e => { aim = e.target.closest('a, button') ? null : near(...at(e), e.pointerType === 'mouse' ? 30 : 46); });
hero.addEventListener('mousedown', e => { if (aim) e.preventDefault(); });   // no text selection while hunting
hero.addEventListener('click', () => { if (aim && bugs.includes(aim) && !aim.fly) grab(aim); aim = null; });
hero.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const [x, y] = at(e); mouse = { x, y }; hero.style.cursor = near(x, y, 30) ? 'pointer' : '';
});
hero.addEventListener('pointerleave', () => { mouse = null; hero.style.cursor = ''; });
$('bug-go').addEventListener('click', () => { if (caught === BUGS.length) return release(); const b = bugs.find(x => !x.fly); if (b) grab(b); });
document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); });
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; last = performance.now(); wake(); }).observe(hero);
new ResizeObserver(() => { measure(); for (const b of bugs) if (!b.fly && blocked(b.x, b.y)) { [b.x, b.y] = freeSpot(); for (const l of b.legs) [l.x, l.y] = place(b, l.rx, l.ry); } paint(); }).observe(hero);

$('bug-count').textContent = `${BUGS.length} bugs on the loose`;
measure(); refill(); paint(); wake();
}
