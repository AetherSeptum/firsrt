/* ============================================================
 * 云枢智学 · 交互原型 - 学员端视图 + 路由 + 公共组件
 * ============================================================ */
(function () {
  const S = YS.Store;
  const esc = S.esc;
  const charts = YS.charts;

  /* ---------------- 图标 ---------------- */
  const ICON_PATHS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6.5H9V21H4a1 1 0 0 1-1-1z"/>',
    map: '<path d="M9 20 3 17V4l6 3 6-3 6 3v13l-6-3-6 3z"/><path d="M9 7v13M15 4v13"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    robot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 4h6"/><circle cx="9" cy="14" r="1.2"/><circle cx="15" cy="14" r="1.2"/><path d="M2 13v3M22 13v3M9 20v1.5M15 20v1.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    chart: '<path d="M3 3v18h18"/><path d="M8 17V9M13 17V5M18 17v-6"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M8.21 13.89 7 23l5-3 5 3-1.21-9.12"/>',
    refresh: '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    coffee: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z"/><path d="M6 1v3M10 1v3M14 1v3"/>',
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
    arrowUp: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    arrowDown: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
    filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>',
    eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    circle: '<circle cx="12" cy="12" r="4"/>'
  };
  const FILL_ICONS = { play: 1, sparkles: 1 };
  ICON_PATHS.sparkles = '<path d="M12 2.5l2.1 5.4 5.4 2.1-5.4 2.1L12 17.5l-2.1-5.4L4.5 10l5.4-2.1z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/><path d="M5 16l.7 1.6L7.3 18l-1.6.7L5 20.3l-.7-1.6L2.7 18l1.6-.4z"/>';
  function ic(name, size, cls) {
    size = size || 18;
    const fill = FILL_ICONS[name];
    return '<svg class="ic ' + (cls || '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="' + (fill ? 'currentColor' : 'none') + '" stroke="' + (fill ? 'none' : 'currentColor') + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || '') + '</svg>';
  }

  const DIR_STYLE = {
    'ai-fullstack': { grad: 'linear-gradient(135deg,#4f46e5 0%,#7c3aed 60%,#a855f7 100%)', soft: '#eef0ff', hue: '#4f46e5' },
    'agent': { grad: 'linear-gradient(135deg,#0284c7 0%,#2563eb 60%,#4f46e5 100%)', soft: '#e6f4ff', hue: '#2563eb' },
    'java': { grad: 'linear-gradient(135deg,#ea580c 0%,#ef4444 60%,#e11d48 100%)', soft: '#fff1e6', hue: '#ea580c' }
  };
  const DEFAULT_DIR_STYLE = { grad: 'linear-gradient(135deg,#0f766e 0%,#0ea5e9 100%)', soft: '#e6fffb', hue: '#0f766e' };
  const dirStyle = (id) => DIR_STYLE[id] || DEFAULT_DIR_STYLE;

  /* ---------------- 运行时状态 ---------------- */
  const rt = {
    practice: null, practiceResult: null, timer: null, confirmResolve: null,
    loginTab: 'student', grading: false, toastSeq: 0
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const go = (path) => { if (location.hash === '#' + path) { render(); } else location.hash = '#' + path; };
  const save = () => S.save();

  /* ---------------- Toast / Modal / Confirm ---------------- */
  function toast(msg, type) {
    type = type || 'success';
    const root = document.getElementById('toast-root');
    if (!root) return;
    const icons = { success: 'check', warn: 'alert', error: 'x', info: 'info' };
    const el = document.createElement('div');
    el.className = 'toast toast-' + type;
    el.innerHTML = '<span class="toast-icon">' + ic(icons[type] || 'info', 16) + '</span><span>' + esc(msg) + '</span>';
    root.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 2600);
  }
  function showModal(html) {
    const root = document.getElementById('modal-root');
    root.innerHTML = '<div class="modal-backdrop" data-close-modal></div><div class="modal-card" role="dialog" aria-modal="true">' + html + '</div>';
    root.classList.add('open');
    document.body.classList.add('modal-open');
  }
  function closeModal() {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.classList.remove('open');
    root.innerHTML = '';
    document.body.classList.remove('modal-open');
    rt.confirmResolve = null;
  }
  function confirmAction(opts) {
    return new Promise((resolve) => {
      rt.confirmResolve = resolve;
      showModal(
        '<div class="modal-head"><h3>' + esc(opts.title || '请确认') + '</h3><button class="icon-btn" data-close-modal>' + ic('x', 18) + '</button></div>' +
        '<div class="modal-body"><p class="confirm-text">' + esc(opts.text || '') + '</p></div>' +
        '<div class="modal-foot"><button class="btn btn-ghost" data-confirm-cancel>' + esc(opts.cancelText || '取消') + '</button>' +
        '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-confirm-ok>' + esc(opts.okText || '确定') + '</button></div>'
      );
      const ok = $('[data-confirm-ok]', document.getElementById('modal-root'));
      const cancel = $('[data-confirm-cancel]', document.getElementById('modal-root'));
      if (ok) ok.addEventListener('click', () => { const r = rt.confirmResolve; rt.confirmResolve = null; closeModal(); if (r) r(true); });
      if (cancel) cancel.addEventListener('click', () => { const r = rt.confirmResolve; rt.confirmResolve = null; closeModal(); if (r) r(false); });
    });
  }

  /* ---------------- 通用小组件 ---------------- */
  function chip(type, text, extra) { return '<span class="badge badge-' + type + (extra ? ' ' + extra : '') + '">' + esc(text) + '</span>'; }
  const typeChip = (t) => chip({ judge: 'blue', single: 'indigo', multi: 'purple', short: 'teal' }[t] || 'gray', S.TYPE_LABEL[t] || t);
  const diffChip = (d) => chip({ easy: 'green', medium: 'amber', hard: 'red' }[d] || 'gray', S.DIFF_LABEL[d] || d);
  function fmtClock(sec) {
    sec = Math.max(0, Math.floor(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  const visibleDirections = () => S.db.directions.filter((d) => d.status !== 'offline').sort((a, b) => (a.sort || 0) - (b.sort || 0));
  function avatarHTML(name, size) {
    const ch = (name || '学').trim().charAt(0).toUpperCase();
    return '<span class="avatar" style="width:' + (size || 32) + 'px;height:' + (size || 32) + 'px;font-size:' + Math.round((size || 32) * 0.44) + 'px">' + esc(ch) + '</span>';
  }
  function pageHead(title, sub, right) {
    return '<div class="page-head"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' + (right ? '<div class="page-head-right">' + right + '</div>' : '') + '</div>';
  }
  function emptyState(icon, title, desc, btnHtml) {
    return '<div class="empty-state"><div class="empty-icon">' + ic(icon, 30) + '</div><h3>' + esc(title) + '</h3><p>' + esc(desc || '') + '</p>' + (btnHtml || '') + '</div>';
  }

  /* ---------------- 学员端外壳 ---------------- */
  const C_NAV = [
    { key: 'home', label: '首页', href: '#/home', icon: 'home' },
    { key: 'paths', label: '学习路线', href: '#/paths', icon: 'map' },
    { key: 'practice', label: '刷题练习', href: '#/practice', icon: 'edit' },
    { key: 'mistakes', label: '错题本', href: '#/mistakes', icon: 'book' },
    { key: 'interview', label: 'AI 面试', href: '#/interview', icon: 'robot' },
    { key: 'records', label: '学习记录', href: '#/records', icon: 'clock' },
    { key: 'interviews', label: '面试记录', href: '#/interviews', icon: 'fileText' }
  ];
  function renderShell(active, html) {
    const p = S.db.learner.profile;
    const nav = C_NAV.map((n) => '<a class="c-link' + (active === n.key ? ' active' : '') + '" href="' + n.href + '">' + ic(n.icon, 16) + '<span>' + n.label + '</span></a>').join('');
    return '<header class="c-nav"><div class="c-nav-inner">' +
      '<a class="brand" href="#/home"><span class="brand-logo">' + ic('sparkles', 20) + '</span><span class="brand-name">云枢智学</span></a>' +
      '<nav class="c-links">' + nav + '</nav>' +
      '<div class="c-nav-right">' +
      '<button class="btn btn-soft btn-sm nav-switch" data-act="switch-admin">' + ic('shield', 15) + '<span>管理后台</span></button>' +
      '<a class="user-chip" href="#/profile" title="个人信息管理">' + avatarHTML(p.nickname, 30) + '<span class="user-chip-name">' + esc(p.nickname) + '</span></a>' +
      '<button class="icon-btn" data-act="logout" title="退出登录">' + ic('logout', 17) + '</button>' +
      '</div></div></header>' +
      '<main class="page">' + html + '</main>' +
      '<footer class="site-foot">云枢智学 · 交互原型（演示数据，仅用于交互设计评审）</footer>';
  }
  function bindShell() {
    const root = document.getElementById('app');
    const sw = $('[data-act="switch-admin"]', root);
    if (sw) sw.addEventListener('click', () => {
      S.db.session = { role: 'admin', id: 'u1', name: '沈知远', roleId: 'r1' };
      S.log('系统', '登录后台', '管理后台');
      save(); go('/admin/dashboard');
    });
    const lo = $('[data-act="logout"]', root);
    if (lo) lo.addEventListener('click', async () => {
      const ok = await confirmAction({ title: '退出登录', text: '确定要退出当前账号吗？演示数据会保留在本机浏览器中。', okText: '退出登录' });
      if (!ok) return;
      S.db.session = null; save(); go('/login');
    });
  }

  /* ============================================================
   * 登录页
   * ============================================================ */
  function renderLogin() {
    const isStudent = rt.loginTab !== 'admin';
    const html =
      '<div class="login-screen">' +
      '<section class="login-hero">' +
      '<div class="login-brand"><span class="brand-logo lg">' + ic('sparkles', 26) + '</span><span>云枢智学</span></div>' +
      '<div class="login-hero-copy"><span class="hero-eyebrow">ONLINE LEARNING · AI INTERVIEW</span>' +
      '<h1>学得明白，<br>练得扎实，面得从容。</h1>' +
      '<p>面向学员的一站式学习平台：沿着学习路线看课、按阶段刷题、用 AI 面试检验掌握情况。</p></div>' +
      '<ul class="login-points">' +
      '<li><span class="lp-icon">' + ic('map', 18) + '</span><div><b>清晰的学习路线</b><small>方向 → 阶段 → B 站课程，进度看得见</small></div></li>' +
      '<li><span class="lp-icon">' + ic('edit', 18) + '</span><div><b>全题型日常练习</b><small>判断 / 单选 / 多选 / 简答，提交即判，解析即时看</small></div></li>' +
      '<li><span class="lp-icon">' + ic('robot', 18) + '</span><div><b>AI 模拟面试</b><small>按方向与阶段抽题，面试后生成多维度报告</small></div></li>' +
      '</ul>' +
      '<div class="login-hero-foot">交互原型 · 仅用于交互设计评审，不连接真实服务端</div>' +
      '</section>' +
      '<section class="login-panel"><div class="login-card">' +
      '<h2>欢迎回来</h2><p class="login-sub">请选择身份登录，原型已预填演示账号</p>' +
      '<div class="login-tabs" role="tablist">' +
      '<button type="button" class="login-tab' + (isStudent ? ' active' : '') + '" data-login-tab="student">' + ic('user', 16) + ' 学员登录</button>' +
      '<button type="button" class="login-tab' + (!isStudent ? ' active' : '') + '" data-login-tab="admin">' + ic('shield', 16) + ' 运营后台</button>' +
      '</div>' +
      '<form id="login-form" autocomplete="off">' +
      '<label class="field"><span>账号</span><input class="input" id="login-account" value="' + (isStudent ? '138****6721' : 'shenzy') + '"></label>' +
      '<label class="field"><span>密码</span><input class="input" id="login-password" type="password" value="123456"></label>' +
      '<div class="login-hint" id="login-hint">' + (isStudent ? '演示学员：林小舟（已预置学习进度、错题与面试记录）' : '演示运营：沈知远 · 超级管理员（可体验全部后台模块）') + '</div>' +
      '<button class="btn btn-primary btn-lg btn-block" type="submit">' + (isStudent ? '进入学习中心' : '进入管理后台') + ' ' + ic('chevronRight', 18) + '</button>' +
      '</form>' +
      '<div class="login-tip">' + ic('info', 14) + ' 原型演示：点击登录即可进入，无需真实账号；登录后可在两端之间自由切换。</div>' +
      '</div></section></div>';
    const root = document.getElementById('app');
    root.innerHTML = html;
    $$('[data-login-tab]', root).forEach((btn) => btn.addEventListener('click', () => {
      rt.loginTab = btn.getAttribute('data-login-tab');
      renderLogin();
    }));
    const form = $('#login-form', root);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (rt.loginTab === 'admin') {
        S.db.session = { role: 'admin', id: 'u1', name: '沈知远', roleId: 'r1' };
        S.log('系统', '登录后台', '管理后台');
        save(); toast('登录成功，欢迎回来，沈知远'); go('/admin/dashboard');
      } else {
        S.db.session = { role: 'student', id: 's1', name: S.db.learner.profile.nickname };
        save(); toast('登录成功，欢迎回来，' + S.db.learner.profile.nickname); go('/home');
      }
    });
  }

  /* ============================================================
   * 首页
   * ============================================================ */
  function renderHome() {
    const db = S.db, L = db.learner;
    const dir = S.currentDirection();
    const st = dirStyle(dir.id);
    const dp = S.directionProgress(dir);
    const ov = S.overallProgress();
    const ps = S.practiceStats();
    const ivs = S.interviewStats();
    const next = S.nextCourse(dir);
    const active = L.activeInterview;
    const dirs = visibleDirections();

    const activeBanner = active ? (function () {
      const info = S.findStage(active.stageId);
      const done = active.answers.filter((a) => a.trim()).length;
      return '<div class="resume-banner"><div class="resume-icon">' + ic('robot', 20) + '</div>' +
        '<div class="resume-text"><b>你有一场进行中的 AI 面试</b><small>' + esc(info ? info.direction.name + ' · ' + info.stage.name : '') + ' · 已作答 ' + done + ' / ' + active.questionIds.length + ' 题</small></div>' +
        '<div class="resume-actions"><button class="btn btn-ghost btn-sm" data-act="abandon-iv">放弃本次</button><button class="btn btn-primary btn-sm" data-act="resume-iv">继续面试 ' + ic('chevronRight', 15) + '</button></div></div>';
    })() : '';

    const statCards = [
      { icon: 'book', color: 'indigo', label: '已完成课程', value: ov.done + ' / ' + ov.total, sub: '完成度 ' + ov.percent + '%' },
      { icon: 'target', color: 'teal', label: '刷题正确率', value: ps.total ? ps.accuracy + '%' : '—', sub: '共完成 ' + ps.sessions + ' 次练习' },
      { icon: 'edit', color: 'amber', label: '错题本', value: L.mistakes.length + ' 道', sub: L.mistakes.length ? '点击查看并重做' : '暂无错题，继续保持' },
      { icon: 'award', color: 'violet', label: '面试平均分', value: ivs.count ? ivs.avg + ' 分' : '—', sub: '已完成 ' + ivs.count + ' 场面试' }
    ].map((c) => '<div class="stat-card card"><div class="stat-icon si-' + c.color + '">' + ic(c.icon, 20) + '</div><div><div class="stat-label">' + c.label + '</div><div class="stat-value">' + c.value + '</div><div class="stat-sub">' + c.sub + '</div></div></div>').join('');

    const dirCards = dirs.map((d) => {
      const s = dirStyle(d.id), p = S.directionProgress(d);
      const courseCount = S.directionCourses(d).length;
      return '<a class="dir-card card" href="#/path/' + d.id + '">' +
        '<div class="dir-card-top" style="background:' + s.grad + '"><span class="dir-icon">' + ic(d.icon || 'map', 24) + '</span><span class="dir-diff">' + esc(d.difficulty || '') + '</span></div>' +
        '<div class="dir-card-body"><h3>' + esc(d.name) + '</h3><p>' + esc(d.tagline) + '</p>' +
        '<div class="tag-row">' + (d.tags || []).map((t) => '<span class="tag">' + esc(t) + '</span>').join('') + '</div>' +
        '<div class="dir-progress"><div class="row-between"><span class="small muted">学习进度</span><span class="small strong">' + p.done + ' / ' + p.total + ' 门课程</span></div>' +
        '<div class="progress"><i style="width:' + p.percent + '%;background:' + s.hue + '"></i></div></div>' +
        '<div class="dir-meta"><span>' + ic('layers', 14) + ' ' + (d.stages || []).length + ' 个阶段</span><span>' + ic('book', 14) + ' ' + courseCount + ' 门课程</span><span class="link-like">进入路线 ' + ic('chevronRight', 14) + '</span></div>' +
        '</div></a>';
    }).join('');

    const activities = L.activities.slice().sort((a, b) => b.time.localeCompare(a.time)).slice(0, 5);
    const actIcon = { complete: 'check', uncomplete: 'refresh', start: 'play', practice: 'edit', interview: 'robot', mistake: 'book' };
    const actList = activities.length ? activities.map((a) =>
      '<li class="act-item"><span class="act-icon ai-' + a.type + '">' + ic(actIcon[a.type] || 'info', 15) + '</span><div><div class="act-text">' + esc(a.text) + '</div><div class="act-time">' + esc(a.time) + '</div></div></li>'
    ).join('') : '<li class="muted">暂无学习动态</li>';

    const html = renderShell('home',
      '<section class="hero-card" style="background:' + st.grad + '">' +
      '<div class="hero-left"><span class="hero-eyebrow">WELCOME BACK</span>' +
      '<h1>你好，' + esc(L.profile.nickname) + ' 👋</h1>' +
      '<p class="hero-sub">当前学习方向：<b>' + esc(dir.name) + '</b> · 已完成 ' + dp.done + ' / ' + dp.total + ' 门课程</p>' +
      (next ? '<div class="hero-next"><span class="hero-next-ico">' + ic('play', 14) + '</span><div><small>' + (S.isCompleted(next.id) ? '复习课程' : '下一节') + '</small><b>' + esc(next.title) + '</b></div></div>' : '') +
      '<div class="hero-actions"><a class="btn btn-white" href="#/path/' + dir.id + '">' + ic('play', 15) + ' 继续学习</a>' +
      '<a class="btn btn-hero-ghost" href="#/practice">' + ic('edit', 15) + ' 去刷题</a>' +
      '<a class="btn btn-hero-ghost" href="#/interview">' + ic('robot', 15) + ' AI 面试</a></div></div>' +
      '<div class="hero-right">' + charts.scoreRing(dp.percent, { size: 142, stroke: 11, color: '#ffffff', main: dp.percent + '%', label: '本方向学习进度' }) + '</div>' +
      '</section>' + activeBanner +
      '<section class="stat-grid">' + statCards + '</section>' +
      '<section class="section"><div class="section-head"><div><h2>学习路线</h2><p>选择一个方向，按阶段系统学习</p></div><a class="link-like" href="#/paths">查看全部 ' + ic('chevronRight', 14) + '</a></div>' +
      '<div class="dir-grid">' + dirCards + '</div></section>' +
      '<section class="section home-bottom"><div class="card card-pad"><div class="section-head sm"><h2>最近学习</h2><a class="link-like" href="#/records">全部记录 ' + ic('chevronRight', 14) + '</a></div><ul class="act-list">' + actList + '</ul></div>' +
      '<div class="card card-pad"><div class="section-head sm"><h2>快捷入口</h2></div><div class="quick-grid">' +
      '<a class="quick-item" href="#/practice"><span class="qi qi-indigo">' + ic('edit', 20) + '</span><div><b>刷题练习</b><small>按阶段练习，即时判题</small></div>' + ic('chevronRight', 16) + '</a>' +
      '<a class="quick-item" href="#/mistakes"><span class="qi qi-amber">' + ic('book', 20) + '</span><div><b>错题本</b><small>' + L.mistakes.length + ' 道错题待复习</small></div>' + ic('chevronRight', 16) + '</a>' +
      '<a class="quick-item" href="#/interview"><span class="qi qi-violet">' + ic('robot', 20) + '</span><div><b>AI 面试</b><small>文字作答，生成面试报告</small></div>' + ic('chevronRight', 16) + '</a>' +
      '<a class="quick-item" href="#/interviews"><span class="qi qi-teal">' + ic('fileText', 20) + '</span><div><b>面试记录</b><small>' + ivs.count + ' 份报告可回看</small></div>' + ic('chevronRight', 16) + '</a>' +
      '</div></div></section>'
    );
    const root = document.getElementById('app');
    root.innerHTML = html; bindShell();
    const r1 = $('[data-act="resume-iv"]', root);
    if (r1) r1.addEventListener('click', () => go('/interview/session'));
    const r2 = $('[data-act="abandon-iv"]', root);
    if (r2) r2.addEventListener('click', async () => {
      const ok = await confirmAction({ title: '放弃本次面试', text: '放弃后本次已作答内容不会保留，是否确定？', okText: '放弃本次', danger: true });
      if (!ok) return;
      S.abandonInterview(); toast('已放弃本次面试', 'info'); render();
    });
  }

  /* ============================================================
   * 学习路线
   * ============================================================ */
  function renderPaths() {
    const dirs = visibleDirections();
    const cards = dirs.map((d) => {
      const s = dirStyle(d.id), p = S.directionProgress(d);
      const courseCount = S.directionCourses(d).length;
      return '<div class="path-card card"><div class="path-cover" style="background:' + s.grad + '">' +
        '<div class="path-cover-head"><span class="dir-icon lg">' + ic(d.icon || 'map', 28) + '</span><span class="path-diff">' + esc(d.difficulty || '') + '</span></div>' +
        '<div><h2>' + esc(d.name) + '</h2><p>' + esc(d.tagline) + '</p></div>' +
        '<div class="tag-row on-dark">' + (d.tags || []).map((t) => '<span class="tag">' + esc(t) + '</span>').join('') + '</div>' +
        '</div><div class="path-body"><p class="path-desc">' + esc(d.desc || '') + '</p>' +
        '<div class="path-stats"><div><b>' + (d.stages || []).length + '</b><small>阶段</small></div><div><b>' + courseCount + '</b><small>B 站课程</small></div><div><b>' + (d.students || '—') + '</b><small>学习人数（示例）</small></div></div>' +
        '<div class="dir-progress"><div class="row-between"><span class="small muted">我的进度</span><span class="small strong">' + p.done + ' / ' + p.total + ' 门 · ' + p.percent + '%</span></div><div class="progress"><i style="width:' + p.percent + '%;background:' + s.hue + '"></i></div></div>' +
        '<a class="btn btn-primary btn-block" href="#/path/' + d.id + '">进入学习路线 ' + ic('chevronRight', 16) + '</a></div></div>';
    }).join('');
    const html = renderShell('paths',
      pageHead('学习路线', '选择一个方向，按照阶段循序学习；学完阶段后可前往刷题与 AI 面试检验成果') +
      '<div class="path-grid">' + cards + '</div>' +
      (dirs.length ? '' : emptyState('map', '暂无学习路线', '运营人员尚未上线任何学习方向', ''))
    );
    document.getElementById('app').innerHTML = html; bindShell();
  }

  function openCourseModal(cid) {
    const c = S.findCourse(cid);
    if (!c) return;
    showModal(
      '<div class="modal-head"><h3>前往 B 站学习</h3><button class="icon-btn" data-close-modal>' + ic('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="course-pop"><div class="cover hue-' + c.hue + '"><span class="cover-play">' + ic('play', 20) + '</span><span class="cover-dur">' + esc(c.duration) + '</span></div>' +
      '<div><b>' + esc(c.title) + '</b><p class="small muted">UP 主：' + esc(c.up) + ' · 时长 ' + esc(c.duration) + '</p></div></div>' +
      '<ul class="tip-list"><li>' + ic('info', 15) + ' 点击「打开 B 站观看」将在新窗口跳转到 B 站视频</li><li>' + ic('check', 15) + ' 平台会把该课程记录为「开始学习」</li><li>' + ic('circle', 15) + ' 课程为 B 站外链，平台不采集真实播放进度；观看完成后请回到本页手动标记「已完成」</li></ul></div>' +
      '<div class="modal-foot"><button class="btn btn-ghost" data-close-modal>取消</button>' +
      '<a class="btn btn-primary" href="' + esc(c.url) + '" target="_blank" rel="noopener" data-course-open="' + c.id + '">打开 B 站观看 ' + ic('external', 15) + '</a></div>'
    );
    const link = $('[data-course-open]', document.getElementById('modal-root'));
    if (link) link.addEventListener('click', () => {
      S.startCourse(c.id);
      toast('已记录开始学习：《' + c.title + '》', 'info');
      closeModal(); render();
    });
  }

  function renderPathDetail(dirId) {
    const dir = S.findDirection(dirId);
    const root = document.getElementById('app');
    if (!dir) {
      root.innerHTML = renderShell('paths', emptyState('map', '学习路线不存在', '该方向可能已被下线或删除', '<a class="btn btn-primary" href="#/paths">返回学习路线</a>'));
      bindShell(); return;
    }
    const s = dirStyle(dir.id);
    const dp = S.directionProgress(dir);
    const stagesHtml = (dir.stages || []).map((st, idx) => {
      const sp = S.stageProgress(st);
      const qCount = S.stageQuestions(dir.id, st.id).length;
      const iqCount = S.stageInterviewQuestions(dir.id, st.id).length;
      const coursesHtml = (st.courseIds || []).map((cid) => {
        const c = S.findCourse(cid);
        if (!c) return '';
        const done = S.isCompleted(cid), started = S.isStarted(cid);
        const status = done ? chip('green', '已完成') : started ? chip('blue', '学习中') : chip('gray', '未开始');
        return '<div class="course-row">' +
          '<button class="cover hue-' + c.hue + ' cover-btn" data-open-course="' + c.id + '" title="前往 B 站学习"><span class="cover-play">' + ic('play', 18) + '</span><span class="cover-dur">' + esc(c.duration) + '</span></button>' +
          '<div class="course-info"><button class="course-title link-btn" data-open-course="' + c.id + '">' + esc(c.title) + '</button>' +
          '<div class="course-meta"><span>UP 主：' + esc(c.up) + '</span><span>' + ic('clock', 13) + ' ' + esc(c.duration) + '</span>' + status + '</div></div>' +
          '<div class="course-actions"><button class="btn btn-ghost btn-sm" data-open-course="' + c.id + '">' + ic('external', 14) + ' 去 B 站学习</button>' +
          '<button class="btn btn-sm ' + (done ? 'btn-done' : 'btn-outline') + '" data-toggle-complete="' + c.id + '">' + (done ? ic('check', 14) + ' 已完成' : '标记已完成') + '</button></div>' +
          '</div>';
      }).join('') || '<div class="muted small pad-sm">本阶段暂未编排课程</div>';

      return '<section class="stage-card card" data-stage="' + st.id + '">' +
        '<div class="stage-head"><div class="stage-no">' + String(idx + 1).padStart(2, '0') + '</div>' +
        '<div class="stage-title"><h3>' + esc(st.name) + '</h3><p>' + esc(st.desc || '') + '</p></div>' +
        '<div class="stage-progress"><div class="row-between"><span class="small muted">阶段进度</span><span class="small strong">' + sp.done + ' / ' + sp.total + '</span></div><div class="progress"><i style="width:' + sp.percent + '%;background:' + s.hue + '"></i></div></div></div>' +
        '<div class="stage-courses">' + coursesHtml + '</div>' +
        '<div class="stage-foot">' +
        '<button class="btn btn-soft btn-sm" data-stage-practice="' + st.id + '" data-dir="' + dir.id + '" ' + (qCount ? '' : 'disabled') + '>' + ic('edit', 15) + ' 练习本阶段题目（' + qCount + ' 题）</button>' +
        '<button class="btn btn-soft btn-sm" data-stage-interview="' + st.id + '" data-dir="' + dir.id + '" ' + (iqCount ? '' : 'disabled') + '>' + ic('robot', 15) + ' AI 面试本阶段（' + (iqCount ? Math.min(st.interviewCount || 3, iqCount) : 0) + ' 题）</button>' +
        '<span class="stage-foot-note muted small">' + (qCount ? '' : '暂无可用题目') + '</span>' +
        '</div></section>';
    }).join('');

    const html = renderShell('paths',
      '<nav class="crumbs"><a href="#/paths">学习路线</a>' + ic('chevronRight', 14) + '<span>' + esc(dir.name) + '</span></nav>' +
      '<section class="path-hero" style="background:' + s.grad + '">' +
      '<div class="path-hero-main"><span class="dir-icon xl">' + ic(dir.icon || 'map', 30) + '</span><div><div class="path-hero-tags"><span class="hero-pill">' + esc(dir.difficulty || '') + '</span>' + (dir.tags || []).map((t) => '<span class="hero-pill ghost">' + esc(t) + '</span>').join('') + '</div>' +
      '<h1>' + esc(dir.name) + '</h1><p>' + esc(dir.tagline) + '</p></div></div>' +
      '<div class="path-hero-side"><div class="ph-progress"><div class="row-between"><span>学习进度</span><b>' + dp.done + ' / ' + dp.total + ' 门 · ' + dp.percent + '%</b></div><div class="progress on-dark"><i style="width:' + dp.percent + '%"></i></div></div>' +
      '<div class="ph-actions"><a class="btn btn-white btn-sm" href="#/practice" data-jump-practice="' + dir.id + '">' + ic('edit', 15) + ' 去刷题</a><a class="btn btn-hero-ghost btn-sm" href="#/interview" data-jump-interview="' + dir.id + '">' + ic('robot', 15) + ' AI 面试</a></div></div>' +
      '</section>' +
      '<div class="stage-list">' + (stagesHtml || emptyState('layers', '该方向暂无学习阶段', '运营人员尚未编排阶段与课程', '')) + '</div>'
    );
    root.innerHTML = html; bindShell();

    $$('[data-open-course]', root).forEach((el) => el.addEventListener('click', () => openCourseModal(el.getAttribute('data-open-course'))));
    $$('[data-toggle-complete]', root).forEach((el) => el.addEventListener('click', () => {
      const done = S.toggleCourseComplete(el.getAttribute('data-toggle-complete'));
      toast(done ? '已标记为「已完成」' : '已取消完成标记', done ? 'success' : 'info');
      render();
    }));
    $$('[data-stage-practice]', root).forEach((el) => el.addEventListener('click', () => {
      S.db.ui.practiceSel = { directionId: el.getAttribute('data-dir'), stageId: el.getAttribute('data-stage-practice') };
      save(); go('/practice');
    }));
    $$('[data-stage-interview]', root).forEach((el) => el.addEventListener('click', () => {
      S.db.ui.interviewSel = { directionId: el.getAttribute('data-dir'), stageId: el.getAttribute('data-stage-interview') };
      save(); go('/interview');
    }));
    const jp = $('[data-jump-practice]', root);
    if (jp) jp.addEventListener('click', () => {
      const first = (dir.stages || [])[0];
      if (first) { S.db.ui.practiceSel = { directionId: dir.id, stageId: first.id }; save(); }
    });
    const ji = $('[data-jump-interview]', root);
    if (ji) ji.addEventListener('click', () => {
      const first = (dir.stages || [])[0];
      if (first) { S.db.ui.interviewSel = { directionId: dir.id, stageId: first.id }; save(); }
    });
  }

  /* ============================================================
   * 刷题练习
   * ============================================================ */
  function typeCounts(qs) {
    const c = { judge: 0, single: 0, multi: 0, short: 0 };
    qs.forEach((q) => { c[q.type] = (c[q.type] || 0) + 1; });
    return c;
  }
  function typeSummary(qs) {
    const c = typeCounts(qs);
    return ['judge', 'single', 'multi', 'short'].filter((k) => c[k]).map((k) => S.TYPE_LABEL[k] + ' ' + c[k]).join(' · ');
  }
  function renderPracticeHome() {
    const dirs = visibleDirections();
    const sel = S.db.ui.practiceSel || {};
    let dir = dirs.find((d) => d.id === sel.directionId) || dirs[0];
    if (!dir) {
      document.getElementById('app').innerHTML = renderShell('practice', pageHead('刷题练习', '按方向与阶段选择练习范围') + emptyState('edit', '暂无可练习的方向', '运营人员尚未上线学习内容', ''));
      bindShell(); return;
    }
    const stages = dir.stages || [];
    let stage = stages.find((st) => st.id === sel.stageId) || stages[0];
    const qs = stage ? S.stageQuestions(dir.id, stage.id) : [];
    const ps = S.practiceStats();

    const dirPills = dirs.map((d) => {
      const s = dirStyle(d.id), on = d.id === dir.id;
      return '<button type="button" class="pick-dir' + (on ? ' selected' : '') + '" data-pick-dir="' + d.id + '"><span class="pick-dir-ico" style="background:' + s.soft + ';color:' + s.hue + '">' + ic(d.icon || 'map', 20) + '</span><span><b>' + esc(d.name) + '</b><small>' + (d.stages || []).length + ' 个阶段</small></span>' + (on ? '<span class="pick-check">' + ic('check', 14) + '</span>' : '') + '</button>';
    }).join('');

    const stageCards = stages.map((st) => {
      const list = S.stageQuestions(dir.id, st.id);
      const on = stage && st.id === stage.id;
      const done = S.stageProgress(st);
      const last = S.db.learner.practiceRecords.find((r) => r.stageId === st.id);
      return '<button type="button" class="pick-stage' + (on ? ' selected' : '') + '" data-pick-stage="' + st.id + '" ' + (list.length ? '' : 'disabled') + '>' +
        '<span class="radio-dot">' + (on ? '<i></i>' : '') + '</span>' +
        '<div class="pick-stage-main"><div class="row-between"><b>' + esc(st.name) + '</b>' + (last ? chip('green', '上次 ' + Math.round((last.correct / last.total) * 100) + '%') : (list.length ? '' : chip('gray', '暂无题目'))) + '</div>' +
        '<p class="small muted">' + esc(st.desc || '') + '</p>' +
        '<div class="pick-stage-meta"><span>' + ic('edit', 14) + ' ' + list.length + ' 题</span>' + (list.length ? '<span>' + esc(typeSummary(list)) + '</span>' : '') + '<span>' + ic('book', 14) + ' 课程进度 ' + done.done + '/' + done.total + '</span></div></div></button>';
    }).join('');

    const html = renderShell('practice',
      pageHead('刷题练习', '选择方向与阶段开始日常练习 · 提交单题后立即判题并展示解析 · 答错自动加入错题本') +
      '<div class="split-layout"><div class="card card-pad">' +
      '<div class="step-label"><span>1</span>选择方向</div><div class="pick-dir-grid">' + dirPills + '</div>' +
      '<div class="step-label"><span>2</span>选择阶段</div><div class="pick-stage-list">' + (stageCards || '<div class="muted">该方向暂无阶段</div>') + '</div></div>' +
      '<aside class="card card-pad summary-card"><h3>本次练习</h3>' +
      '<div class="summary-path"><span class="summary-dot" style="background:' + dirStyle(dir.id).hue + '"></span><div><b>' + esc(dir.name) + '</b><small>' + esc(stage ? stage.name : '未选择阶段') + '</small></div></div>' +
      '<div class="summary-num"><b>' + qs.length + '</b><span>道题目</span></div>' +
      '<div class="summary-breakdown">' + (qs.length ? ['judge', 'single', 'multi', 'short'].map((k) => '<span>' + S.TYPE_LABEL[k] + ' <b>' + typeCounts(qs)[k] + '</b></span>').join('') : '<span class="muted">请选择有题目的阶段</span>') + '</div>' +
      '<ul class="rule-list"><li>' + ic('check', 15) + ' 单题提交后立即判题并展示解析</li><li>' + ic('check', 15) + ' 答错自动加入错题本</li><li>' + ic('check', 15) + ' 简答题由 AI 对照评分要点判分</li><li>' + ic('check', 15) + ' 可重复练习，不限制次数</li></ul>' +
      '<button class="btn btn-primary btn-lg btn-block" id="start-practice"' + (qs.length ? '' : ' disabled') + '>' + ic('play', 16) + ' 开始练习</button>' +
      '<div class="summary-foot"><span>' + ic('clock', 14) + ' 累计练习 ' + ps.sessions + ' 次 · 正确率 ' + (ps.total ? ps.accuracy + '%' : '—') + '</span><a class="link-like" href="#/mistakes">错题本 ' + S.db.learner.mistakes.length + ' 道 ' + ic('chevronRight', 13) + '</a></div>' +
      '</aside></div>'
    );
    const root = document.getElementById('app');
    root.innerHTML = html; bindShell();
    $$('[data-pick-dir]', root).forEach((btn) => btn.addEventListener('click', () => {
      const d = S.findDirection(btn.getAttribute('data-pick-dir'));
      S.db.ui.practiceSel = { directionId: d.id, stageId: (d.stages || [])[0] ? d.stages[0].id : null };
      save(); render();
    }));
    $$('[data-pick-stage]', root).forEach((btn) => btn.addEventListener('click', () => {
      S.db.ui.practiceSel = { directionId: dir.id, stageId: btn.getAttribute('data-pick-stage') };
      save(); render();
    }));
    const start = $('#start-practice', root);
    if (start) start.addEventListener('click', () => startPractice(dir.id, stage ? stage.id : null));
  }

  function startPractice(directionId, stageId) {
    const qs = S.stageQuestions(directionId, stageId);
    if (!qs.length) { toast('该阶段暂无题目', 'warn'); return; }
    const stage = S.findStage(stageId);
    rt.practice = {
      directionId, stageId, questionIds: qs.map((q) => q.id), index: 0,
      results: {}, selected: {}, drafts: {}, grading: null, startedAt: Date.now(),
      stageName: stage ? stage.stage.name : '', dirName: stage ? stage.direction.name : ''
    };
    rt.practiceResult = null;
    go('/practice/session');
  }

  function optionClass(q, i, sel, submitted) {
    let cls = 'opt';
    const isSel = q.type === 'multi' ? Array.isArray(sel) && sel.includes(i) : sel === i;
    const isCorrect = q.type === 'multi' ? (q.answer || []).includes(i) : q.answer === i;
    if (submitted) {
      cls += ' locked';
      if (isCorrect) cls += ' correct';
      else if (isSel) cls += ' wrong';
    } else if (isSel) cls += ' selected';
    return cls;
  }
  function optionMarkIcon(q, i, sel, submitted) {
    const isSel = q.type === 'multi' ? Array.isArray(sel) && sel.includes(i) : sel === i;
    const isCorrect = q.type === 'multi' ? (q.answer || []).includes(i) : q.answer === i;
    if (!submitted) return '';
    if (isCorrect) return '<span class="opt-res ok">' + ic('check', 15) + '</span>';
    if (isSel && !isCorrect) return '<span class="opt-res no">' + ic('x', 15) + '</span>';
    return '';
  }
  function optionsHTML(q, sel, submitted) {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    return '<div class="opt-list ' + (q.type === 'multi' ? 'multi' : 'single') + (submitted ? ' submitted' : '') + '">' +
      (q.options || []).map((opt, i) =>
        '<button type="button" class="' + optionClass(q, i, sel, submitted) + '" data-opt="' + i + '"' + (submitted ? ' disabled' : '') + '>' +
        '<span class="opt-letter">' + (q.type === 'multi' ? '<i class="box-mark"></i>' : '<i class="radio-mark"></i>') + '<em>' + letters[i] + '</em></span>' +
        '<span class="opt-text">' + esc(opt) + '</span>' + optionMarkIcon(q, i, sel, submitted) + '</button>'
      ).join('') + '</div>';
  }

  function renderSheet(p) {
    const cells = p.questionIds.map((qid, i) => {
      const r = p.results[qid];
      let cls = 'sheet-cell';
      if (i === p.index) cls += ' current';
      if (r) cls += r.correct ? ' correct' : ' wrong';
      return '<button type="button" class="' + cls + '" data-goto="' + i + '">' + (i + 1) + '</button>';
    }).join('');
    return '<aside class="card card-pad sheet-card"><div class="sheet-head"><h3>答题卡</h3><span class="small muted">共 ' + p.questionIds.length + ' 题</span></div>' +
      '<div class="sheet-grid">' + cells + '</div>' +
      '<div class="sheet-legend"><span><i class="lg current"></i>当前</span><span><i class="lg correct"></i>答对</span><span><i class="lg wrong"></i>答错</span><span><i class="lg"></i>未作答</span></div>' +
      '<div class="sheet-note">' + ic('info', 14) + ' 多选题需全部选对才算正确</div>' +
      '<button class="btn btn-ghost btn-sm btn-block" id="exit-practice">' + ic('logout', 15) + ' 退出练习</button></aside>';
  }

  function renderPracticeSession() {
    const p = rt.practice;
    const root = document.getElementById('app');
    if (!p) {
      root.innerHTML = renderShell('practice', pageHead('刷题练习', '') + emptyState('edit', '还没有进行中的练习', '请先选择方向与阶段开始练习', '<a class="btn btn-primary" href="#/practice">去选择练习</a>'));
      bindShell(); return;
    }
    const q = S.findQuestion(p.questionIds[p.index]);
    const result = p.results[q.id];
    const submitted = !!result;
    const sel = p.selected[q.id];
    const grading = p.grading === q.id;
    const isLast = p.index === p.questionIds.length - 1;

    let answerArea = '';
    let footer = '';
    if (q.type === 'short') {
      const draft = p.drafts[q.id] || '';
      if (!submitted) {
        answerArea = '<textarea class="textarea short-input" id="short-input" rows="6" placeholder="请写出你的回答，建议分点作答。提交后 AI 将对照参考答案与评分要点判分…"' + (grading ? ' disabled' : '') + '>' + esc(draft) + '</textarea>' +
          '<div class="input-hint">' + ic('info', 14) + ' 简答题由 AI 判分，评分要点共 ' + (q.points || []).reduce((s, pt) => s + pt.score, 0) + ' 分，得分 ≥ 6 分判定为回答正确</div>';
        if (grading) {
          answerArea = '<div class="ai-grading"><span class="spinner"></span><div><b>AI 正在对照评分要点判分…</b><small>正在分析你的回答，请稍候</small></div></div>';
        }
        footer = '<div class="q-foot"><span class="muted small">' + (q.type === 'multi' ? '多选题：请选择所有正确选项' : q.type === 'short' ? '请先输入你的回答' : '请选择一个选项') + '</span>' +
          '<button class="btn btn-primary btn-lg" id="submit-answer"' + (grading ? ' disabled' : '') + '>' + ic('send', 16) + ' 提交答案</button></div>';
      } else {
        const g = result.grade;
        answerArea = '<div class="short-answer-box"><div class="soft-label">你的回答</div><p class="pre-wrap">' + esc(result.given) + '</p></div>' +
          '<div class="ai-result ' + (g.correct ? 'ok' : 'bad') + '">' +
          '<div class="ai-result-head"><div class="ai-score"><b>' + g.score + '</b><span>/ 10 分</span></div><div><div class="ai-verdict">' + ic('robot', 16) + ' AI 判分：' + (g.correct ? '回答正确' : '需加强') + '</div><p class="small">' + esc(g.comment) + '</p></div></div>' +
          '<div class="points-list">' + (q.points || []).map((pt, i) => '<div class="point-row ' + (g.hits[i] ? 'hit' : 'miss') + '"><span class="pt-ico">' + ic(g.hits[i] ? 'check' : 'x', 13) + '</span><span class="pt-text">' + esc(pt.text) + '</span><span class="pt-score">' + (g.hits[i] ? pt.score : 0) + ' / ' + pt.score + ' 分</span></div>').join('') + '</div>' +
          '<div class="ref-box"><div class="soft-label">参考答案</div><p>' + esc(q.reference) + '</p></div></div>';
        footer = '<div class="q-foot"><span class="muted small">' + (result.correct ? '已掌握本题，继续加油' : '本题已自动加入错题本') + '</span><button class="btn btn-primary btn-lg" id="next-question">' + (isLast ? '查看练习结果' : '下一题') + ' ' + ic('chevronRight', 16) + '</button></div>';
      }
    } else {
      answerArea = optionsHTML(q, sel, submitted) + (submitted ? '' : '<div class="input-hint">' + ic('info', 14) + (q.type === 'multi' ? '多选题：漏选、错选均不得分，请选择全部正确选项后提交' : '选择你认为正确的选项后提交') + '</div>');
      if (submitted) {
        const right = S.correctAnswerText(q);
        answerArea = '<div class="feedback ' + (result.correct ? 'ok' : 'bad') + '">' +
          '<div class="fb-title">' + ic(result.correct ? 'check' : 'x', 17) + (result.correct ? '回答正确！' : '回答错误') + '</div>' +
          '<div class="fb-line">正确答案：<b>' + esc(right) + '</b></div></div>' + answerArea +
          '<div class="analysis-box"><div class="soft-label">' + ic('info', 14) + ' 题目解析</div><p>' + esc(q.analysis || '暂无解析') + '</p></div>';
      }
      const disabled = !submitted && (q.type === 'multi' ? !(Array.isArray(sel) && sel.length) : sel == null);
      footer = submitted
        ? '<div class="q-foot"><span class="muted small">' + (result.correct ? '回答正确，继续保持' : '本题已自动加入错题本') + '</span><button class="btn btn-primary btn-lg" id="next-question">' + (isLast ? '查看练习结果' : '下一题') + ' ' + ic('chevronRight', 16) + '</button></div>'
        : '<div class="q-foot"><span class="muted small">' + (q.type === 'multi' ? '多选题：请选择全部正确选项' : '选择一个选项后提交') + '</span><button class="btn btn-primary btn-lg" id="submit-answer"' + (disabled ? ' disabled' : '') + '>' + ic('send', 16) + ' 提交答案</button></div>';
    }

    const doneCount = Object.keys(p.results).length;
    const html = renderShell('practice',
      '<div class="quiz-top"><div class="quiz-top-left"><button class="btn btn-ghost btn-sm" id="exit-practice-top">' + ic('chevronLeft', 16) + ' 退出练习</button>' +
      '<div><div class="quiz-title">' + esc(p.dirName) + ' <span class="muted">/</span> ' + esc(p.stageName) + '</div><div class="quiz-sub">日常练习 · 单题即时判题</div></div></div>' +
      '<div class="quiz-top-right"><span class="timer-chip">' + ic('clock', 15) + ' <span data-timer>00:00</span></span><span class="quiz-progress-text">第 <b>' + (p.index + 1) + '</b> / ' + p.questionIds.length + ' 题</span></div></div>' +
      '<div class="progress quiz-bar"><i style="width:' + Math.round((doneCount / p.questionIds.length) * 100) + '%"></i></div>' +
      '<div class="quiz-layout"><div class="card card-pad question-card" data-qid="' + q.id + '">' +
      '<div class="q-chips">' + typeChip(q.type) + diffChip(q.difficulty) + (q.knowledge ? chip('gray', q.knowledge) : '') + '<span class="q-index">第 ' + (p.index + 1) + ' 题</span></div>' +
      '<h2 class="q-stem">' + esc(q.stem) + '</h2>' + answerArea + footer + '</div>' +
      renderSheet(p) + '</div>'
    );
    root.innerHTML = html; bindShell();

    // 计时
    const tick = () => { const el = $('[data-timer]', root); if (el) el.textContent = fmtClock((Date.now() - p.startedAt) / 1000); };
    tick();
    rt.timer = setInterval(tick, 1000);

    const bindExit = (el) => { if (el) el.addEventListener('click', async () => {
      const ok = await confirmAction({ title: '退出练习', text: '退出后本次练习进度不会保存，已答错的题目仍会保留在错题本中。确定退出吗？', okText: '退出练习', danger: true });
      if (!ok) return;
      rt.practice = null; go('/practice');
    }); };
    bindExit($('#exit-practice', root)); bindExit($('#exit-practice-top', root));

    $$('[data-goto]', root).forEach((btn) => btn.addEventListener('click', () => {
      p.index = parseInt(btn.getAttribute('data-goto'), 10); render();
    }));

    if (!submitted && q.type !== 'short') {
      $$('[data-opt]', root).forEach((btn) => btn.addEventListener('click', () => {
        const i = parseInt(btn.getAttribute('data-opt'), 10);
        if (q.type === 'multi') {
          const cur = Array.isArray(p.selected[q.id]) ? p.selected[q.id].slice() : [];
          const idx = cur.indexOf(i);
          if (idx >= 0) cur.splice(idx, 1); else cur.push(i);
          p.selected[q.id] = cur;
          $$('[data-opt]', root).forEach((b) => b.classList.toggle('selected', cur.includes(parseInt(b.getAttribute('data-opt'), 10))));
        } else {
          p.selected[q.id] = i;
          $$('[data-opt]', root).forEach((b) => b.classList.toggle('selected', parseInt(b.getAttribute('data-opt'), 10) === i));
        }
        const sb = $('#submit-answer', root);
        if (sb) {
          const cur = p.selected[q.id];
          sb.disabled = q.type === 'multi' ? !(Array.isArray(cur) && cur.length) : cur == null;
        }
      }));
    }
    if (!submitted && q.type === 'short') {
      const ta = $('#short-input', root);
      if (ta) {
        ta.addEventListener('input', () => {
          p.drafts[q.id] = ta.value;
          const sb = $('#submit-answer', root);
          if (sb) sb.disabled = !ta.value.trim();
        });
        if (!p.grading) ta.focus();
      }
    }
    if (!submitted && !grading) {
      const sb = $('#submit-answer', root);
      if (sb) sb.addEventListener('click', () => submitPracticeAnswer());
    }
    if (submitted) {
      const nx = $('#next-question', root);
      if (nx) nx.addEventListener('click', async () => {
        if (isLast) {
          const unanswered = p.questionIds.filter((qid) => !p.results[qid]).length;
          if (unanswered > 0) {
            const ok = await confirmAction({ title: '还有题目未作答', text: '还有 ' + unanswered + ' 道题未作答，未作答题目将按答错计入本次练习结果。确定查看练习结果吗？', okText: '查看结果' });
            if (!ok) return;
          }
          finishPractice();
        } else { p.index += 1; render(); }
      });
    }
  }

  function submitPracticeAnswer() {
    const p = rt.practice;
    if (!p || p.grading) return;
    const q = S.findQuestion(p.questionIds[p.index]);
    if (!q || p.results[q.id]) return;
    if (q.type === 'short') {
      const draft = (p.drafts[q.id] || '').trim();
      if (!draft) return;
      p.grading = q.id; render();
      setTimeout(() => {
        if (!rt.practice || rt.practice !== p) return;
        const g = S.gradeShort(q, draft);
        p.results[q.id] = { submitted: true, correct: g.correct, given: draft, grade: g };
        p.grading = null;
        if (!g.correct) S.addMistake(q.id);
        render();
        toast(g.correct ? 'AI 判分 ' + g.score + ' 分，回答正确' : 'AI 判分 ' + g.score + ' 分，已自动加入错题本', g.correct ? 'success' : 'warn');
      }, 1000);
      return;
    }
    const given = q.type === 'multi' ? (p.selected[q.id] || []).slice().sort() : p.selected[q.id];
    if (given == null || (Array.isArray(given) && !given.length)) return;
    const g = S.gradeChoice(q, given);
    p.results[q.id] = { submitted: true, correct: g.correct, given };
    if (!g.correct) { S.addMistake(q.id); toast('回答错误，已自动加入错题本', 'warn'); }
    render();
  }

  function finishPractice() {
    const p = rt.practice;
    if (!p) return;
    const total = p.questionIds.length;
    const results = p.questionIds.map((qid) => ({ qid, r: p.results[qid] })).filter((x) => x.r);
    const correct = results.filter((x) => x.r.correct).length;
    const durationSec = Math.max(1, Math.round((Date.now() - p.startedAt) / 1000));
    const wrongIds = p.questionIds.filter((qid) => !p.results[qid] || !p.results[qid].correct);
    const rec = S.recordPractice({ directionId: p.directionId, stageId: p.stageId, total, correct, durationSec });
    rt.practiceResult = { recId: rec.id, directionId: p.directionId, stageId: p.stageId, dirName: p.dirName, stageName: p.stageName, total, correct, durationSec, wrongIds, results: p.results, questionIds: p.questionIds };
    rt.practice = null;
    go('/practice/result');
  }

  function renderPracticeResult() {
    const res = rt.practiceResult;
    const root = document.getElementById('app');
    if (!res) {
      root.innerHTML = renderShell('practice', pageHead('练习结果', '') + emptyState('target', '暂无练习结果', '完成一次练习后，这里会展示你的答题情况', '<a class="btn btn-primary" href="#/practice">去刷题</a>'));
      bindShell(); return;
    }
    const accuracy = Math.round((res.correct / Math.max(res.total, 1)) * 100);
    const addedCount = res.wrongIds.filter((qid) => res.results[qid]).length;
    const skippedCount = res.wrongIds.length - addedCount;
    const wrongList = res.wrongIds.map((qid) => {
      const q = S.findQuestion(qid), r = res.results[qid];
      let givenText = '未作答';
      if (r) {
        if (q.type === 'short') givenText = r.grade.score + ' / 10 分';
        else if (q.type === 'multi') givenText = (r.given || []).map((i) => q.options[i]).join('；') || '未作答';
        else givenText = q.options[r.given];
      }
      return '<div class="result-row"><div class="result-q"><div class="q-chips">' + typeChip(q.type) + '</div><p>' + esc(q.stem) + '</p><div class="small muted">你的作答：' + esc(givenText) + ' · 正确答案：' + esc(S.correctAnswerText(q)) + '</div></div>' + (r ? chip('red', '已加入错题本') : chip('gray', '未作答')) + '</div>';
    }).join('');

    const html = renderShell('practice',
      pageHead('练习结果', esc(res.dirName) + ' · ' + esc(res.stageName)) +
      '<div class="result-hero card card-pad"><div class="result-ring">' + charts.scoreRing(accuracy, { size: 150, stroke: 12, color: accuracy >= 80 ? '#00b894' : accuracy >= 60 ? '#257de0' : '#f47230', main: accuracy + '%', label: '正确率' }) + '</div>' +
      '<div class="result-main"><h2>' + (accuracy >= 80 ? '太棒了，掌握得很扎实！' : accuracy >= 60 ? '不错，再巩固一下薄弱点！' : '别灰心，错题正是提分的机会！') + '</h2>' +
      '<p class="muted">本次共 ' + res.total + ' 题，答对 ' + res.correct + ' 题，用时 ' + S.fmtDuration(res.durationSec) +
      (res.wrongIds.length ? '，' + [addedCount ? addedCount + ' 道答错题目已自动加入错题本' : '', skippedCount ? skippedCount + ' 道未作答' : ''].filter(Boolean).join('，') + '。' : '，全部答对！') + '</p>' +
      '<div class="result-stats"><div><b>' + res.correct + '</b><small>答对</small></div><div><b>' + (res.total - res.correct) + '</b><small>答错</small></div><div><b>' + S.fmtDuration(res.durationSec) + '</b><small>用时</small></div><div><b>' + S.db.learner.mistakes.length + '</b><small>错题本总数</small></div></div>' +
      '<div class="result-actions"><button class="btn btn-primary" id="retry-practice">' + ic('refresh', 15) + ' 再练一次</button><a class="btn btn-ghost" href="#/practice">返回刷题首页</a><a class="btn btn-soft" href="#/interview" id="from-result-to-interview" data-dir="' + res.directionId + '" data-stage="' + res.stageId + '">' + ic('robot', 15) + ' 去 AI 面试本阶段</a><a class="btn btn-ghost" href="#/mistakes">' + ic('book', 15) + ' 查看错题本</a></div></div></div>' +
      (wrongList ? '<section class="card card-pad section-gap"><div class="section-head sm"><h2>本次错题（' + res.wrongIds.length + '）</h2><a class="link-like" href="#/mistakes">去错题本重做 ' + ic('chevronRight', 14) + '</a></div><div class="result-list">' + wrongList + '</div></section>' : '')
    );
    root.innerHTML = html; bindShell();
    const retry = $('#retry-practice', root);
    if (retry) retry.addEventListener('click', () => startPractice(res.directionId, res.stageId));
    const toIv = $('#from-result-to-interview', root);
    if (toIv) toIv.addEventListener('click', () => {
      S.db.ui.interviewSel = { directionId: res.directionId, stageId: res.stageId }; save();
    });
  }

  /* ============================================================
   * 错题本
   * ============================================================ */
  function renderMistakes() {
    const db = S.db, f = db.ui.mistakeFilter;
    const directions = db.directions;
    const dirObj = directions.find((d) => d.id === f.directionId);
    const stages = dirObj ? (dirObj.stages || []) : [];
    if (f.stageId !== 'all' && !stages.some((st) => st.id === f.stageId)) f.stageId = 'all';

    const items = db.learner.mistakes.map((m) => ({ m, q: S.findQuestion(m.questionId) })).filter((x) => x.q && x.q.status !== 'disabled');
    const filtered = items.filter((x) =>
      (f.directionId === 'all' || x.q.directionId === f.directionId) &&
      (f.stageId === 'all' || x.q.stageId === f.stageId) &&
      (f.type === 'all' || x.q.type === f.type)
    );

    const dirOpts = '<option value="all">全部方向</option>' + directions.map((d) => '<option value="' + d.id + '"' + (f.directionId === d.id ? ' selected' : '') + '>' + esc(d.name) + '</option>').join('');
    const stageOpts = '<option value="all">全部阶段</option>' + stages.map((st) => '<option value="' + st.id + '"' + (f.stageId === st.id ? ' selected' : '') + '>' + esc(st.name) + '</option>').join('');
    const typeOpts = '<option value="all">全部题型</option>' + Object.keys(S.TYPE_LABEL).map((t) => '<option value="' + t + '"' + (f.type === t ? ' selected' : '') + '>' + S.TYPE_LABEL[t] + '</option>').join('');

    const cards = filtered.map(({ m, q }) => {
      const info = S.findStage(q.stageId);
      return '<div class="mistake-card card" data-mq="' + q.id + '">' +
        '<div class="mistake-head"><div class="q-chips">' + typeChip(q.type) + diffChip(q.difficulty) + (q.knowledge ? chip('gray', q.knowledge) : '') + '</div>' +
        '<div class="mistake-meta"><span>' + esc(info ? info.direction.name + ' / ' + info.stage.name : '') + '</span><span>答错 ' + m.wrongCount + ' 次</span><span>最近答错 ' + esc((m.lastWrongAt || '').slice(0, 10)) + '</span></div></div>' +
        '<div class="mistake-stem">' + esc(q.stem) + '</div>' +
        '<div class="mistake-extra" hidden>' +
        (q.type === 'short'
          ? '<div class="ref-box"><div class="soft-label">参考答案与评分要点</div><p>' + esc(q.reference) + '</p><ul class="point-simple">' + (q.points || []).map((pt) => '<li>' + esc(pt.text) + '（' + pt.score + ' 分）</li>').join('') + '</ul></div>'
          : '<div class="ans-line">正确答案：<b>' + esc(S.correctAnswerText(q)) + '</b></div>') +
        '<div class="analysis-box"><div class="soft-label">' + ic('info', 14) + ' 题目解析</div><p>' + esc(q.analysis || '暂无解析') + '</p></div></div>' +
        '<div class="mistake-actions"><button class="btn btn-ghost btn-sm" data-act="toggle-analysis">查看解析 ' + ic('chevronDown', 15) + '</button>' +
        '<div><button class="btn btn-outline btn-sm danger-text" data-act="remove-mistake">' + ic('trash', 14) + ' 移除</button>' +
        '<button class="btn btn-primary btn-sm" data-act="redo-mistake">' + ic('refresh', 14) + ' 重做本题</button></div></div>' +
        '</div>';
    }).join('');

    const html = renderShell('mistakes',
      pageHead('错题本', '答错的题目会自动加入错题本；重做正确后将自动移出，也可以手动移除',
        '<a class="btn btn-soft btn-sm" href="#/practice">' + ic('edit', 15) + ' 去刷题</a>') +
      '<div class="card card-pad filter-card"><div class="filter-row">' +
      '<label class="field inline"><span>方向</span><select class="input select" id="mf-dir">' + dirOpts + '</select></label>' +
      '<label class="field inline"><span>阶段</span><select class="input select" id="mf-stage">' + stageOpts + '</select></label>' +
      '<label class="field inline"><span>题型</span><select class="input select" id="mf-type">' + typeOpts + '</select></label>' +
      '<span class="filter-count">共 <b>' + filtered.length + '</b> 道错题' + (items.length !== filtered.length ? '（全部 ' + items.length + ' 道）' : '') + '</span>' +
      '</div></div>' +
      '<div class="mistake-list">' + (cards || emptyState('book', '暂无错题', items.length ? '当前筛选条件下没有错题，试试切换筛选条件' : '暂无错题，去刷题练习检验一下吧', '<a class="btn btn-primary" href="#/practice">去刷题</a>')) + '</div>'
    );
    const root = document.getElementById('app');
    root.innerHTML = html; bindShell();
    $('#mf-dir', root).addEventListener('change', (e) => { f.directionId = e.target.value; f.stageId = 'all'; save(); render(); });
    $('#mf-stage', root).addEventListener('change', (e) => { f.stageId = e.target.value; save(); render(); });
    $('#mf-type', root).addEventListener('change', (e) => { f.type = e.target.value; save(); render(); });
    $$('.mistake-card', root).forEach((card) => {
      const qid = card.getAttribute('data-mq');
      $('[data-act="toggle-analysis"]', card).addEventListener('click', () => {
        const extra = $('.mistake-extra', card); const btn = $('[data-act="toggle-analysis"]', card);
        const show = extra.hidden; extra.hidden = !show;
        btn.classList.toggle('open', show);
        btn.innerHTML = (show ? '收起解析 ' : '查看解析 ') + ic(show ? 'chevronDown' : 'chevronRight', 15);
      });
      $('[data-act="remove-mistake"]', card).addEventListener('click', async () => {
        const ok = await confirmAction({ title: '移除错题', text: '确定将这道题从错题本中移除吗？', okText: '移除', danger: true });
        if (!ok) return;
        S.removeMistake(qid); toast('已从错题本移除', 'info'); render();
      });
      $('[data-act="redo-mistake"]', card).addEventListener('click', () => openRedoModal(qid));
    });
  }

  function openRedoModal(qid) {
    const q = S.findQuestion(qid);
    if (!q) return;
    let sel = null, state = 'answering', grade = null, draft = '';
    const mRoot = () => document.getElementById('modal-root');

    function paint() {
      const submitted = state === 'done';
      let body = '';
      if (q.type === 'short') {
        if (!submitted) {
          body = '<textarea class="textarea short-input" id="redo-short" rows="5" placeholder="重新作答，提交后 AI 将对照评分要点判分…">' + esc(draft) + '</textarea>';
          if (state === 'grading') body = '<div class="ai-grading"><span class="spinner"></span><div><b>AI 正在对照评分要点判分…</b><small>请稍候</small></div></div>';
        } else {
          body = '<div class="short-answer-box"><div class="soft-label">你的回答</div><p class="pre-wrap">' + esc(draft) + '</p></div>' +
            '<div class="ai-result ' + (grade.correct ? 'ok' : 'bad') + '"><div class="ai-result-head"><div class="ai-score"><b>' + grade.score + '</b><span>/ 10 分</span></div><div><div class="ai-verdict">' + ic('robot', 16) + ' AI 判分：' + (grade.correct ? '回答正确，已移出错题本' : '仍需加强') + '</div><p class="small">' + esc(grade.comment) + '</p></div></div>' +
            '<div class="points-list">' + (q.points || []).map((pt, i) => '<div class="point-row ' + (grade.hits[i] ? 'hit' : 'miss') + '"><span class="pt-ico">' + ic(grade.hits[i] ? 'check' : 'x', 13) + '</span><span class="pt-text">' + esc(pt.text) + '</span><span class="pt-score">' + (grade.hits[i] ? pt.score : 0) + ' / ' + pt.score + ' 分</span></div>').join('') + '</div>' +
            '<div class="ref-box"><div class="soft-label">参考答案</div><p>' + esc(q.reference) + '</p></div></div>';
        }
      } else {
        body = (submitted ? '<div class="feedback ' + (grade.correct ? 'ok' : 'bad') + '"><div class="fb-title">' + ic(grade.correct ? 'check' : 'x', 17) + (grade.correct ? '回答正确，已移出错题本！' : '回答错误') + '</div><div class="fb-line">正确答案：<b>' + esc(S.correctAnswerText(q)) + '</b></div></div>' : '') +
          optionsHTML(q, sel, submitted) +
          (submitted ? '<div class="analysis-box"><div class="soft-label">' + ic('info', 14) + ' 题目解析</div><p>' + esc(q.analysis || '暂无解析') + '</p></div>' : '');
      }
      const canSubmit = q.type === 'short' ? !!draft.trim() : (q.type === 'multi' ? Array.isArray(sel) && sel.length > 0 : sel != null);
      const foot = submitted
        ? '<button class="btn btn-primary" data-close-modal>完成</button>'
        : '<button class="btn btn-ghost" data-close-modal>取消</button><button class="btn btn-primary" id="redo-submit"' + (canSubmit && state !== 'grading' ? '' : ' disabled') + '>' + ic('send', 15) + ' 提交答案</button>';
      showModal(
        '<div class="modal-head"><h3>重做错题</h3><button class="icon-btn" data-close-modal>' + ic('x', 18) + '</button></div>' +
        '<div class="modal-body modal-scroll"><div class="q-chips">' + typeChip(q.type) + diffChip(q.difficulty) + (q.knowledge ? chip('gray', q.knowledge) : '') + '</div>' +
        '<h3 class="redo-stem">' + esc(q.stem) + '</h3>' + body + '</div>' +
        '<div class="modal-foot">' + foot + '</div>'
      );
      const root = mRoot();
      if (q.type === 'short' && !submitted && state !== 'grading') {
        const ta = $('#redo-short', root);
        if (ta) {
          ta.addEventListener('input', () => { draft = ta.value; const b = $('#redo-submit', root); if (b) b.disabled = !draft.trim(); });
          ta.focus();
        }
      }
      if (!submitted) {
        $$('[data-opt]', root).forEach((btn) => btn.addEventListener('click', () => {
          if (state === 'grading') return;
          const i = parseInt(btn.getAttribute('data-opt'), 10);
          if (q.type === 'multi') {
            const cur = Array.isArray(sel) ? sel.slice() : [];
            const idx = cur.indexOf(i); if (idx >= 0) cur.splice(idx, 1); else cur.push(i);
            sel = cur;
          } else sel = i;
          paint();
        }));
        const sb = $('#redo-submit', root);
        if (sb) sb.addEventListener('click', () => {
          if (q.type === 'short') {
            state = 'grading'; paint();
            const answer = draft;
            setTimeout(() => {
              grade = S.gradeShort(q, answer);
              state = 'done';
              if (!mRoot().classList.contains('open')) { render(); return; }
              if (grade.correct) {
                S.removeMistake(qid); toast('回答正确，已移出错题本');
                paint();
                setTimeout(() => { if (mRoot().classList.contains('open')) closeModal(); render(); }, 900);
              } else {
                S.addMistake(qid); toast('回答错误，已记录到错题本', 'warn');
                paint();
              }
            }, 900);
            return;
          }
          const g = S.gradeChoice(q, sel);
          grade = { correct: g.correct }; state = 'done';
          if (g.correct) {
            S.removeMistake(qid); toast('回答正确，已移出错题本');
            paint();
            setTimeout(() => { if (mRoot().classList.contains('open')) closeModal(); render(); }, 900);
          } else {
            S.addMistake(qid); toast('回答错误，已记录到错题本', 'warn');
            paint();
          }
        });
      }
    }
    paint();
  }

  /* ============================================================
   * AI 面试
   * ============================================================ */
  function renderInterviewHome() {
    const dirs = visibleDirections();
    const sel = S.db.ui.interviewSel || {};
    let dir = dirs.find((d) => d.id === sel.directionId) || dirs[0];
    const root = document.getElementById('app');
    if (!dir) {
      root.innerHTML = renderShell('interview', pageHead('AI 面试', '') + emptyState('robot', '暂无可面试的方向', '运营人员尚未上线学习内容', '')); bindShell(); return;
    }
    const stages = dir.stages || [];
    let stage = stages.find((st) => st.id === sel.stageId) || stages[0];
    const bank = stage ? S.stageInterviewQuestions(dir.id, stage.id) : [];
    const count = stage ? Math.min(parseInt(stage.interviewCount, 10) || 5, bank.length) : 0;
    const active = S.db.learner.activeInterview;

    const activeBanner = active ? (function () {
      const info = S.findStage(active.stageId);
      const done = active.answers.filter((a) => a.trim()).length;
      return '<div class="resume-banner"><div class="resume-icon">' + ic('robot', 20) + '</div><div class="resume-text"><b>进行中的 AI 面试</b><small>' + esc(info ? info.direction.name + ' · ' + info.stage.name : '') + ' · 已完成 ' + done + ' / ' + active.questionIds.length + ' 题 · 可继续作答或放弃</small></div>' +
        '<div class="resume-actions"><button class="btn btn-ghost btn-sm" data-act="abandon-iv">放弃本次</button><button class="btn btn-primary btn-sm" data-act="resume-iv">继续作答 ' + ic('chevronRight', 15) + '</button></div></div>';
    })() : '';

    const dirPills = dirs.map((d) => {
      const s = dirStyle(d.id), on = d.id === dir.id;
      return '<button type="button" class="pick-dir' + (on ? ' selected' : '') + '" data-pick-dir="' + d.id + '"><span class="pick-dir-ico" style="background:' + s.soft + ';color:' + s.hue + '">' + ic(d.icon || 'map', 20) + '</span><span><b>' + esc(d.name) + '</b><small>' + (d.stages || []).length + ' 个阶段</small></span>' + (on ? '<span class="pick-check">' + ic('check', 14) + '</span>' : '') + '</button>';
    }).join('');

    const stageCards = stages.map((st) => {
      const bankN = S.stageInterviewQuestions(dir.id, st.id).length;
      const on = stage && st.id === stage.id;
      return '<button type="button" class="pick-stage' + (on ? ' selected' : '') + '" data-pick-stage="' + st.id + '" ' + (bankN ? '' : 'disabled') + '>' +
        '<span class="radio-dot">' + (on ? '<i></i>' : '') + '</span>' +
        '<div class="pick-stage-main"><div class="row-between"><b>' + esc(st.name) + '</b>' + (bankN ? chip('indigo', '本场 ' + Math.min(st.interviewCount || 5, bankN) + ' 题') : chip('gray', '暂无面试题')) + '</div>' +
        '<p class="small muted">' + esc(st.desc || '') + '</p>' +
        '<div class="pick-stage-meta"><span>' + ic('fileText', 14) + ' 面试题库 ' + bankN + ' 题</span><span>题量由后台配置（当前 ' + (st.interviewCount || 5) + ' 题）</span></div></div></button>';
    }).join('');

    const html = renderShell('interview',
      pageHead('AI 面试', '选择方向与阶段，AI 将从面试题库随机抽题；文字作答结束后生成面试报告') + activeBanner +
      '<div class="split-layout"><div class="card card-pad">' +
      '<div class="step-label"><span>1</span>选择方向</div><div class="pick-dir-grid">' + dirPills + '</div>' +
      '<div class="step-label"><span>2</span>选择阶段</div><div class="pick-stage-list">' + (stageCards || '<div class="muted">该方向暂无阶段</div>') + '</div></div>' +
      '<aside class="card card-pad summary-card"><h3>面试说明</h3>' +
      '<div class="summary-path"><span class="summary-dot" style="background:' + dirStyle(dir.id).hue + '"></span><div><b>' + esc(dir.name) + '</b><small>' + esc(stage ? stage.name : '未选择阶段') + '</small></div></div>' +
      '<div class="summary-num"><b>' + count + '</b><span>道面试题</span></div>' +
      '<ul class="rule-list"><li>' + ic('fileText', 15) + ' 出题方式：从本阶段面试题库随机抽题</li><li>' + ic('edit', 15) + ' 作答形式：文字作答，固定题目不追问</li><li>' + ic('chart', 15) + ' 报告内容：总分、分维度得分、逐题点评、改进建议</li><li>' + ic('info', 15) + ' 只给分数与评语，不设通过与等级</li><li>' + ic('refresh', 15) + ' 可无限次重面，每次独立记录与报告</li><li>' + ic('clock', 15) + ' 中途退出后进度自动保存，可恢复继续</li></ul>' +
      '<button class="btn btn-primary btn-lg btn-block" id="start-interview"' + (count ? '' : ' disabled') + '>' + ic('robot', 17) + ' 开始面试</button>' +
      '<div class="summary-foot"><a class="link-like" href="#/interviews">查看面试记录 ' + ic('chevronRight', 13) + '</a><span class="muted">' + S.interviewStats().count + ' 场历史面试</span></div>' +
      '</aside></div>'
    );
    root.innerHTML = html; bindShell();
    $$('[data-pick-dir]', root).forEach((btn) => btn.addEventListener('click', () => {
      const d = S.findDirection(btn.getAttribute('data-pick-dir'));
      S.db.ui.interviewSel = { directionId: d.id, stageId: (d.stages || [])[0] ? d.stages[0].id : null }; save(); render();
    }));
    $$('[data-pick-stage]', root).forEach((btn) => btn.addEventListener('click', () => {
      S.db.ui.interviewSel = { directionId: dir.id, stageId: btn.getAttribute('data-pick-stage') }; save(); render();
    }));
    const resume = $('[data-act="resume-iv"]', root);
    if (resume) resume.addEventListener('click', () => go('/interview/session'));
    const ab = $('[data-act="abandon-iv"]', root);
    if (ab) ab.addEventListener('click', async () => {
      const ok = await confirmAction({ title: '放弃本次面试', text: '放弃后本次已作答内容不会保留，是否确定？', okText: '放弃本次', danger: true });
      if (!ok) return; S.abandonInterview(); toast('已放弃本次面试', 'info'); render();
    });
    $('#start-interview', root).addEventListener('click', async () => {
      if (!count) return;
      if (S.db.learner.activeInterview) {
        const ok = await confirmAction({ title: '开始新的面试', text: '当前有一场进行中的面试，开始新面试将放弃原进度（已作答内容不保留），是否继续？', okText: '放弃并开始新面试', danger: true });
        if (!ok) return;
      }
      const sess = S.startInterview(dir.id, stage ? stage.id : null);
      if (!sess) { toast('该阶段暂无面试题', 'warn'); return; }
      go('/interview/session');
    });
  }

  function renderInterviewGrading() {
    document.getElementById('app').innerHTML =
      '<div class="grading-screen"><div class="grading-card card">' +
      '<div class="grading-bot">' + ic('robot', 40) + '</div>' +
      '<h2>AI 正在评估你的面试表现…</h2><p class="muted">正在结合你的每道回答生成评分与建议，请稍候</p>' +
      '<div class="grading-steps"><div class="gs done">' + ic('check', 15) + ' 已收集全部作答内容</div><div class="gs active"><span class="spinner sm"></span> 逐题分析回答质量，计算维度得分</div><div class="gs">' + ic('fileText', 15) + ' 生成面试报告与改进建议</div></div>' +
      '<div class="grading-bar"><i></i></div></div></div>';
  }

  function renderInterviewSession() {
    const root = document.getElementById('app');
    if (rt.grading) { renderInterviewGrading(); return; }
    const sess = S.db.learner.activeInterview;
    if (!sess) { root.innerHTML = renderShell('interview', pageHead('AI 面试', '') + emptyState('robot', '当前没有进行中的面试', '请从 AI 面试首页选择方向与阶段开始面试', '<a class="btn btn-primary" href="#/interview">去开始面试</a>')); bindShell(); return; }
    const info = S.findStage(sess.stageId);
    const iq = S.findIQ(sess.questionIds[sess.current]);
    const total = sess.questionIds.length;
    const isLast = sess.current === total - 1;
    const answer = sess.answers[sess.current] || '';

    const dots = sess.questionIds.map((_, i) => {
      let cls = 'iv-dot';
      if (i === sess.current) cls += ' current';
      else if (i < sess.current) cls += ' done';
      return '<span class="' + cls + '">' + (i < sess.current ? ic('check', 12) : (i + 1)) + '</span>';
    }).join('');

    const html = renderShell('interview',
      '<div class="iv-wrap"><div class="iv-topbar">' +
      '<button class="btn btn-ghost btn-sm" id="leave-interview">' + ic('chevronLeft', 16) + ' 暂时离开</button>' +
      '<div class="iv-title">' + ic('robot', 17) + ' AI 面试中<span class="dot-sep">·</span>' + esc(info ? info.direction.name + ' / ' + info.stage.name : '') + '</div>' +
      '<div class="iv-top-right"><span class="timer-chip">' + ic('clock', 15) + ' <span data-timer>00:00</span></span><button class="btn btn-ghost btn-sm danger-text" id="finish-early">提前交卷</button></div></div>' +
      '<div class="iv-progress"><div class="iv-dots">' + dots + '</div><span>第 <b>' + (sess.current + 1) + '</b> / ' + total + ' 题</span></div>' +
      '<div class="card card-pad iv-card">' +
      '<div class="q-chips">' + chip('indigo', iq ? iq.category : '面试题') + diffChip(iq ? iq.difficulty : 'medium') + chip('gray', '固定题目 · 不追问') + '<span class="q-index">第 ' + (sess.current + 1) + ' 题</span></div>' +
      '<h2 class="iv-question">' + esc(iq ? iq.question : '题目已删除') + '</h2>' +
      '<textarea class="textarea iv-textarea" id="iv-answer" rows="9" placeholder="请用文字作答。建议先给出结论，再分点展开；可结合你学过的课程或项目经验…">' + esc(answer) + '</textarea>' +
      '<div class="iv-card-foot"><span class="muted small" id="iv-save-state">' + ic('check', 14) + ' 已自动保存</span>' +
      '<div class="iv-nav">' + (sess.current > 0 ? '<button class="btn btn-ghost" id="iv-prev">' + ic('chevronLeft', 16) + ' 上一题</button>' : '') +
      (isLast ? '<button class="btn btn-primary btn-lg" id="iv-submit">' + ic('send', 16) + ' 提交面试</button>' : '<button class="btn btn-primary" id="iv-next">下一题 ' + ic('chevronRight', 16) + '</button>') +
      '</div></div></div>' +
      '<div class="iv-tip">' + ic('info', 14) + ' 作答内容会自动保存；点击「暂时离开」后可从面试首页继续，不会丢失已填写的内容。</div></div>'
    );
    root.innerHTML = html; bindShell();

    const tick = () => { const el = $('[data-timer]', root); if (el) el.textContent = fmtClock((Date.now() - sess.startedAt) / 1000); };
    tick(); rt.timer = setInterval(tick, 1000);

    const ta = $('#iv-answer', root);
    let saveTimer = null;
    const stateEl = $('#iv-save-state', root);
    ta.addEventListener('input', () => {
      sess.answers[sess.current] = ta.value;
      if (stateEl) stateEl.innerHTML = '<span class="saving">' + ic('clock', 14) + ' 保存中…</span>';
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { save(); if (stateEl) stateEl.innerHTML = ic('check', 14) + ' 已自动保存'; }, 350);
    });
    const persist = () => { sess.answers[sess.current] = ta ? ta.value : sess.answers[sess.current]; save(); };
    const prev = $('#iv-prev', root);
    if (prev) prev.addEventListener('click', () => { persist(); sess.current -= 1; render(); });
    const next = $('#iv-next', root);
    if (next) next.addEventListener('click', () => { persist(); sess.current += 1; render(); });
    $('#leave-interview', root).addEventListener('click', () => { persist(); toast('面试进度已保存，可随时继续', 'info'); go('/interview'); });
    $('#finish-early', root).addEventListener('click', () => requestFinishInterview());
    const sub = $('#iv-submit', root);
    if (sub) sub.addEventListener('click', () => { persist(); requestFinishInterview(); });
  }

  async function requestFinishInterview() {
    const sess = S.db.learner.activeInterview;
    if (!sess) return;
    const empty = sess.answers.filter((a) => !a.trim()).length;
    if (empty > 0) {
      const ok = await confirmAction({ title: empty === sess.questionIds.length ? '确认交卷' : '还有题目未作答', text: '还有 ' + empty + ' 题未作答，未作答的题目将不得分。确定要提交面试吗？', okText: '提交面试' });
      if (!ok) return;
    }
    rt.grading = true;
    render();
    setTimeout(() => {
      const report = S.finishInterview();
      rt.grading = false;
      if (report) { toast('面试报告已生成'); go('/interview/report/' + report.id); }
      else { go('/interview'); }
    }, 1900);
  }

  function renderInterviewReport(reportId) {
    const root = document.getElementById('app');
    const r = S.db.learner.interviews.find((x) => x.id === reportId);
    if (!r) { root.innerHTML = renderShell('interviews', pageHead('面试报告', '') + emptyState('fileText', '报告不存在', '该面试记录可能已被删除', '<a class="btn btn-primary" href="#/interviews">返回面试记录</a>')); bindShell(); return; }
    const info = S.findStage(r.stageId);
    const s = info ? dirStyle(info.direction.id) : dirStyle('');
    const dims = r.dimensions.map((d) => {
      const color = d.score >= 80 ? '#00b894' : d.score >= 60 ? '#257de0' : '#f47230';
      return '<div class="dim-row"><div class="dim-head"><div><b>' + esc(d.name) + '</b><small>' + esc(d.desc || '') + '</small></div><span class="dim-score">' + d.score + ' <small>分</small></span></div><div class="progress dim-bar"><i style="width:' + d.score + '%;background:' + color + '"></i></div></div>';
    }).join('');
    const items = r.items.map((it, i) =>
      '<div class="report-item"><div class="ri-head"><div class="ri-title"><span class="ri-no">' + String(i + 1).padStart(2, '0') + '</span><h3>' + esc(it.question) + '</h3></div><span class="ri-score ' + (it.score >= 8 ? 'high' : it.score >= 6 ? 'mid' : 'low') + '">' + it.score.toFixed(1) + ' <small>/ 10 分</small></span></div>' +
      '<div class="q-chips">' + chip('indigo', it.category) + diffChip(it.difficulty) + '</div>' +
      '<div class="ri-block"><div class="soft-label">' + ic('user', 14) + ' 你的回答</div>' + (it.answer && it.answer.trim() ? '<p class="pre-wrap">' + esc(it.answer) + '</p>' : '<p class="muted">未作答</p>') + '</div>' +
      '<div class="ri-block ai-comment"><div class="soft-label">' + ic('robot', 14) + ' AI 点评</div><p>' + esc(it.comment) + '</p></div>' +
      '<details class="ref-details"><summary>查看参考要点 ' + ic('chevronDown', 14) + '</summary><p>' + esc(it.reference) + '</p></details></div>'
    ).join('');

    const html = renderShell('interviews',
      '<nav class="crumbs"><a href="#/interviews">面试记录</a>' + ic('chevronRight', 14) + '<span>面试报告</span></nav>' +
      '<section class="report-hero card">' +
      '<div class="report-hero-main"><div class="rh-badge" style="background:' + s.soft + ';color:' + s.hue + '">' + ic('robot', 16) + ' AI 面试报告</div>' +
      '<h1>' + esc(info ? info.direction.name + ' · ' + info.stage.name : 'AI 面试') + '</h1>' +
      '<div class="rh-meta"><span>' + ic('clock', 14) + ' ' + esc((r.date || '').slice(0, 16)) + '</span><span>' + ic('clock', 14) + ' 用时 ' + S.fmtDuration(r.durationSec) + '</span><span>' + ic('fileText', 14) + ' 共 ' + r.items.length + ' 题</span></div>' +
      '<p class="rh-summary">' + esc(r.summary) + '</p></div>' +
      '<div class="report-hero-side">' + charts.scoreRing(r.totalScore, { size: 152, stroke: 12, color: s.hue, label: '综合得分' }) + '<small class="muted">' + ic('info', 13) + ' 仅呈现分数与评语，不设通过与等级</small></div></section>' +
      '<div class="report-grid"><section class="card card-pad"><div class="section-head sm"><h2>能力维度</h2><span class="small muted">各维度满分 100 分</span></div><div class="dim-list">' + dims + '</div></section>' +
      '<section class="card card-pad advice-card"><div class="section-head sm"><h2>改进建议</h2></div><ol class="advice-list">' + r.advice.map((a) => '<li>' + esc(a) + '</li>').join('') + '</ol></section></div>' +
      '<section class="card card-pad section-gap"><div class="section-head"><div><h2>逐题点评</h2><p>查看每道题的得分、AI 点评与参考要点</p></div></div><div class="report-items">' + items + '</div></section>' +
      '<div class="report-foot"><a class="btn btn-ghost" href="#/interviews">' + ic('chevronLeft', 16) + ' 返回面试记录</a>' +
      '<div class="report-foot-right"><a class="btn btn-soft" href="#/paths">' + ic('map', 15) + ' 回学习路线巩固</a><a class="btn btn-soft" href="#/practice" data-rp-practice="' + r.directionId + '" data-rp-stage="' + r.stageId + '">' + ic('edit', 15) + ' 去刷题练习</a>' +
      '<a class="btn btn-primary" href="#/interview" id="retake-interview" data-dir="' + r.directionId + '" data-stage="' + r.stageId + '">' + ic('refresh', 15) + ' 再面一次</a></div></div>'
    );
    root.innerHTML = html; bindShell();
    const retake = $('#retake-interview', root);
    if (retake) retake.addEventListener('click', () => {
      S.db.ui.interviewSel = { directionId: retake.getAttribute('data-dir'), stageId: retake.getAttribute('data-stage') }; save();
    });
    const pp = $('[data-rp-practice]', root);
    if (pp) pp.addEventListener('click', () => {
      S.db.ui.practiceSel = { directionId: pp.getAttribute('data-rp-practice'), stageId: pp.getAttribute('data-rp-stage') }; save();
    });
  }

  function renderInterviewRecords() {
    const ivs = S.db.learner.interviews;
    const active = S.db.learner.activeInterview;
    const avg = S.interviewStats();
    const activeBanner = active ? (function () {
      const info = S.findStage(active.stageId);
      return '<div class="resume-banner"><div class="resume-icon">' + ic('robot', 20) + '</div><div class="resume-text"><b>进行中的 AI 面试</b><small>' + esc(info ? info.direction.name + ' · ' + info.stage.name : '') + ' · 已完成 ' + active.answers.filter((a) => a.trim()).length + ' / ' + active.questionIds.length + ' 题</small></div><div class="resume-actions"><button class="btn btn-primary btn-sm" data-act="resume-iv">继续作答 ' + ic('chevronRight', 15) + '</button></div></div>';
    })() : '';
    const cards = ivs.map((r) => {
      const info = S.findStage(r.stageId); const s = info ? dirStyle(info.direction.id) : dirStyle('');
      return '<a class="iv-record card" href="#/interview/report/' + r.id + '">' +
        '<div class="ivr-main"><div class="ivr-top"><span class="ivr-badge" style="background:' + s.soft + ';color:' + s.hue + '">' + ic('robot', 14) + '</span><div><h3>' + esc(info ? info.direction.name + ' · ' + info.stage.name : 'AI 面试') + '</h3><small class="muted">' + esc((r.date || '').slice(0, 16)) + ' · 用时 ' + S.fmtDuration(r.durationSec) + ' · ' + r.items.length + ' 题</small></div></div>' +
        '<div class="ivr-dims">' + r.dimensions.map((d) => '<span class="mini-dim"><small>' + esc(d.name) + '</small><b>' + d.score + '</b></span>').join('') + '</div></div>' +
        '<div class="ivr-score"><div class="ivr-num">' + r.totalScore + '<small>分</small></div><span class="link-like">查看报告 ' + ic('chevronRight', 14) + '</span></div></a>';
    }).join('');
    const html = renderShell('interviews',
      pageHead('面试记录', '可无限次重面，每次面试独立保存记录与报告' + (ivs.length ? ' · 共 ' + ivs.length + ' 场，平均 ' + avg.avg + ' 分' : ''),
        '<a class="btn btn-primary btn-sm" href="#/interview">' + ic('robot', 15) + ' 发起 AI 面试</a>') + activeBanner +
      (cards ? '<div class="iv-record-list">' + cards + '</div>' : emptyState('fileText', '暂无面试记录', '完成一场 AI 面试后，这里会展示你的面试报告', '<a class="btn btn-primary" href="#/interview">开始 AI 面试</a>'))
    );
    const root = document.getElementById('app');
    root.innerHTML = html; bindShell();
    const rv = $('[data-act="resume-iv"]', root);
    if (rv) rv.addEventListener('click', () => go('/interview/session'));
  }

  /* ============================================================
   * 学习记录
   * ============================================================ */
  function renderLearningRecords() {
    const db = S.db, L = db.learner;
    const ov = S.overallProgress();
    const ps = S.practiceStats();
    const ivs = S.interviewStats();
    const inProgress = L.started.filter((c) => !L.completed.includes(c)).length;
    let doneStages = 0, totalStages = 0;
    db.directions.forEach((d) => (d.stages || []).forEach((st) => { totalStages += 1; if (S.stageProgress(st).percent === 100) doneStages += 1; }));

    const stats = [
      { icon: 'book', color: 'indigo', label: '已完成课程', value: ov.done + ' 门', sub: '全平台共 ' + ov.total + ' 门 · 完成度 ' + ov.percent + '%' },
      { icon: 'play', color: 'blue', label: '进行中课程', value: inProgress + ' 门', sub: '已点击开始学习' },
      { icon: 'map', color: 'teal', label: '已学完阶段', value: doneStages + ' / ' + totalStages, sub: '阶段内课程全部完成' },
      { icon: 'edit', color: 'amber', label: '刷题正确率', value: ps.total ? ps.accuracy + '%' : '—', sub: ps.sessions + ' 次练习 · 共 ' + ps.total + ' 题' },
      { icon: 'robot', color: 'violet', label: 'AI 面试', value: ivs.count + ' 场', sub: '平均 ' + (ivs.count ? ivs.avg + ' 分' : '—') }
    ].map((c) => '<div class="stat-card card"><div class="stat-icon si-' + c.color + '">' + ic(c.icon, 20) + '</div><div><div class="stat-label">' + c.label + '</div><div class="stat-value">' + c.value + '</div><div class="stat-sub">' + c.sub + '</div></div></div>').join('');

    const dirProgress = db.directions.map((d) => {
      const s = dirStyle(d.id), dp = S.directionProgress(d);
      const stages = (d.stages || []).map((st) => {
        const sp = S.stageProgress(st);
        return '<div class="rp-stage"><div class="row-between"><span class="small">' + esc(st.name) + '</span><span class="small muted">' + sp.done + ' / ' + sp.total + ' 门</span></div><div class="progress slim"><i style="width:' + sp.percent + '%;background:' + s.hue + '"></i></div></div>';
      }).join('');
      return '<div class="rp-card"><div class="rp-head"><span class="pick-dir-ico" style="background:' + s.soft + ';color:' + s.hue + '">' + ic(d.icon || 'map', 20) + '</span><div><b>' + esc(d.name) + '</b><small class="muted">' + dp.done + ' / ' + dp.total + ' 门 · ' + dp.percent + '%</small></div><a class="btn btn-ghost btn-sm" href="#/path/' + d.id + '">继续学习 ' + ic('chevronRight', 14) + '</a></div><div class="rp-stages">' + stages + '</div></div>';
    }).join('');

    const practiceRows = L.practiceRecords.map((r) => {
      const info = S.findStage(r.stageId);
      return '<div class="pr-row"><div class="pr-main"><b>' + esc(info ? info.direction.name + ' · ' + info.stage.name : '练习') + '</b><small class="muted">' + esc(r.date) + ' · 用时 ' + S.fmtDuration(r.durationSec) + '</small></div>' +
        '<div class="pr-score"><span class="badge badge-' + (r.correct === r.total ? 'green' : r.correct / r.total >= 0.6 ? 'blue' : 'amber') + '">答对 ' + r.correct + ' / ' + r.total + '</span><span class="small muted">' + Math.round((r.correct / r.total) * 100) + '%</span></div>' +
        '<button class="btn btn-ghost btn-sm" data-retry-now="' + r.stageId + '" data-dir="' + r.directionId + '">' + ic('refresh', 14) + ' 再练一次</button></div>';
    }).join('');

    const actIcon = { complete: 'check', uncomplete: 'refresh', start: 'play', practice: 'edit', interview: 'robot', mistake: 'book' };
    const acts = L.activities.slice().sort((a, b) => b.time.localeCompare(a.time)).slice(0, 15).map((a) =>
      '<li class="act-item"><span class="act-icon ai-' + a.type + '">' + ic(actIcon[a.type] || 'info', 15) + '</span><div><div class="act-text">' + esc(a.text) + '</div><div class="act-time">' + esc(a.time) + '</div></div></li>').join('');

    const html = renderShell('records',
      pageHead('学习记录', '查看你的课程学习进度、刷题记录与学习动态') +
      '<section class="stat-grid five">' + stats + '</section>' +
      '<section class="card card-pad section-gap"><div class="section-head sm"><h2>各方向学习进度</h2><a class="link-like" href="#/paths">学习路线 ' + ic('chevronRight', 14) + '</a></div><div class="rp-grid">' + dirProgress + '</div></section>' +
      '<div class="two-col section-gap"><section class="card card-pad"><div class="section-head sm"><h2>刷题记录</h2><span class="small muted">共 ' + L.practiceRecords.length + ' 次</span></div>' +
      (practiceRows ? '<div class="pr-list">' + practiceRows + '</div>' : '<div class="muted pad-sm">还没有刷题记录，<a class="link-like" href="#/practice">去刷题</a></div>') + '</section>' +
      '<section class="card card-pad"><div class="section-head sm"><h2>最近学习动态</h2></div><ul class="act-list">' + (acts || '<li class="muted">暂无动态</li>') + '</ul></section></div>'
    );
    const root = document.getElementById('app');
    root.innerHTML = html; bindShell();
    $$('[data-retry-now]', root).forEach((btn) => btn.addEventListener('click', () => startPractice(btn.getAttribute('data-dir'), btn.getAttribute('data-retry-now'))));
  }

  /* ============================================================
   * 个人信息管理
   * ============================================================ */
  function renderProfile() {
    const p = S.db.learner.profile;
    const html = renderShell('profile',
      pageHead('个人信息管理', '管理你的个人资料与账号安全') +
      '<div class="profile-layout"><section class="card card-pad profile-card"><div class="profile-head">' + avatarHTML(p.nickname, 72) +
      '<div><h2>' + esc(p.nickname) + '</h2><p class="muted">学员账号 · ' + esc(p.phone) + '</p><div class="tag-row"><span class="tag">Joined 2026-09-12</span></div></div></div>' +
      '<form id="profile-form" class="form-grid">' +
      '<label class="field"><span>昵称</span><input class="input" id="pf-nick" value="' + esc(p.nickname) + '" maxlength="20"></label>' +
      '<label class="field"><span>真实姓名</span><input class="input" id="pf-name" value="' + esc(p.name) + '" maxlength="20"></label>' +
      '<label class="field"><span>手机号</span><input class="input" value="' + esc(p.phone) + '" disabled><small class="field-hint">手机号作为登录账号，暂不支持修改</small></label>' +
      '<label class="field"><span>邮箱</span><input class="input" id="pf-email" type="email" value="' + esc(p.email) + '"></label>' +
      '<label class="field span-2"><span>个人简介</span><textarea class="textarea" id="pf-bio" rows="3" maxlength="120">' + esc(p.bio) + '</textarea></label>' +
      '<div class="span-2 form-actions"><button type="submit" class="btn btn-primary">' + ic('save', 15) + ' 保存修改</button><span class="muted small">修改后立即同步到首页与顶部导航</span></div></form></section>' +
      '<aside class="profile-side"><section class="card card-pad"><h3>账号与安全</h3>' +
      '<div class="kv-list"><div><small>登录账号</small><b>' + esc(p.phone) + '</b></div><div><small>注册时间</small><b>2026-09-12</b></div><div><small>账号状态</small><span class="badge badge-green">正常</span></div></div>' +
      '<button class="btn btn-outline btn-block" id="change-pwd">' + ic('lock', 15) + ' 修改登录密码</button>' +
      '<button class="btn btn-ghost btn-block danger-text" id="profile-logout">' + ic('logout', 15) + ' 退出登录</button></section>' +
      '<section class="card card-pad"><h3>我的学习概况</h3><div class="kv-list"><div><small>已完成课程</small><b>' + S.overallProgress().done + ' 门</b></div><div><small>错题本</small><b>' + S.db.learner.mistakes.length + ' 道</b></div><div><small>AI 面试</small><b>' + S.interviewStats().count + ' 场</b></div></div></section></aside></div>'
    );
    const root = document.getElementById('app');
    root.innerHTML = html; bindShell();
    $('#profile-form', root).addEventListener('submit', (e) => {
      e.preventDefault();
      const nick = $('#pf-nick', root).value.trim(), name = $('#pf-name', root).value.trim(), email = $('#pf-email', root).value.trim(), bio = $('#pf-bio', root).value.trim();
      if (!nick || !name) { toast('昵称和真实姓名不能为空', 'warn'); return; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast('邮箱格式不正确', 'warn'); return; }
      Object.assign(p, { nickname: nick, name: name, email: email, bio: bio });
      if (S.db.session && S.db.session.role === 'student') S.db.session.name = nick;
      save(); toast('个人信息已保存'); render();
    });
    $('#change-pwd', root).addEventListener('click', () => {
      showModal('<div class="modal-head"><h3>修改登录密码</h3><button class="icon-btn" data-close-modal>' + ic('x', 18) + '</button></div>' +
        '<div class="modal-body"><label class="field"><span>原密码</span><input class="input" id="pwd-old" type="password" placeholder="请输入原密码"></label>' +
        '<label class="field"><span>新密码</span><input class="input" id="pwd-new" type="password" placeholder="6-20 位新密码"></label>' +
        '<label class="field"><span>确认新密码</span><input class="input" id="pwd-again" type="password" placeholder="再次输入新密码"></label></div>' +
        '<div class="modal-foot"><button class="btn btn-ghost" data-close-modal>取消</button><button class="btn btn-primary" id="pwd-save">确认修改</button></div>');
      $('#pwd-save', document.getElementById('modal-root')).addEventListener('click', () => {
        const a = $('#pwd-old').value, b = $('#pwd-new').value, c = $('#pwd-again').value;
        if (!a) { toast('请输入原密码', 'warn'); return; }
        if (b.length < 6) { toast('新密码至少 6 位', 'warn'); return; }
        if (b !== c) { toast('两次输入的新密码不一致', 'warn'); return; }
        closeModal(); toast('密码修改成功（原型演示）');
      });
    });
    $('#profile-logout', root).addEventListener('click', async () => {
      const ok = await confirmAction({ title: '退出登录', text: '确定要退出当前账号吗？演示数据会保留在本机浏览器中。', okText: '退出登录' });
      if (!ok) return; S.db.session = null; save(); go('/login');
    });
  }

  /* ============================================================
   * 路由
   * ============================================================ */
  function parseHash() {
    let h = location.hash.replace(/^#/, '');
    if (!h) h = '/';
    if (!h.startsWith('/')) h = '/' + h;
    const parts = h.split('/').filter(Boolean);
    return { path: h, parts };
  }

  function render() {
    if (rt.timer) { clearInterval(rt.timer); rt.timer = null; }
    closeAnyModalIfNeeded();
    const db = S.db;
    const route = parseHash();
    const p0 = route.parts[0] || '';
    const root = document.getElementById('app');
    if (!root) return;

    if (!db.session) {
      if (p0 !== 'login') { location.hash = '#/login'; return; }
      renderLogin(); window.scrollTo(0, 0); return;
    }
    if (p0 === 'login') { location.hash = '#/home'; return; }

    if (p0 === 'admin') {
      if (db.session.role !== 'admin') { db.session = { role: 'admin', id: 'u1', name: '沈知远', roleId: 'r1' }; save(); }
      YS.Admin.render(route.parts.slice(1), root);
      window.scrollTo(0, 0);
      return;
    }

    if (db.session.role !== 'student') { db.session = { role: 'student', id: 's1', name: db.learner.profile.nickname }; save(); }
    window.scrollTo(0, 0);
    switch (p0) {
      case '': case 'home': renderHome(); break;
      case 'paths': renderPaths(); break;
      case 'path': renderPathDetail(route.parts[1]); break;
      case 'practice':
        if (route.parts[1] === 'session') renderPracticeSession();
        else if (route.parts[1] === 'result') renderPracticeResult();
        else renderPracticeHome();
        break;
      case 'mistakes': renderMistakes(); break;
      case 'interview':
        if (route.parts[1] === 'session') renderInterviewSession();
        else if (route.parts[1] === 'report') renderInterviewReport(route.parts[2]);
        else renderInterviewHome();
        break;
      case 'interviews': renderInterviewRecords(); break;
      case 'records': renderLearningRecords(); break;
      case 'profile': renderProfile(); break;
      default: go('/home');
    }
  }
  function closeAnyModalIfNeeded() {
    // 路由切换时关闭普通弹窗（保留确认框以外的弹窗由用户操作）
    const root = document.getElementById('modal-root');
    if (root && root.classList.contains('open') && !rt.confirmResolve) {
      // 不强制关闭：例如刷题提交后 re-render 时重做弹窗需自行管理；此处仅清理确认后的残留
    }
  }

  /* ---------------- 全局事件：关闭弹窗 ---------------- */
  document.addEventListener('click', (e) => {
    const closer = e.target.closest('[data-close-modal]');
    if (closer && !e.target.closest('.modal-card') || (closer && closer.closest('.modal-card'))) {
      if (closer) {
        if (rt.confirmResolve) { const r = rt.confirmResolve; rt.confirmResolve = null; closeModal(); if (r) r(false); return; }
        closeModal();
      }
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const root = document.getElementById('modal-root');
      if (root && root.classList.contains('open') && !rt.confirmResolve) closeModal();
    }
  });
  window.addEventListener('hashchange', () => render());

  YS.App = {
    render, go, toast, confirmAction, showModal, closeModal, ic, chip, typeChip, diffChip, dirStyle, avatarHTML, pageHead, emptyState,
    renderShell, bindShell, visibleDirections, typeSummary, typeCounts, $, $$, save, fmtClock, rt, openCourseModal, startPractice
  };
  document.addEventListener('DOMContentLoaded', () => { render(); });
})();
