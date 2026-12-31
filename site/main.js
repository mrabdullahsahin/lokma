const cfg = JSON.parse(document.getElementById('cfg').textContent);
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const nf = new Intl.NumberFormat(cfg.loc, { maximumFractionDigits: 1 });
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);

// ---------- dil ----------
{
  const lang = document.querySelector('.lang');
  addEventListener('pointerdown', e => { if (!lang.contains(e.target)) lang.open = false; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && lang.open) { lang.open = false; lang.firstElementChild.focus(); } });

  // tarayıcı başka bir dil istiyorsa yönlendirmeden öner
  const store = { get: () => { try { return localStorage.lokmaLang; } catch { return 1; } }, set: () => { try { localStorage.lokmaLang = 1; } catch { } } };
  const mine = document.documentElement.lang;
  const want = navigator.languages.map(l => l.slice(0, 2)).find(l => l === mine || cfg.suggest[l]);
  if (want && want !== mine && !store.get()) {
    const bar = $('suggest'), a = bar.querySelector('a');
    [a.href, a.textContent] = cfg.suggest[want];
    a.lang = a.hreflang = want; bar.lang = want; bar.dir = want === 'ar' ? 'rtl' : 'ltr'; bar.hidden = false;
    a.onclick = store.set;
    bar.querySelector('button').onclick = () => { store.set(); bar.hidden = true; };
  }
  lang.querySelectorAll('a').forEach(a => a.addEventListener('click', store.set));
}

// ---------- tabak: her lokma 1 KB, iki ısırıkta biter; ısırık bir bayt gibi piksel piksel ----------
{
  const plate = $('plate'), count = $('count'), done = $('done'), balls = [...plate.querySelectorAll('.ball')];
  const CELL = 14, SIZE = 440, px = SIZE / CELL;
  let dough, left = balls.length * 2;
  const loadDough = () => dough ??= new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = cfg.img + 'ic.webp'; });
  plate.addEventListener('pointerenter', loadDough, { once: true });

  const cut = (g, bx, by, r) => {
    g.globalCompositeOperation = 'destination-out';
    for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++)
      if (Math.hypot(x + .5 - bx, y + .5 - by) < r) g.fillRect(Math.floor(x * px), Math.floor(y * px), Math.ceil(px) + 1, Math.ceil(px) + 1);
    g.globalCompositeOperation = 'source-over';
  };
  const layer = () => { const c = document.createElement('canvas'); c.width = c.height = SIZE; return c; };

  async function bite(ball, e) {
    const n = ball.bites = (ball.bites ?? 0) + 1;
    if (n > 2) return;
    left--;
    // ısırık, tıklanan kenardan gelir
    const box = ball.getBoundingClientRect(), key = !e.clientX;
    let a = key ? -.8 : Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2);
    crumbs(ball, n === 1 ? 5 : 8, a);
    navigator.vibrate?.(8);
    if (n === 1) {
      const img = ball.querySelector('img'), rot = parseFloat(getComputedStyle(ball).getPropertyValue('--r')) * Math.PI / 180;
      a -= rot;
      const bx = CELL / 2 + Math.cos(a) * 5.600, by = CELL / 2 + Math.sin(a) * 5.600;
      const inner = await loadDough(), out = layer(), g = out.getContext('2d'), top = layer(), t = top.getContext('2d');
      g.drawImage(inner, SIZE * .02, SIZE * .02, SIZE * .96, SIZE * .96); cut(g, bx, by, 4.300);
      t.drawImage(img, 0, 0, SIZE, SIZE); cut(t, bx, by, 5.700);
      g.drawImage(top, 0, 0);
      img.replaceWith(out);
    } else {
      const next = balls[(balls.indexOf(ball) + 1) % balls.length];
      const focus = document.activeElement === ball && key;
      ball.classList.add('gone');
      if (focus) (balls.find(b => !b.classList.contains('gone')) ?? next).focus();
    }
    count.textContent = left ? fill(cfg.left, { n: nf.format(left / 2) }) : '';
    if (!left) { done.hidden = false; if (key) $('again').focus(); }
  }
  function crumbs(ball, n, a) {
    if (calm.matches) return;
    const cx = parseFloat(ball.style.left), cy = parseFloat(ball.style.top), w = plate.offsetWidth;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'), b = a + (Math.random() - .5) * (n > 5 ? 6.200 : 1.600), d = w * (.1 + Math.random() * .13);
      s.className = 'crumb'; s.style.cssText = `left:${cx + Math.cos(a) * 9}%;top:${cy + Math.sin(a) * 9}%;background:${['#d5842a', '#fbdc90', '#a9520f'][i % 3]}`;
      plate.append(s);
      s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(b) * d}px,${Math.sin(b) * d}px)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(b) * d * 1.050}px,${Math.sin(b) * d + w * .05}px) scale(.6)`, opacity: 0 }],
        { duration: 520 + Math.random() * 260, easing: 'cubic-bezier(.23,1,.32,1)' }).onfinish = () => s.remove();
    }
  }
  balls.forEach(b => {
    b.pic = b.querySelector('img');
    b.addEventListener('click', e => bite(b, e));
  });
  $('again').onclick = () => {
    left = balls.length * 2; done.hidden = true; count.textContent = cfg.hint;
    balls.forEach(b => { b.bites = 0; b.lastElementChild.replaceWith(b.pic); b.classList.remove('gone'); b.style.animation = 'none'; b.offsetWidth; b.style.animation = ''; });
    balls[0].focus({ preventScroll: true });
  };
}

// ---------- vitrin: oyunun kendisi, yaklaşınca yüklenir ----------
{
  const f = document.querySelector('.live iframe');
  if (!calm.matches && !navigator.connection?.saveData) new IntersectionObserver((e, o) => {
    if (!e[0].isIntersecting) return;
    o.disconnect();
    f.onload = () => setTimeout(() => { f.classList.add('on'); f.previousElementSibling.style.opacity = 0; }, 250);
    f.src = f.dataset.src;
  }, { rootMargin: '500px' }).observe(f.parentElement);
}

// ---------- bayt tabağı: paketteki her bayt bir nokta ----------
{
  const c = $('dots'), g = c.getContext('2d'), read = $('read'), LIMIT = 13312, SKIN = '#3a0f2b', BG = '#f7ad27';
  let data, cols, rows, s, D, eaten = new Float32Array(LIMIT), live = new Set, raf = 0, last = 0, idle;
  const dot = i => {
    const x = i % cols, y = Math.floor(i / cols), k = 1 - eaten[i];
    g.fillStyle = BG; g.fillRect(x * s, y * s, s, s);
    if (k <= .02) return;
    const cx = (x + .5) * s, cy = (y + .5) * s;
    g.beginPath();
    if (i < data.length) { g.arc(cx, cy, s * (.09 + .4 * Math.sqrt(data[i] / 255)) * k, 0, 7); g.fillStyle = SKIN; g.fill(); }
    else { g.arc(cx, cy, s * .3 * k, 0, 7); g.strokeStyle = SKIN; g.lineWidth = Math.max(1, s * .09); g.stroke(); }
  };
  const size = () => {
    if (!data) return;
    const w = c.clientWidth; D = Math.min(2, devicePixelRatio || 1);
    cols = w > 1000 ? 208 : w > 600 ? 128 : 104; rows = LIMIT / cols; s = w * D / cols;
    c.width = Math.round(w * D); c.height = Math.round(s * rows);
    for (let i = 0; i < LIMIT; i++) dot(i);
  };
  const step = t => {
    const dt = Math.min(.05, (t - last) / 1e3); last = t;
    for (const i of live) { eaten[i] -= dt * .8; if (eaten[i] <= 0) { eaten[i] = 0; live.delete(i); } if (eaten[i] < 1) dot(i); }
    raf = live.size ? requestAnimationFrame(step) : 0;
  };
  // ısırık da piksel: 8 noktalık bir daire
  const nibble = e => {
    if (!data) return;
    const b = c.getBoundingClientRect(), u = b.width / cols, x = Math.floor((e.clientX - b.left) / u), y = Math.floor((e.clientY - b.top) / u), R = cols > 200 ? 5 : 6;
    for (let j = -R; j <= R; j++) for (let k = -R; k <= R; k++) {
      const X = x + k, Y = y + j; if (X < 0 || Y < 0 || X >= cols || Y >= rows || Math.hypot(k, j) > R) continue;
      const i = X + Y * cols; eaten[i] = calm.matches ? 0 : 1.500 - Math.hypot(k, j) / R * .3; live.add(i); dot(i);
    }
    const i = x + y * cols;
    if (i >= 0 && i < data.length) read.textContent = fill(cfg.read, { i: nf.format(i + 1), hex: '\u2068' + data[i].toString(16).toUpperCase().padStart(2, '0') + '\u2069' });
    clearTimeout(idle); idle = setTimeout(() => read.textContent = cfg.biteHint, 2500);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
  };
  c.addEventListener('pointermove', nibble);
  c.addEventListener('pointerdown', nibble);
  c.style.aspectRatio = innerWidth > 1000 ? 208 / 64 : innerWidth > 600 ? 128 / 104 : 104 / 128;
  new IntersectionObserver(async (e, o) => {
    if (!e[0].isIntersecting) return;
    o.disconnect();
    data = new Uint8Array(await (await fetch(cfg.zip)).arrayBuffer());
    c.style.aspectRatio = ''; size();
    let w = c.clientWidth;
    new ResizeObserver(() => { if (c.clientWidth !== w) { w = c.clientWidth; size(); } }).observe(c);
  }, { rootMargin: '600px' }).observe(c);
}
