// Menu con "Dự án": đóng khi bấm ra ngoài hoặc nhấn Esc
const sub = document.querySelector('.has-sub details');
if (sub) {
  document.addEventListener('click', (e) => {
    if (sub.open && !sub.contains(e.target)) sub.open = false;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sub.open) {
      sub.open = false;
      sub.querySelector('summary').focus();
    }
  });
}

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

// ============================================================================
// 1. SCROLL REVEAL, RANSOM HEADINGS, SVG MICRO-ANIMATIONS & ARROW DRAW
// ============================================================================
const EFFECTS = [
  // Giới thiệu
  ['#about .portrait', 'swing'], ['#about .about-cards > .card', 'zip'],
  ['#goals .trio > .card', 'fan'],
  ['#interests .book > .page', 'open'], ['#interests .minis > .frame', 'toss'],
  ['#process .steps > li', 'drop'], ['#process .more', 'unroll'],
  // Dự án: hai dải thẻ hai kiểu (khớp với .band.graph & .band.asphalt)
  ['main > .graph .lessons > li', 'toss'], ['main > .asphalt .lessons > li', 'flip'],
  // Trang bài
  ['#muc-tieu', 'rise'], ['#muc-tieu .stars > li', 'zip'],
  ['#qua-trinh .timeline > li', 'slide'], ['#qua-trinh .chips > li', 'pop'], ['#qua-trinh .pairs > li', 'unroll'],
  ['#san-pham', 'raise'], ['#san-pham .ph', 'pop'], ['.narrow > .pager > a', 'fan'],
  // Tổng kết
  ['.spread > *', 'zip'], ['.path > li', 'drop'], ['.skills > li', 'flip'], ['.love', 'peel'],
  ['main > .band:not(#qua-trinh) > .wrap > .pairs > li', 'unroll'], ['.journey > li', 'swing'],
  ['main .narrow > .card', 'rise'], ['.narrow > .actions > a', 'pop'],
  // mọi trang
  ['.site-foot p', 'rise'],
];
const HEADINGS = ['h-split', 'h-stack', 'h-stamp'];

if ('IntersectionObserver' in window && !calm) {
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      seen.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -32px 0px' });

  const live = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('live', e.isIntersecting);
  });

  // Tiêu đề từng mục: từng mảnh chữ .cut / .stroked đập vào lệch nhịp
  document.querySelectorAll('main > section h2').forEach((el, i) => {
    if (el.classList.contains('brush')) el.classList.add('draw');
    el.classList.add('head', HEADINGS[i % HEADINGS.length]);
    [...el.children].forEach((span, idx) => span.style.setProperty('--hi', idx));
    seen.observe(el);
  });

  EFFECTS.forEach(([selector, effect]) => {
    document.querySelectorAll(selector).forEach((el) => {
      if (el.classList.contains('wait')) return;
      el.style.setProperty('--i', [...el.parentElement.children].indexOf(el) % 6);
      el.classList.add('wait', `fx-${effect}`);
      seen.observe(el);
    });
  });

  document.querySelectorAll('.art, .art-page, .street').forEach((el) => live.observe(el));

  // Vẽ nét đứt cho 2 mũi tên nối bước ở mục Quy trình
  const stepsStage = document.querySelector('.steps-stage');
  if (stepsStage) {
    const paths = [...stepsStage.querySelectorAll('.steps-arrows path')];
    paths.forEach((p, idx) => {
      const len = p.getTotalLength ? p.getTotalLength() : 160;
      p.dataset.dash = p.getAttribute('stroke-dasharray') || '';
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
      p.style.transitionDelay = `${240 + idx * 180}ms`;
    });
    stepsStage.classList.add('wait-arrows');
    const arrowObs = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        stepsStage.classList.add('arrows-in');
        paths.forEach((p) => {
          p.style.strokeDashoffset = '0';
          if (p.dataset.dash) {
            setTimeout(() => { p.style.strokeDasharray = p.dataset.dash; }, 1150);
          }
        });
        arrowObs.unobserve(stepsStage);
      }
    }, { threshold: 0.25 });
    arrowObs.observe(stepsStage);
  }
}

// ============================================================================
// 2. SCROLL PROGRESS BAR + FLOATING DESIGNER HUD (SCROLL % & LAYOUT GUIDES)
// ============================================================================
const progressBar = document.createElement('div');
progressBar.className = 'scroll-progress';
progressBar.setAttribute('aria-hidden', 'true');
document.body.appendChild(progressBar);

const guidesOverlay = document.createElement('div');
guidesOverlay.className = 'layout-guides';
guidesOverlay.setAttribute('aria-hidden', 'true');
guidesOverlay.innerHTML = `<div class="guides-wrap">${'<span></span>'.repeat(12)}</div>`;
document.body.appendChild(guidesOverlay);

const hud = document.createElement('div');
hud.className = 'zine-hud';
hud.innerHTML = `
  <span class="hud-pill" aria-hidden="true">SCROLL <span data-pct>00%</span></span>
  <button class="hud-btn" type="button" aria-pressed="false" title="Bật/tắt lưới bố cục kiểu Illustrator">⊞ Guides</button>
`;
document.body.appendChild(hud);

const pctLabel = hud.querySelector('[data-pct]');
const guidesBtn = hud.querySelector('.hud-btn');

const setGuides = (on) => {
  document.body.classList.toggle('show-guides', on);
  guidesBtn.setAttribute('aria-pressed', String(on));
  try { sessionStorage.setItem('ta-guides', on ? '1' : '0'); } catch {}
};
try {
  if (sessionStorage.getItem('ta-guides') === '1') setGuides(true);
} catch {}
guidesBtn.addEventListener('click', () => {
  setGuides(!document.body.classList.contains('show-guides'));
});

// ============================================================================
// 3. INTERACTIVE BOUNDING BOX (.bbox) DIMENSION READOUT
// ============================================================================
const bboxes = [...document.querySelectorAll('.bbox')];
if (bboxes.length) {
  const badges = bboxes.map((box) => {
    const dim = document.createElement('span');
    dim.className = 'bbox-dim';
    dim.setAttribute('aria-hidden', 'true');
    box.appendChild(dim);
    return { box, dim };
  });
  const updateBboxDims = () => {
    badges.forEach(({ box, dim }) => {
      const r = box.getBoundingClientRect();
      dim.textContent = `W:${Math.round(r.width)} × H:${Math.round(r.height)}px`;
    });
  };
  updateBboxDims();
  window.addEventListener('resize', updateBboxDims, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateBboxDims);
  }
}

// ============================================================================
// 4. INTERACTIVE STAMP & HOBBY CARDS (#interests)
// ============================================================================
document.querySelectorAll('.stamp').forEach((stamp) => {
  stamp.setAttribute('title', 'Click để đóng dấu!');
  stamp.addEventListener('click', () => {
    stamp.classList.remove('stamped');
    void stamp.offsetWidth;
    stamp.classList.add('stamped');
  });
});

const hobbyFrames = [...document.querySelectorAll('#interests .minis .frame')];
hobbyFrames.forEach((frame, idx) => {
  const art = frame.querySelector('.art');
  if (!art) return;
  if (idx === 0) {
    // Nghe nhạc: thanh sóng âm mini
    const eq = document.createElement('span');
    eq.className = 'eq-bars';
    eq.setAttribute('aria-hidden', 'true');
    eq.innerHTML = '<i></i><i></i><i></i><i></i>';
    art.appendChild(eq);
    frame.addEventListener('click', () => frame.classList.toggle('is-active'));
  } else if (idx === 1) {
    // Chụp ảnh: chớp flash máy ảnh khi click
    const flash = document.createElement('span');
    flash.className = 'cam-flash';
    flash.setAttribute('aria-hidden', 'true');
    art.appendChild(flash);
    frame.addEventListener('click', () => {
      frame.classList.remove('is-flashing');
      void frame.offsetWidth;
      frame.classList.add('is-flashing');
    });
  } else if (idx === 2) {
    // Cà phê: bật hiệu ứng bốc khói liên tục khi click
    frame.addEventListener('click', () => {
      const running = frame.style.getPropertyValue('--n') === 'infinite';
      frame.style.setProperty('--play', running ? '' : 'running');
      frame.style.setProperty('--n', running ? '' : 'infinite');
    });
  }
});

// ============================================================================
// 5. SCROLL UPDATES (PROGRESS BAR + PARALLAX LAYERS)
// ============================================================================
const scrollLayers = (!calm && finePointer) ? [...document.querySelectorAll('[data-scroll-depth]')] : [];
let scrollTicking = false;
const onScrollFrame = () => {
  scrollTicking = false;
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
  progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  if (pctLabel) pctLabel.textContent = `${String(Math.round(ratio * 100)).padStart(2, '0')}%`;

  if (scrollLayers.length) {
    const vh = window.innerHeight;
    scrollLayers.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;
      const r = parent.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) return;
      const speed = parseFloat(el.dataset.scrollDepth) || 0.15;
      const offset = ((r.top + r.height / 2 - vh / 2) * speed).toFixed(1);
      el.style.transform = `translate3d(0, ${offset}px, 0)`;
    });
  }
};
window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(onScrollFrame);
  }
}, { passive: true });
onScrollFrame();

// ============================================================================
// 6. DESKTOP POINTER EFFECTS: 3D TILT, HERO PARALLAX, MAGNETIC, CURSOR & STAMPS
// ============================================================================
if (!calm && finePointer) {
  // Thẻ nghiêng 3D
  document.querySelectorAll('.tilt').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
      el.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 8}deg`);
      el.classList.add('tilting');
    });
    el.addEventListener('pointerleave', () => el.classList.remove('tilting'));
  });

  // Parallax đa lớp tạo chiều sâu 3D ở phần Hero
  const hero = document.querySelector('.hero-zine');
  if (hero) {
    const layers = hero.querySelectorAll('[data-depth]');
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      layers.forEach((el) => {
        const d = parseFloat(el.dataset.depth) || 0;
        const base = el.classList.contains('hero-collage-far') ? 'scale(1.05) ' : '';
        el.style.transform = `${base}translate3d(${(nx * d).toFixed(1)}px, ${(ny * d).toFixed(1)}px, 0)`;
      });
    });
    hero.addEventListener('pointerleave', () => {
      layers.forEach((el) => { el.style.transform = ''; });
    });
  }

  // Nút hút chuột nhẹ (Magnetic Buttons & Logo)
  document.querySelectorAll('.btn, .logo').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width - 0.5) * 10;
      const dy = ((e.clientY - r.top) / r.height - 0.5) * 8;
      el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.translate = '';
    });
  });

  // Custom Design-Tool Cursor (Crosshair + Coords -> Sticker Badge on Hover)
  const cursor = document.createElement('div');
  cursor.className = 'zine-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = `
    <div class="zine-cursor-core"><span class="zine-cursor-dot"></span></div>
    <span class="zine-cursor-coords">X:0 Y:0</span>
    <span class="zine-cursor-badge">XEM →</span>
  `;
  document.body.appendChild(cursor);

  const coordsEl = cursor.querySelector('.zine-cursor-coords');
  const badgeEl = cursor.querySelector('.zine-cursor-badge');

  let mx = -100, my = -100;
  let cx = -100, cy = -100;
  let cursorActive = false;
  let rafId = 0;

  const tickCursor = () => {
    cx += (mx - cx) * 0.28;
    cy += (my - cy) * 0.28;
    cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    if (Math.abs(mx - cx) > 0.2 || Math.abs(my - cy) > 0.2) {
      rafId = requestAnimationFrame(tickCursor);
    } else {
      rafId = 0;
    }
  };

  const setCursorMode = (target) => {
    cursor.classList.remove('is-badge', 'is-hot', 'is-art');
    if (!target || target.closest('iframe')) {
      cursor.classList.remove('visible');
      document.body.classList.add('cursor-native');
      return;
    }
    document.body.classList.remove('cursor-native');
    if (cursorActive) cursor.classList.add('visible');

    const pin = target.closest('.pin, .path a, .next-card');
    if (pin) {
      badgeEl.textContent = 'MỞ BÀI →';
      cursor.classList.add('is-badge', 'is-hot');
      return;
    }
    const btn = target.closest('.btn, .hud-btn');
    if (btn) {
      badgeEl.textContent = btn.classList.contains('hud-btn') ? 'LƯỚI ⊞' : 'CLICK!';
      cursor.classList.add('is-badge');
      if (btn.classList.contains('hot')) cursor.classList.add('is-hot');
      return;
    }
    const link = target.closest('a, summary');
    if (link) {
      badgeEl.textContent = 'XEM →';
      cursor.classList.add('is-badge');
      return;
    }
    const stamp = target.closest('.stamp');
    if (stamp) {
      badgeEl.textContent = 'ĐÓNG DẤU ★';
      cursor.classList.add('is-badge', 'is-hot');
      return;
    }
    const hobby = target.closest('#interests .minis .frame');
    if (hobby) {
      const i = hobbyFrames.indexOf(hobby);
      badgeEl.textContent = i === 1 ? 'CHỤP! ✦' : (i === 0 ? 'PLAY ♪' : 'BREW ☕');
      cursor.classList.add('is-badge', 'is-art');
      return;
    }
    const bbox = target.closest('.bbox');
    if (bbox) {
      badgeEl.textContent = 'SELECT ⬚';
      cursor.classList.add('is-badge', 'is-art');
    }
  };

  window.addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    if (!cursorActive) {
      cursorActive = true;
      cx = mx;
      cy = my;
      document.body.classList.add('has-custom-cursor');
      cursor.classList.add('visible');
    }
    coordsEl.textContent = `X:${Math.round(mx)} Y:${Math.round(my)}`;
    setCursorMode(e.target);
    if (!rafId) rafId = requestAnimationFrame(tickCursor);
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    cursor.classList.remove('visible');
  });
  window.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  window.addEventListener('pointerup', () => cursor.classList.remove('is-down'));

  // Click Stamp Burst (đóng dấu sao ★ / ✦ vui tay khi click)
  const STAMP_GLYPHS = ['★', '✦', '✹', '✶'];
  const STAMP_COLORS = ['#FECD6D', '#970A12', '#D1601F', '#5686BB'];
  document.addEventListener('click', (e) => {
    if (e.target.closest('iframe, .zine-hud')) return;
    const count = e.target.closest('a, button, .stamp, .minis .frame') ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'click-stamp';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = STAMP_GLYPHS[Math.floor(Math.random() * STAMP_GLYPHS.length)];
      s.style.left = `${e.clientX + (i ? (Math.random() * 24 - 12) : 0)}px`;
      s.style.top = `${e.clientY + (i ? (Math.random() * 14 - 7) : 0)}px`;
      s.style.setProperty('--stamp-c', STAMP_COLORS[Math.floor(Math.random() * STAMP_COLORS.length)]);
      s.style.setProperty('--sr', `${Math.round(Math.random() * 44 - 22)}deg`);
      s.style.setProperty('--dx', `${Math.round(Math.random() * 36 - 18)}px`);
      document.body.appendChild(s);
      s.addEventListener('animationend', () => s.remove(), { once: true });
    }
  });
}
