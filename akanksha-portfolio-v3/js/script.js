const $$ = s => document.querySelectorAll(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!calm) document.documentElement.classList.add('anim');

const io = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('show');
  io.unobserve(e.target);
}), { threshold: 0.1 });
$$('.reveal').forEach(el => io.observe(el));

// Counters
$$('[data-count]').forEach(el => {
  let n = 0;
  el.textContent = 0;
  const t = setInterval(() => { el.textContent = ++n; if (n >= +el.dataset.count) clearInterval(t); }, 180);
});

// Typing effect
const words = ['WordPress websites', 'WooCommerce stores', 'Angular frontends', 'Next.js apps', 'email newsletters'];
const out = document.getElementById('typed');
let w = 0, i = words[0].length, back = true;
function type() {
  i += back ? -1 : 1;
  out.textContent = words[w].slice(0, i);
  let wait = back ? 40 : 80;
  if (!back && i === words[w].length) { back = true; wait = 1500; }
  else if (back && i === 0) { back = false; w = (w + 1) % words.length; }
  setTimeout(type, wait);
}
if (!calm) setTimeout(type, 2000);

addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.getElementById('progress').style.width = (scrollY / max) * 100 + '%';
  let current = '';
  $$('section').forEach(s => { if (scrollY >= s.offsetTop - 200) current = s.id; });
  $$('.nav-link').forEach(a => a.classList.toggle('on', a.hash === '#' + current));
});

$$('.nav-link').forEach(a => a.addEventListener('click', () => document.getElementById('menu').classList.remove('show')));

// Scroll story: gather, break, rebuild
if (!calm) {
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = v => 1 - Math.pow(1 - v, 3);
  // Fixed "random" scatter position for each piece
  const rand = (i, k) => (((Math.sin(i * 91.7 + k * 47.3) * 43758.5) % 1 + 1) % 1) - 0.5;
  const scatter = (el, i, amount, w, h) => {
    el.style.transform = `translate(${rand(i, 1) * w * amount}px, ${rand(i, 2) * h * amount}px) rotate(${rand(i, 3) * 540 * amount}deg)`;
  };

  // Cut each project screenshot into 24 tiles
  const shots = [...$$('.frame img')].map(img => {
    const box = document.createElement('div');
    box.className = 'shot';
    img.before(box);
    box.append(img);
    img.loading = 'eager';
    for (let n = 0; n < 24; n++) {
      const t = document.createElement('i');
      const x = n % 6, y = Math.floor(n / 6);
      t.style.cssText = `left:${x * 100 / 6}%;top:${y * 25}%;background-image:url("${img.getAttribute('src')}");background-position:${x * 20}% ${y * 100 / 3}%`;
      box.append(t);
    }
    return box;
  });

  const scene = document.querySelector('.scene');
  const bits = $$('.bit'), cards = $$('.card-bit');
  const about = document.querySelector('.about'), grid = document.querySelector('.grid');
  const nameBox = document.querySelector('.name'), hint = document.querySelector('.hint');
  let now = 0;

  function frame() {
    const target = clamp(scrollY / (scene.offsetHeight - innerHeight));
    now += (target - now) * 0.12;
    const gather = ease(clamp(now / 0.3));
    const burst = ease(clamp((now - 0.5) / 0.2));
    const build = ease(clamp((now - 0.6) / 0.3));

    bits.forEach((b, i) => {
      scatter(b, i, burst ? burst * 1.8 : 1 - gather, innerWidth, innerHeight);
      b.style.opacity = 1 - burst;
    });
    about.style.opacity = clamp((now - 0.25) / 0.1) * (1 - burst);
    nameBox.style.visibility = burst > 0.98 ? 'hidden' : 'visible';
    grid.style.visibility = build > 0.01 ? 'visible' : 'hidden';
    cards.forEach((c, i) => {
      scatter(c, i + 20, (1 - build) * 1.5, innerWidth, innerHeight);
      c.style.opacity = build;
    });
    hint.style.opacity = now < 0.1 ? 1 : 0;

    shots.forEach(box => {
      const r = box.getBoundingClientRect();
      if (r.top > innerHeight || r.bottom < 0) return;
      const p = ease(clamp((innerHeight - r.top) / (innerHeight * 0.7)));
      box.classList.toggle('done', p > 0.995);
      box.querySelectorAll('i').forEach((t, i) => scatter(t, i, 1 - p, 500, 400));
    });
    requestAnimationFrame(frame);
  }
  frame();
}
