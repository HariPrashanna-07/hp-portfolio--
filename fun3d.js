// 3D + fun add-on. Include just before </body>: <script src="fun3d.js"></script>
(() => {
  const start = () => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $$ = s => [...document.querySelectorAll(s)];

    const style = document.createElement('style');
    style.textContent = `
      .tilt { transition: transform .15s ease-out; }
      .project-card.flipped .project-card-inner { transform: rotateY(180deg); }
      #orb { position:relative; height:360px; max-width:520px; margin:0 auto 2.5rem; touch-action:pan-y; cursor:grab; user-select:none; }
      #orb button { position:absolute; left:50%; top:50%; white-space:nowrap; padding:6px 14px; border-radius:99px;
        background:#1e293b; border:1px solid #2dd4bf; color:#e2e8f0; font-weight:600; }
      #bar { position:fixed; top:0; left:0; height:4px; width:100%; transform-origin:left; transform:scaleX(0); z-index:60;
        background:linear-gradient(90deg,#2dd4bf,#818cf8,#fb7185); }
      .spark { position:fixed; width:8px; height:8px; border-radius:2px; pointer-events:none; z-index:70; }
    `;
    document.head.appendChild(style);

    // 1. Scroll progress bar
    const bar = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'bar' }));
    addEventListener('scroll', () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max ? scrollY / max : 0})`;
    }, { passive: true });

    // 2. Mouse-follow 3D tilt
    if (!calm) $$('.project-card, .skill-card, #about > div, #achievements > div, #contact .grid > *').forEach(el => {
      const power = el.offsetWidth > 600 ? 4 : 14;
      el.classList.add('tilt');
      el.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateX(${-y * power}deg) rotateY(${x * power}deg) scale(1.02)`;
      });
      el.addEventListener('pointerleave', () => el.style.transform = '');
    });

    // 3. Tap to flip project cards on phones
    if (matchMedia('(hover: none)').matches) $$('.project-card').forEach(card =>
      card.addEventListener('click', e => { if (!e.target.closest('a')) card.classList.toggle('flipped'); }));

    // 4. Draggable 3D skill globe
    const tabs = document.querySelector('.skill-tab')?.parentElement;
    if (tabs) {
      const orb = Object.assign(document.createElement('div'), { id: 'orb' });
      tabs.before(orb);
      const skills = $$('.skill-content').flatMap(group =>
        [...group.querySelectorAll('.skill-card span')].map(s => ({ name: s.textContent, group: group.id })));
      const tags = skills.map((s, i) => {
        const el = orb.appendChild(document.createElement('button'));
        el.textContent = s.name;
        el.addEventListener('click', () => {
          document.querySelector(`.skill-tab[data-target="${s.group}"]`).click();
          burst(el.getBoundingClientRect().x, el.getBoundingClientRect().y);
        });
        const y = 1 - 2 * (i + .5) / skills.length, r = Math.sqrt(1 - y * y), a = i * 2.39996;
        return { el, x: Math.cos(a) * r, y, z: Math.sin(a) * r };
      });
      let ax = 0, ay = 0, vx = .002, vy = calm ? 0 : .005, last = null;
      orb.addEventListener('pointerdown', e => last = [e.clientX, e.clientY]);
      addEventListener('pointerup', () => last = null);
      addEventListener('pointercancel', () => last = null);
      addEventListener('pointermove', e => {
        if (!last) return;
        vy = (e.clientX - last[0]) * .004;
        vx = (e.clientY - last[1]) * .004;
        last = [e.clientX, e.clientY];
      });
      const spin = () => {
        ax += calm && !last ? 0 : vx; ay += calm && !last ? 0 : vy;
        vx += ((calm ? 0 : .001) - vx) * .03; vy += ((calm ? 0 : .004) - vy) * .03;
        const R = Math.min(orb.clientWidth * .36, 160);
        tags.forEach(t => {
          const x = t.x * Math.cos(ay) + t.z * Math.sin(ay);
          const z1 = t.z * Math.cos(ay) - t.x * Math.sin(ay);
          const y = t.y * Math.cos(ax) - z1 * Math.sin(ax);
          const z = t.y * Math.sin(ax) + z1 * Math.cos(ax);
          t.el.style.transform = `translate(-50%,-50%) translate(${x * R}px,${y * R}px) scale(${.8 + z * .3})`;
          t.el.style.opacity = .65 + z * .35;
          t.el.style.zIndex = Math.round((z + 1) * 10);
        });
        requestAnimationFrame(spin);
      };
      spin();
    }

    // 5. Confetti burst
    function burst(x, y) {
      if (calm) return;
      for (let i = 0; i < 28; i++) {
        const p = document.body.appendChild(document.createElement('i'));
        p.className = 'spark';
        p.style.cssText = `left:${x}px;top:${y}px;background:hsl(${Math.random() * 360},85%,65%)`;
        const a = Math.random() * 6.28, d = 50 + Math.random() * 110;
        p.animate([
          { transform: 'none', opacity: 1 },
          { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 60}px) rotate(540deg)`, opacity: 0 }
        ], { duration: 900, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => p.remove();
      }
    }
    $$('a[href="#contact"], a[href="#projects"], .float-anim').forEach(el =>
      el.addEventListener('click', e => burst(e.clientX, e.clientY)));
  };

  // Wait until the page's own module script has built the skill cards
  if (document.readyState === 'complete') start();
  else addEventListener('load', start);
})();
