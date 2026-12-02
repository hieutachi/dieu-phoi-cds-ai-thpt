/* Instructor Cockpit persistence, backup validation, and isolated classroom projector window. */
window.CockpitTools = (() => {
  'use strict';
  const STORAGE_KEY = 'hn2026.instructor.v2';
  let popup = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return validateState(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  function validateState(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.version !== 1) {
      throw new Error('Sai phiên bản tệp sao lưu');
    }
    if (typeof obj.id !== 'string' || !/^b0[1-8]$/.test(obj.id)) {
      throw new Error('Mã buổi học không hợp lệ');
    }
    if (!obj.sessions || typeof obj.sessions !== 'object' || Array.isArray(obj.sessions)) {
      throw new Error('Thiếu dữ liệu phiên giảng');
    }
    const cleanSessions = {};
    for (const [sid, val] of Object.entries(obj.sessions)) {
      if (!/^b0[1-8]$/.test(sid) || !val || typeof val !== 'object') throw new Error('Dữ liệu buổi không hợp lệ');
      cleanSessions[sid] = {
        block: Number.isInteger(val.block) && val.block >= 0 ? val.block : 0,
        mode: ['standard', 'support', 'advanced'].includes(val.mode) ? val.mode : 'standard',
        done: Array.isArray(val.done) ? val.done.filter(n => Number.isInteger(n) && n >= 0) : [],
        notes: typeof val.notes === 'string' ? val.notes.slice(0, 12000) : '',
        checks: {
          understand: Boolean(val.checks?.understand),
          apply: Boolean(val.checks?.apply),
          transfer: Boolean(val.checks?.transfer)
        }
      };
    }
    const timer = {
      end: typeof obj.timer?.end === 'number' ? obj.timer.end : null,
      remaining: typeof obj.timer?.remaining === 'number' && obj.timer.remaining >= 0 ? obj.timer.remaining : 600
    };
    return { version: 1, id: obj.id, sessions: cleanSessions, timer };
  }

  function exportBackup(state) {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `so-dung-lop-backup-${state.id}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function importBackup(file) {
    const text = await file.text();
    return validateState(JSON.parse(text));
  }

  /* Strict projector boundary: ONLY renders {session, title, prompt, clock}. Never private notes or checks. */
  function writeProjectorDoc(win) {
    const doc = win.document;
    doc.open();
    doc.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Màn hình trình chiếu lớp học</title><style>
      body{margin:0;min-height:100vh;display:grid;place-items:center;background:linear-gradient(135deg,#0f1f38 0%,#1b365d 100%);color:#f8fafc;font:24px/1.55 "Segoe UI Variable","Segoe UI",-apple-system,sans-serif;padding:clamp(2rem,6vw,5rem);border-top:5px solid #c59b27;box-sizing:border-box}
      main{max-width:56rem;width:100%}
      .top{display:flex;justify-content:space-between;align-items:baseline;gap:1.5rem;border-bottom:2px solid rgba(253,230,138,.28);padding-bottom:1rem;margin-bottom:2rem}
      .sess{font-size:1.08rem;text-transform:uppercase;letter-spacing:.1em;color:#fde68a;font-weight:750}
      .clock{font:800 clamp(2.6rem,6vw,4.6rem)/1 Consolas,"Courier New",monospace;color:#fde68a}
      h1{font-size:clamp(2rem,4.5vw,3.3rem);line-height:1.18;margin:0 0 1.25rem;font-weight:800}
      p{font-size:clamp(1.25rem,2.4vw,1.8rem);line-height:1.58;margin:0;color:#e2e8f0}
    </style></head><body><main><div class="top"><div class="sess" id="p-session"></div><div class="clock" id="p-clock">00:00</div></div><h1 id="p-title"></h1><p id="p-prompt"></p></main></body></html>`);
    doc.close();
  }

  function sync(publicModel) {
    if (!popup || popup.closed) return;
    try {
      const doc = popup.document;
      const s = doc.getElementById('p-session');
      if (!s) return;
      s.textContent = publicModel.session;
      doc.getElementById('p-title').textContent = publicModel.title;
      doc.getElementById('p-prompt').textContent = publicModel.prompt;
      doc.getElementById('p-clock').textContent = publicModel.clock;
    } catch {
      popup = null;
    }
  }

  function project(publicModel) {
    if (!popup || popup.closed) {
      popup = window.open('', 'hn2026_classroom_projector', 'width=1100,height=720');
      if (!popup) return false;
      writeProjectorDoc(popup);
    }
    sync(publicModel);
    popup.focus();
    return true;
  }

  return Object.freeze({ load, save, export: exportBackup, import: importBackup, project, sync });
})();
