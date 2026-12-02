/* Sổ đứng lớp · classic script for offline, file:// delivery. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const text = (id, value) => { $(id).textContent = value; };
  const node = (tag, value, cls) => {
    const el = document.createElement(tag);
    if (value != null) el.textContent = value;
    if (cls) el.className = cls;
    return el;
  };
  const pad = n => String(n).padStart(2, '0');
  const tools = window.CockpitTools;
  const agendas = window.AGENDAS;
  const sessions = window.COURSE?.sessions;
  if (!sessions?.length || !agendas || !tools) {
    text('notice', 'Thiếu dữ liệu của bộ giảng viên. Hãy mở trang từ thư mục đã đóng gói đầy đủ.');
    return;
  }
  const find = id => sessions.find(s => s.id === id);
  const freshSession = () => ({ block: 0, mode: 'standard', done: [], notes: '', checks: { understand: false, apply: false, transfer: false } });
  let state = tools.load() || { version: 1, id: sessions[0].id, sessions: {}, timer: { end: null, remaining: agendas[sessions[0].id].blocks[0].minutes * 60 } };
  const current = () => state.sessions[state.id] || (state.sessions[state.id] = freshSession());
  const agenda = () => agendas[state.id];
  const block = () => agenda().blocks[current().block] || agenda().blocks[0];
  const lesson = () => window.LESSONS?.[state.id] || {};
  const label = () => `Ngày ${find(state.id).day} · Buổi ${state.id.slice(1)}`;
  const tell = msg => text('notice', msg);
  const persist = () => text('saveStatus', tools.save(state) ? 'Đã lưu trên máy' : 'Không lưu được trên máy. Hãy xuất JSON.');

  function plain(value) {
    if (Array.isArray(value)) return value.map(plain).filter(Boolean).join('\n');
    if (value && typeof value === 'object') return Object.values(value).map(plain).filter(Boolean).join(' · ');
    return String(value ?? '');
  }

  const modes = {
    standard: () => `Theo lịch gốc. Cuối buổi, đối chiếu sản phẩm: ${find(state.id).portfolio[0]}.`,
    support: () => `Làm mẫu một bước với cả lớp, sau đó cho từng cặp lặp lại. Chỉ chuyển bước khi nhóm giải thích được cách làm.\n${plain(lesson().practice) || find(state.id).outcomes[0]}`,
    advanced: () => `Cho nhóm tự làm trước rồi đổi sản phẩm để phản biện.\n${plain(lesson().extension) || agenda().review}`
  };

  function sections() {
    const a = agenda(), l = lesson(), s = find(state.id);
    return [
      ['Trình diễn tại lớp', a.demo],
      ['Đánh giá sản phẩm', a.assessment],
      ['Ôn tập cuối buổi', a.review],
      ['Mục tiêu và minh chứng', [...s.outcomes, ...s.portfolio]],
      ['Lý do và kiến thức cốt lõi', [l.why, l.core]],
      ['Các bước thực hành', [l.flow, l.practice]],
      ['Tình huống và rủi ro', [l.cases, l.risk]],
      ['Kiểm tra nhanh', [l.check, l.question]],
      ['Gợi ý trả lời (Riêng tư)', l.answer],
      ['Mở rộng (Mức 3)', l.extension],
      ['Đối chiếu nguồn', [a.source, ...s.sources.map(x => `${x.file} — ${x.locator}`)]]
    ].map(([name, body]) => [name, plain(body)]).filter(([, body]) => body);
  }

  function renderNav() {
    const nav = $('nav');
    nav.replaceChildren();
    let day;
    for (const s of sessions) {
      if (day !== s.day) {
        day = s.day;
        nav.append(node('div', `Ngày ${pad(day)}`, 'day-label'));
      }
      const btn = node('button', null, 'session-nav');
      btn.type = 'button';
      btn.dataset.session = s.id;
      btn.setAttribute('aria-current', String(s.id === state.id));
      btn.append(node('b', s.id.slice(1)), node('span', s.title));
      nav.append(btn);
    }
  }

  function renderAgenda() {
    const list = $('agenda');
    list.replaceChildren();
    const c = current();
    let time = Number(state.id.slice(1)) % 2 ? 480 : 810;
    const stamp = n => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;
    agenda().blocks.forEach((item, i) => {
      const finished = c.done.includes(i);
      const btn = node('button', null, 'agenda-row' + (finished ? ' is-done' : ''));
      btn.type = 'button';
      btn.dataset.block = i;
      btn.setAttribute('aria-current', String(i === c.block));
      btn.append(node('b', finished ? '✓' : pad(i + 1)), node('span', item.title), node('small', `${stamp(time)} · ${item.minutes}′`));
      time += item.minutes;
      list.append(btn);
    });
  }

  const checkLabels = () => ({
    understand: `Hiểu: ${find(state.id).outcomes[0]}`,
    apply: `Có minh chứng: ${find(state.id).portfolio[0]}`,
    transfer: 'Vận dụng: nhóm đã nêu bước tiếp theo, người phụ trách và thời điểm xem lại.'
  });

  function renderNotebook() {
    $('notebook').replaceChildren(...sections().map(([name, body]) => {
      const d = node('details', null, 'entry');
      d.append(node('summary', name), node('p', body));
      return d;
    }));
    $('checks').replaceChildren(...Object.entries(checkLabels()).map(([key, value]) => {
      const row = node('label', null, 'check-row');
      const cb = node('input');
      cb.type = 'checkbox';
      cb.dataset.check = key;
      cb.checked = current().checks[key];
      row.append(cb, node('span', value));
      return row;
    }));
    $('notes').value = current().notes;
    $('demoLink').href = `./demo.html#${state.id}`;
  }

  const seconds = () => state.timer.end === null ? state.timer.remaining : Math.max(0, Math.ceil((state.timer.end - Date.now()) / 1000));
  const clock = () => `${pad(Math.floor(seconds() / 60))}:${pad(seconds() % 60)}`;

  // Strict allowlist boundary between private instructor notes and classroom projector.
  const publicModel = () => ({
    session: `${label()} · ${find(state.id).title}`,
    title: block().title,
    prompt: block().prompt,
    clock: clock()
  });

  function tick() {
    if (state.timer.end !== null && seconds() === 0) {
      state.timer = { remaining: 0, end: null };
      persist();
      tell('Đã hết thời gian hoạt động. Chọn bước tiếp theo khi lớp sẵn sàng.');
    }
    text('clock', clock());
    text('play', state.timer.end !== null ? 'Tạm dừng' : seconds() === 0 ? 'Chạy lại' : 'Bắt đầu');
    tools.sync(publicModel());
  }

  function renderActivity() {
    const c = current(), b = block();
    text('activityLabel', `Hoạt động ${pad(c.block + 1)} / ${pad(agenda().blocks.length)}`);
    text('activityTitle', b.title);
    text('prompt', b.prompt);
    text('privateNote', b.note);
    $('mode').value = c.mode;
    text('modeHint', modes[c.mode]());
    $('previous').disabled = c.block === 0;
    $('next').disabled = c.block === agenda().blocks.length - 1;
    $('done').setAttribute('aria-pressed', String(c.done.includes(c.block)));
    text('done', c.done.includes(c.block) ? '✓ Đã hoàn thành' : 'Đánh dấu hoàn thành');
    renderAgenda();
    tick();
  }

  function render() {
    const s = find(state.id);
    text('sessionLabel', label());
    text('title', s.title);
    text('meta', `${s.minutes} phút · ${agenda().blocks.length} hoạt động · ${Number(s.id.slice(1)) % 2 ? '08:00–11:30' : '13:30–17:00'}`);
    renderNav();
    renderNotebook();
    renderActivity();
  }

  const resetTimer = () => { state.timer = { remaining: block().minutes * 60, end: null }; };

  function go(index) {
    if (!agenda().blocks[index] || index === current().block) return;
    current().block = index;
    resetTimer();
    renderActivity();
    persist();
    tell(`Đã chuyển đến ${block().title}.`);
  }

  $('nav').onclick = e => {
    const id = e.target.closest('button')?.dataset.session;
    if (!id || id === state.id) return;
    state.id = id;
    resetTimer();
    render();
    persist();
    tell(`Đã mở ${label()}.`);
    $('nav').querySelector(`[data-session="${id}"]`)?.focus({ preventScroll: true });
  };
  $('agenda').onclick = e => {
    const b = e.target.closest('button');
    if (b) {
      go(Number(b.dataset.block));
      $('agenda').querySelector('[aria-current="true"]')?.focus({ preventScroll: true });
    }
  };
  $('previous').onclick = () => go(current().block - 1);
  $('next').onclick = () => go(current().block + 1);
  $('done').onclick = () => {
    const c = current();
    c.done = c.done.includes(c.block) ? c.done.filter(i => i !== c.block) : [...c.done, c.block];
    renderActivity();
    persist();
    tell(`Đã hoàn thành ${c.done.length}/${agenda().blocks.length} hoạt động.`);
  };
  $('mode').onchange = e => {
    current().mode = e.target.value;
    text('modeHint', modes[current().mode]());
    persist();
  };
  $('play').onclick = () => {
    const t = state.timer;
    if (t.end !== null) {
      t.remaining = seconds();
      t.end = null;
    } else {
      if (!t.remaining) t.remaining = block().minutes * 60;
      t.end = Date.now() + 1000 * t.remaining;
    }
    tick();
    persist();
  };
  $('reset').onclick = () => {
    resetTimer();
    tick();
    persist();
    tell('Đã đặt lại đồng hồ của hoạt động.');
  };
  $('checks').onchange = e => {
    if (e.target.dataset.check) {
      current().checks[e.target.dataset.check] = e.target.checked;
      persist();
    }
  };
  $('notes').oninput = e => {
    current().notes = e.target.value;
    persist();
  };
  $('project').onclick = () => tell(tools.project(publicModel())
    ? 'Đã mở màn hình trình chiếu. Chỉ chia sẻ cửa sổ trình chiếu cho học viên.'
    : 'Trình duyệt đang chặn cửa sổ bật lên. Hãy cho phép popup rồi thử lại.');
  $('export').onclick = () => {
    try {
      tools.export(state);
      tell('Đã xuất bản sao JSON có ghi chú riêng. Hãy lưu ở thư mục nội bộ.');
    } catch {
      tell('Không xuất được bản sao. Kiểm tra quyền tải tệp của trình duyệt.');
    }
  };
  $('import').onchange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const imported = await tools.import(file);
      for (const [id, s] of Object.entries(imported.sessions)) {
        if (!agendas[id]?.blocks[s.block] || s.done.some(i => !agendas[id].blocks[i])) throw Error();
      }
      if (!window.confirm('Thay thế toàn bộ tiến độ và ghi chú hiện tại bằng bản sao đã chọn?')) return;
      state = imported;
      render();
      persist();
      tell('Đã khôi phục tiến độ và ghi chú từ bản sao JSON.');
    } catch {
      tell('Không nhập được: cần bản sao JSON đúng định dạng của Sổ đứng lớp. Dữ liệu hiện tại được giữ nguyên.');
    }
  };

  function printSheet() {
    const s = find(state.id), c = current(), sheet = $('printSheet');
    sheet.replaceChildren(
      node('p', 'SỔ ĐỨNG LỚP · BẢN NỘI BỘ CỦA GIẢNG VIÊN'),
      node('h1', s.title),
      node('p', `${label()} · ${s.minutes} phút`)
    );
    agenda().blocks.forEach((b, i) => sheet.append(
      node('h3', `${c.done.includes(i) ? '✓ ' : ''}${i + 1}. ${b.title} · ${b.minutes} phút`),
      node('p', b.prompt),
      node('p', `Lưu ý giảng viên: ${b.note}`)
    ));
    for (const [name, body] of sections()) sheet.append(node('h3', name), node('p', body));
    sheet.append(
      node('h3', 'Kiểm tra đạt mục tiêu và ghi chú'),
      ...Object.entries(checkLabels()).map(([k, v]) => node('p', `${c.checks[k] ? '☑' : '☐'} ${v}`)),
      node('p', c.notes || 'Chưa ghi chú.')
    );
  }
  $('print').onclick = () => { printSheet(); window.print(); };
  window.addEventListener('beforeprint', printSheet);

  render();
  persist();
  window.setInterval(tick, 500);
})();
