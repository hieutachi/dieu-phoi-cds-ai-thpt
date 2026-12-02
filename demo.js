/* Standalone classroom lab demo runner for 4-session Module 2 Presenter Site. */
(() => {
  'use strict';
  const sessionSel = document.getElementById('demo-session');
  const levelSel = document.getElementById('demo-level');
  const root = document.getElementById('demo-root');
  const sessions = window.COURSE?.sessions || [];
  const LAB_MAP = { b01: 'b03', b02: 'b03', b03: 'b04', b04: 'b04' };

  if (!sessions.length || typeof window.openLab !== 'function') {
    root.textContent = 'Không nạp được dữ liệu khóa học hoặc mô-đun phòng thực hành.';
    return;
  }

  sessions.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `Buổi ${s.session} (${s.module}): ${s.title}`;
    sessionSel.appendChild(opt);
  });

  levelSel.value = 'thpt';
  const initial = location.hash.slice(1);
  if (sessions.some(s => s.id === initial)) sessionSel.value = initial;

  function render() {
    const labId = LAB_MAP[sessionSel.value] || 'b03';
    window.openLab(root, labId, levelSel.value);
    location.hash = '#' + sessionSel.value;
  }

  sessionSel.onchange = render;
  levelSel.onchange = render;
  render();
})();
