// Dùng chung cho hai bản thử
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

function follow(area, apply, reset) {
  if (!area || calm || !mouse) return;
  area.addEventListener('pointermove', (e) => {
    const r = area.getBoundingClientRect();
    apply((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
  });
  area.addEventListener('pointerleave', reset);
}

// Bản A: dời điểm nhìn, các lớp giấy tự trượt theo độ sâu
const stage = document.querySelector('.stage');
follow(stage,
  (x, y) => { stage.style.perspectiveOrigin = `${50 + x * 45}% ${45 + y * 30}%`; },
  () => { stage.style.perspectiveOrigin = ''; });

// Bản B: thu cụm khối cho vừa màn hình
const world = document.querySelector('.world');
if (world) {
  const fit = () => { world.style.zoom = Math.min(1, (innerWidth - 220) / 1020, (innerHeight - 80) / 710); };
  addEventListener('resize', fit);
  fit();
}

// Bản B: xoay cả cụm khối
const desk = document.querySelector('.desk');
const rig = document.querySelector('.rig');
follow(desk,
  (x, y) => { rig.style.setProperty('--ry', `${-10 + x * 22}deg`); rig.style.setProperty('--rx', `${4 - y * 12}deg`); },
  () => { rig.style.removeProperty('--ry'); rig.style.removeProperty('--rx'); });

// Bản B: kéo cửa sổ bằng thanh tiêu đề, cửa sổ vừa chạm nổi lên trên
let zTop = 1;
if (mouse) {
  document.querySelectorAll('.win').forEach((win) => {
    const bar = win.querySelector(':scope > header');
    let dx = 0, dy = 0, start = null;
    win.addEventListener('pointerdown', () => { win.style.zIndex = ++zTop; });
    bar.classList.add('drag');
    bar.addEventListener('pointerdown', (e) => { start = [e.clientX - dx, e.clientY - dy]; bar.setPointerCapture(e.pointerId); });
    bar.addEventListener('pointermove', (e) => {
      if (!start) return;
      dx = e.clientX - start[0];
      dy = e.clientY - start[1];
      win.style.translate = `${dx}px ${dy}px`;
    });
    bar.addEventListener('lostpointercapture', () => { start = null; });
  });
}

// Bản A: cuộn trang thì mỗi lớp nền đi một tốc độ (dương = xa, âm = gần ống kính)
const sheets = [...document.querySelectorAll('.sheet')].filter((s) => s.querySelector('.bg3d'));
if (sheets.length && !calm) {
  let queued = false;
  const depth = () => {
    queued = false;
    sheets.forEach((sheet) => {
      const r = sheet.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const off = r.top + r.height / 2 - innerHeight / 2;
      sheet.querySelectorAll('[data-speed]').forEach((el) => {
        el.style.setProperty('--y', `${(-off * el.dataset.speed).toFixed(1)}px`);
      });
      const seen = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      sheet.style.setProperty('--s', (1 + seen * 0.12).toFixed(3));
    });
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(depth); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  depth();
}
