const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

// Mobil menü
const burger = $('.burger'), nav = $('.nav');
burger.addEventListener('click', () => {
  const on = nav.classList.toggle('show');
  burger.setAttribute('aria-expanded', on);
});
$$('.nav a').forEach(a => a.addEventListener('click', () => nav.classList.remove('show')));

// Szikra effekt (menüpontok, gombok)
function sparks(x, y) {
  const colors = ['#ffd24a', '#ff7a3d', '#fff'];
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('i');
    const a = (Math.PI * 2 * i) / 14, d = 24 + Math.random() * 30;
    s.className = 'sp';
    s.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % 3]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px`;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 700);
  }
}
$$('.spark').forEach(el => el.addEventListener('click', e => sparks(e.clientX, e.clientY)));

// Kategória "megnyíló étel"
$$('.cat').forEach(c => c.addEventListener('click', () => c.classList.toggle('open')));

// Hongbao
const hb = $('.hongbao');
hb.addEventListener('click', e => {
  hb.classList.toggle('open');
  if (hb.classList.contains('open')) sparks(e.clientX, e.clientY);
});

// Pálcika hover érintőképernyőn: koppintásra
$$('.dish').forEach(d => d.addEventListener('touchstart', () => {
  d.classList.add('pinch');
  setTimeout(() => d.classList.remove('pinch'), 1400);
}, { passive: true }));

// Fűszerszórás görgetésre
const layer = $('#spice-layer');
const items = ['🌶️', '⚪', '🌶️', '⚫'];
let lastY = scrollY, lastT = 0;
addEventListener('scroll', () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const now = Date.now();
  if (now - lastT < 180 || Math.abs(scrollY - lastY) < 30) return;
  lastT = now; lastY = scrollY;
  const el = document.createElement('span');
  const chili = Math.random() > .5;
  el.className = 'spice';
  el.textContent = chili ? '🌶️' : '●';
  el.style.cssText = `left:${Math.random() * 100}%;font-size:${chili ? 16 : 8}px;color:${Math.random() > .5 ? '#f3e5c0' : '#444'};` +
    `animation-duration:${4 + Math.random() * 3}s;--dx:${(Math.random() - .5) * 120}px;--rot:${Math.random() * 540}deg`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 7500);
  if (layer.children.length > 25) layer.firstChild.remove();
}, { passive: true });