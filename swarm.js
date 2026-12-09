// Swarm-style rebuild: page starts blank, colourful cursors draw each piece back in.
(() => {
  const root = document.documentElement, $ = s => document.querySelector(s);
  const NAMES = ['Ava', 'Kai', 'Mira', 'Noor', 'Zed'], COLS = ['#ff5d8f', '#2dd4bf', '#ffc857', '#8b7bff', '#5ec2ff'];
  const SEL = 'main h1,main h2,main h3,main p,main .box,main .project-card,main img,main .skill-tab,main #orb,main a.inline-block,main a.border-2,main a[aria-label]';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let speed = 1, run = 0, tour = false, started = false;

  const st = document.createElement('style');
  st.textContent = `.sw-hide{opacity:0!important}.sw-bg{transition:opacity .8s}
  .sw-cur{position:absolute;left:0;top:0;z-index:9999;pointer-events:none;transition:opacity .5s}
  .sw-cur svg{display:block;filter:drop-shadow(0 2px 3px #0009)}
  .sw-cur b{position:absolute;left:14px;top:16px;font:600 11px Inter,sans-serif;color:#111;padding:2px 7px;border-radius:99px}
  .sw-box{position:absolute;z-index:9998;pointer-events:none;border:2px dashed;width:0;height:0;transition:width .5s,height .5s}
  #sw-bar{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:10000;display:flex;gap:4px;padding:6px;border-radius:99px;background:#0f172aee;border:1px solid #475569}
  #sw-bar button{color:#e2e8f0;font:600 13px Inter,sans-serif;padding:6px 12px;border-radius:99px}
  #sw-bar button.on{background:#e8c66a;color:#111}`;
  document.head.appendChild(st);

  const bg = ['header', '#tubes-canvas', '#peaks'].map($).filter(Boolean);
  bg.forEach(e => e.classList.add('sw-bg', 'sw-hide'));
  root.classList.remove('sw-prep');

  const layer = document.body.appendChild(document.createElement('div'));
  const pieces = () => [...document.querySelectorAll(SEL)].filter(e => { const c = e.closest('.project-card,.skill-card'); return !c || c === e; });
  pieces().forEach(e => e.classList.add('sw-hide'));

  const live = () => {
    run++; tour = false; layer.innerHTML = '';
    document.querySelectorAll('.sw-hide').forEach(e => e.classList.remove('sw-hide'));
    sync();
  };

  function reveal(e) {
    e.classList.remove('sw-hide');
    const text = /^(H[1-3]|P)$/.test(e.tagName);
    e.animate(text
      ? [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }]
      : [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }],
      { duration: (text ? Math.min(1200, 300 + e.textContent.length * 8) : 450) / speed, easing: 'ease-out' });
  }

  async function move(cur, x, y, ms) {
    cur.style.transition = `transform ${ms / speed}ms cubic-bezier(.5,0,.2,1)`;
    cur.style.transform = `translate(${x}px,${y}px)`;
    await sleep(ms / speed);
  }

  async function build(cur, i, e, id) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) return e.classList.remove('sw-hide');
    const x = r.left + scrollX, y = r.top + scrollY;
    await move(cur, x - 4, y - 4, 450 + Math.random() * 450);
    if (run !== id) return;
    const box = layer.appendChild(document.createElement('div'));
    box.className = 'sw-box';
    box.style.cssText = `left:${x}px;top:${y}px;border-color:${COLS[i]}`;
    setTimeout(() => { box.style.width = r.width + 'px'; box.style.height = r.height + 'px'; }, 20);
    await move(cur, x + r.width, y + r.height, 500);
    box.remove();
    if (run === id) { reveal(e); await sleep(120 / speed); }
  }

  async function worker(i, id, q) {
    const cur = layer.appendChild(document.createElement('div'));
    cur.className = 'sw-cur';
    cur.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24"><path d="M3 2l7 19 2.5-8L21 10.5z" fill="${COLS[i]}" stroke="#fff" stroke-width="1.5"/></svg><b style="background:${COLS[i]}">${NAMES[i]}</b>`;
    cur.style.transform = `translate(${Math.random() * innerWidth}px,${scrollY - 40}px)`;
    while (run === id && q.length) {
      const k = q.findIndex(e => e.getBoundingClientRect().top < innerHeight + 120);
      if (k < 0) { await sleep(150); continue; }
      await build(cur, i, q.splice(k, 1)[0], id);
    }
    cur.style.opacity = 0;
  }

  function play() {
    const id = ++run;
    scrollTo({ top: 0, behavior: 'instant' }); layer.innerHTML = ''; tour = false;
    const q = pieces();
    q.forEach(e => e.classList.add('sw-hide'));
    bg.forEach(e => e.classList.add('sw-hide'));
    setTimeout(() => run === id && bg.forEach(e => e.classList.remove('sw-hide')), 2500 / speed);
    NAMES.forEach((_, i) => setTimeout(() => worker(i, id, q), i * 250));
    sync();
  }

  // Toolbar
  const bar = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'sw-bar' }));
  const btn = (t, f) => bar.appendChild(Object.assign(document.createElement('button'), { textContent: t, onclick: f }));
  btn('Replay', play);
  const sp = [1, 2, 3].map(n => btn(n + '×', () => { speed = n; sync(); }));
  const tb = btn('Tour', () => { tour = !tour; sync(); });
  btn('Go live', live);
  function sync() { sp.forEach((b, i) => b.classList.toggle('on', speed === i + 1)); tb.classList.toggle('on', tour); }
  addEventListener('keydown', e => {
    if (e.key === 'Escape') live();
    if (e.key.toLowerCase() === 'h') bar.hidden = !bar.hidden;
  });
  ['wheel', 'touchstart'].forEach(ev => addEventListener(ev, () => { tour = false; sync(); }, { passive: true }));
  setInterval(() => {
    if (!tour) return;
    scrollBy({ top: 1.5 * speed, behavior: 'instant' });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) { tour = false; sync(); }
  }, 16);

  const go = () => { if (started) return; started = true; matchMedia('(prefers-reduced-motion: reduce)').matches ? live() : play(); };
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
