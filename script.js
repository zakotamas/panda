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

// Panda-etetős játék + hongbao kupon
const hb = $('.hongbao'), field = $('.field'), food = $('.food'), start = $('.start');
const msg = $('#msg'), ticket = $('#ticket'), redeem = $('.redeem'), KEY = 'pandaKupon';
let score = 0, left = 0, timer, coupon = null;

const today = () => new Date().toLocaleDateString('hu-HU');
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(coupon)); } catch {} };

function move() {
  food.style.left = Math.random() * (field.clientWidth - 64) + 'px';
  food.style.top = Math.random() * (field.clientHeight - 170) + 'px';
}

function showCoupon() {
  $('.coupon b').textContent = coupon.short;
  $('.coupon small').textContent = coupon.code;
  hb.classList.remove('locked');
  hb.classList.add('open');
  hb.setAttribute('aria-label', 'Nyitott boríték: ' + coupon.prize);
  $('.seal').textContent = '福';
  ticket.hidden = false;
  $('.code').textContent = coupon.code;
  $('.valid').textContent = `${coupon.prize}. Érvényes: ${coupon.until}-ig.`;
  redeem.disabled = coupon.used;
  redeem.textContent = coupon.used ? 'Beváltva ✓' : 'Beváltás (pincér nyomja meg)';
  $('.game').hidden = true;
}

function finish() {
  clearInterval(timer);
  food.hidden = true;
  start.hidden = false;
  start.textContent = 'Újra próbálom';
  if (score < 5) {
    msg.textContent = `${score} bambusz. A panda még éhes, legalább 5 kell!`;
    return;
  }
  const [short, prize] = score >= 15 ? ['-15%', '15% kedvezmény']
    : score >= 10 ? ['Ingyen tea', 'Ajándék jázmin tea']
    : ['Ajándék süti', 'Ajándék szerencsesüti'];
  const until = new Date(Date.now() + 14 * 864e5).toLocaleDateString('hu-HU');
  const code = 'PANDA-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  coupon = { short, prize, until, code, day: today(), ends: Date.now() + 14 * 864e5, used: false };
  save();
  msg.textContent = `${score} bambusz, a panda jóllakott! Megnyílt a boríték.`;
  showCoupon();
  const r = hb.getBoundingClientRect();
  sparks(r.left + r.width / 2, r.top + r.height / 2);
}

start.addEventListener('click', () => {
  score = 0; left = 15;
  $('#score').textContent = 0;
  $('#time').textContent = left;
  msg.textContent = '';
  start.hidden = true;
  food.hidden = false;
  move();
  timer = setInterval(() => {
    $('#time').textContent = --left;
    if (left <= 0) finish(); else if (left % 2 === 0) move();
  }, 1000);
});

food.addEventListener('click', () => {
  $('#score').textContent = ++score;
  const p = $('.field .panda');
  p.classList.add('eat');
  setTimeout(() => p.classList.remove('eat'), 150);
  move();
});

hb.addEventListener('click', () => {
  if (!coupon) msg.textContent = 'Zárva! Előbb etesd meg a pandát.';
});

// Kétlépéses beváltás, hogy véletlenül ne lehessen elhasználni
redeem.addEventListener('click', () => {
  if (!redeem.dataset.sure) {
    redeem.dataset.sure = '1';
    redeem.textContent = 'Biztos? Koppints újra';
    setTimeout(() => { delete redeem.dataset.sure; if (coupon && !coupon.used) redeem.textContent = 'Beváltás (pincér nyomja meg)'; }, 4000);
    return;
  }
  coupon.used = true;
  save();
  showCoupon();
});

// Mentett kupon visszatöltése (naponta egy játék, lejárat után újra lehet)
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s && (s.day === today() || (!s.used && s.ends > Date.now()))) { coupon = s; showCoupon(); }
} catch {}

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