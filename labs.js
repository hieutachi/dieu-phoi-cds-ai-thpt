/* Generated offline labs bundle (10 modules). */
/* === labs/00-workbook.js === */
/* Shared offline workbook shell. Later scripts register b01..b08 via window.HubLabs.register. */
(function (global) {
  'use strict';
  const sessions = new Map();
  const drafts = new Map();
  const levels = new Map([
    ['mn', 'Mầm non'],
    ['th', 'Tiểu học'],
    ['thcs', 'THCS'],
    ['thpt', 'THPT']
  ]);

  global.HubLabs = Object.freeze({
    register: (id, definition) => sessions.set(id, definition),
    ids: () => Array.from(sessions.keys())
  });

  function openLab(root, sessionId, levelCode) {
    if (!root || typeof root.replaceChildren !== 'function') return;
    const doc = root.ownerDocument;
    const el = (tag, parent, text) => {
      const element = doc.createElement(tag);
      if (text != null) element.textContent = String(text);
      if (parent) parent.appendChild(element);
      return element;
    };
    root.replaceChildren();
    const definition = sessions.get(sessionId);
    const level = levels.has(levelCode) ? levelCode : 'th';
    if (!definition) {
      el('p', root, 'Không tìm thấy bài thực hành cho buổi học đã chọn.');
      return;
    }
    const key = sessionId + ':' + level;
    let state = drafts.has(key) ? drafts.get(key) : definition.seed(level);
    drafts.set(key, state);

    const shell = el('div', root);
    shell.className = 'hub-workbook';
    if (global.HubLabStyles) {
      el('style', shell, global.HubLabStyles);
    }

    const head = el('div', shell);
    head.className = 'hw-head';
    el('p', head, 'PHÒNG THỰC HÀNH   /   BUỔI ' + sessionId.slice(1) + '   /   ' + levels.get(level)).className = 'hw-marker';
    el('h2', head, definition.title);
    el('p', head, 'Chỉnh sửa trực tiếp trên dữ liệu giả lập phù hợp đơn vị của bạn. Không gửi dữ liệu ra mạng và không gọi AI ngoài.').className = 'hw-note';

    const nav = el('nav', shell);
    nav.className = 'hw-nav';
    nav.setAttribute('aria-label', 'Các phần của bài thực hành');

    const body = el('div', shell);
    body.className = 'hw-body';

    const foot = el('div', shell);
    foot.className = 'hw-foot';
    const details = el('details', foot);
    el('summary', details, 'Xem bản tổng hợp sản phẩm để đối chiếu hoặc sao chép');
    const preview = el('pre', details);
    const actions = el('div', foot);
    actions.className = 'hw-actions';
    const status = el('p', foot, 'Bản nháp được giữ trong phiên làm việc hiện tại. Hãy tải tệp (.txt) trước khi đóng trình duyệt.');
    status.className = 'hw-status';
    status.setAttribute('role', 'status');

    const report = () => [
      definition.title,
      'Buổi ' + sessionId.slice(1) + ' · Cấp học: ' + levels.get(level) + ' · Dữ liệu giả lập',
      '================================================================',
      '',
      definition.report(state, level)
    ].join('\n');

    const sync = () => { preview.textContent = report(); };

    function button(parent, label, fn) {
      const b = el('button', parent, label);
      b.type = 'button';
      b.addEventListener('click', () => { fn(); sync(); });
      return b;
    }

    button(actions, 'Tải sản phẩm (.txt)', () => {
      const blob = new Blob(['\uFEFF', report()], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = el('a', shell);
      link.href = url;
      link.download = 'minh-chung-' + sessionId + '-' + level + '.txt';
      link.click();
      link.remove();
      global.setTimeout(() => URL.revokeObjectURL(url), 1500);
      status.textContent = 'Đã xuất tệp minh-chung-' + sessionId + '-' + level + '.txt.';
    }).className = 'hw-primary';

    button(actions, 'Sao chép nội dung', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(report()).then(
          () => { status.textContent = 'Đã sao chép sản phẩm vào bộ nhớ tạm.'; },
          () => { status.textContent = 'Không sao chép tự động được; hãy mở phần "Xem bản tổng hợp" để sao chép thủ công.'; }
        );
      } else {
        status.textContent = 'Hãy mở phần "Xem bản tổng hợp sản phẩm" để sao chép thủ công.';
      }
    });

    button(actions, 'Khôi phục dữ liệu mẫu', () => {
      if (!global.confirm('Thay toàn bộ chỉnh sửa hiện tại của buổi và cấp học này bằng dữ liệu mẫu?')) return;
      state = definition.seed(level);
      drafts.set(key, state);
      active = 0;
      refresh();
      status.textContent = 'Đã khôi phục dữ liệu mẫu ban đầu.';
    });

    let active = 0;
    let sections = [];

    function show(i) {
      active = i;
      sections.forEach(({ panel, tab }, n) => {
        panel.hidden = n !== i;
        tab.setAttribute('aria-pressed', String(n === i));
      });
    }

    function section(title, description) {
      const index = sections.length;
      const panel = el('section', body);
      panel.className = 'hw-panel';
      el('h3', panel, title);
      if (description) el('p', panel, description).className = 'hw-intro';
      const tab = button(nav, (index + 1) + '. ' + title, () => show(index));
      sections.push({ panel, tab });
      return panel;
    }

    function field(parent, label, value, onValue, opt = {}) {
      const wrap = el('label', parent);
      wrap.className = 'hw-field';
      if (label) el('span', wrap, label);
      const tag = opt.choices ? 'select' : opt.multiline ? 'textarea' : 'input';
      const input = el(tag, wrap);
      if (opt.choices) {
        opt.choices.forEach(choice => {
          const val = typeof choice === 'object' ? choice.value : choice;
          const lbl = typeof choice === 'object' ? choice.label : choice;
          const option = el('option', input, lbl);
          option.value = val;
        });
      } else if (opt.multiline) {
        input.rows = opt.rows || 3;
      } else {
        input.type = opt.type || 'text';
        if (opt.min != null) input.min = opt.min;
        if (opt.max != null) input.max = opt.max;
      }
      if (opt.placeholder) input.placeholder = opt.placeholder;
      input.value = value == null ? '' : String(value);
      input.addEventListener(opt.choices ? 'change' : 'input', () => {
        onValue(input.value);
        sync();
      });
      return input;
    }

    function refresh() {
      const controls = () => Array.from(body.querySelectorAll('button,input,select,textarea'));
      const prev = controls().indexOf(doc.activeElement);
      body.replaceChildren();
      nav.replaceChildren();
      sections = [];
      definition.render({ section, field, el, button, text: (p, t) => el('p', p, t), refresh }, state, level);
      show(Math.max(0, Math.min(active, sections.length - 1)));
      sync();
      if (prev >= 0) {
        const next = controls()[prev];
        if (next && !next.closest('[hidden]')) next.focus({ preventScroll: true });
      }
    }

    refresh();
  }

  global.openLab = openLab;
})(window);

/* === labs/01-styles.js === */
/* Injected scoped stylesheet for all offline interactive labs — NAEM Formal-Modern Palette */
window.HubLabStyles = `
.hub-workbook{border:1px solid #cbd5e1;border-top:3px solid #1b365d;background:#ffffff;border-radius:14px;padding:1.45rem;margin-top:.75rem;color:#1e293b;font:15px/1.6 "Segoe UI Variable","Segoe UI",-apple-system,sans-serif;box-shadow:0 4px 18px -6px rgba(15,31,56,.1)}
.hw-head{border-bottom:1px solid #e2e8f0;padding-bottom:.95rem;margin-bottom:1.15rem}
.hw-marker{margin:0;font-size:.73rem;letter-spacing:.11em;font-weight:800;color:#c59b27;text-transform:uppercase}
.hw-head h2{margin:.28rem 0 .35rem;font-size:1.26rem;letter-spacing:-.015em;color:#0f1f38;font-weight:800}
.hw-note{margin:0;font-size:.9rem;color:#64748b}
.hw-nav{display:flex;flex-wrap:wrap;gap:.45rem;margin-bottom:1.2rem;padding:.38rem;background:#f1f5f9;border-radius:10px;border:1px solid #e2e8f0}
.hw-nav button{border:1px solid transparent;background:transparent;color:#64748b;min-height:38px;padding:.45rem .95rem;border-radius:8px;cursor:pointer;font-weight:650;font-size:.88rem;transition:all .15s ease}
.hw-nav button:hover{color:#1b365d;background:#fff}
.hw-nav button[aria-pressed="true"]{background:#1b365d;color:#fff;box-shadow:0 2px 8px rgba(27,54,93,.28)}
.hw-panel h3{margin:.1rem 0 .35rem;font-size:1.08rem;color:#0f1f38;font-weight:750}
.hw-intro{margin:0 0 1rem;font-size:.92rem;color:#64748b}
.hw-field{display:flex;flex-direction:column;gap:.32rem;margin-bottom:.85rem;font-size:.88rem;font-weight:650;color:#334155}
.hw-field input,.hw-field select,.hw-field textarea{font:inherit;font-weight:400;padding:.52rem .72rem;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#1e293b;width:100%;line-height:1.45}
.hw-field input,.hw-field select{min-height:40px}
.hw-field input:focus,.hw-field select:focus,.hw-field textarea:focus{outline:none;border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.14)}
.hw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13.5rem),1fr));gap:.85rem;margin-bottom:1rem;align-items:stretch}
.hw-card{border:1px solid #e2e8f0;background:#f8fafc;padding:1rem 1.05rem;border-radius:10px;display:flex;flex-direction:column;justify-content:space-between;gap:.3rem}
.hw-card span{font-size:.82rem;color:#64748b;font-weight:600;line-height:1.35}
.hw-card strong{display:block;font-size:1.25rem;color:#1b365d;font-weight:800;font-variant-numeric:tabular-nums}
.hw-warn{background:#fffbeb;color:#92400e;border:1px solid #fde68a;border-left:4px solid #c59b27;padding:.75rem .95rem;margin:.7rem 0;border-radius:9px;font-size:.9rem}
.hw-ok{background:#f0fdfa;color:#0f766e;border:1px solid #99f6e4;border-left:4px solid #0d9488;padding:.75rem .95rem;margin:.7rem 0;border-radius:9px;font-size:.9rem}
.table-wrap{overflow-x:auto;margin:.75rem 0 1rem;border:1px solid #e2e8f0;border-radius:10px;background:#fff}
.hub-workbook table{width:100%;border-collapse:collapse;font-size:.88rem;table-layout:auto}
.hub-workbook th,.hub-workbook td{border-bottom:1px solid #e2e8f0;padding:.55rem .65rem;text-align:left;vertical-align:middle}
.hub-workbook tr:last-child td{border-bottom:0}
.hub-workbook th{background:#eff6ff;color:#1b365d;font-weight:750;font-size:.82rem;white-space:nowrap}
.hub-workbook tbody tr:nth-child(even){background:#f8fafc}
.hub-workbook td .hw-field{margin-bottom:0;gap:0}
.hub-workbook td .hw-field input,.hub-workbook td .hw-field select{min-height:36px;padding:.38rem .55rem;font-size:.87rem}
.hw-bar-row{display:grid;grid-template-columns:minmax(8.5rem,11.5rem) 1fr 3.6rem;align-items:center;gap:.75rem;margin:.55rem 0 .2rem;font-size:.9rem}
.hw-bar-row strong{text-align:right;font-variant-numeric:tabular-nums;color:#1b365d}
.hw-bar-track{height:14px;background:#e2e8f0;border-radius:999px;overflow:hidden}
.hw-bar-fill{height:100%;background:linear-gradient(90deg,#1b365d,#2563eb);border-radius:999px;transition:width .25s ease}
.hw-foot{border-top:1px solid #e2e8f0;margin-top:1.3rem;padding-top:1.05rem}
.hw-foot details{margin-bottom:.85rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:.75rem 1rem}
.hw-foot summary{cursor:pointer;font-weight:700;color:#1b365d}
.hw-foot pre{background:#0f1f38;color:#e2e8f0;padding:1rem;border-radius:8px;overflow:auto;max-height:16rem;font-size:.82rem;white-space:pre-wrap;margin:.65rem 0 0;line-height:1.55}
.hw-actions{display:flex;flex-wrap:wrap;gap:.55rem;margin-bottom:.5rem;align-items:center}
.hw-actions button,.hw-panel button{border:1px solid #cbd5e1;background:#fff;color:#1b365d;min-height:38px;padding:.48rem .95rem;border-radius:8px;cursor:pointer;font-weight:650;font-size:.88rem;transition:all .14s ease}
.hw-actions button:hover,.hw-panel button:hover{background:#eff6ff;border-color:#2563eb;color:#2563eb}
.hw-actions button.hw-primary{background:linear-gradient(135deg,#1b365d,#2563eb);color:#fff;border-color:transparent;box-shadow:0 3px 10px -2px rgba(27,54,93,.35)}
.hw-status{margin:.35rem 0 0;font-size:.84rem;color:#64748b}
`;

/* === labs/10-b01-capacity.js === */
/* 10-b01-capacity.js — B01: Tự đánh giá năng lực số & Kế hoạch kết nối gia đình */
(function () {
  'use strict';

  var LEVEL_CRITERIA = {
    mn: [
      { name: 'Quản lý hồ sơ sức khỏe, dinh dưỡng trẻ bằng biểu mẫu chuẩn', score: '2', evidence: 'Còn ghi sổ giấy song song với bảng tính' },
      { name: 'Kênh thông báo thực đơn và hoạt động hằng ngày tới phụ huynh', score: '2', evidence: 'Đang dùng nhiều nhóm Zalo tự phát theo lớp' },
      { name: 'Quy định bảo vệ hình ảnh và thông tin cá nhân của trẻ', score: '1', evidence: 'Chưa có văn bản thống nhất toàn trường' }
    ],
    th: [
      { name: 'Đồng bộ sổ liên lạc điện tử và lịch thông báo khối 1–5', score: '2', evidence: 'Đạt khoảng 70% phụ huynh cài đặt và đọc tin' },
      { name: 'Kho học liệu số tương tác hỗ trợ đọc – tính theo khối', score: '2', evidence: 'Mới có ở khối 4–5, chưa có chuẩn đặt tên' },
      { name: 'Quy trình tiếp nhận phản hồi phụ huynh ngoài giờ hành chính', score: '1', evidence: 'GVCN tự trả lời rải rác gây quá tải buổi tối' }
    ],
    thcs: [
      { name: 'Liên thông dữ liệu chuyên cần và đánh giá giữa GV bộ môn – GVCN', score: '2', evidence: 'Còn phải tổng hợp thủ công cuối tuần' },
      { name: 'Kênh thông báo chính thức với phụ huynh khối 6–9', score: '2', evidence: 'Có cổng thông tin nhưng ít phụ huynh theo dõi' },
      { name: 'Bồi dưỡng năng lực số thực hành cho tổ trưởng và giáo viên', score: '2', evidence: 'Đã tập huấn đầu năm nhưng chưa có nhóm kèm cặp' }
    ],
    thpt: [
      { name: 'Hệ thống quản trị học bạ số và theo dõi tổ hợp môn tự chọn', score: '3', evidence: 'Đã vận hành nhưng cần rà soát quy trình ký số' },
      { name: 'Kênh tư vấn học tập – hướng nghiệp tách biệt tin thông báo chung', score: '2', evidence: 'Đang gộp chung nhóm lớp dễ trôi thông tin' },
      { name: 'Phân tích dữ liệu lớn (Big Data) từ kết quả kiểm tra định kỳ', score: '1', evidence: 'Mới xuất bảng điểm, chưa phân tích xu hướng theo khối' }
    ]
  };

  function seed(level) {
    var items = (LEVEL_CRITERIA[level] || LEVEL_CRITERIA.th).map(function (c) {
      return { name: c.name, score: c.score, evidence: c.evidence };
    });
    return {
      items: items,
      channel: '1 kênh chính thức toàn trường (cổng thông tin / ứng dụng đã phê duyệt)',
      owner: 'Phó Hiệu trưởng duyệt nội dung; GVCN đầu mối tiếp nhận phản hồi lớp',
      sla: 'Tin thường: gửi 17:00 hằng ngày, phản hồi trong 24 giờ làm việc; Tin khẩn: gắn [KHẨN]',
      privateRule: 'Điểm số cá nhân, sức khỏe, tâm lý, kỷ luật học sinh chỉ trao đổi 1–1, không đăng nhóm chung.'
    };
  }

  function render(ui, state) {
    var s1 = ui.section('Phần 1: Tự đánh giá theo cấp học', 'Chấm mức độ hiện tại (1 = Chưa đạt/mới bắt đầu, 2 = Đang triển khai, 3 = Ổn định) và ghi rõ minh chứng kiểm chứng được.');
    var total = 0;
    state.items.forEach(function (item, idx) {
      total += Number(item.score) || 0;
      var card = ui.el('div', s1);
      card.className = 'hw-card';
      card.style.marginBottom = '.7rem';
      ui.field(card, 'Tiêu chí ưu tiên ' + (idx + 1), item.name, function (v) { item.name = v; });
      ui.field(card, 'Mức tự đánh giá (1–3)', item.score, function (v) { item.score = v; ui.refresh(); }, {
        choices: [
          { value: '1', label: 'Mức 1 — Mới bắt đầu / còn khoảng trống lớn' },
          { value: '2', label: 'Mức 2 — Đang triển khai nhưng chưa đồng bộ' },
          { value: '3', label: 'Mức 3 — Ổn định, có minh chứng định kỳ' }
        ]
      });
      ui.field(card, 'Minh chứng thực tế tại đơn vị', item.evidence, function (v) { item.evidence = v; }, { multiline: true, rows: 2 });
    });
    var avg = state.items.length ? (total / state.items.length).toFixed(1) : '0.0';
    ui.el('p', s1, 'Điểm trung bình 3 tiêu chí ưu tiên: ' + avg + ' / 3.0 (dùng để định vị điểm cần ưu tiên trong 30 ngày).').className = 'hw-ok';

    var s2 = ui.section('Phần 2: Kế hoạch kết nối gia đình hai chiều', 'Phân định rõ kênh chính thức, đầu mối trả lời, thời hạn phản hồi và ranh giới trao đổi riêng.');
    ui.field(s2, 'Kênh thông báo chính thức', state.channel, function (v) { state.channel = v; });
    ui.field(s2, 'Đầu mối duyệt và tiếp nhận phản hồi', state.owner, function (v) { state.owner = v; });
    ui.field(s2, 'Khung giờ gửi & thời hạn phản hồi', state.sla, function (v) { state.sla = v; });
    ui.field(s2, 'Quy tắc nội dung chỉ trao đổi riêng (1–1)', state.privateRule, function (v) { state.privateRule = v; }, { multiline: true });
  }

  function report(state) {
    var lines = ['=== 1. PHIẾU TỰ ĐÁNH GIÁ CHUYỂN ĐỔI SỐ ==='];
    state.items.forEach(function (it, i) {
      lines.push((i + 1) + '. ' + it.name + ' [Mức ' + it.score + '/3]');
      lines.push('   Minh chứng: ' + (it.evidence || '(chưa ghi)'));
    });
    lines.push('', '=== 2. KẾ HOẠCH KẾT NỐI GIA ĐÌNH ===');
    lines.push('- Kênh chính thức: ' + state.channel);
    lines.push('- Đầu mối phụ trách: ' + state.owner);
    lines.push('- Khung giờ & thời hạn phản hồi: ' + state.sla);
    lines.push('- Quy tắc trao đổi riêng: ' + state.privateRule);
    return lines.join('\n');
  }

  window.HubLabs.register('b01', { title: 'Tự đánh giá năng lực số & Kết nối gia đình', seed: seed, render: render, report: report });
})();

/* === labs/11-b02-raci.js === */
/* 11-b02-raci.js — B02: Ma trận RACI & Quy tắc văn hóa số */
(function () {
  'use strict';

  var SCENARIOS = {
    mn: { process: 'Gửi thông báo sức khỏe/dinh dưỡng hằng ngày cho phụ huynh', steps: ['Giáo viên ghi nhận tình hình trẻ', 'Nhân viên y tế tổng hợp', 'Phó hiệu trưởng duyệt', 'Đăng lên app/Zalo', 'Phụ huynh phản hồi'] },
    th: { process: 'Đăng thông báo nghỉ học đột xuất lên nhóm lớp', steps: ['Tiếp nhận chỉ đạo nghỉ học', 'Soạn nội dung thông báo', 'Ban giám hiệu duyệt', 'GVCN gửi lên nhóm lớp', 'Tổng hợp xác nhận phụ huynh'] },
    thcs: { process: 'Cập nhật điểm kiểm tra giữa kỳ lên hệ thống', steps: ['GV bộ môn nhập điểm', 'Tổ trưởng kiểm tra chéo', 'Thư ký hội đồng tổng hợp', 'Phó HT phê duyệt', 'Công bố cho HS và PH'] },
    thpt: { process: 'Phát hành học bạ điện tử cuối năm', steps: ['GV nhập nhận xét và điểm', 'Tổ trưởng xác nhận', 'Thư ký đối chiếu dữ liệu', 'Hiệu trưởng ký số', 'Phát hành cho HS/PH trên cổng'] }
  };

  var ROLES_DEFAULT = ['Hiệu trưởng', 'Phó hiệu trưởng', 'GVCN', 'GV bộ môn', 'Nhân viên CNTT', 'Tổ trưởng CM'];

  function seed(level) {
    var sc = SCENARIOS[level] || SCENARIOS.th;
    var matrix = sc.steps.map(function (step) {
      var row = { step: step };
      ROLES_DEFAULT.forEach(function (role) { row[role] = ''; });
      return row;
    });
    return {
      process: sc.process,
      roles: ROLES_DEFAULT.slice(),
      matrix: matrix,
      culture: {
        rules: [
          'Chỉ đăng thông tin đã được duyệt lên nhóm chính thức.',
          'Trả lời phản hồi phụ huynh trong vòng 24 giờ làm việc.',
          'Không chia sẻ thông tin cá nhân học sinh trên nhóm chung.'
        ],
        dialogue: { situation: 'Giáo viên lo ngại bị kiểm soát khi dùng hệ thống mới', response: '' }
      }
    };
  }

  function render(ui, state, level) {
    /* Section 1 — RACI Matrix */
    var sec1 = ui.section('Phần 1: Ma trận RACI', 'R = thực hiện, A = chịu trách nhiệm cuối cùng (mỗi bước chỉ 1 A), C = tham vấn, I = nhận thông tin. Gõ R/A/C/I vào ô tương ứng.');
    ui.field(sec1, 'Quy trình', state.process, function (v) { state.process = v; });

    var tbl = ui.el('div', sec1);
    tbl.className = 'table-wrap';
    var table = ui.el('table', tbl);
    var thead = ui.el('thead', table);
    var headRow = ui.el('tr', thead);
    ui.el('th', headRow, 'Bước');
    state.roles.forEach(function (role) { ui.el('th', headRow, role); });
    var tbody = ui.el('tbody', table);

    state.matrix.forEach(function (row, ri) {
      var tr = ui.el('tr', tbody);
      ui.el('td', tr, row.step);
      state.roles.forEach(function (role) {
        var td = ui.el('td', tr);
        ui.field(td, '', row[role] || '', function (v) {
          var clean = v.toUpperCase().replace(/[^RACI]/g, '').charAt(0);
          state.matrix[ri][role] = clean;
        });
      });
    });

    /* Section 2 — Digital culture */
    var sec2 = ui.section('Phần 2: Quy tắc văn hóa số', 'Soạn 3 quy tắc ứng xử trên môi trường số và viết kịch bản đối thoại.');
    state.culture.rules.forEach(function (rule, i) {
      ui.field(sec2, 'Quy tắc ' + (i + 1), rule, function (v) { state.culture.rules[i] = v; });
    });
    ui.button(sec2, '+ Thêm quy tắc', function () { state.culture.rules.push(''); ui.refresh(); });
    ui.field(sec2, 'Tình huống đối thoại', state.culture.dialogue.situation, function (v) { state.culture.dialogue.situation = v; }, { multiline: true });
    ui.field(sec2, 'Phản hồi của bạn', state.culture.dialogue.response, function (v) { state.culture.dialogue.response = v; }, { multiline: true });
  }

  function report(state) {
    var lines = ['=== MA TRẬN RACI ===', 'Quy trình: ' + state.process, ''];
    var header = 'Bước | ' + state.roles.join(' | ');
    lines.push(header);
    lines.push(header.replace(/[^|]/g, '-'));
    state.matrix.forEach(function (row) {
      var cells = [row.step];
      state.roles.forEach(function (role) { cells.push(row[role] || '.'); });
      lines.push(cells.join(' | '));
    });
    // Check: each step should have exactly 1 A
    var warnings = [];
    state.matrix.forEach(function (row) {
      var aCount = state.roles.filter(function (r) { return row[r] === 'A'; }).length;
      if (aCount === 0) warnings.push('Bước "' + row.step + '": chưa có A');
      if (aCount > 1) warnings.push('Bước "' + row.step + '": có ' + aCount + ' A (nên chỉ 1)');
    });
    if (warnings.length) { lines.push('', 'Cảnh báo:'); warnings.forEach(function (w) { lines.push('  - ' + w); }); }
    lines.push('', '=== QUY TẮC VĂN HÓA SỐ ===');
    state.culture.rules.forEach(function (r, i) { if (r) lines.push((i + 1) + '. ' + r); });
    lines.push('', 'Tình huống: ' + state.culture.dialogue.situation);
    lines.push('Phản hồi: ' + (state.culture.dialogue.response || '(chưa soạn)'));
    return lines.join('\n');
  }

  window.HubLabs.register('b02', { title: 'Ma trận RACI & Quy tắc văn hóa số', seed: seed, render: render, report: report });
})();

/* === labs/12-b03-kanban.js === */
/* 12-b03-kanban.js — B03: Tinh gọn quy trình & Điều hành bằng Kanban */
(function () {
  'use strict';

  var SEEDS = {
    mn: [
      { title: 'Tổng hợp sĩ số ăn bán trú theo nhóm lớp', owner: 'GV lớp / Y tế', due: '08:30 hằng ngày', col: 'Đang làm' },
      { title: 'Rà soát phiếu kiểm thực 3 bước tuần', owner: 'Phó HT nuôi dưỡng', due: 'Thứ 6', col: 'Chờ duyệt' },
      { title: 'Bỏ bước chép tay sĩ số từ Zalo sang sổ giấy', owner: 'Văn thư', due: 'Tuần tới', col: 'Cần làm' }
    ],
    th: [
      { title: 'Thu biểu mẫu kế hoạch hoạt động trải nghiệm khối 1–5', owner: 'Tổ trưởng khối', due: 'Thứ 4', col: 'Đang làm' },
      { title: 'Ký số thông báo lịch kiểm tra giữa kỳ', owner: 'Hiệu trưởng', due: 'Thứ 5', col: 'Chờ duyệt' },
      { title: 'Chuẩn hóa 1 biểu mẫu báo cáo chuyên cần tuần', owner: 'Phó HT chuyên môn', due: 'Hoàn tất', col: 'Hoàn thành' }
    ],
    thcs: [
      { title: 'Thu danh sách đăng ký học sinh giỏi cấp trường', owner: 'Tổ trưởng CM', due: 'Thứ 3', col: 'Đang làm' },
      { title: 'Đối chiếu kế hoạch dạy học học kỳ II', owner: 'Phó HT chuyên môn', due: 'Thứ 6', col: 'Chờ duyệt' },
      { title: 'Bỏ bước gửi trùng tệp Word qua 3 nhóm chat', owner: 'Cán bộ CNTT', due: 'Tuần này', col: 'Cần làm' }
    ],
    thpt: [
      { title: 'Phân công coi thi thử tốt nghiệp khối 12', owner: 'Thư ký hội đồng', due: 'Thứ 4', col: 'Đang làm' },
      { title: 'Ký số quyết định thành lập hội đồng chấm thi', owner: 'Hiệu trưởng', due: 'Thứ 5', col: 'Chờ duyệt' },
      { title: 'Kiểm thử biểu mẫu tổng hợp kết quả ôn tập theo môn', owner: 'Tổ trưởng CM', due: 'Hoàn tất', col: 'Hoàn thành' }
    ]
  };

  var COLS = ['Cần làm', 'Đang làm', 'Chờ duyệt', 'Hoàn thành'];

  function seed(level) {
    return {
      removedStep: 'Bỏ bước giáo viên gửi ảnh chụp/tệp rời qua nhóm chat rồi lãnh đạo tự ghép tay vào bảng tổng hợp.',
      wipLimit: '3',
      cards: (SEEDS[level] || SEEDS.th).map(function (c) { return Object.assign({}, c); }),
      formFields: 'Mã đơn vị/Lớp, Người nộp, Kỳ báo cáo, Số liệu tổng hợp (giả lập), Ghi chú vướng mắc'
    };
  }

  function render(ui, state) {
    var s1 = ui.section('Phần 1: Bảng Kanban điều phối công việc', 'Cập nhật trạng thái từng đầu việc. Kiểm tra giới hạn việc đang làm (WIP) để phát hiện điểm nghẽn chờ duyệt.');
    ui.field(s1, 'Bước nhập trùng đã loại bỏ trước khi số hóa', state.removedStep, function (v) { state.removedStep = v; }, { multiline: true, rows: 2 });
    ui.field(s1, 'Giới hạn tối đa việc "Đang làm" (WIP)', state.wipLimit, function (v) { state.wipLimit = v; ui.refresh(); }, { type: 'number', min: 1, max: 10 });

    var counts = { 'Cần làm': 0, 'Đang làm': 0, 'Chờ duyệt': 0, 'Hoàn thành': 0 };
    state.cards.forEach(function (c) { if (counts[c.col] != null) counts[c.col]++; });

    var grid = ui.el('div', s1);
    grid.className = 'hw-grid';
    COLS.forEach(function (col) {
      var box = ui.el('div', grid);
      box.className = 'hw-card';
      ui.el('span', box, col);
      ui.el('strong', box, counts[col] + ' việc');
    });

    if (counts['Đang làm'] > (Number(state.wipLimit) || 3)) {
      ui.el('p', s1, 'Cảnh báo quá tải: Số việc "Đang làm" (' + counts['Đang làm'] + ') vượt giới hạn WIP (' + state.wipLimit + '). Hãy hoàn tất hoặc điều phối lại trước khi mở việc mới.').className = 'hw-warn';
    }

    var wrap = ui.el('div', s1);
    wrap.className = 'table-wrap';
    var tbl = ui.el('table', wrap);
    var hr = ui.el('tr', ui.el('thead', tbl));
    ['Đầu việc', 'Người phụ trách', 'Hạn xử lý', 'Trạng thái'].forEach(function (h) { ui.el('th', hr, h); });
    var tb = ui.el('tbody', tbl);

    state.cards.forEach(function (card) {
      var tr = ui.el('tr', tb);
      ui.field(ui.el('td', tr), '', card.title, function (v) { card.title = v; });
      ui.field(ui.el('td', tr), '', card.owner, function (v) { card.owner = v; });
      ui.field(ui.el('td', tr), '', card.due, function (v) { card.due = v; });
      ui.field(ui.el('td', tr), '', card.col, function (v) { card.col = v; ui.refresh(); }, { choices: COLS });
    });

    ui.button(s1, '+ Thêm thẻ công việc', function () {
      state.cards.push({ title: 'Đầu việc mới', owner: 'Tổ chuyên môn', due: 'Cuối tuần', col: 'Cần làm' });
      ui.refresh();
    });

    var s2 = ui.section('Phần 2: Chuẩn hóa biểu mẫu & kiểm thử giả lập', 'Xác định các trường tối thiểu cần thu thập để không bắt giáo viên nhập lại thông tin đã có.');
    ui.field(s2, 'Danh sách trường bắt buộc trên biểu mẫu (tối đa 5–7 trường)', state.formFields, function (v) { state.formFields = v; }, { multiline: true });
    ui.el('p', s2, 'Mẹo kiểm thử: Gửi thử 1 bản ghi giả lập và xác nhận dữ liệu tự đổ đúng cột trên bảng tổng hợp trước khi phát hành cho toàn trường.').className = 'hw-ok';
  }

  function report(state) {
    var lines = [
      '=== 1. TINH GỌN QUY TRÌNH ===',
      'Bước trùng đã bỏ: ' + state.removedStep,
      'Giới hạn WIP: ' + state.wipLimit,
      '',
      '=== 2. BẢNG KANBAN ==='
    ];
    state.cards.forEach(function (c, i) {
      lines.push((i + 1) + '. [' + c.col + '] ' + c.title + ' — Phụ trách: ' + c.owner + ' | Hạn: ' + c.due);
    });
    lines.push('', '=== 3. TRƯỜNG BIỂU MẪU CHUẨN ===', state.formFields);
    return lines.join('\n');
  }

  window.HubLabs.register('b03', { title: 'Tinh gọn quy trình & Bảng Kanban điều hành', seed: seed, render: render, report: report });
})();

/* === labs/13-b04-data-security.js === */
/* 13-b04-data-security.js — B04: Làm sạch dữ liệu giả lập & Ma trận phân quyền */
(function () {
  'use strict';

  function seed(level) {
    var prefix = level.toUpperCase();
    return {
      rows: [
        { code: prefix + '-001', group: 'Lớp 1A', metric: '96', date: '2026-09-15' },
        { code: prefix + '-001', group: 'lớp 1a', metric: '96', date: '15/09/2026' },
        { code: prefix + '-002', group: 'Lớp 1B', metric: '', date: '2026-09-15' },
        { code: prefix + '-003', group: 'Lớp 1C', metric: '94', date: '2026-09-15' }
      ],
      perms: [
        { role: 'Hiệu trưởng / Phó HT', view: 'Toàn trường', edit: 'Chỉ duyệt/khóa sổ', approve: 'Có' },
        { role: 'Tổ trưởng chuyên môn', view: 'Theo tổ/khối', edit: 'Kiểm tra chéo', approve: 'Xác nhận tổ' },
        { role: 'Giáo viên lớp/bộ môn', view: 'Lớp phụ trách', edit: 'Nhập dữ liệu lớp mình', approve: 'Không' },
        { role: 'Cán bộ CNTT', view: 'Cấu hình kỹ thuật', edit: 'Sao lưu & phân quyền', approve: 'Không duyệt nghiệp vụ' }
      ],
      incidentPlan: 'Bước 1: Thu hồi liên kết/tài khoản bị lộ ngay lập tức. Bước 2: Ghi nhận phạm vi và báo Hiệu trưởng + CNTT trong 2 giờ. Bước 3: Rà soát lại quyền truy cập và thông báo đối tượng bị ảnh hưởng theo quy định pháp luật hiện hành.'
    };
  }

  function analyzeRows(rows) {
    var seen = new Set();
    var issues = [];
    rows.forEach(function (r, idx) {
      var n = idx + 1;
      if (!r.code.trim()) issues.push('Dòng ' + n + ': thiếu mã bản ghi giả lập.');
      else if (seen.has(r.code.trim().toUpperCase())) issues.push('Dòng ' + n + ': trùng mã ' + r.code + '.');
      else seen.add(r.code.trim().toUpperCase());

      if (!r.metric.trim()) issues.push('Dòng ' + n + ': thiếu số liệu chỉ tiêu.');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date.trim())) issues.push('Dòng ' + n + ': ngày "' + r.date + '" chưa theo chuẩn YYYY-MM-DD.');
      if (/^[=+\-@]/.test(r.group.trim())) issues.push('Dòng ' + n + ': ô nhóm/lớp bắt đầu bằng ký tự công thức nguy hiểm.');
    });
    return issues;
  }

  function render(ui, state) {
    var s1 = ui.section('Phần 1: Làm sạch dữ liệu giả lập (Đúng – Đủ – Sạch – Sống)', 'Phát hiện và sửa trực tiếp các dòng trùng mã, thiếu số liệu hoặc sai định dạng ngày (chuẩn YYYY-MM-DD).');
    var issues = analyzeRows(state.rows);
    if (issues.length) {
      ui.el('div', s1, 'Phát hiện ' + issues.length + ' lỗi dữ liệu: ' + issues.join(' ')).className = 'hw-warn';
    } else {
      ui.el('div', s1, 'Tuyệt vời! Toàn bộ bản ghi giả lập đã đạt chuẩn Đúng – Đủ – Sạch – Sống (không trùng mã, đủ số liệu, đúng định dạng YYYY-MM-DD).').className = 'hw-ok';
    }

    var wrap = ui.el('div', s1);
    wrap.className = 'table-wrap';
    var tbl = ui.el('table', wrap);
    var hr = ui.el('tr', ui.el('thead', tbl));
    ['Mã giả lập', 'Nhóm/Lớp', 'Chỉ số (%)', 'Ngày (YYYY-MM-DD)', 'Thao tác'].forEach(function (h) { ui.el('th', hr, h); });
    var tb = ui.el('tbody', tbl);

    state.rows.forEach(function (row, idx) {
      var tr = ui.el('tr', tb);
      ui.field(ui.el('td', tr), '', row.code, function (v) { row.code = v; ui.refresh(); });
      ui.field(ui.el('td', tr), '', row.group, function (v) { row.group = v; ui.refresh(); });
      ui.field(ui.el('td', tr), '', row.metric, function (v) { row.metric = v; ui.refresh(); });
      ui.field(ui.el('td', tr), '', row.date, function (v) { row.date = v; ui.refresh(); });
      var tdAct = ui.el('td', tr);
      ui.button(tdAct, 'Xóa dòng', function () { state.rows.splice(idx, 1); ui.refresh(); });
    });

    var s2 = ui.section('Phần 2: Ma trận phân quyền & Ứng phó sự cố', 'Áp dụng nguyên tắc quyền tối thiểu (Xem / Sửa / Duyệt) và quy trình xử lý khi lộ thông tin.');
    var pWrap = ui.el('div', s2);
    pWrap.className = 'table-wrap';
    var pTbl = ui.el('table', pWrap);
    var phr = ui.el('tr', ui.el('thead', pTbl));
    ['Vai trò', 'Quyền Xem', 'Quyền Sửa', 'Quyền Duyệt'].forEach(function (h) { ui.el('th', phr, h); });
    var ptb = ui.el('tbody', pTbl);
    state.perms.forEach(function (p) {
      var tr = ui.el('tr', ptb);
      ui.el('td', tr, p.role);
      ui.field(ui.el('td', tr), '', p.view, function (v) { p.view = v; });
      ui.field(ui.el('td', tr), '', p.edit, function (v) { p.edit = v; });
      ui.field(ui.el('td', tr), '', p.approve, function (v) { p.approve = v; });
    });
    ui.field(s2, 'Quy trình xử lý sự cố lộ dữ liệu (mang tính phòng vệ)', state.incidentPlan, function (v) { state.incidentPlan = v; }, { multiline: true, rows: 3 });
  }

  function report(state) {
    var issues = analyzeRows(state.rows);
    var lines = ['=== 1. KẾT QUẢ LÀM SẠCH DỮ LIỆU GIẢ LẬP ===', 'Trạng thái: ' + (issues.length ? 'Còn ' + issues.length + ' lỗi' : 'Đạt chuẩn sạch')];
    state.rows.forEach(function (r) {
      lines.push('- ' + r.code + ' | ' + r.group + ' | ' + r.metric + '% | ' + r.date);
    });
    lines.push('', '=== 2. MA TRẬN PHÂN QUYỀN ===');
    state.perms.forEach(function (p) {
      lines.push('- ' + p.role + ': Xem=' + p.view + ' | Sửa=' + p.edit + ' | Duyệt=' + p.approve);
    });
    lines.push('', '=== 3. QUY TRÌNH ỨNG PHÓ SỰ CỐ ===', state.incidentPlan);
    return lines.join('\n');
  }

  window.HubLabs.register('b04', { title: 'Làm sạch dữ liệu giả lập & Ma trận phân quyền', seed: seed, render: render, report: report });
})();

/* === labs/14-b05-prompt-notebook.js === */
/* 14-b05-prompt-notebook.js — B05: Khung Prompt R-C-T-I-F & Kiểm chứng sổ tay văn bản */
(function () {
  'use strict';

  var SEEDS = {
    mn: {
      role: 'Phó Hiệu trưởng phụ trách nuôi dưỡng trường Mầm non',
      context: 'Đầu mùa giao mùa, trường cần gửi hướng dẫn phòng bệnh đường hô hấp cho phụ huynh 12 nhóm lớp (chỉ dùng thông tin chung, không ghi tên trẻ).',
      task: 'Soạn dự thảo thông báo ngắn gọn, dễ đọc trên điện thoại gửi phụ huynh.',
      instruction: 'Văn phong gần gũi, rõ 3 việc phụ huynh cần phối hợp; không bịa số liệu dịch tễ; nếu thiếu mốc thời gian hãy để trống [điền ngày].',
      format: 'Tiêu đề + 3 gạch đầu dòng hành động + dòng liên hệ đầu mối y tế trường.'
    },
    th: {
      role: 'Hiệu trưởng trường Tiểu học',
      context: 'Chuẩn bị tổ chức Ngày hội đọc sách cấp trường cho học sinh khối 1–5 bằng nguồn lực hiện có.',
      task: 'Soạn dàn ý kế hoạch tổ chức dài tối đa 1 trang A4.',
      instruction: 'Chỉ bám sát 4 hoạt động chính, nêu rõ phân công tổng phụ trách và GVCN; không tự thêm kinh phí ngoài ngân sách.',
      format: '4 mục đánh số + bảng phân công 3 cột (Công việc | Phụ trách | Mốc hoàn thành).'
    },
    thcs: {
      role: 'Phó Hiệu trưởng chuyên môn trường THCS',
      context: 'Sau khi tổng hợp số liệu giả lập kiểm tra giữa kỳ, cần chuẩn bị nội dung họp 4 tổ chuyên môn.',
      task: 'Soạn chương trình họp và 3 câu hỏi gợi mở tìm giải pháp hỗ trợ học sinh chưa đạt.',
      instruction: 'Không xếp hạng thi đua giáo viên; tập trung vào biện pháp hỗ trợ học tập và phân công kèm cặp.',
      format: 'Khung thời lượng 60 phút + danh sách 3 câu hỏi thảo luận.'
    },
    thpt: {
      role: 'Tổ trưởng chuyên môn trường THPT',
      context: 'Chuẩn bị kế hoạch ôn tập và tư vấn chọn tổ hợp môn cho khối 11–12 trong học kỳ II.',
      task: 'Soạn dự thảo thông báo lịch tư vấn và bộ 5 câu hỏi thường gặp cho học sinh, phụ huynh.',
      instruction: 'Bám sát quy định hiện hành; mọi chỗ cần dẫn số hiệu văn bản phải ghi [CẦN KIỂM CHỨNG NGUỒN GỐC].',
      format: 'Mục lục lịch tư vấn + bảng 5 câu hỏi/trả lời ngắn gọn.'
    }
  };

  function seed(level) {
    var base = SEEDS[level] || SEEDS.th;
    return {
      r: base.role,
      c: base.context,
      t: base.task,
      i: base.instruction,
      f: base.format,
      qIn: 'Trong tài liệu nội bộ mẫu, thời hạn phản hồi đề xuất của phụ huynh là bao lâu?',
      aIn: 'Theo Mục 2 tài liệu mẫu: phản hồi trong vòng 24 giờ làm việc [đã đối chiếu đoạn gốc ngày hôm nay].',
      qOut: 'Trường có được phép thu thêm khoản phí phần mềm AI bắt buộc từ phụ huynh không?',
      aOut: 'Tài liệu trong sổ tay KHÔNG có căn cứ quy định nội dung này -> Cần tra cứu văn bản quản lý tài chính hiện hành của Sở/Bộ GD&ĐT, không để AI tự suy đoán.'
    };
  }

  function detectPII(text) {
    var warns = [];
    if (/\b0\d{9}\b/.test(text)) warns.push('Phát hiện chuỗi giống số điện thoại.');
    if (/\b\d{12}\b/.test(text)) warns.push('Phát hiện chuỗi 12 chữ số giống số CCCD/định danh.');
    if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/.test(text)) warns.push('Phát hiện địa chỉ email cá nhân.');
    return warns;
  }

  function render(ui, state) {
    var s1 = ui.section('Phần 1: Thiết kế câu lệnh chuẩn R-C-T-I-F', 'Điền đủ 5 thành phần. Hệ thống tự kiểm tra dấu hiệu lộ thông tin cá nhân (SĐT, CCCD, email) trước khi bạn sao chép sang công cụ AI.');
    var combined = [state.r, state.c, state.t, state.i, state.f].join(' ');
    var pii = detectPII(combined);
    if (pii.length) {
      ui.el('div', s1, 'Cảnh báo an toàn dữ liệu: ' + pii.join(' ') + ' Hãy ẩn danh ngay trước khi đưa vào AI công cộng!').className = 'hw-warn';
    } else {
      ui.el('div', s1, 'Kiểm tra sơ bộ: Chưa phát hiện SĐT, CCCD hay email cá nhân trong câu lệnh.').className = 'hw-ok';
    }

    ui.field(s1, 'R — Vai trò (Role)', state.r, function (v) { state.r = v; ui.refresh(); });
    ui.field(s1, 'C — Bối cảnh (Context)', state.c, function (v) { state.c = v; ui.refresh(); }, { multiline: true, rows: 2 });
    ui.field(s1, 'T — Nhiệm vụ (Task)', state.t, function (v) { state.t = v; ui.refresh(); }, { multiline: true, rows: 2 });
    ui.field(s1, 'I — Hướng dẫn & Rào chắn (Instruction)', state.i, function (v) { state.i = v; ui.refresh(); }, { multiline: true, rows: 2 });
    ui.field(s1, 'F — Định dạng đầu ra (Format)', state.f, function (v) { state.f = v; ui.refresh(); });

    var s2 = ui.section('Phần 2: Bài kiểm chứng sổ tay tra cứu (NotebookLM)', 'Thử nghiệm song song 1 câu hỏi CÓ trong nguồn và 1 câu hỏi NGOÀI nguồn để rèn kỹ năng phát hiện ảo giác.');
    ui.field(s2, 'Câu hỏi 1 (Có căn cứ trong bộ nguồn)', state.qIn, function (v) { state.qIn = v; });
    ui.field(s2, 'Kết quả đối chiếu đoạn gốc & ngày kiểm tra', state.aIn, function (v) { state.aIn = v; }, { multiline: true, rows: 2 });
    ui.field(s2, 'Câu hỏi 2 (Ngoài phạm vi bộ nguồn)', state.qOut, function (v) { state.qOut = v; });
    ui.field(s2, 'Cách xử lý khi nguồn không đủ căn cứ', state.aOut, function (v) { state.aOut = v; }, { multiline: true, rows: 2 });
  }

  function report(state) {
    return [
      '=== 1. CÂU LỆNH CHUẨN R-C-T-I-F ===',
      'Vai trò (R): ' + state.r,
      'Bối cảnh (C): ' + state.c,
      'Nhiệm vụ (T): ' + state.t,
      'Hướng dẫn (I): ' + state.i,
      'Định dạng (F): ' + state.f,
      '',
      '=== 2. PHIẾU KIỂM CHỨNG SỔ TAY TRA CỨU ===',
      '- Câu hỏi trong nguồn: ' + state.qIn,
      '  Đối chiếu gốc: ' + state.aIn,
      '- Câu hỏi ngoài nguồn: ' + state.qOut,
      '  Xử lý an toàn: ' + state.aOut
    ].join('\n');
  }

  window.HubLabs.register('b05', { title: 'Thiết kế Prompt R-C-T-I-F & Kiểm chứng trích dẫn', seed: seed, render: render, report: report });
})();

/* === labs/15-b06-dashboard-skill.js === */
/* 15-b06-dashboard-skill.js — B06: Dashboard mô phỏng theo cấp học & Đóng gói AI Skill */
(function () {
  'use strict';

  var DATASETS = {
    mn: {
      unit: 'Nhóm lớp Mầm non (giả lập)',
      metricLabel: 'Tỷ lệ chuyên cần & ăn bán trú (%)',
      period: 'Tháng 10/2026 (22 ngày học)',
      rows: [
        { group: 'Nhà trẻ', label: 'Nhóm Cơm A', value: 86, denom: 24, note: 'Đợt cúm mùa tuần 2' },
        { group: 'Mẫu giáo bé', label: 'Lớp Mầm 1', value: 92, denom: 28, note: 'Ổn định' },
        { group: 'Mẫu giáo nhỡ', label: 'Lớp Chồi 1', value: 95, denom: 30, note: 'Ổn định' },
        { group: 'Mẫu giáo lớn', label: 'Lớp Lá 1', value: 97, denom: 32, note: 'Cao nhất trường' }
      ],
      skillName: 'Trợ lý tóm tắt nhận xét tuần gửi phụ huynh Mầm non',
      trigger: 'Cuối ngày thứ 6 khi GV nhập xong bảng quan sát giả lập của nhóm lớp',
      steps: '1. Kiểm tra đủ 3 mục (ăn, ngủ, hoạt động). 2. Viết đoạn nhận xét tích cực, ngắn gọn. 3. Đánh dấu ô chờ GV lớp duyệt trước khi gửi.',
      guardrail: 'Không tự chẩn đoán sức khỏe; không gộp tên nhiều trẻ trong cùng 1 tin nhắn; từ chối nếu thiếu dữ liệu tuần.'
    },
    th: {
      unit: 'Khối Tiểu học (giả lập)',
      metricLabel: 'Tỷ lệ hoàn thành mục tiêu đọc – tính (%)',
      period: 'Giữa Học kỳ I năm học 2026–2027',
      rows: [
        { group: 'Khối 1', label: 'Lớp 1A', value: 88, denom: 34, note: 'Cần hỗ trợ nhóm 4 HS đọc chậm' },
        { group: 'Khối 2', label: 'Lớp 2A', value: 93, denom: 35, note: 'Đạt tiến độ' },
        { group: 'Khối 4', label: 'Lớp 4A', value: 91, denom: 36, note: 'Ổn định' },
        { group: 'Khối 5', label: 'Lớp 5A', value: 96, denom: 35, note: 'Hoàn thành tốt' }
      ],
      skillName: 'Trợ lý gợi ý phiếu củng cố kỹ năng theo nhóm năng lực',
      trigger: 'Khi tổ chuyên môn tải bảng tổng hợp mức đạt giả lập (không có tên HS)',
      steps: '1. Phân loại 3 mức độ cần hỗ trợ. 2. Gợi ý 2 hoạt động luyện tập phù hợp lứa tuổi. 3. Xuất bảng để GV thẩm định sư phạm.',
      guardrail: 'Không chấm điểm thay giáo viên; từ chối nếu tệp có họ tên thật của học sinh.'
    },
    thcs: {
      unit: 'Khối THCS (giả lập)',
      metricLabel: 'Tỷ lệ đạt yêu cầu trở lên môn trọng tâm (%)',
      period: 'Giữa Học kỳ I năm học 2026–2027',
      rows: [
        { group: 'Khối 6', label: 'Lớp 6A1', value: 90, denom: 40, note: 'Mới chuyển cấp, cần kèm phương pháp' },
        { group: 'Khối 7', label: 'Lớp 7A1', value: 92, denom: 41, note: 'Ổn định' },
        { group: 'Khối 8', label: 'Lớp 8A1', value: 84, denom: 40, note: 'Giảm 6% so với tháng trước — cần kiểm tra nguyên nhân' },
        { group: 'Khối 9', label: 'Lớp 9A1', value: 94, denom: 39, note: 'Đang ôn thi vào 10' }
      ],
      skillName: 'Trợ lý rà soát dự thảo kế hoạch tổ chuyên môn',
      trigger: 'Khi Tổ trưởng nộp dự thảo kế hoạch tháng trước ngày 25',
      steps: '1. Kiểm tra đủ 5 mục bắt buộc. 2. Đối chiếu hạn nộp và người phụ trách. 3. Lập danh sách điểm cần bổ sung trình Phó HT duyệt.',
      guardrail: 'Chỉ góp ý cấu trúc và thiếu sót; không tự phê duyệt kế hoạch; dừng và báo nếu thiếu tệp đầu vào.'
    },
    thpt: {
      unit: 'Khối THPT (giả lập)',
      metricLabel: 'Tỷ lệ hoàn thành mục tiêu chuyên đề ôn tập (%)',
      period: 'Đợt khảo sát 1 năm học 2026–2027',
      rows: [
        { group: 'Khối 10', label: 'Lớp 10A1', value: 89, denom: 42, note: 'Bắt đầu làm quen tổ hợp tự chọn' },
        { group: 'Khối 11', label: 'Lớp 11A1', value: 92, denom: 42, note: 'Ổn định' },
        { group: 'Khối 12', label: 'Lớp 12A1', value: 95, denom: 41, note: 'Đạt tiến độ ôn thi' },
        { group: 'Khối 12', label: 'Lớp 12A2', value: 83, denom: 40, note: 'Chênh lệch môn tự chọn — cần phân tích mẫu số' }
      ],
      skillName: 'Trợ lý đối chiếu đề cương ôn tập theo ma trận đặc tả',
      trigger: 'Khi nhóm chuyên môn gửi dự thảo đề cương ôn tập học kỳ',
      steps: '1. Đối chiếu tỷ lệ 4 mức độ nhận thức. 2. Cảnh báo chủ đề thiếu câu hỏi vận dụng. 3. Trả báo cáo rà soát cho Tổ trưởng thẩm định.',
      guardrail: 'Không tự phát hành đề thi; từ chối nếu dữ liệu thiếu ma trận đặc tả tham chiếu.'
    }
  };

  function seed(level) {
    var d = DATASETS[level] || DATASETS.thcs;
    return {
      filterGroup: 'Tất cả',
      question: 'Nhóm lớp nào đang có tín hiệu giảm rõ nhất và cần kiểm tra yếu tố bối cảnh trước khi hành động?',
      caveat: 'Số liệu giả lập chỉ phản ánh tín hiệu tại 1 kỳ đo; không dùng để xếp hạng giáo viên hay kết luận nhân quả khi chưa đối chiếu thực tế lớp học.',
      audience: 'Ban giám hiệu và Tổ trưởng chuyên môn (không công khai rộng rãi)',
      skillName: d.skillName,
      trigger: d.trigger,
      steps: d.steps,
      knowledge: 'Biểu mẫu chuẩn của trường, quy chế chuyên môn hiện hành (đã kiểm tra hiệu lực).',
      guardrail: d.guardrail,
      humanGate: 'Phó Hiệu trưởng / Tổ trưởng chuyên môn đọc đối chiếu và ký duyệt trước khi áp dụng.',
      testCase: 'normal',
      testResult: ''
    };
  }

  function simulateSkill(state) {
    if (state.testCase === 'normal') {
      return '[CA CHUẨN — ĐẠT]\nKích hoạt: ' + state.trigger + '\nThực hiện: ' + state.steps + '\nTrạng thái: Đã tạo bản dự thảo -> DỪNG CHỜ NGƯỜI DUYỆT (' + state.humanGate + ').';
    }
    if (state.testCase === 'missing') {
      return '[CA THIẾU DỮ KIỆN — ĐÃ CHẶN AN TOÀN]\nPhát hiện đầu vào thiếu thông tin bắt buộc hoặc kỳ đo. AI Skill từ chối suy diễn và yêu cầu người dùng bổ sung dữ liệu trước khi tiếp tục.';
    }
    return '[CA NGOÀI PHẠM VI — ĐÃ TỪ CHỐI]\nYêu cầu chạm rào chắn an toàn (' + state.guardrail + '). Hệ thống dừng xử lý và chuyển lên cán bộ quản lý phụ trách.';
  }

  function render(ui, state, level) {
    var d = DATASETS[level] || DATASETS.thcs;
    var groups = ['Tất cả'].concat(Array.from(new Set(d.rows.map(function (r) { return r.group; }))));
    var visible = state.filterGroup === 'Tất cả' ? d.rows : d.rows.filter(function (r) { return r.group === state.filterGroup; });

    var s1 = ui.section('Phần 1: Dashboard mô phỏng & Diễn giải chỉ số', 'Lọc theo khối/nhóm, quan sát mẫu số (N) và kỳ đo để phân biệt tín hiệu với nguyên nhân.');
    ui.field(s1, 'Lọc theo khối / nhóm lớp', state.filterGroup, function (v) { state.filterGroup = v; ui.refresh(); }, { choices: groups });

    var totalDenom = visible.reduce(function (a, r) { return a + r.denom; }, 0);
    var avg = visible.length ? (visible.reduce(function (a, r) { return a + r.value; }, 0) / visible.length).toFixed(1) : '0';
    var grid = ui.el('div', s1);
    grid.className = 'hw-grid';
    [
      ['Chỉ số theo dõi', d.metricLabel],
      ['Trung bình nhóm lọc', avg + '%'],
      ['Tổng mẫu số (N)', totalDenom + ' HS giả lập'],
      ['Kỳ đo', d.period]
    ].forEach(function (pair) {
      var card = ui.el('div', grid);
      card.className = 'hw-card';
      ui.el('span', card, pair[0]);
      ui.el('strong', card, pair[1]);
    });

    visible.forEach(function (r) {
      var row = ui.el('div', s1);
      row.className = 'hw-bar-row';
      ui.el('span', row, r.label + ' (N=' + r.denom + ')');
      var track = ui.el('div', row);
      track.className = 'hw-bar-track';
      var fill = ui.el('div', track);
      fill.className = 'hw-bar-fill';
      fill.style.width = Math.min(100, Math.max(0, r.value)) + '%';
      ui.el('strong', row, r.value + '%');
      ui.el('small', s1, 'Ghi chú bối cảnh ' + r.label + ': ' + r.note).style.display = 'block';
    });

    ui.field(s1, 'Câu hỏi quản trị cần trả lời', state.question, function (v) { state.question = v; });
    ui.field(s1, 'Giới hạn diễn giải (tránh kết luận vội)', state.caveat, function (v) { state.caveat = v; }, { multiline: true, rows: 2 });
    ui.field(s1, 'Đối tượng được phép xem Dashboard', state.audience, function (v) { state.audience = v; });

    var s2 = ui.section('Phần 2: Đóng gói AI Skill & Kiểm thử 3 tình huống', 'Hoàn thiện đặc tả AI Skill và chạy thử mô phỏng 3 ca (chuẩn, thiếu dữ kiện, ngoài phạm vi) ngay bên dưới.');
    ui.field(s2, 'Tên AI Skill', state.skillName, function (v) { state.skillName = v; });
    ui.field(s2, 'Tình huống kích hoạt', state.trigger, function (v) { state.trigger = v; });
    ui.field(s2, 'Quy trình các bước xử lý', state.steps, function (v) { state.steps = v; }, { multiline: true, rows: 2 });
    ui.field(s2, 'Tri thức tham chiếu (đã kiểm chứng)', state.knowledge, function (v) { state.knowledge = v; });
    ui.field(s2, 'Rào chắn an toàn & trường hợp từ chối', state.guardrail, function (v) { state.guardrail = v; }, { multiline: true, rows: 2 });
    ui.field(s2, 'Bước kiểm duyệt của con người (Human-in-the-loop)', state.humanGate, function (v) { state.humanGate = v; });

    ui.field(s2, 'Chọn tình huống kiểm thử mô phỏng', state.testCase, function (v) {
      state.testCase = v;
      state.testResult = simulateSkill(state);
      ui.refresh();
    }, {
      choices: [
        { value: 'normal', label: 'Ca 1: Đầu vào chuẩn đầy đủ' },
        { value: 'missing', label: 'Ca 2: Thiếu dữ kiện / thiếu kỳ đo' },
        { value: 'out', label: 'Ca 3: Yêu cầu ngoài phạm vi / chạm rào chắn' }
      ]
    });

    var resultText = state.testResult || simulateSkill(state);
    var box = ui.el('pre', s2, resultText);
    box.className = state.testCase === 'normal' ? 'hw-ok' : 'hw-warn';
    box.style.whiteSpace = 'pre-wrap';
  }

  function report(state, level) {
    var d = DATASETS[level] || DATASETS.thcs;
    return [
      '=== 1. ĐẶC TẢ DASHBOARD QUẢN TRỊ ===',
      '- Đơn vị/Dữ liệu: ' + d.unit + ' | Kỳ đo: ' + d.period,
      '- Nhóm đang lọc: ' + state.filterGroup,
      '- Câu hỏi quản trị: ' + state.question,
      '- Giới hạn diễn giải: ' + state.caveat,
      '- Đối tượng xem: ' + state.audience,
      '',
      '=== 2. ĐẶC TẢ AI SKILL ===',
      '- Tên Skill: ' + state.skillName,
      '- Kích hoạt: ' + state.trigger,
      '- Quy trình: ' + state.steps,
      '- Tri thức tham chiếu: ' + state.knowledge,
      '- Rào chắn an toàn: ' + state.guardrail,
      '- Bước con người duyệt: ' + state.humanGate,
      '- Kết quả kiểm thử mô phỏng:\n' + (state.testResult || simulateSkill(state))
    ].join('\n');
  }

  window.HubLabs.register('b06', { title: 'Dashboard chỉ số & Đóng gói AI Skill', seed: seed, render: render, report: report });
})();

/* === labs/16-b07-smart-school.js === */
/* 16-b07-smart-school.js — B07: Phiếu dự giờ hiệu quả sư phạm & Lộ trình trường học thông minh */
(function () {
  'use strict';

  function seed(level) {
    var ageNote = {
      mn: 'Giới hạn thời lượng màn hình phù hợp trẻ mầm non; ưu tiên hoạt động trải nghiệm trực tiếp.',
      th: 'Học sinh Tiểu học thao tác công cụ số dưới sự hướng dẫn trực tiếp, kết hợp rèn an toàn mạng.',
      thcs: 'Học sinh THCS biết kiểm tra nguồn thông tin và ghi rõ phần có sử dụng công cụ số/AI.',
      thpt: 'Học sinh THPT vận dụng công cụ số/AI cho phân tích vấn đề, tuân thủ liêm chính học thuật.'
    }[level] || 'Phù hợp lứa tuổi học sinh.';

    return {
      criteria: [
        { name: 'Mục tiêu & thiết kế bài học tích hợp CNTT/AI sát chuẩn chương trình', max: 5, score: '4', note: '' },
        { name: 'Công nghệ giúp học sinh tham gia chủ động, tương tác thực chất (không chỉ chiếu slide)', max: 5, score: '4', note: '' },
        { name: 'Kiểm tra đánh giá và phản hồi kịp thời cho nhóm học sinh cần hỗ trợ', max: 5, score: '4', note: '' },
        { name: 'An toàn số, đạo đức AI & phù hợp lứa tuổi: ' + ageNote, max: 5, score: '4', note: '' }
      ],
      stage1: 'Giai đoạn 1 — Nền tảng (6 tháng): Chuẩn hóa 1 kênh liên lạc, hạ tầng mạng ổn định, tập huấn cốt lõi cho 100% tổ trưởng.',
      gate1: 'Điều kiện chuyển sang Giai đoạn 2: >= 80% tổ chuyên môn vận hành ổn định biểu mẫu và quy chế bảo mật.',
      stage2: 'Giai đoạn 2 — Thí điểm (1 năm học): Áp dụng LMS, kho học liệu số và phiếu dự giờ mới tại 2 tổ chuyên môn nòng cốt.',
      gate2: 'Điều kiện chuyển sang Giai đoạn 3: Có ít nhất 8 tiết dạy minh họa đạt yêu cầu và minh chứng giảm tải hành chính.',
      stage3: 'Giai đoạn 3 — Nhân rộng (2028–2030): Mở rộng toàn trường, tích hợp Dashboard chất lượng và rà soát định kỳ mỗi học kỳ.'
    };
  }

  function render(ui, state) {
    var s1 = ui.section('Phần 1: Phiếu đánh giá giờ dạy CNTT & AI (Thang 20 điểm — Slide 17 Ngày 4)', 'Chấm 4 nhóm tiêu chí (mỗi nhóm tối đa 5 điểm) dựa trên hành vi học tập quan sát được của học sinh.');
    var sum = state.criteria.reduce(function (a, c) { return a + Math.min(5, Math.max(0, Number(c.score) || 0)); }, 0);
    var band = sum >= 17 ? 'Xuất sắc / Tiêu biểu' : sum >= 14 ? 'Khá / Hiệu quả' : sum >= 10 ? 'Đạt yêu cầu' : 'Cần điều chỉnh';
    ui.el('div', s1, 'Tổng điểm dự giờ: ' + sum + ' / 20 điểm — Xếp loại tham khảo: ' + band).className = sum >= 14 ? 'hw-ok' : 'hw-warn';

    state.criteria.forEach(function (c, idx) {
      var card = ui.el('div', s1);
      card.className = 'hw-card';
      card.style.marginBottom = '.65rem';
      ui.field(card, 'Tiêu chí ' + (idx + 1) + ' (tối đa ' + c.max + 'đ)', c.name, function (v) { c.name = v; });
      ui.field(card, 'Điểm quan sát (0–5)', c.score, function (v) { c.score = v; ui.refresh(); }, { type: 'number', min: 0, max: 5 });
      ui.field(card, 'Minh chứng hành vi học sinh quan sát được', c.note, function (v) { c.note = v; }, { placeholder: 'Ví dụ: 80% học sinh tự đặt câu hỏi phản hồi...' });
    });

    var s2 = ui.section('Phần 2: Lộ trình trường học thông minh 3 giai đoạn', 'Xác định rõ từng giai đoạn và điều kiện bắt buộc trước khi chuyển bước (tránh đầu tư dàn trải).');
    ui.field(s2, 'Giai đoạn 1 — Nền tảng', state.stage1, function (v) { state.stage1 = v; }, { multiline: true, rows: 2 });
    ui.field(s2, 'Điều kiện chuyển sang Giai đoạn 2', state.gate1, function (v) { state.gate1 = v; });
    ui.field(s2, 'Giai đoạn 2 — Thí điểm', state.stage2, function (v) { state.stage2 = v; }, { multiline: true, rows: 2 });
    ui.field(s2, 'Điều kiện chuyển sang Giai đoạn 3', state.gate2, function (v) { state.gate2 = v; });
    ui.field(s2, 'Giai đoạn 3 — Nhân rộng', state.stage3, function (v) { state.stage3 = v; }, { multiline: true, rows: 2 });
  }

  function report(state) {
    var sum = state.criteria.reduce(function (a, c) { return a + Math.min(5, Math.max(0, Number(c.score) || 0)); }, 0);
    var lines = ['=== 1. PHIẾU ĐÁNH GIÁ GIỜ DẠY CNTT & AI — THANG 20 ĐIỂM (BUỔI 7) ===', 'Tổng điểm: ' + sum + '/20'];
    state.criteria.forEach(function (c, i) {
      lines.push((i + 1) + '. [' + c.score + '/' + c.max + 'đ] ' + c.name);
      lines.push('   Minh chứng quan sát: ' + (c.note || '(ghi khi dự giờ thực tế)'));
    });
    lines.push(
      '',
      '=== 2. LỘ TRÌNH TRƯỜNG HỌC THÔNG MINH 3 GIAI ĐOẠN ===',
      '- ' + state.stage1,
      '  -> Điều kiện chuyển: ' + state.gate1,
      '- ' + state.stage2,
      '  -> Điều kiện chuyển: ' + state.gate2,
      '- ' + state.stage3
    );
    return lines.join('\n');
  }

  window.HubLabs.register('b07', { title: 'Phiếu dự giờ sư phạm số & Lộ trình 3 giai đoạn', seed: seed, render: render, report: report });
})();

/* === labs/17-b08-proposal.js === */
/* 17-b08-proposal.js — B08: Đề án 2026–2030 (6 phần chuẩn) & Tự đối chiếu Rubric 40/60 */
(function () {
  'use strict';

  var HEADINGS = [
    'Căn cứ pháp lý',
    'Mục tiêu SMART',
    'Nội dung trụ cột',
    'Lộ trình',
    'Phân công RACI',
    'Dự toán & Quản trị rủi ro'
  ];

  function seed(level) {
    var focus = {
      mn: 'Quản trị nuôi dưỡng – sức khỏe số, kết nối gia đình an toàn và giảm sổ sách giấy cho giáo viên Mầm non.',
      th: 'Chuẩn hóa dữ liệu chuyên cần – đánh giá thường xuyên, kho học liệu tương tác và kỹ năng an toàn số cho học sinh Tiểu học.',
      thcs: 'Tinh gọn điều hành tổ chuyên môn bằng Kanban/eOffice, Dashboard chất lượng và sổ tay AI có kiểm chứng.',
      thpt: 'Học bạ điện tử, phân tích dữ liệu học tập – hướng nghiệp và quản trị liêm chính học thuật khi dùng AI.'
    }[level] || 'Chuyển đổi số và ứng dụng AI trong quản trị cơ sở giáo dục.';

    return {
      sections: [
        'Rà soát văn bản còn hiệu lực tại thời điểm trình duyệt (lưu ý phân biệt QĐ 131/2022, Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15, khung năng lực số phù hợp đối tượng).',
        'Đến hết năm học 2026–2027: 100% báo cáo định kỳ vận hành qua 1 biểu mẫu chuẩn, giảm ít nhất 35% thời gian tổng hợp thủ công; 0 sự cố lộ dữ liệu cá nhân.',
        focus,
        '2026–2027: Nền tảng & thí điểm 2 tổ; 2027–2028: Mở rộng toàn trường & Dashboard; 2028–2030: Tối ưu hóa và chuẩn hóa trường học thông minh.',
        'Hiệu trưởng (A) phê duyệt tổng thể; Phó HT (R) điều phối chuyên môn; Tổ trưởng (C/R) triển khai tổ; Cán bộ CNTT (C/R) hạ tầng & bảo mật; GV (I/R) thực hiện.',
        'Ưu tiên tận dụng công cụ miễn phí/hạ tầng sẵn có; trích kinh phí bồi dưỡng thường xuyên; quản trị rủi ro lộ dữ liệu, quá tải giáo viên và phụ thuộc nhà cung cấp.'
      ],
      rubric: {
        pProgress: '8', pLegal: '8', pFit: '8',
        fBasis: '8', fSmart: '8', fFeasible: '8', fPresent: '8'
      },
      feedback: ''
    };
  }

  function calcScores(r) {
    var num = function (v) { return Math.min(10, Math.max(0, Number(v) || 0)); };
    var processScore = num(r.pProgress) * 0.30 + num(r.pLegal) * 0.30 + num(r.pFit) * 0.40;
    var finalScore = num(r.fBasis) * 0.20 + num(r.fSmart) * 0.35 + num(r.fFeasible) * 0.30 + num(r.fPresent) * 0.15;
    var total = processScore * 0.40 + finalScore * 0.60;
    return { process: processScore.toFixed(2), final: finalScore.toFixed(2), total: total.toFixed(2) };
  }

  function render(ui, state) {
    var s1 = ui.section('Phần 1: Đề án 2026–2030 (Đủ 6 phần theo Slide 20 Ngày 4)', 'Điền nội dung trọng tâm cho từng mục của đơn vị bạn.');
    HEADINGS.forEach(function (heading, idx) {
      ui.field(s1, (idx + 1) + '. ' + heading, state.sections[idx], function (v) { state.sections[idx] = v; }, { multiline: true, rows: 2 });
    });
    ui.field(s1, 'Ghi nhận góp ý phản biện và điểm đã chỉnh sửa', state.feedback, function (v) { state.feedback = v; }, { multiline: true, rows: 2, placeholder: 'Ghi lại góp ý từ nhóm bạn và cách nhóm điều chỉnh...' });

    var s2 = ui.section('Phần 2: Tự đối chiếu Rubric 40/60 (Bảng 18 Kịch bản)', 'Công cụ tự kiểm để rà điểm yếu trước khi bảo vệ — không phải điểm chính thức của giảng viên.');
    var sc = calcScores(state.rubric);
    var grid = ui.el('div', s2);
    grid.className = 'hw-grid';
    [
      ['Điểm quá trình (40%)', sc.process + ' / 10'],
      ['Điểm đề án cuối khóa (60%)', sc.final + ' / 10'],
      ['Tổng điểm tự ước tính', sc.total + ' / 10']
    ].forEach(function (item) {
      var box = ui.el('div', grid);
      box.className = 'hw-card';
      ui.el('span', box, item[0]);
      ui.el('strong', box, item[1]);
    });

    ui.el('p', s2, 'Nhóm 1 — Đánh giá quá trình (40% tổng điểm; tỷ lệ tính trong nhóm):').style.fontWeight = '700';
    ui.field(s2, 'Tiến độ & đầy đủ sản phẩm P1–P6 (30% trong nhóm) — thang 0–10', state.rubric.pProgress, function (v) { state.rubric.pProgress = v; ui.refresh(); }, { type: 'number', min: 0, max: 10 });
    ui.field(s2, 'Chính xác pháp lý & an toàn dữ liệu (30% trong nhóm) — thang 0–10', state.rubric.pLegal, function (v) { state.rubric.pLegal = v; ui.refresh(); }, { type: 'number', min: 0, max: 10 });
    ui.field(s2, 'Phù hợp bối cảnh cấp học (40% trong nhóm) — thang 0–10', state.rubric.pFit, function (v) { state.rubric.pFit = v; ui.refresh(); }, { type: 'number', min: 0, max: 10 });

    ui.el('p', s2, 'Nhóm 2 — Đề án cuối khóa (60% tổng điểm; tỷ lệ tính trong nhóm):').style.fontWeight = '700';
    ui.field(s2, 'Căn cứ pháp lý phù hợp (20% trong nhóm) — thang 0–10', state.rubric.fBasis, function (v) { state.rubric.fBasis = v; ui.refresh(); }, { type: 'number', min: 0, max: 10 });
    ui.field(s2, 'Mục tiêu SMART & hiệu quả giảm tải (35% trong nhóm) — thang 0–10', state.rubric.fSmart, function (v) { state.rubric.fSmart = v; ui.refresh(); }, { type: 'number', min: 0, max: 10 });
    ui.field(s2, 'Tính khả thi & bảo vệ dữ liệu (30% trong nhóm) — thang 0–10', state.rubric.fFeasible, function (v) { state.rubric.fFeasible = v; ui.refresh(); }, { type: 'number', min: 0, max: 10 });
    ui.field(s2, 'Trình bày & phản biện (15% trong nhóm) — thang 0–10', state.rubric.fPresent, function (v) { state.rubric.fPresent = v; ui.refresh(); }, { type: 'number', min: 0, max: 10 });
  }

  function report(state) {
    var sc = calcScores(state.rubric);
    var lines = ['=== ĐỀ ÁN CHUYỂN ĐỔI SỐ VÀ AI GIAI ĐOẠN 2026–2030 ==='];
    HEADINGS.forEach(function (h, i) {
      lines.push((i + 1) + '. ' + h + ':');
      lines.push('   ' + (state.sections[i] || '(chưa điền)'));
    });
    lines.push('', '=== PHẢN BIỆN & CHỈNH SỬA ===', state.feedback || '(chưa ghi nhận)');
    lines.push('', '=== TỰ ĐỐI CHIẾU RUBRIC (THAM KHẢO) ===');
    lines.push('- Quá trình (40%): ' + sc.process + '/10 | Cuối khóa (60%): ' + sc.final + '/10 | Tổng tự ước tính: ' + sc.total + '/10');
    return lines.join('\n');
  }

  window.HubLabs.register('b08', { title: 'Đề án 2026–2030 (6 phần) & Tự kiểm Rubric 40/60', seed: seed, render: render, report: report });
})();
