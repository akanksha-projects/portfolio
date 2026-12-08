const $$ = s => document.querySelectorAll(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
if (!calm) root.classList.add('anim', 'fx');

const io = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) e.target.classList.add('show');
}), { threshold: 0.1 });
$$('.rise').forEach(el => io.observe(el));

// Hero: thousands of dots fly together to write the name
const canvas = document.getElementById('dust');
const ctx = canvas.getContext('2d');
const mouse = { x: -999, y: -999 };
let dots = [];
function build() {
  const W = canvas.width = canvas.offsetWidth, H = canvas.height = canvas.offsetHeight;
  const lines = W < 700 ? ['AKAN', 'KSHA'] : ['AKANKSHA'];
  const size = Math.min(W / (W < 700 ? 3.6 : 6.8), 210);
  ctx.font = `900 ${size}px "Archivo Black", Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  lines.forEach((t, i) => ctx.fillText(t, W / 2, H * 0.45 + (i - (lines.length - 1) / 2) * size));
  const data = ctx.getImageData(0, 0, W, H).data;
  const gap = W < 700 ? 4 : 6;
  dots = [];
  for (let y = 0; y < H; y += gap)
    for (let x = 0; x < W; x += gap)
      if (data[(y * W + x) * 4 + 3] > 128) dots.push({ tx: x, ty: y, x: calm ? x : Math.random() * W, y: calm ? y : Math.random() * H, r: gap * 0.38 });
  draw();
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ffd400';
  dots.forEach(d => {
    const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.hypot(dx, dy);
    if (dist < 90) { d.x += dx / (dist || 1) * 12; d.y += dy / (dist || 1) * 12; }
    d.x += (d.tx - d.x) * 0.06;
    d.y += (d.ty - d.y) * 0.06;
    ctx.fillRect(d.x, d.y, d.r * 2, d.r * 2);
  });
}
function loop() { if (scrollY < canvas.height) draw(); requestAnimationFrame(loop); }
document.fonts.ready.then(() => { build(); if (!calm) loop(); });
addEventListener('resize', build);
canvas.onpointermove = e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
canvas.onpointerleave = () => { mouse.x = mouse.y = -999; };

// Work: scroll flies the camera through the projects in 3D
const work = document.getElementById('work');
const cards = [...$$('.fly')];
function fly() {
  const max = root.scrollHeight - innerHeight;
  document.getElementById('progress').style.width = (scrollY / max) * 100 + '%';
  if (calm) return;
  const p = Math.min(1, Math.max(0, -work.getBoundingClientRect().top / (work.offsetHeight - innerHeight)));
  cards.forEach((c, i) => {
    const d = p * (cards.length - 1) - i;   // 0 = in front of you
    const o = d > 0 ? 1 - d * 1.8 : 1 + d * 0.45;
    const side = (i % 2 ? 1 : -1) * Math.min(1, Math.abs(d));
    c.style.transform = `translate(-50%,-50%) translate3d(${side * 28}vw,0,${d * 900}px) rotateY(${-side * 25}deg)`;
    c.style.opacity = Math.max(0, o);
    c.style.visibility = o > 0.02 ? 'visible' : 'hidden';
    c.style.zIndex = Math.round(100 + d * 10);
  });
}
addEventListener('scroll', fly);
fly();

// Spotlight follows the mouse on tiles
$$('.tile').forEach(t => t.onmousemove = e => {
  const r = t.getBoundingClientRect();
  t.style.setProperty('--mx', e.clientX - r.left + 'px');
  t.style.setProperty('--my', e.clientY - r.top + 'px');
});

// Email and Call: the link opens the app; the address or number is also copied
const toast = document.getElementById('toast');
$$('[data-copy]').forEach(a => a.addEventListener('click', () => {
  const value = a.dataset.copy;
  const say = text => {
    toast.textContent = text;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4000);
  };
  if (navigator.clipboard) navigator.clipboard.writeText(value).then(() => say('Copied: ' + value), () => say(value));
  else say(value);
}));
