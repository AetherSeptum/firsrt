/* ============================================================
 * 云枢智学 · 交互原型 - 管理后台视图
 * ============================================================ */
(function () {
  const S = YS.Store;
  const A = YS.App;
  const esc = S.esc;
  const ic = A.ic, chip = A.chip, dirStyle = A.dirStyle, avatarHTML = A.avatarHTML, $ = A.$, $$ = A.$$;
  const charts = YS.charts;

  const state = {
    dashRange: '7',
    routeDir: null,
    course: { kw: '', status: 'all' },
    question: { dir: 'all', stage: 'all', type: 'all', kw: '' },
    iq: { dir: 'all', stage: 'all', kw: '' },
    student: { kw: '', status: 'all', dir: 'all' },
    log: { module: 'all', result: 'all', kw: '' }
  };

  const ADMIN_NAV = [
    { group: '概览', items: [{ key: 'dashboard', label: '数据看板', icon: 'chart' }] },
    { group: '内容运营', items: [
      { key: 'subject', label: '学科管理', icon: 'layers' },
      { key: 'route', label: '学习路线管理', icon: 'map' },
      { key: 'course', label: 'B 站课程库', icon: 'book' },
      { key: 'question', label: '刷题题库', icon: 'edit' },
      { key: 'interview', label: '面试题库', icon: 'robot' }
    ] },
    { group: '用户与权限', items: [
      { key: 'student', label: '学员管理', icon: 'users' },
      { key: 'user', label: '系统用户', icon: 'user' },
      { key: 'role', label: '角色管理', icon: 'shield' }
    ] },
    { group: '系统', items: [{ key: 'log', label: '操作日志', icon: 'list' }] }
  ];
  const PAGE_TITLE = {};
  ADMIN_NAV.forEach((g) => g.items.forEach((it) => { PAGE_TITLE[it.key] = it.label; }));

  /* ---------------- 后台外壳 ---------------- */
  function shell(key, content) {
    const s = S.db.session || {};
    const role = S.findRole(s.roleId) || { name: '管理员' };
    const nav = ADMIN_NAV.map((g) => '<div class="a-nav-group"><div class="a-nav-title">' + g.group + '</div>' +
      g.items.map((it) => '<a class="a-nav-item' + (it.key === key ? ' active' : '') + '" href="#/admin/' + it.key + '">' + ic(it.icon, 17) + '<span>' + it.label + '</span>' + (it.key === key ? '<i class="a-nav-dot"></i>' : '') + '</a>').join('') + '</div>').join('');
    return '<div class="a-shell">' +
      '<aside class="a-side" id="a-side">' +
      '<a class="a-brand" href="#/admin/dashboard"><span class="brand-logo">' + ic('sparkles', 20) + '</span><span class="a-brand-name">云枢智学</span><span class="a-brand-tag">运营后台</span></a>' +
      '<nav class="a-nav">' + nav + '</nav>' +
      '<div class="a-side-foot"><div class="a-user-mini">' + avatarHTML(s.name || '管', 34) + '<div><b>' + esc(s.name || '管理员') + '</b><small>' + esc(role.name) + '</small></div></div>' +
      '<button class="btn btn-ghost btn-sm btn-block" data-reset-demo>' + ic('reset', 14) + ' 重置演示数据</button></div>' +
      '</aside><div class="a-side-mask" id="a-side-mask"></div>' +
      '<div class="a-main"><header class="a-top"><button class="icon-btn a-menu" id="a-menu">' + ic('menu', 20) + '</button>' +
      '<div class="a-crumb"><span>运营后台</span>' + ic('chevronRight', 13) + '<b>' + esc(PAGE_TITLE[key] || '数据看板') + '</b></div>' +
      '<div class="a-top-right"><button class="btn btn-soft btn-sm" data-go-student>' + ic('user', 15) + ' 前往学员端</button>' +
      '<div class="a-top-user">' + avatarHTML(s.name || '管', 30) + '<div><b>' + esc(s.name || '管理员') + '</b><small>' + esc(role.name) + '</small></div></div>' +
      '<button class="icon-btn" data-admin-logout title="退出登录">' + ic('logout', 17) + '</button></div></header>' +
      '<div class="a-content">' + content + '</div></div></div>';
  }

  function bindShell(root) {
    const side = $('#a-side', root), mask = $('#a-side-mask', root);
    const menu = $('#a-menu', root);
    if (menu) menu.addEventListener('click', () => { side.classList.add('open'); mask.classList.add('show'); });
    if (mask) mask.addEventListener('click', () => { side.classList.remove('open'); mask.classList.remove('show'); });
    const gs = $('[data-go-student]', root);
    if (gs) gs.addEventListener('click', () => { const p = S.db.learner.profile; S.db.session = { role: 'student', id: 's1', name: p.nickname }; S.save(); A.go('/home'); });
    const lo = $('[data-admin-logout]', root);
    if (lo) lo.addEventListener('click', async () => {
      const ok = await A.confirmAction({ title: '退出登录', text: '确定退出运营后台吗？', okText: '退出登录' });
      if (!ok) return; S.db.session = null; S.save(); A.go('/login');
    });
    const rs = $('[data-reset-demo]', root);
    if (rs) rs.addEventListener('click', async () => {
      const ok = await A.confirmAction({ title: '重置演示数据', text: '将清空你在原型中做过的所有修改（学习进度、题库、面试记录等），恢复到初始演示状态。确定重置吗？', okText: '重置', danger: true });
      if (!ok) return;
      S.reset();
      S.db.session = { role: 'admin', id: 'u1', name: '沈知远', roleId: 'r1' };
      S.save(); A.toast('演示数据已重置'); A.go('/admin/dashboard'); A.render();
    });
  }

  function head(title, desc, actions) {
    return '<div class="page-head"><div><h1>' + esc(title) + '</h1>' + (desc ? '<p>' + esc(desc) + '</p>' : '') + '</div>' + (actions ? '<div class="page-head-right">' + actions + '</div>' : '') + '</div>';
  }
  function openModal(title, body, foot, size) {
    A.showModal('<div class="modal-head"><h3>' + esc(title) + '</h3><button class="icon-btn" data-close-modal>' + ic('x', 18) + '</button></div>' +
      '<div class="modal-body' + (size === 'lg' ? ' modal-lg' : '') + (size === 'scroll' ? ' modal-scroll' : '') + '">' + body + '</div>' +
      '<div class="modal-foot">' + foot + '</div>');
    return document.getElementById('modal-root');
  }
  function selectHtml(id, options, value, cls) {
    return '<select class="input select ' + (cls || '') + '" id="' + id + '">' + options.map((o) => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(value) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
  }
  function stageOf(q) { const st = S.findStage(q.stageId); return st ? st.direction.name + ' / ' + st.stage.name : '未分配阶段'; }
  function hbars(items, color) {
    const max = Math.max(1, ...items.map((it) => it.value));
    if (!items.length) return '<div class="muted pad-sm">暂无数据</div>';
    return '<div class="hbar-list">' + items.map((it) =>
      '<div class="hbar-row"><span class="hbar-label" title="' + esc(it.label) + '">' + esc(it.label) + '</span>' +
      '<div class="hbar-track"><div class="hbar-fill" style="width:' + Math.max(3, Math.round((it.value / max) * 100)) + '%;background:' + color + '" data-tip="' + esc(it.tip || (it.label + '：' + it.display)) + '"></div></div>' +
      '<span class="hbar-val">' + esc(it.display) + '</span></div>').join('') + '</div>';
  }
  function logAct(module, action, target) { S.log(module, action, target); S.save(); }

  /* ============================================================
   * 1. 数据看板
   * ============================================================ */
  const TRENDS = {
    '7': { labels: ['12-16', '12-17', '12-18', '12-19', '12-20', '12-21', '12-22'], study: [18, 24, 21, 32, 41, 28, 36], practice: [12, 15, 14, 22, 29, 19, 25] },
    '30': { labels: ['11-23', '11-26', '11-29', '12-02', '12-05', '12-08', '12-11', '12-14', '12-17', '12-20'], study: [96, 112, 88, 124, 140, 118, 156, 171, 149, 188], practice: [62, 71, 55, 80, 92, 74, 103, 118, 97, 126] },
    '90': { labels: ['10-01', '10-11', '10-21', '10-31', '11-10', '11-20', '11-30', '12-10', '12-20'], study: [520, 610, 580, 690, 740, 820, 880, 960, 1040], practice: [310, 380, 350, 430, 490, 560, 600, 680, 760] }
  };
  function pageDashboard() {
    const db = S.db;
    const stus = db.students;
    const active = stus.filter((s) => s.status === 'active').length;
    const avgProgress = Math.round(stus.reduce((s, x) => s + x.progress, 0) / Math.max(stus.length, 1));
    const ivTotal = stus.reduce((s, x) => s + x.interviewCount, 0);
    const ivWeighted = stus.reduce((s, x) => s + x.avgScore * x.interviewCount, 0);
    const ivAvg = ivTotal ? Math.round(ivWeighted / ivTotal) : 0;
    const onlineDirs = db.directions.filter((d) => d.status === 'online').length;
    const onlineCourses = db.courses.filter((c) => c.status === 'online').length;
    const activeQ = db.questions.filter((q) => q.status !== 'disabled').length;

    const kpis = [
      { icon: 'users', color: 'indigo', label: '学员总数', value: stus.length, unit: '人', sub: '其中活跃 ' + active + ' 人 · 禁用 ' + (stus.length - active) + ' 人' },
      { icon: 'target', color: 'teal', label: '学员平均学习进度', value: avgProgress, unit: '%', sub: '按各学员当前学习方向进度计算' },
      { icon: 'robot', color: 'violet', label: '累计 AI 面试', value: ivTotal, unit: '场', sub: '平均得分 ' + (ivTotal ? ivAvg + ' 分' : '—') },
      { icon: 'edit', color: 'amber', label: '刷题练习次数', value: db.learner.practiceRecords.length, unit: '次', sub: '当前演示账号练习记录数' }
    ].map((c) => '<div class="stat-card card"><div class="stat-icon si-' + c.color + '">' + ic(c.icon, 20) + '</div><div><div class="stat-label">' + c.label + '</div><div class="stat-value">' + c.value + '<small>' + c.unit + '</small></div><div class="stat-sub">' + c.sub + '</div></div></div>').join('');

    const dirDist = db.directions.map((d) => ({
      label: d.name, value: stus.filter((s) => s.directionId === d.id).length,
      display: stus.filter((s) => s.directionId === d.id).length + ' 人', tip: d.name + '：' + stus.filter((s) => s.directionId === d.id).length + ' 名学员'
    }));
    const dirProg = db.directions.map((d) => {
      const list = stus.filter((s) => s.directionId === d.id);
      const avg = list.length ? Math.round(list.reduce((s, x) => s + x.progress, 0) / list.length) : 0;
      return { label: d.name, value: avg, display: avg + '%', tip: d.name + ' 学员平均学习进度：' + avg + '%' };
    });
    const range = state.dashRange;
    const logs = db.logs.slice(0, 6).map((l) => '<li class="dash-log"><span class="dl-dot"></span><div><div class="dl-text"><b>' + esc(l.userName) + '</b> ' + esc(l.action) + ' <span class="muted">· ' + esc(l.module) + '</span></div><div class="small muted">' + esc(l.target) + ' · ' + esc(l.time) + '</div></div></li>').join('');

    const content =
      head('数据看板', '平台内容与学员学习情况总览（演示数据）',
        '<div class="seg-control" id="dash-range"><button class="seg' + (range === '7' ? ' active' : '') + '" data-range="7">近 7 天</button><button class="seg' + (range === '30' ? ' active' : '') + '" data-range="30">近 30 天</button><button class="seg' + (range === '90' ? ' active' : '') + '" data-range="90">近 90 天</button></div>') +
      '<section class="stat-grid">' + kpis + '</section>' +
      '<section class="a-mini-grid"><div class="mini-stat card"><span class="ms-ico si-indigo">' + ic('layers', 18) + '</span><div><b>' + onlineDirs + '</b><small>上线方向</small></div></div>' +
      '<div class="mini-stat card"><span class="ms-ico si-teal">' + ic('book', 18) + '</span><div><b>' + onlineCourses + '</b><small>上架课程</small></div></div>' +
      '<div class="mini-stat card"><span class="ms-ico si-amber">' + ic('edit', 18) + '</span><div><b>' + activeQ + '</b><small>启用题目</small></div></div>' +
      '<div class="mini-stat card"><span class="ms-ico si-violet">' + ic('robot', 18) + '</span><div><b>' + db.interviewQuestions.length + '</b><small>面试题</small></div></div></section>' +
      '<div class="dash-grid"><section class="card card-pad"><div class="section-head sm"><div><h2>学习活跃趋势</h2><span class="small muted">每日学习行为与刷题提交次数（次）</span></div></div><div id="trend-chart"></div></section>' +
      '<section class="card card-pad"><div class="section-head sm"><div><h2>各方向学员分布</h2><span class="small muted">按学员当前学习方向统计</span></div></div>' + hbars(dirDist, '#257de0') +
      '<div class="divider"></div><div class="section-head sm"><h2>方向平均学习进度</h2></div>' + hbars(dirProg, '#257de0') + '</section></div>' +
      '<div class="dash-grid even section-gap"><section class="card card-pad"><div class="section-head sm"><h2>最近操作日志</h2><a class="link-like" href="#/admin/log">查看全部 ' + ic('chevronRight', 14) + '</a></div><ul class="dash-log-list">' + logs + '</ul></section>' +
      '<section class="card card-pad"><div class="section-head sm"><h2>内容建设概况</h2><a class="link-like" href="#/admin/route">学习路线管理 ' + ic('chevronRight', 14) + '</a></div>' +
      '<div class="content-bars">' + db.directions.map((d) => {
        const stages = (d.stages || []).length, courses = S.directionCourses(d).length;
        return '<div class="cb-row"><span class="pick-dir-ico" style="background:' + dirStyle(d.id).soft + ';color:' + dirStyle(d.id).hue + '">' + ic(d.icon || 'map', 18) + '</span><div class="cb-main"><b>' + esc(d.name) + '</b><small class="muted">' + stages + ' 个阶段 · ' + courses + ' 门课程 · ' + db.questions.filter((q) => q.directionId === d.id).length + ' 道刷题 · ' + db.interviewQuestions.filter((q) => q.directionId === d.id).length + ' 道面试题</small></div>' + (d.status === 'online' ? chip('green', '已上线') : chip('gray', '已下线')) + '</div>';
      }).join('') + '</div></section></div>';

    return {
      content,
      mount(root) {
        const trend = TRENDS[range] || TRENDS['7'];
        charts.line($('#trend-chart', root), {
          labels: trend.labels,
          series: [{ name: '学习行为次数', data: trend.study }, { name: '刷题提交次数', data: trend.practice }],
          unit: '次'
        });
        $$('[data-range]', root).forEach((btn) => btn.addEventListener('click', () => { state.dashRange = btn.getAttribute('data-range'); A.render(); }));
      }
    };
  }

  /* ============================================================
   * 2. 学科管理
   * ============================================================ */
  function pageSubject() {
    const db = S.db;
    const cards = db.directions.slice().sort((a, b) => (a.sort || 0) - (b.sort || 0)).map((d) => {
      const s = dirStyle(d.id);
      const courses = S.directionCourses(d).length;
      const qn = db.questions.filter((q) => q.directionId === d.id).length;
      const iqn = db.interviewQuestions.filter((q) => q.directionId === d.id).length;
      return '<div class="subject-card card"><div class="subject-top" style="background:' + s.grad + '"><span class="dir-icon">' + ic(d.icon || 'map', 22) + '</span><div class="subject-top-right">' + (d.status === 'online' ? '<span class="badge badge-online">已上线</span>' : '<span class="badge badge-offline">已下线</span>') + '<span class="subject-sort">排序 ' + (d.sort || 0) + '</span></div></div>' +
        '<div class="subject-body"><h3>' + esc(d.name) + '</h3><p class="muted small subject-tagline">' + esc(d.tagline || '') + '</p>' +
        '<div class="tag-row">' + (d.tags || []).map((t) => '<span class="tag">' + esc(t) + '</span>').join('') + '</div>' +
        '<div class="subject-stats"><div><b>' + (d.stages || []).length + '</b><small>阶段</small></div><div><b>' + courses + '</b><small>课程</small></div><div><b>' + qn + '</b><small>刷题</small></div><div><b>' + iqn + '</b><small>面试题</small></div></div>' +
        '<div class="subject-actions"><button class="btn btn-ghost btn-sm" data-edit-subject="' + d.id + '">' + ic('edit', 14) + ' 编辑</button>' +
        '<button class="btn btn-ghost btn-sm" data-toggle-subject="' + d.id + '">' + (d.status === 'online' ? '下线' : '上线') + '</button>' +
        '<button class="btn btn-ghost btn-sm danger-text" data-del-subject="' + d.id + '">' + ic('trash', 14) + ' 删除</button></div></div></div>';
    }).join('');

    const content = head('学科管理', '学科即学习方向，是平台内容的一级分类；下线后学员端将不再展示该方向', '<button class="btn btn-primary" id="add-subject">' + ic('plus', 16) + ' 新增学科</button>') +
      '<div class="subject-grid">' + (cards || A.emptyState('layers', '暂无学科', '点击右上角「新增学科」创建第一个方向', '')) + '</div>';

    function openSubjectModal(id) {
      const d = id ? S.findDirection(id) : null;
      const body = '<div class="form-grid">' +
        '<label class="field"><span>学科名称 <em>*</em></span><input class="input" id="sf-name" value="' + esc(d ? d.name : '') + '" placeholder="如：前端开发"></label>' +
        '<label class="field"><span>难度定位</span><input class="input" id="sf-diff" value="' + esc(d ? d.difficulty : '') + '" placeholder="如：零基础 → 就业"></label>' +
        '<label class="field span-2"><span>一句话简介</span><input class="input" id="sf-tagline" value="' + esc(d ? d.tagline : '') + '" placeholder="展示在学习路线卡片上的简介"></label>' +
        '<label class="field span-2"><span>详细描述</span><textarea class="textarea" id="sf-desc" rows="3">' + esc(d ? d.desc : '') + '</textarea></label>' +
        '<label class="field"><span>标签（英文逗号分隔）</span><input class="input" id="sf-tags" value="' + esc(d ? (d.tags || []).join(', ') : '') + '" placeholder="如：Vue, React, TypeScript"></label>' +
        '<label class="field"><span>图标</span>' + selectHtml('sf-icon', [['sparkles', '闪耀（AI）'], ['robot', '机器人（Agent）'], ['coffee', '咖啡（Java）'], ['map', '路线（通用）']], d ? d.icon : 'map') + '</label>' +
        '<label class="field"><span>排序（越小越靠前）</span><input class="input" id="sf-sort" type="number" min="1" value="' + (d ? d.sort : db.directions.length + 1) + '"></label>' +
        '<label class="field"><span>状态</span>' + selectHtml('sf-status', [['online', '上线'], ['offline', '下线']], d ? d.status : 'online') + '</label>' +
        '</div>';
      const root = openModal(id ? '编辑学科' : '新增学科', body, '<button class="btn btn-ghost" data-close-modal>取消</button><button class="btn btn-primary" id="sf-save">' + ic('save', 15) + ' 保存</button>');
      $('#sf-save', root).addEventListener('click', () => {
        const name = $('#sf-name', root).value.trim();
        if (!name) { A.toast('请输入学科名称', 'warn'); return; }
        if (db.directions.some((x) => x.name === name && (!d || x.id !== d.id))) { A.toast('已存在同名学科', 'warn'); return; }
        const payload = {
          name, difficulty: $('#sf-diff', root).value.trim(), tagline: $('#sf-tagline', root).value.trim(),
          desc: $('#sf-desc', root).value.trim(),
          tags: $('#sf-tags', root).value.split(/[,，]/).map((t) => t.trim()).filter(Boolean),
          icon: $('#sf-icon', root).value, sort: parseInt($('#sf-sort', root).value, 10) || 99, status: $('#sf-status', root).value
        };
        if (d) { Object.assign(d, payload); logAct('学科管理', '编辑学科', d.name); A.toast('学科已更新'); }
        else {
          const nd = Object.assign({ id: S.uid('dir'), students: 0, stages: [] }, payload);
          db.directions.push(nd); logAct('学科管理', '新增学科', nd.name); A.toast('学科已创建，可前往「学习路线管理」编排阶段');
        }
        A.closeModal(); A.render();
      });
    }

    return {
      content,
      mount(root) {
        $('#add-subject', root).addEventListener('click', () => openSubjectModal(null));
        $$('[data-edit-subject]', root).forEach((b) => b.addEventListener('click', () => openSubjectModal(b.getAttribute('data-edit-subject'))));
        $$('[data-toggle-subject]', root).forEach((b) => b.addEventListener('click', () => {
          const d = S.findDirection(b.getAttribute('data-toggle-subject'));
          d.status = d.status === 'online' ? 'offline' : 'online';
          logAct('学科管理', d.status === 'online' ? '上线学科' : '下线学科', d.name);
          A.toast(d.name + (d.status === 'online' ? ' 已上线' : ' 已下线，学员端将不再展示'), d.status === 'online' ? 'success' : 'info');
          A.render();
        }));
        $$('[data-del-subject]', root).forEach((b) => b.addEventListener('click', async () => {
          const d = S.findDirection(b.getAttribute('data-del-subject'));
          const qn = db.questions.filter((q) => q.directionId === d.id).length;
          const iqn = db.interviewQuestions.filter((q) => q.directionId === d.id).length;
          const ok = await A.confirmAction({ title: '删除学科', text: '确定删除「' + d.name + '」吗？该学科下的 ' + (d.stages || []).length + ' 个阶段、相关刷题题目 ' + qn + ' 道、面试题 ' + iqn + ' 道将一并移除，课程库中的课程会保留，且操作不可恢复。', okText: '删除', danger: true });
          if (!ok) return;
          db.directions = db.directions.filter((x) => x.id !== d.id);
          db.questions = db.questions.filter((q) => q.directionId !== d.id);
          db.interviewQuestions = db.interviewQuestions.filter((q) => q.directionId !== d.id);
          db.students.forEach((s) => { if (s.directionId === d.id) { s.directionId = ''; s.currentStage = '—'; } });
          logAct('学科管理', '删除学科', d.name); A.toast('学科已删除'); A.render();
        }));
      }
    };
  }

  /* ============================================================
   * 3. 学习路线管理
   * ============================================================ */
  function pageRoute() {
    const db = S.db;
    if (!db.directions.length) return { content: head('学习路线管理', '编排方向下的阶段与课程') + A.emptyState('map', '暂无学科', '请先到「学科管理」创建学科', '<a class="btn btn-primary" href="#/admin/subject">去创建学科</a>'), mount() {} };
    if (!state.routeDir || !S.findDirection(state.routeDir)) state.routeDir = db.directions[0].id;
    const dir = S.findDirection(state.routeDir);
    const s = dirStyle(dir.id);

    const tabs = db.directions.map((d) => '<button class="route-tab' + (d.id === dir.id ? ' active' : '') + '" data-route-dir="' + d.id + '"><span class="pick-dir-ico" style="background:' + (d.id === dir.id ? 'rgba(255,255,255,.2)' : dirStyle(d.id).soft) + ';color:' + (d.id === dir.id ? '#fff' : dirStyle(d.id).hue) + '">' + ic(d.icon || 'map', 17) + '</span>' + esc(d.name) + (d.status === 'offline' ? ' <small>已下线</small>' : '') + '</button>').join('');

    const stagesHtml = (dir.stages || []).map((st, idx) => {
      const bank = db.interviewQuestions.filter((q) => q.directionId === dir.id && q.stageId === st.id);
      const qBank = db.questions.filter((q) => q.directionId === dir.id && q.stageId === st.id);
      const courses = (st.courseIds || []).map((cid) => S.findCourse(cid)).filter(Boolean);
      const courseRows = courses.map((c, ci) =>
        '<div class="route-course"><span class="cover sm hue-' + c.hue + '"><span class="cover-play">' + ic('play', 13) + '</span></span>' +
        '<div class="route-course-info"><b>' + esc(c.title) + '</b><small class="muted">' + esc(c.up) + ' · ' + esc(c.duration) + '</small></div>' +
        '<div class="row-actions"><button class="icon-btn sm" data-cact="up" data-dir="' + dir.id + '" data-stage="' + st.id + '" data-cid="' + c.id + '" ' + (ci === 0 ? 'disabled' : '') + ' title="上移">' + ic('arrowUp', 14) + '</button>' +
        '<button class="icon-btn sm" data-cact="down" data-dir="' + dir.id + '" data-stage="' + st.id + '" data-cid="' + c.id + '" ' + (ci === courses.length - 1 ? 'disabled' : '') + ' title="下移">' + ic('arrowDown', 14) + '</button>' +
        '<button class="btn btn-ghost btn-sm danger-text" data-cact="remove" data-dir="' + dir.id + '" data-stage="' + st.id + '" data-cid="' + c.id + '">移除</button></div></div>'
      ).join('') || '<div class="route-empty">' + ic('book', 16) + ' 本阶段还没有课程，点击「添加课程」从课程库中选择</div>';

      return '<section class="route-stage card"><div class="route-stage-head"><div class="stage-no">' + String(idx + 1).padStart(2, '0') + '</div>' +
        '<div class="route-stage-title"><h3>' + esc(st.name) + '</h3><p class="muted small">' + esc(st.desc || '') + '</p></div>' +
        '<div class="row-actions"><button class="icon-btn sm" data-sact="up" data-dir="' + dir.id + '" data-stage="' + st.id + '" ' + (idx === 0 ? 'disabled' : '') + ' title="上移阶段">' + ic('arrowUp', 15) + '</button>' +
        '<button class="icon-btn sm" data-sact="down" data-dir="' + dir.id + '" data-stage="' + st.id + '" ' + (idx === (dir.stages || []).length - 1 ? 'disabled' : '') + ' title="下移阶段">' + ic('arrowDown', 15) + '</button>' +
        '<button class="btn btn-ghost btn-sm" data-sact="edit" data-dir="' + dir.id + '" data-stage="' + st.id + '">' + ic('edit', 14) + ' 编辑</button>' +
        '<button class="btn btn-ghost btn-sm danger-text" data-sact="del" data-dir="' + dir.id + '" data-stage="' + st.id + '">' + ic('trash', 14) + ' 删除</button></div></div>' +
        '<div class="route-stage-config"><div class="cfg-item"><small>AI 面试抽题数</small><div class="stepper"><button data-iv-minus="' + st.id + '">−</button><input type="number" min="1" max="20" value="' + (st.interviewCount || 5) + '" data-iv-input="' + st.id + '"><button data-iv-plus="' + st.id + '">＋</button><span>题 / 场</span></div></div>' +
        '<div class="cfg-stat"><b>' + qBank.length + '</b><small>刷题题目</small></div><div class="cfg-stat"><b>' + bank.length + '</b><small>面试题库</small></div><div class="cfg-stat"><b>' + courses.length + '</b><small>编排课程</small></div>' +
        '<button class="btn btn-soft btn-sm" data-add-course="' + st.id + '" data-dir="' + dir.id + '">' + ic('plus', 15) + ' 添加课程</button></div>' +
        '<div class="route-courses">' + courseRows + '</div></section>';
    }).join('');

    const content = head('学习路线管理', '编排方向下的阶段顺序、阶段课程与 AI 面试抽题量', '<button class="btn btn-primary" id="add-stage">' + ic('plus', 16) + ' 新增阶段</button>') +
      '<div class="route-tabs">' + tabs + '</div>' +
      '<div class="route-summary"><div class="rs-left"><span class="pick-dir-ico" style="background:' + s.soft + ';color:' + s.hue + '">' + ic(dir.icon || 'map', 20) + '</span><div><b>' + esc(dir.name) + '</b><small class="muted">' + (dir.stages || []).length + ' 个阶段 · ' + S.directionCourses(dir).length + ' 门课程 · ' + db.questions.filter((q) => q.directionId === dir.id).length + ' 道刷题 · ' + db.interviewQuestions.filter((q) => q.directionId === dir.id).length + ' 道面试题</small></div></div>' +
      '<span class="small muted">' + ic('info', 14) + ' 阶段顺序即学员端展示顺序；题量可在每个阶段卡片中直接调整</span></div>' +
      '<div class="route-stages">' + (stagesHtml || A.emptyState('layers', '该方向还没有阶段', '点击右上角「新增阶段」开始编排学习路线', '')) + '</div>';

    function openStageModal(dirId, stageId) {
      const d = S.findDirection(dirId);
      const st = stageId ? (d.stages || []).find((x) => x.id === stageId) : null;
      const body = '<div class="form-grid"><label class="field span-2"><span>阶段名称 <em>*</em></span><input class="input" id="st-name" value="' + esc(st ? st.name : '') + '" placeholder="如：阶段三 · 项目实战"></label>' +
        '<label class="field span-2"><span>阶段说明</span><textarea class="textarea" id="st-desc" rows="3" placeholder="向学员说明本阶段的学习目标">' + esc(st ? st.desc : '') + '</textarea></label>' +
        '<label class="field"><span>AI 面试每场抽题数</span><input class="input" id="st-count" type="number" min="1" max="20" value="' + (st ? st.interviewCount : 5) + '"><small class="field-hint">从本阶段面试题库中随机抽取的题目数量</small></label></div>';
      const root = openModal(stageId ? '编辑阶段' : '新增阶段', body, '<button class="btn btn-ghost" data-close-modal>取消</button><button class="btn btn-primary" id="st-save">' + ic('save', 15) + ' 保存</button>');
      $('#st-save', root).addEventListener('click', () => {
        const name = $('#st-name', root).value.trim();
        if (!name) { A.toast('请输入阶段名称', 'warn'); return; }
        const cnt = Math.max(1, Math.min(20, parseInt($('#st-count', root).value, 10) || 5));
        const desc = $('#st-desc', root).value.trim();
        if (st) { st.name = name; st.desc = desc; st.interviewCount = cnt; logAct('学习路线管理', '编辑阶段', d.name + ' / ' + name); A.toast('阶段已更新'); }
        else { d.stages = d.stages || []; d.stages.push({ id: S.uid('st'), name, desc, interviewCount: cnt, courseIds: [] }); logAct('学习路线管理', '新增阶段', d.name + ' / ' + name); A.toast('阶段已新增'); }
        A.closeModal(); A.render();
      });
    }

    function openAddCourseModal(dirId, stageId) {
      const d = S.findDirection(dirId);
      const st = d.stages.find((x) => x.id === stageId);
      const chosen = new Set();
      const candidates = db.courses;
      function bodyHtml(kw) {
        const list = candidates.map((c) => ({ c, added: (st.courseIds || []).includes(c.id) })).filter(({ c, added }) => {
          if (added) return false;
          if (kw && !(c.title + c.up).toLowerCase().includes(kw.toLowerCase())) return false;
          return true;
        });
        if (!list.length) return '<div class="muted pad-sm">没有可添加的课程' + (kw ? '（可尝试其他关键词）' : '，课程库中的课程都已编排到本阶段') + '</div>';
        return list.map(({ c }) => '<label class="pick-row"><input type="checkbox" value="' + c.id + '" ' + (chosen.has(c.id) ? 'checked' : '') + '><span class="cover sm hue-' + c.hue + '"><span class="cover-play">' + ic('play', 12) + '</span></span><span class="pick-row-main"><b>' + esc(c.title) + '</b><small class="muted">' + esc(c.up) + ' · ' + esc(c.duration) + '</small></span>' + (c.status === 'offline' ? chip('gray', '已下架') : '') + '</label>').join('');
      }
      const root = openModal('添加课程到「' + st.name + '」',
        '<div class="search-box">' + ic('search', 16) + '<input class="input" id="ac-search" placeholder="搜索课程标题或 UP 主"></div><div class="pick-list" id="ac-list">' + bodyHtml('') + '</div>',
        '<button class="btn btn-ghost" data-close-modal>取消</button><button class="btn btn-primary" id="ac-save">' + ic('plus', 15) + ' 添加到本阶段</button>', 'scroll');
      const refresh = () => { $('#ac-list', root).innerHTML = bodyHtml($('#ac-search', root).value.trim()); bindChecks(); };
      const bindChecks = () => $$('#ac-list input[type=checkbox]', root).forEach((cb) => cb.addEventListener('change', () => { if (cb.checked) chosen.add(cb.value); else chosen.delete(cb.value); }));
      bindChecks();
      $('#ac-search', root).addEventListener('input', refresh);
      $('#ac-save', root).addEventListener('click', () => {
        if (!chosen.size) { A.toast('请至少选择一门课程', 'warn'); return; }
        st.courseIds = (st.courseIds || []).concat(Array.from(chosen));
        logAct('学习路线管理', '添加阶段课程', d.name + ' / ' + st.name + '（' + chosen.size + ' 门）');
        A.toast('已添加 ' + chosen.size + ' 门课程'); A.closeModal(); A.render();
      });
    }

    return {
      content,
      mount(root) {
        $$('[data-route-dir]', root).forEach((b) => b.addEventListener('click', () => { state.routeDir = b.getAttribute('data-route-dir'); A.render(); }));
        $('#add-stage', root).addEventListener('click', () => openStageModal(dir.id, null));
        $$('[data-sact]', root).forEach((b) => b.addEventListener('click', async () => {
          const act = b.getAttribute('data-sact'), stId = b.getAttribute('data-stage');
          const d = S.findDirection(b.getAttribute('data-dir'));
          const idx = d.stages.findIndex((x) => x.id === stId);
          const st = d.stages[idx];
          if (act === 'up' && idx > 0) { [d.stages[idx - 1], d.stages[idx]] = [d.stages[idx], d.stages[idx - 1]]; logAct('学习路线管理', '调整阶段顺序', d.name); A.toast('阶段已上移'); A.render(); }
          if (act === 'down' && idx < d.stages.length - 1) { [d.stages[idx + 1], d.stages[idx]] = [d.stages[idx], d.stages[idx + 1]]; logAct('学习路线管理', '调整阶段顺序', d.name); A.toast('阶段已下移'); A.render(); }
          if (act === 'edit') openStageModal(d.id, stId);
          if (act === 'del') {
            const qn = db.questions.filter((q) => q.stageId === stId).length;
            const iqn = db.interviewQuestions.filter((q) => q.stageId === stId).length;
            const ok = await A.confirmAction({ title: '删除阶段', text: '确定删除阶段「' + st.name + '」吗？将同时移除该阶段下关联的刷题题目 ' + qn + ' 道、面试题 ' + iqn + ' 道，且不可恢复。', okText: '删除阶段', danger: true });
            if (!ok) return;
            d.stages = d.stages.filter((x) => x.id !== stId);
            db.questions = db.questions.filter((q) => q.stageId !== stId);
            db.interviewQuestions = db.interviewQuestions.filter((q) => q.stageId !== stId);
            logAct('学习路线管理', '删除阶段', d.name + ' / ' + st.name); A.toast('阶段已删除'); A.render();
          }
        }));
        $$('[data-add-course]', root).forEach((b) => b.addEventListener('click', () => openAddCourseModal(b.getAttribute('data-dir'), b.getAttribute('data-add-course'))));
        const setCount = (stId, val) => {
          const info = S.findStage(stId); if (!info) return;
          info.stage.interviewCount = Math.max(1, Math.min(20, val));
          logAct('学习路线管理', '调整面试抽题量', info.direction.name + ' / ' + info.stage.name + '（' + info.stage.interviewCount + ' 题）');
          A.render();
        };
        $$('[data-iv-minus]', root).forEach((b) => b.addEventListener('click', () => { const stId = b.getAttribute('data-iv-minus'); const info = S.findStage(stId); if (info) setCount(stId, (info.stage.interviewCount || 5) - 1); }));
        $$('[data-iv-plus]', root).forEach((b) => b.addEventListener('click', () => { const stId = b.getAttribute('data-iv-plus'); const info = S.findStage(stId); if (info) setCount(stId, (info.stage.interviewCount || 5) + 1); }));
        $$('[data-iv-input]', root).forEach((inp) => inp.addEventListener('change', () => { const stId = inp.getAttribute('data-iv-input'); setCount(stId, parseInt(inp.value, 10) || 5); }));
        $$('[data-cact]', root).forEach((b) => b.addEventListener('click', () => {
          const act = b.getAttribute('data-cact'), d = S.findDirection(b.getAttribute('data-dir'));
          const st = d.stages.find((x) => x.id === b.getAttribute('data-stage'));
          const cid = b.getAttribute('data-cid'); const i = st.courseIds.indexOf(cid); const c = S.findCourse(cid);
          if (act === 'up' && i > 0) { [st.courseIds[i - 1], st.courseIds[i]] = [st.courseIds[i], st.courseIds[i - 1]]; logAct('学习路线管理', '调整课程顺序', d.name + ' / ' + st.name); A.render(); }
          if (act === 'down' && i < st.courseIds.length - 1) { [st.courseIds[i + 1], st.courseIds[i]] = [st.courseIds[i], st.courseIds[i + 1]]; logAct('学习路线管理', '调整课程顺序', d.name + ' / ' + st.name); A.render(); }
          if (act === 'remove') {
            st.courseIds = st.courseIds.filter((x) => x !== cid);
            logAct('学习路线管理', '移除阶段课程', d.name + ' / ' + st.name + ' · ' + (c ? c.title : cid));
            A.toast('已从本阶段移除该课程'); A.render();
          }
        }));
      }
    };
  }

  /* ============================================================
   * 4. B 站课程库
   * ============================================================ */
  function pageCourse() {
    const db = S.db;
    const f = state.course;
    const list = db.courses.filter((c) => {
      if (f.status !== 'all' && c.status !== f.status) return false;
      if (f.kw && !(c.title + c.up).toLowerCase().includes(f.kw.toLowerCase())) return false;
      return true;
    });
    const rows = list.map((c) => {
      const used = [];
      db.directions.forEach((d) => (d.stages || []).forEach((st) => { if ((st.courseIds || []).includes(c.id)) used.push(d.name + ' / ' + st.name); }));
      return '<tr><td><div class="t-course"><span class="cover sm hue-' + c.hue + '"><span class="cover-play">' + ic('play', 12) + '</span></span><div><b>' + esc(c.title) + '</b><small class="muted">' + esc(c.desc || '') + '</small></div></div></td>' +
        '<td>' + esc(c.up) + '</td><td class="nowrap">' + esc(c.duration) + '</td>' +
        '<td><a class="link-like small" href="' + esc(c.url) + '" target="_blank" rel="noopener">B 站链接 ' + ic('external', 13) + '</a></td>' +
        '<td>' + (used.length ? '<span class="badge badge-indigo" title="' + esc(used.join('\n')) + '">' + used.length + ' 个阶段</span><small class="muted block">' + esc(used.slice(0, 2).join('、')) + (used.length > 2 ? ' 等' : '') + '</small>' : '<span class="muted small">未编排</span>') + '</td>' +
        '<td>' + (c.status === 'online' ? chip('green', '已上架') : chip('gray', '已下架')) + '</td>' +
        '<td><div class="row-actions"><button class="btn btn-ghost btn-sm" data-edit-course="' + c.id + '">' + ic('edit', 14) + ' 编辑</button>' +
        '<button class="btn btn-ghost btn-sm" data-toggle-course="' + c.id + '">' + (c.status === 'online' ? '下架' : '上架') + '</button>' +
        '<button class="btn btn-ghost btn-sm danger-text" data-del-course="' + c.id + '">' + ic('trash', 14) + '</button></div></td></tr>';
    }).join('');

    const content = head('B 站课程库', '维护课程信息及其关联的 B 站视频链接；课程上架后可在学习路线中编排到阶段', '<button class="btn btn-primary" id="add-course">' + ic('plus', 16) + ' 新增课程</button>') +
      '<div class="card card-pad filter-card"><div class="filter-row">' +
      '<div class="search-box">' + ic('search', 16) + '<input class="input" id="cf-kw" value="' + esc(f.kw) + '" placeholder="搜索课程标题或 UP 主，回车确认"></div>' +
      '<label class="field inline"><span>状态</span>' + selectHtml('cf-status', [['all', '全部状态'], ['online', '已上架'], ['offline', '已下架']], f.status) + '</label>' +
      '<span class="filter-count">共 <b>' + list.length + '</b> 门课程（全部 ' + db.courses.length + ' 门）</span></div></div>' +
      '<div class="card table-card"><div class="table-wrap"><table class="table"><thead><tr><th>课程</th><th>UP 主</th><th>时长</th><th>B 站链接</th><th>关联阶段</th><th>状态</th><th>操作</th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="7">' + A.emptyState('book', '没有符合条件的课程', '试试调整搜索关键词或状态筛选', '') + '</td></tr>') + '</tbody></table></div></div>';

    function openCourseForm(id) {
      const c = id ? S.findCourse(id) : null;
      const body = '<div class="form-grid">' +
        '<label class="field span-2"><span>课程标题 <em>*</em></span><input class="input" id="cf-title" value="' + esc(c ? c.title : '') + '" placeholder="请输入课程标题"></label>' +
        '<label class="field"><span>UP 主 <em>*</em></span><input class="input" id="cf-up" value="' + esc(c ? c.up : '') + '"></label>' +
        '<label class="field"><span>时长</span><input class="input" id="cf-dur" value="' + esc(c ? c.duration : '') + '" placeholder="如：3:42:10"></label>' +
        '<label class="field span-2"><span>B 站链接 <em>*</em></span><input class="input" id="cf-url" value="' + esc(c ? c.url : '') + '" placeholder="https://www.bilibili.com/video/..."></label>' +
        '<label class="field span-2"><span>课程简介</span><textarea class="textarea" id="cf-desc" rows="3">' + esc(c ? c.desc : '') + '</textarea></label>' +
        '<label class="field"><span>封面色</span>' + selectHtml('cf-hue', [['0', '靛蓝'], ['1', '粉紫'], ['2', '天蓝'], ['3', '青绿'], ['4', '暖橙'], ['5', '珊瑚红']], c ? c.hue : 0) + '</label>' +
        '<label class="field"><span>状态</span>' + selectHtml('cf-st', [['online', '上架'], ['offline', '下架']], c ? c.status : 'online') + '</label></div>';
      const root = openModal(id ? '编辑课程' : '新增课程', body, '<button class="btn btn-ghost" data-close-modal>取消</button><button class="btn btn-primary" id="cf-save">' + ic('save', 15) + ' 保存</button>');
      $('#cf-save', root).addEventListener('click', () => {
        const title = $('#cf-title', root).value.trim(), up = $('#cf-up', root).value.trim(), url = $('#cf-url', root).value.trim();
        if (!title || !up || !url) { A.toast('请填写课程标题、UP 主与 B 站链接', 'warn'); return; }
        if (!/^https?:\/\//.test(url)) { A.toast('B 站链接需以 http(s):// 开头', 'warn'); return; }
        const payload = { title, up, url, duration: $('#cf-dur', root).value.trim() || '—', desc: $('#cf-desc', root).value.trim(), hue: parseInt($('#cf-hue', root).value, 10) || 0, status: $('#cf-st', root).value };
        if (c) { Object.assign(c, payload); logAct('B 站课程库', '编辑课程', title); A.toast('课程已更新'); }
        else { db.courses.unshift(Object.assign({ id: S.uid('c'), createdAt: S.fmtDate(new Date()) }, payload)); logAct('B 站课程库', '新增课程', title); A.toast('课程已新增到课程库'); }
        A.closeModal(); A.render();
      });
    }

    return {
      content,
      mount(root) {
        const kw = $('#cf-kw', root);
        kw.addEventListener('change', () => { state.course.kw = kw.value.trim(); A.render(); });
        kw.addEventListener('keydown', (e) => { if (e.key === 'Enter') { state.course.kw = kw.value.trim(); A.render(); } });
        $('#cf-status', root).addEventListener('change', (e) => { state.course.status = e.target.value; A.render(); });
        $('#add-course', root).addEventListener('click', () => openCourseForm(null));
        $$('[data-edit-course]', root).forEach((b) => b.addEventListener('click', () => openCourseForm(b.getAttribute('data-edit-course'))));
        $$('[data-toggle-course]', root).forEach((b) => b.addEventListener('click', () => {
          const c = S.findCourse(b.getAttribute('data-toggle-course'));
          c.status = c.status === 'online' ? 'offline' : 'online';
          logAct('B 站课程库', c.status === 'online' ? '上架课程' : '下架课程', c.title);
          A.toast(c.status === 'online' ? '课程已上架' : '课程已下架（学员端仍可通过已编排路线访问，建议同步调整路线）', c.status === 'online' ? 'success' : 'info');
          A.render();
        }));
        $$('[data-del-course]', root).forEach((b) => b.addEventListener('click', async () => {
          const c = S.findCourse(b.getAttribute('data-del-course'));
          const used = [];
          db.directions.forEach((d) => (d.stages || []).forEach((st) => { if ((st.courseIds || []).includes(c.id)) used.push(d.name + ' / ' + st.name); }));
          const ok = await A.confirmAction({ title: '删除课程', text: '确定删除《' + c.title + '》吗？' + (used.length ? '该课程正被 ' + used.length + ' 个阶段引用，删除后将同时从这些阶段中移除。' : '') + '操作不可恢复。', okText: '删除', danger: true });
          if (!ok) return;
          db.courses = db.courses.filter((x) => x.id !== c.id);
          db.directions.forEach((d) => (d.stages || []).forEach((st) => { st.courseIds = (st.courseIds || []).filter((x) => x !== c.id); }));
          logAct('B 站课程库', '删除课程', c.title); A.toast('课程已删除'); A.render();
        }));
      }
    };
  }

  /* ============================================================
   * 5. 刷题题库
   * ============================================================ */
  function pageQuestion() {
    const db = S.db;
    const f = state.question;
    const dirObj = db.directions.find((d) => d.id === f.dir);
    if (f.stage !== 'all' && !(dirObj && (dirObj.stages || []).some((st) => st.id === f.stage))) f.stage = 'all';
    const list = db.questions.filter((q) => {
      if (f.dir !== 'all' && q.directionId !== f.dir) return false;
      if (f.stage !== 'all' && q.stageId !== f.stage) return false;
      if (f.type !== 'all' && q.type !== f.type) return false;
      if (f.kw && !(q.stem + (q.knowledge || '')).toLowerCase().includes(f.kw.toLowerCase())) return false;
      return true;
    });
    const rows = list.map((q) => {
      const info = S.findStage(q.stageId);
      return '<tr><td><div class="t-q"><b>' + esc(q.stem) + '</b><div class="row-gap"><span class="badge badge-gray">' + esc(q.knowledge || '未分类') + '</span></div></div></td>' +
        '<td>' + esc(info ? info.direction.name : '—') + '<small class="muted block">' + esc(info ? info.stage.name : '阶段已删除') + '</small></td>' +
        '<td>' + A.typeChip(q.type) + '</td><td>' + A.diffChip(q.difficulty) + '</td>' +
        '<td>' + (q.status === 'disabled' ? chip('gray', '已停用') : chip('green', '启用中')) + '</td>' +
        '<td><div class="row-actions"><button class="btn btn-ghost btn-sm" data-edit-q="' + q.id + '">' + ic('edit', 14) + ' 编辑</button>' +
        '<button class="btn btn-ghost btn-sm" data-toggle-q="' + q.id + '">' + (q.status === 'disabled' ? '启用' : '停用') + '</button>' +
        '<button class="btn btn-ghost btn-sm danger-text" data-del-q="' + q.id + '">' + ic('trash', 14) + '</button></div></td></tr>';
    }).join('');

    const dirOpts = '<option value="all">全部方向</option>' + db.directions.map((d) => '<option value="' + d.id + '"' + (f.dir === d.id ? ' selected' : '') + '>' + esc(d.name) + '</option>').join('');
    const stageOpts = '<option value="all">全部阶段</option>' + (dirObj ? (dirObj.stages || []).map((st) => '<option value="' + st.id + '"' + (f.stage === st.id ? ' selected' : '') + '>' + esc(st.name) + '</option>').join('') : '');
    const typeCounts = {}; db.questions.forEach((q) => { typeCounts[q.type] = (typeCounts[q.type] || 0) + 1; });

    const content = head('刷题题库管理', '维护各方向/阶段下的判断题、单选题、多选题与简答题；简答题需维护参考答案与评分要点供 AI 判分',
      '<button class="btn btn-primary" id="add-q">' + ic('plus', 16) + ' 新增题目</button>') +
      '<div class="a-mini-grid"><div class="mini-stat card"><span class="ms-ico si-indigo">' + ic('edit', 18) + '</span><div><b>' + db.questions.length + '</b><small>题目总数</small></div></div>' +
      ['judge', 'single', 'multi', 'short'].map((t) => '<div class="mini-stat card"><span class="ms-ico si-teal">' + ic('fileText', 18) + '</span><div><b>' + (typeCounts[t] || 0) + '</b><small>' + S.TYPE_LABEL[t] + '</small></div></div>').join('') + '</div>' +
      '<div class="card card-pad filter-card"><div class="filter-row">' +
      '<div class="search-box">' + ic('search', 16) + '<input class="input" id="qf-kw" value="' + esc(f.kw) + '" placeholder="搜索题干或知识点，回车确认"></div>' +
      '<label class="field inline"><span>方向</span><select class="input select" id="qf-dir">' + dirOpts + '</select></label>' +
      '<label class="field inline"><span>阶段</span><select class="input select" id="qf-stage">' + stageOpts + '</select></label>' +
      '<label class="field inline"><span>题型</span><select class="input select" id="qf-type"><option value="all">全部题型</option>' + Object.keys(S.TYPE_LABEL).map((t) => '<option value="' + t + '"' + (f.type === t ? ' selected' : '') + '>' + S.TYPE_LABEL[t] + '</option>').join('') + '</select></label>' +
      '<span class="filter-count">共 <b>' + list.length + '</b> 道题目</span></div></div>' +
      '<div class="card table-card"><div class="table-wrap"><table class="table"><thead><tr><th style="min-width:280px">题干</th><th>所属方向 / 阶段</th><th>题型</th><th>难度</th><th>状态</th><th>操作</th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="6">' + A.emptyState('edit', '没有符合条件的题目', '试试调整筛选条件，或新增一道题目', '') + '</td></tr>') + '</tbody></table></div></div>';

    function openQuestionModal(qid) {
      const editing = qid ? S.findQuestion(qid) : null;
      const draft = editing ? JSON.parse(JSON.stringify(editing)) : {
        directionId: f.dir !== 'all' ? f.dir : (db.directions[0] || {}).id,
        stageId: f.stage !== 'all' ? f.stage : ((db.directions[0] || {}).stages || [])[0] ? db.directions[0].stages[0].id : '',
        type: 'single', stem: '', options: ['', '', '', ''], answer: 0,
        difficulty: 'medium', knowledge: '', analysis: '', reference: '',
        points: [{ text: '', score: 5, keys: '' }], status: 'active'
      };
      if (draft.type === 'judge') { draft.options = ['正确', '错误']; }
      if (draft.type === 'short') { draft.points = (draft.points || []).map((p) => ({ text: p.text, score: p.score, keys: (p.keys || []).join('，') })); }
      if (draft.type === 'multi' && !Array.isArray(draft.answer)) draft.answer = [];
      if (draft.type === 'single' || draft.type === 'judge') { if (typeof draft.answer !== 'number') draft.answer = 0; }

      const mroot = () => document.getElementById('modal-root');
      function dirOptions(selected) { return db.directions.map((d) => '<option value="' + d.id + '"' + (d.id === selected ? ' selected' : '') + '>' + esc(d.name) + '</option>').join(''); }
      function stageOptions(dirId, selected) { const d = db.directions.find((x) => x.id === dirId); return (d ? (d.stages || []) : []).map((st) => '<option value="' + st.id + '"' + (st.id === selected ? ' selected' : '') + '>' + esc(st.name) + '</option>').join(''); }

      function readDom() {
        const r = mroot(); if (!r) return;
        const g = (id) => { const el = $('#' + id, r); return el ? el.value : ''; };
        if ($('#qstem', r)) draft.stem = g('qstem');
        if ($('#qdir', r)) draft.directionId = g('qdir');
        if ($('#qstage', r)) draft.stageId = g('qstage');
        if ($('#qdiff', r)) draft.difficulty = g('qdiff');
        if ($('#qknow', r)) draft.knowledge = g('qknow');
        if ($('#qanalysis', r)) draft.analysis = g('qanalysis');
        if ($('#qstatus', r)) draft.status = g('qstatus');
        if (draft.type === 'single' || draft.type === 'multi') {
          const optInputs = $$('.qopt-input', r);
          if (optInputs.length) draft.options = optInputs.map((el) => el.value);
          if (draft.type === 'single') { const chk = $('.qopt-answer:checked', r); if (chk) draft.answer = parseInt(chk.value, 10); }
          else {
            const checks = $$('.qopt-check', r);
            if (checks.length) draft.answer = $$('.qopt-check:checked', r).map((el) => parseInt(el.value, 10));
          }
        }
        if (draft.type === 'judge') { const chk = $('.qopt-answer:checked', r); if (chk) draft.answer = parseInt(chk.value, 10); }
        if (draft.type === 'short') {
          const refEl = $('#qref', r);
          if (refEl) draft.reference = refEl.value;
          const rows = $$('.qpoint-row', r);
          if (rows.length) {
            draft.points = rows.map((row) => ({
              text: $('.qp-text', row).value, score: Math.max(1, parseInt($('.qp-score', row).value, 10) || 1),
              keys: $('.qp-keys', row).value
            }));
          }
        }
      }

      function paint() {
        const isChoice = draft.type === 'judge' || draft.type === 'single' || draft.type === 'multi';
        let answerArea = '';
        if (draft.type === 'judge') {
          answerArea = '<div class="field span-2"><span>正确答案 <em>*</em></span><div class="opt-edit-fixed">' +
            draft.options.map((o, i) => '<label class="radio-line"><input type="radio" name="qans" class="qopt-answer" value="' + i + '"' + (draft.answer === i ? ' checked' : '') + '><span>' + esc(o) + '</span></label>').join('') + '</div></div>';
        } else if (draft.type === 'single' || draft.type === 'multi') {
          const rows = draft.options.map((o, i) => '<div class="qopt-row"><span class="qopt-idx">' + String.fromCharCode(65 + i) + '</span>' +
            '<input class="input qopt-input" value="' + esc(o) + '" placeholder="选项 ' + String.fromCharCode(65 + i) + ' 内容">' +
            (draft.type === 'single'
              ? '<label class="qopt-mark" title="设为正确答案"><input type="radio" name="qans" class="qopt-answer" value="' + i + '"' + (draft.answer === i ? ' checked' : '') + '> 正确</label>'
              : '<label class="qopt-mark" title="设为正确答案"><input type="checkbox" class="qopt-check" value="' + i + '"' + ((draft.answer || []).includes(i) ? ' checked' : '') + '> 正确</label>') +
            '<button type="button" class="icon-btn sm danger-text" data-del-opt="' + i + '" ' + (draft.options.length <= 2 ? 'disabled' : '') + '>' + ic('trash', 14) + '</button></div>').join('');
          answerArea = '<div class="field span-2"><span>选项与正确答案 <em>*</em>' + (draft.type === 'multi' ? '（可多选）' : '') + '</span><div class="qopt-list">' + rows + '</div>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="qopt-add" ' + (draft.options.length >= 6 ? 'disabled' : '') + '>' + ic('plus', 14) + ' 添加选项</button></div>';
        } else {
          const points = draft.points.map((p, i) => '<div class="qpoint-row"><div class="qpoint-top"><span>要点 ' + (i + 1) + '</span><button type="button" class="icon-btn sm danger-text" data-del-point="' + i + '" ' + (draft.points.length <= 1 ? 'disabled' : '') + '>' + ic('trash', 14) + '</button></div>' +
            '<input class="input qp-text" value="' + esc(p.text) + '" placeholder="评分要点描述，如：说明 RAG 的适用场景">' +
            '<div class="qpoint-sub"><label class="mini-field"><span>分值</span><input class="input qp-score" type="number" min="1" max="10" value="' + p.score + '"></label>' +
            '<label class="mini-field grow"><span>命中关键词（逗号分隔）</span><input class="input qp-keys" value="' + esc(p.keys) + '" placeholder="如：RAG，知识库，实时"></label></div></div>').join('');
          answerArea = '<div class="field span-2"><span>参考答案与评分要点 <em>*</em></span>' +
            '<textarea class="textarea" id="qref" rows="3" placeholder="填写参考答案，用于学员查看解析">' + esc(draft.reference) + '</textarea>' +
            '<div class="qpoints">' + points + '</div><button type="button" class="btn btn-ghost btn-sm" id="qpoint-add">' + ic('plus', 14) + ' 添加评分要点</button>' +
            '<small class="field-hint">AI 判分时按「命中关键词」计算是否覆盖要点，命中足够比例即获得该要点分值；总得分 ≥ 6 分判定为回答正确。</small></div>';
        }
        const body =
          '<div class="form-grid">' +
          '<label class="field"><span>所属方向 <em>*</em></span><select class="input select" id="qdir">' + dirOptions(draft.directionId) + '</select></label>' +
          '<label class="field"><span>所属阶段 <em>*</em></span><select class="input select" id="qstage">' + stageOptions(draft.directionId, draft.stageId) + '</select></label>' +
          '<label class="field"><span>题型 <em>*</em></span><select class="input select" id="qtype">' + Object.keys(S.TYPE_LABEL).map((t) => '<option value="' + t + '"' + (t === draft.type ? ' selected' : '') + '>' + S.TYPE_LABEL[t] + '</option>').join('') + '</select></label>' +
          '<label class="field"><span>难度</span><select class="input select" id="qdiff"><option value="easy"' + (draft.difficulty === 'easy' ? ' selected' : '') + '>简单</option><option value="medium"' + (draft.difficulty === 'medium' ? ' selected' : '') + '>中等</option><option value="hard"' + (draft.difficulty === 'hard' ? ' selected' : '') + '>困难</option></select></label>' +
          '<label class="field span-2"><span>题干 <em>*</em></span><textarea class="textarea" id="qstem" rows="3" placeholder="请输入题干">' + esc(draft.stem) + '</textarea></label>' +
          answerArea +
          '<label class="field"><span>知识点</span><input class="input" id="qknow" value="' + esc(draft.knowledge || '') + '" placeholder="如：RAG"></label>' +
          '<label class="field"><span>状态</span><select class="input select" id="qstatus"><option value="active"' + (draft.status !== 'disabled' ? ' selected' : '') + '>启用</option><option value="disabled"' + (draft.status === 'disabled' ? ' selected' : '') + '>停用</option></select></label>' +
          '<label class="field span-2"><span>题目解析</span><textarea class="textarea" id="qanalysis" rows="3" placeholder="提交后向学员展示的解析">' + esc(draft.analysis || '') + '</textarea></label>' +
          '</div>';

        A.showModal('<div class="modal-head"><h3>' + (editing ? '编辑题目' : '新增题目') + '</h3><button class="icon-btn" data-close-modal>' + ic('x', 18) + '</button></div>' +
          '<div class="modal-body modal-scroll modal-lg">' + body + '</div>' +
          '<div class="modal-foot"><button class="btn btn-ghost" data-close-modal>取消</button><button class="btn btn-primary" id="qsave">' + ic('save', 15) + ' 保存题目</button></div>');
        const r = mroot();
        // 绑定动态表单事件
        const qdir = $('#qdir', r);
        qdir.addEventListener('change', () => {
          readDom(); draft.directionId = qdir.value;
          const d = db.directions.find((x) => x.id === draft.directionId);
          draft.stageId = d && d.stages && d.stages[0] ? d.stages[0].id : '';
          paint();
        });
        $('#qstage', r).addEventListener('change', (e) => { draft.stageId = e.target.value; });
        $('#qtype', r).addEventListener('change', (e) => {
          readDom();
          const nt = e.target.value;
          draft.type = nt;
          if (nt === 'judge') { draft.options = ['正确', '错误']; draft.answer = 0; }
          if (nt === 'single') { draft.options = (draft.options && draft.options.length >= 2 && draft.options[0] !== '正确') ? draft.options : ['', '', '', '']; draft.answer = 0; }
          if (nt === 'multi') { draft.options = (draft.options && draft.options.length >= 2 && draft.options[0] !== '正确') ? draft.options : ['', '', '', '']; draft.answer = []; }
          if (nt === 'short') { draft.reference = draft.reference || ''; draft.points = draft.points && draft.points.length ? draft.points : [{ text: '', score: 5, keys: '' }]; }
          paint();
        });
        if (isChoice) {
          $$('.qopt-input', r).forEach((inp, i) => inp.addEventListener('input', () => { draft.options[i] = inp.value; }));
          $$('.qopt-answer', r).forEach((el) => el.addEventListener('change', () => { draft.answer = parseInt(el.value, 10); }));
          $$('.qopt-check', r).forEach((el) => el.addEventListener('change', () => { readDom(); }));
          $$('[data-del-opt]', r).forEach((b) => b.addEventListener('click', () => {
            readDom(); const i = parseInt(b.getAttribute('data-del-opt'), 10);
            draft.options.splice(i, 1);
            if (draft.type === 'single') draft.answer = Math.max(0, Math.min(draft.answer >= i ? draft.answer - 1 : draft.answer, draft.options.length - 1));
            else draft.answer = (draft.answer || []).filter((x) => x !== i).map((x) => (x > i ? x - 1 : x));
            paint();
          }));
          const add = $('#qopt-add', r);
          if (add) add.addEventListener('click', () => { readDom(); draft.options.push(''); paint(); });
        }
        if (draft.type === 'short') {
          $$('.qp-text', r).forEach((inp, i) => inp.addEventListener('input', () => { draft.points[i].text = inp.value; }));
          $$('.qp-score', r).forEach((inp, i) => inp.addEventListener('input', () => { draft.points[i].score = Math.max(1, parseInt(inp.value, 10) || 1); }));
          $$('.qp-keys', r).forEach((inp, i) => inp.addEventListener('input', () => { draft.points[i].keys = inp.value; }));
          $$('[data-del-point]', r).forEach((b) => b.addEventListener('click', () => { readDom(); draft.points.splice(parseInt(b.getAttribute('data-del-point'), 10), 1); paint(); }));
          const add = $('#qpoint-add', r);
          if (add) add.addEventListener('click', () => { readDom(); draft.points.push({ text: '', score: 3, keys: '' }); paint(); });
        }
        $('#qsave', r).addEventListener('click', () => {
          readDom();
          if (!draft.directionId || !draft.stageId) { A.toast('请选择所属方向与阶段', 'warn'); return; }
          if (!draft.stem.trim()) { A.toast('请输入题干', 'warn'); return; }
          const payload = {
            directionId: draft.directionId, stageId: draft.stageId, type: draft.type, stem: draft.stem.trim(),
            difficulty: draft.difficulty, knowledge: (draft.knowledge || '').trim(), analysis: (draft.analysis || '').trim(),
            status: draft.status || 'active'
          };
          if (draft.type === 'short') {
            if (!(draft.reference || '').trim()) { A.toast('请填写参考答案', 'warn'); return; }
            const pts = draft.points.map((p) => ({ text: p.text.trim(), score: Math.max(1, parseInt(p.score, 10) || 1), keys: String(p.keys || '').split(/[,，]/).map((k) => k.trim()).filter(Boolean) }));
            if (!pts.length || pts.some((p) => !p.text || !p.keys.length)) { A.toast('每个评分要点都需要填写描述与命中关键词', 'warn'); return; }
            payload.reference = draft.reference.trim(); payload.points = pts;
          } else {
            const opts = draft.options.map((o) => o.trim());
            if (draft.type === 'judge') payload.options = ['正确', '错误'];
            else {
              if (opts.length < 2 || opts.some((o) => !o)) { A.toast('请填写完整的选项内容（至少 2 个）', 'warn'); return; }
              payload.options = opts;
            }
            if (draft.type === 'multi') {
              const ans = (draft.answer || []).filter((i) => i < payload.options.length).sort((a, b) => a - b);
              if (!ans.length) { A.toast('请至少勾选一个正确选项', 'warn'); return; }
              payload.answer = ans;
            } else {
              if (draft.answer == null || draft.answer >= payload.options.length) { A.toast('请设置正确答案', 'warn'); return; }
              payload.answer = draft.answer;
            }
          }
          if (editing) { Object.assign(editing, payload); logAct('刷题题库', '编辑题目', '《' + payload.stem.slice(0, 18) + '…》'); A.toast('题目已更新'); }
          else { db.questions.push(Object.assign({ id: S.uid('q') }, payload)); logAct('刷题题库', '新增题目', '《' + payload.stem.slice(0, 18) + '…》'); A.toast('题目已新增'); }
          A.closeModal(); A.render();
        });
      }
      paint();
    }

    return {
      content,
      mount(root) {
        const kw = $('#qf-kw', root);
        kw.addEventListener('change', () => { state.question.kw = kw.value.trim(); A.render(); });
        kw.addEventListener('keydown', (e) => { if (e.key === 'Enter') { state.question.kw = kw.value.trim(); A.render(); } });
        $('#qf-dir', root).addEventListener('change', (e) => { state.question.dir = e.target.value; state.question.stage = 'all'; A.render(); });
        $('#qf-stage', root).addEventListener('change', (e) => { state.question.stage = e.target.value; A.render(); });
        $('#qf-type', root).addEventListener('change', (e) => { state.question.type = e.target.value; A.render(); });
        $('#add-q', root).addEventListener('click', () => openQuestionModal(null));
        $$('[data-edit-q]', root).forEach((b) => b.addEventListener('click', () => openQuestionModal(b.getAttribute('data-edit-q'))));
        $$('[data-toggle-q]', root).forEach((b) => b.addEventListener('click', () => {
          const q = S.findQuestion(b.getAttribute('data-toggle-q'));
          q.status = q.status === 'disabled' ? 'active' : 'disabled';
          logAct('刷题题库', q.status === 'disabled' ? '停用题目' : '启用题目', '《' + q.stem.slice(0, 18) + '…》');
          A.toast(q.status === 'disabled' ? '题目已停用，学员端练习不再出现' : '题目已启用'); A.render();
        }));
        $$('[data-del-q]', root).forEach((b) => b.addEventListener('click', async () => {
          const q = S.findQuestion(b.getAttribute('data-del-q'));
          const ok = await A.confirmAction({ title: '删除题目', text: '确定删除题目「' + q.stem.slice(0, 30) + '…」吗？学员错题本中的对应记录也将失效。', okText: '删除', danger: true });
          if (!ok) return;
          db.questions = db.questions.filter((x) => x.id !== q.id);
          db.learner.mistakes = db.learner.mistakes.filter((m) => m.questionId !== q.id);
          logAct('刷题题库', '删除题目', '《' + q.stem.slice(0, 18) + '…》'); A.toast('题目已删除'); A.render();
        }));
      }
    };
  }

  /* ============================================================
   * 6. 面试题库
   * ============================================================ */
  function pageInterview() {
    const db = S.db; const f = state.iq;
    const dirObj = db.directions.find((d) => d.id === f.dir);
    if (f.stage !== 'all' && !(dirObj && (dirObj.stages || []).some((st) => st.id === f.stage))) f.stage = 'all';
    const list = db.interviewQuestions.filter((q) => {
      if (f.dir !== 'all' && q.directionId !== f.dir) return false;
      if (f.stage !== 'all' && q.stageId !== f.stage) return false;
      if (f.kw && !(q.question + q.reference).toLowerCase().includes(f.kw.toLowerCase())) return false;
      return true;
    });
    const CATS = ['基础概念', '项目深挖', '场景设计', '表达沟通'];
    const catChip = (c) => chip({ '基础概念': 'blue', '项目深挖': 'purple', '场景设计': 'amber', '表达沟通': 'teal' }[c] || 'gray', c);
    const rows = list.map((q) => {
      const info = S.findStage(q.stageId);
      return '<tr><td><div class="t-q"><b>' + esc(q.question) + '</b><small class="muted block">参考要点：' + esc((q.reference || '').slice(0, 46)) + '…</small></div></td>' +
        '<td>' + esc(info ? info.direction.name : '—') + '<small class="muted block">' + esc(info ? info.stage.name : '阶段已删除') + '</small></td>' +
        '<td>' + catChip(q.category) + '</td><td>' + A.diffChip(q.difficulty) + '</td>' +
        '<td><div class="row-actions"><button class="btn btn-ghost btn-sm" data-edit-iq="' + q.id + '">' + ic('edit', 14) + ' 编辑</button>' +
        '<button class="btn btn-ghost btn-sm danger-text" data-del-iq="' + q.id + '">' + ic('trash', 14) + '</button></div></td></tr>';
    }).join('');
    const dirOpts = '<option value="all">全部方向</option>' + db.directions.map((d) => '<option value="' + d.id + '"' + (f.dir === d.id ? ' selected' : '') + '>' + esc(d.name) + '</option>').join('');
    const stageOpts = '<option value="all">全部阶段</option>' + (dirObj ? (dirObj.stages || []).map((st) => '<option value="' + st.id + '"' + (f.stage === st.id ? ' selected' : '') + '>' + esc(st.name) + '</option>').join('') : '');

    const content = head('面试题库管理', '维护挂在方向/阶段下的 AI 面试题目；学员面试时按阶段配置的题量随机抽取', '<button class="btn btn-primary" id="add-iq">' + ic('plus', 16) + ' 新增面试题</button>') +
      '<div class="info-banner">' + ic('info', 16) + '<span>各方向/阶段每场面试的抽题数量，请前往 <a class="link-like" href="#/admin/route">学习路线管理</a> 在对应阶段卡片中调整（当前按阶段配置随机抽题，不设追问）。</span></div>' +
      '<div class="card card-pad filter-card"><div class="filter-row">' +
      '<div class="search-box">' + ic('search', 16) + '<input class="input" id="if-kw" value="' + esc(f.kw) + '" placeholder="搜索题目或参考要点，回车确认"></div>' +
      '<label class="field inline"><span>方向</span><select class="input select" id="if-dir">' + dirOpts + '</select></label>' +
      '<label class="field inline"><span>阶段</span><select class="input select" id="if-stage">' + stageOpts + '</select></label>' +
      '<span class="filter-count">共 <b>' + list.length + '</b> 道面试题（全部 ' + db.interviewQuestions.length + ' 道）</span></div></div>' +
      '<div class="card table-card"><div class="table-wrap"><table class="table"><thead><tr><th style="min-width:300px">题目</th><th>所属方向 / 阶段</th><th>分类</th><th>难度</th><th>操作</th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="5">' + A.emptyState('robot', '没有符合条件的面试题', '试试调整筛选条件，或新增一道面试题', '') + '</td></tr>') + '</tbody></table></div></div>';

    function openIQModal(iqid) {
      const q = iqid ? S.findIQ(iqid) : null;
      const dirId = q ? q.directionId : (f.dir !== 'all' ? f.dir : (db.directions[0] || {}).id);
      const d0 = db.directions.find((x) => x.id === dirId);
      const stageId = q ? q.stageId : (f.stage !== 'all' ? f.stage : (d0 && d0.stages && d0.stages[0] ? d0.stages[0].id : ''));
      const body = '<div class="form-grid">' +
        '<label class="field"><span>所属方向 <em>*</em></span>' + selectHtml('if2-dir', db.directions.map((d) => [d.id, d.name]), dirId) + '</label>' +
        '<label class="field"><span>所属阶段 <em>*</em></span>' + selectHtml('if2-stage', (d0 ? (d0.stages || []) : []).map((st) => [st.id, st.name]), stageId) + '</label>' +
        '<label class="field"><span>题目分类</span>' + selectHtml('if2-cat', CATS.map((c) => [c, c]), q ? q.category : '基础概念') + '</label>' +
        '<label class="field"><span>难度</span>' + selectHtml('if2-diff', [['easy', '简单'], ['medium', '中等'], ['hard', '困难']], q ? q.difficulty : 'medium') + '</label>' +
        '<label class="field span-2"><span>面试题目 <em>*</em></span><textarea class="textarea" id="if2-q" rows="3" placeholder="请输入面试题目">' + esc(q ? q.question : '') + '</textarea></label>' +
        '<label class="field span-2"><span>参考答案 / 评分要点 <em>*</em></span><textarea class="textarea" id="if2-ref" rows="5" placeholder="填写期望回答覆盖的关键要点，AI 将参考它进行评分">' + esc(q ? q.reference : '') + '</textarea></label>' +
        '</div>';
      const root = openModal(iqid ? '编辑面试题' : '新增面试题', body, '<button class="btn btn-ghost" data-close-modal>取消</button><button class="btn btn-primary" id="if2-save">' + ic('save', 15) + ' 保存</button>');
      $('#if2-dir', root).addEventListener('change', (e) => {
        const d = db.directions.find((x) => x.id === e.target.value);
        $('#if2-stage', root).innerHTML = (d ? (d.stages || []) : []).map((st) => '<option value="' + st.id + '">' + esc(st.name) + '</option>').join('') || '<option value="">该方向暂无阶段</option>';
      });
      $('#if2-save', root).addEventListener('click', () => {
        const dirId2 = $('#if2-dir', root).value, stageId2 = $('#if2-stage', root).value;
        const text = $('#if2-q', root).value.trim(), ref = $('#if2-ref', root).value.trim();
        if (!dirId2 || !stageId2) { A.toast('请选择所属方向与阶段', 'warn'); return; }
        if (!text || !ref) { A.toast('请填写面试题目与参考答案', 'warn'); return; }
        const payload = { directionId: dirId2, stageId: stageId2, category: $('#if2-cat', root).value, difficulty: $('#if2-diff', root).value, question: text, reference: ref };
        if (q) { Object.assign(q, payload); logAct('面试题库', '编辑面试题', '《' + text.slice(0, 18) + '…》'); A.toast('面试题已更新'); }
        else { db.interviewQuestions.push(Object.assign({ id: S.uid('iq') }, payload)); logAct('面试题库', '新增面试题', '《' + text.slice(0, 18) + '…》'); A.toast('面试题已新增'); }
        A.closeModal(); A.render();
      });
    }

    return {
      content,
      mount(root) {
        const kw = $('#if-kw', root);
        kw.addEventListener('change', () => { state.iq.kw = kw.value.trim(); A.render(); });
        kw.addEventListener('keydown', (e) => { if (e.key === 'Enter') { state.iq.kw = kw.value.trim(); A.render(); } });
        $('#if-dir', root).addEventListener('change', (e) => { state.iq.dir = e.target.value; state.iq.stage = 'all'; A.render(); });
        $('#if-stage', root).addEventListener('change', (e) => { state.iq.stage = e.target.value; A.render(); });
        $('#add-iq', root).addEventListener('click', () => openIQModal(null));
        $$('[data-edit-iq]', root).forEach((b) => b.addEventListener('click', () => openIQModal(b.getAttribute('data-edit-iq'))));
        $$('[data-del-iq]', root).forEach((b) => b.addEventListener('click', async () => {
          const q = S.findIQ(b.getAttribute('data-del-iq'));
          const ok = await A.confirmAction({ title: '删除面试题', text: '确定删除面试题「' + q.question.slice(0, 30) + '…」吗？已有面试报告不受影响。', okText: '删除', danger: true });
          if (!ok) return;
          db.interviewQuestions = db.interviewQuestions.filter((x) => x.id !== q.id);
          logAct('面试题库', '删除面试题', '《' + q.question.slice(0, 18) + '…》'); A.toast('面试题已删除'); A.render();
        }));
      }
    };
  }

  /* ============================================================
   * 7. 学员管理
   * ============================================================ */
  function studentDisplay(s) {
    if (s.id !== 's1') return s;
    const dir = S.findDirection('ai-fullstack');
    const dp = dir ? S.directionProgress(dir) : { percent: s.progress };
    const ps = S.practiceStats(), ivs = S.interviewStats();
    return Object.assign({}, s, {
      progress: dp.percent, completedCourses: S.db.learner.completed.length,
      accuracy: ps.total ? ps.accuracy : s.accuracy, interviewCount: ivs.count, avgScore: ivs.count ? ivs.avg : 0
    });
  }
  function pageStudent() {
    const db = S.db; const f = state.student;
    const list = db.students.map(studentDisplay).filter((s) => {
      if (f.status !== 'all' && s.status !== f.status) return false;
      if (f.dir !== 'all' && s.directionId !== f.dir) return false;
      if (f.kw && !(s.name + s.phone + s.email).toLowerCase().includes(f.kw.toLowerCase())) return false;
      return true;
    });
    const rows = list.map((s) => {
      const d = S.findDirection(s.directionId);
      return '<tr><td><div class="t-user">' + avatarHTML(s.name, 34) + '<div><b>' + esc(s.name) + '</b><small class="muted">' + esc(s.phone) + '</small></div></div></td>' +
        '<td>' + (d ? esc(d.name) : '—') + '<small class="muted block">' + esc(s.currentStage || '—') + '</small></td>' +
        '<td style="min-width:130px"><div class="cell-progress"><div class="progress slim"><i style="width:' + s.progress + '%"></i></div><span class="small">' + s.progress + '%</span></div><small class="muted">已完成 ' + s.completedCourses + ' 门</small></td>' +
        '<td>' + (s.accuracy ? s.accuracy + '%' : '—') + '</td>' +
        '<td>' + s.interviewCount + ' 场<small class="muted block">' + (s.interviewCount ? '均分 ' + s.avgScore : '暂无') + '</small></td>' +
        '<td>' + (s.status === 'active' ? chip('green', '正常') : chip('gray', '已禁用')) + '</td>' +
        '<td><div class="row-actions"><button class="btn btn-ghost btn-sm" data-view-stu="' + s.id + '">' + ic('eye', 14) + ' 详情</button>' +
        '<button class="btn btn-ghost btn-sm' + (s.status === 'active' ? ' danger-text' : '') + '" data-toggle-stu="' + s.id + '">' + (s.status === 'active' ? '禁用' : '启用') + '</button></div></td></tr>';
    }).join('');
    const content = head('学员管理', '查看学员学习进度、刷题正确率与面试情况，支持查看详情与启用/禁用账号') +
      '<div class="card card-pad filter-card"><div class="filter-row">' +
      '<div class="search-box">' + ic('search', 16) + '<input class="input" id="sf2-kw" value="' + esc(f.kw) + '" placeholder="搜索姓名、手机号或邮箱，回车确认"></div>' +
      '<label class="field inline"><span>学习方向</span>' + selectHtml('sf2-dir', [['all', '全部方向']].concat(db.directions.map((d) => [d.id, d.name])), f.dir) + '</label>' +
      '<label class="field inline"><span>状态</span>' + selectHtml('sf2-status', [['all', '全部'], ['active', '正常'], ['disabled', '已禁用']], f.status) + '</label>' +
      '<span class="filter-count">共 <b>' + list.length + '</b> 名学员（全部 ' + db.students.length + ' 名）</span></div></div>' +
      '<div class="card table-card"><div class="table-wrap"><table class="table"><thead><tr><th>学员</th><th>学习方向 / 当前阶段</th><th>学习进度</th><th>刷题正确率</th><th>AI 面试</th><th>状态</th><th>操作</th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="7">' + A.emptyState('users', '没有符合条件的学员', '试试调整筛选条件', '') + '</td></tr>') + '</tbody></table></div></div>';

    function openStudentModal(id) {
      const s = studentDisplay(S.findStudent(id));
      const d = S.findDirection(s.directionId);
      const ivs = s.id === 's1' ? db.learner.interviews : [];
      const ivHtml = s.id === 's1' ? (ivs.length ? ivs.map((r) => {
        const info = S.findStage(r.stageId);
        return '<div class="kv-row"><div><b>' + esc(info ? info.stage.name : 'AI 面试') + '</b><small class="muted">' + esc(r.date.slice(0, 16)) + ' · ' + r.items.length + ' 题</small></div><span class="badge badge-indigo">' + r.totalScore + ' 分</span></div>';
      }).join('') : '<div class="muted small">暂无面试记录</div>') : '<div class="muted small">原型中仅演示学员「林小舟」的明细数据，其余学员展示汇总指标。</div>';
      const stageHtml = d ? (d.stages || []).map((st) => {
        let pct = 0;
        if (s.id === 's1') pct = S.stageProgress(st).percent; else { const stList = d.stages || []; const pi = stList.findIndex((x) => x.name === s.currentStage); pct = pi >= 0 && st.id === stList[pi].id ? 45 : 0; }
        return '<div class="rp-stage"><div class="row-between"><span class="small">' + esc(st.name) + '</span><span class="small muted">' + pct + '%</span></div><div class="progress slim"><i style="width:' + pct + '%;background:' + dirStyle(d.id).hue + '"></i></div></div>';
      }).join('') : '';
      const body = '<div class="stu-profile"><div class="stu-top">' + avatarHTML(s.name, 56) + '<div><h3>' + esc(s.name) + '</h3><p class="muted small">' + esc(s.phone) + ' · ' + esc(s.email) + '</p><div class="tag-row">' + (s.status === 'active' ? chip('green', '正常') : chip('gray', '已禁用')) + chip('gray', '注册于 ' + s.regDate) + '</div></div></div>' +
        '<div class="stu-stats"><div><b>' + s.progress + '%</b><small>学习进度</small></div><div><b>' + s.completedCourses + '</b><small>已完成课程</small></div><div><b>' + (s.accuracy ? s.accuracy + '%' : '—') + '</b><small>刷题正确率</small></div><div><b>' + (s.interviewCount ? s.avgScore : '—') + '</b><small>面试均分</small></div></div>' +
        '<div class="soft-label">当前学习方向与阶段进度</div><p class="small"><b>' + esc(d ? d.name : '—') + '</b> <span class="muted">· ' + esc(s.currentStage || '—') + '</span></p><div class="stu-stages">' + stageHtml + '</div>' +
        '<div class="soft-label">面试记录（' + s.interviewCount + ' 场）</div>' + ivHtml + '</div>';
      openModal('学员详情 · ' + s.name, body, '<button class="btn btn-ghost" data-close-modal>关闭</button>', 'scroll');
    }

    return {
      content,
      mount(root) {
        const kw = $('#sf2-kw', root);
        kw.addEventListener('change', () => { state.student.kw = kw.value.trim(); A.render(); });
        kw.addEventListener('keydown', (e) => { if (e.key === 'Enter') { state.student.kw = kw.value.trim(); A.render(); } });
        $('#sf2-dir', root).addEventListener('change', (e) => { state.student.dir = e.target.value; A.render(); });
        $('#sf2-status', root).addEventListener('change', (e) => { state.student.status = e.target.value; A.render(); });
        $$('[data-view-stu]', root).forEach((b) => b.addEventListener('click', () => openStudentModal(b.getAttribute('data-view-stu'))));
        $$('[data-toggle-stu]', root).forEach((b) => b.addEventListener('click', async () => {
          const s = S.findStudent(b.getAttribute('data-toggle-stu'));
          if (s.status === 'active') {
            const ok = await A.confirmAction({ title: '禁用学员', text: '禁用后「' + s.name + '」将无法登录学员端，学习数据会保留。确定禁用吗？', okText: '禁用', danger: true });
            if (!ok) return;
            s.status = 'disabled'; logAct('学员管理', '禁用学员', s.name + '（' + s.phone + '）'); A.toast('已禁用学员 ' + s.name, 'info');
          } else {
            s.status = 'active'; logAct('学员管理', '启用学员', s.name + '（' + s.phone + '）'); A.toast('已启用学员 ' + s.name);
          }
          A.render();
        }));
      }
    };
  }

  /* ============================================================
   * 8. 系统用户
   * ============================================================ */
  function pageUser() {
    const db = S.db;
    const rows = db.users.map((u) => {
      const role = S.findRole(u.roleId);
      return '<tr><td><div class="t-user">' + avatarHTML(u.name, 34) + '<div><b>' + esc(u.name) + '</b><small class="muted">' + esc(u.email) + '</small></div></div></td>' +
        '<td><code class="code">' + esc(u.account) + '</code></td><td>' + chip(role && role.id === 'r1' ? 'indigo' : 'blue', role ? role.name : '未分配') + '</td>' +
        '<td>' + (u.status === 'active' ? chip('green', '正常') : chip('gray', '已禁用')) + '</td><td class="small muted">' + esc(u.lastLogin || '—') + '</td>' +
        '<td><div class="row-actions"><button class="btn btn-ghost btn-sm" data-edit-user="' + u.id + '">' + ic('edit', 14) + ' 编辑</button>' +
        '<button class="btn btn-ghost btn-sm" data-reset-pwd="' + u.id + '">重置密码</button>' +
        '<button class="btn btn-ghost btn-sm' + (u.status === 'active' ? ' danger-text' : '') + '" data-toggle-user="' + u.id + '">' + (u.status === 'active' ? '禁用' : '启用') + '</button></div></td></tr>';
    }).join('');
    const content = head('系统用户管理', '管理可登录运营后台的账号及其所属角色', '<button class="btn btn-primary" id="add-user">' + ic('plus', 16) + ' 新增系统用户</button>') +
      '<div class="card table-card"><div class="table-wrap"><table class="table"><thead><tr><th>姓名</th><th>登录账号</th><th>角色</th><th>状态</th><th>最近登录</th><th>操作</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';

    function openUserModal(id) {
      const u = id ? S.findUser(id) : null;
      const body = '<div class="form-grid">' +
        '<label class="field"><span>姓名 <em>*</em></span><input class="input" id="uf-name" value="' + esc(u ? u.name : '') + '"></label>' +
        '<label class="field"><span>登录账号 <em>*</em></span><input class="input" id="uf-account" value="' + esc(u ? u.account : '') + '" ' + (u && u.id === 'u1' ? 'disabled' : '') + ' placeholder="英文/数字"></label>' +
        '<label class="field"><span>邮箱</span><input class="input" id="uf-email" value="' + esc(u ? u.email : '') + '"></label>' +
        '<label class="field"><span>角色 <em>*</em></span>' + selectHtml('uf-role', db.roles.map((r) => [r.id, r.name]), u ? u.roleId : 'r3') + '</label>' +
        '<label class="field"><span>状态</span>' + selectHtml('uf-status', [['active', '正常'], ['disabled', '禁用']], u ? u.status : 'active') + '</label></div>';
      const root = openModal(id ? '编辑系统用户' : '新增系统用户', body, '<button class="btn btn-ghost" data-close-modal>取消</button><button class="btn btn-primary" id="uf-save">' + ic('save', 15) + ' 保存</button>');
      $('#uf-save', root).addEventListener('click', () => {
        const name = $('#uf-name', root).value.trim(), account = $('#uf-account', root).value.trim(), email = $('#uf-email', root).value.trim();
        if (!name || !account) { A.toast('请填写姓名与登录账号', 'warn'); return; }
        if (db.users.some((x) => x.account === account && (!u || x.id !== u.id))) { A.toast('登录账号已存在', 'warn'); return; }
        const payload = { name, account, email, roleId: $('#uf-role', root).value, status: $('#uf-status', root).value };
        if (u) {
          if (u.id === 'u1') { payload.roleId = 'r1'; payload.status = 'active'; }
          Object.assign(u, payload); logAct('系统用户', '编辑系统用户', name + '（' + account + '）'); A.toast('系统用户已更新');
        } else {
          db.users.push(Object.assign({ id: S.uid('u'), lastLogin: '—' }, payload)); logAct('系统用户', '新增系统用户', name + '（' + account + '）'); A.toast('系统用户已新增');
        }
        A.closeModal(); A.render();
      });
    }

    return {
      content,
      mount(root) {
        $('#add-user', root).addEventListener('click', () => openUserModal(null));
        $$('[data-edit-user]', root).forEach((b) => b.addEventListener('click', () => openUserModal(b.getAttribute('data-edit-user'))));
        $$('[data-reset-pwd]', root).forEach((b) => b.addEventListener('click', async () => {
          const u = S.findUser(b.getAttribute('data-reset-pwd'));
          const ok = await A.confirmAction({ title: '重置密码', text: '确定重置「' + u.name + '」的登录密码为初始密码吗？（原型演示：不会真实发送）', okText: '重置密码' });
          if (!ok) return;
          logAct('系统用户', '重置密码', u.name + '（' + u.account + '）'); A.toast('密码已重置为初始密码（原型演示）');
        }));
        $$('[data-toggle-user]', root).forEach((b) => b.addEventListener('click', async () => {
          const u = S.findUser(b.getAttribute('data-toggle-user'));
          if (u.id === 'u1') { A.toast('当前登录的超级管理员账号不可禁用', 'warn'); return; }
          if (u.status === 'active') {
            const ok = await A.confirmAction({ title: '禁用系统用户', text: '禁用后「' + u.name + '」将无法登录运营后台，确定禁用吗？', okText: '禁用', danger: true });
            if (!ok) return;
            u.status = 'disabled'; logAct('系统用户', '禁用系统用户', u.name + '（' + u.account + '）'); A.toast('已禁用 ' + u.name, 'info');
          } else { u.status = 'active'; logAct('系统用户', '启用系统用户', u.name + '（' + u.account + '）'); A.toast('已启用 ' + u.name); }
          A.render();
        }));
      }
    };
  }

  /* ============================================================
   * 9. 角色管理
   * ============================================================ */
  function pageRole() {
    const db = S.db;
    const cards = db.roles.map((r) => {
      const users = db.users.filter((u) => u.roleId === r.id);
      const perms = db.permissions.filter((p) => r.perms.includes(p.id));
      return '<div class="role-card card"><div class="role-head"><div class="role-ico' + (r.id === 'r1' ? ' super' : '') + '">' + ic(r.id === 'r1' ? 'shield' : 'users', 20) + '</div><div class="role-title"><h3>' + esc(r.name) + '</h3><small class="muted">' + users.length + ' 名用户 · ' + perms.length + ' / ' + db.permissions.length + ' 项权限</small></div>' + (r.builtin ? chip('indigo', '内置角色') : '') + '</div>' +
        '<p class="role-desc muted small">' + esc(r.desc || '') + '</p>' +
        '<div class="role-perms">' + perms.slice(0, 8).map((p) => '<span class="tag">' + esc(p.name) + '</span>').join('') + (perms.length > 8 ? '<span class="tag">+' + (perms.length - 8) + '</span>' : '') + (perms.length ? '' : '<span class="muted small">暂无权限</span>') + '</div>' +
        '<div class="role-foot"><span class="small muted">' + users.map((u) => esc(u.name)).join('、') + (users.length ? '' : '暂无用户使用') + '</span>' +
        '<div class="row-actions"><button class="btn btn-ghost btn-sm" data-edit-role="' + r.id + '">' + ic('sliders', 14) + ' 编辑权限</button>' +
        '<button class="btn btn-ghost btn-sm danger-text" data-del-role="' + r.id + '" ' + (r.builtin ? 'disabled title="内置角色不可删除"' : '') + '>' + ic('trash', 14) + '</button></div></div></div>';
    }).join('');
    const content = head('角色管理', '维护后台角色及其功能权限；内置的超级管理员角色拥有全部权限且不可删除', '<button class="btn btn-primary" id="add-role">' + ic('plus', 16) + ' 新增角色</button>') +
      '<div class="role-grid">' + cards + '</div>';

    function openRoleModal(id) {
      const r = id ? S.findRole(id) : null;
      const groups = [];
      db.permissions.forEach((p) => { let g = groups.find((x) => x.name === p.group); if (!g) { g = { name: p.group, list: [] }; groups.push(g); } g.list.push(p); });
      const permHtml = groups.map((g) => '<div class="perm-group"><div class="perm-group-name">' + esc(g.name) + '</div><div class="perm-grid">' + g.list.map((p) =>
        '<label class="perm-item"><input type="checkbox" class="perm-cb" value="' + p.id + '"' + (r && r.perms.includes(p.id) ? ' checked' : '') + '><span>' + esc(p.name) + '</span></label>').join('') + '</div></div>').join('');
      const body = '<div class="form-grid"><label class="field"><span>角色名称 <em>*</em></span><input class="input" id="rf-name" value="' + esc(r ? r.name : '') + '" ' + (r && r.builtin ? 'disabled' : '') + '></label>' +
        '<label class="field span-2"><span>角色说明</span><textarea class="textarea" id="rf-desc" rows="2">' + esc(r ? r.desc : '') + '</textarea></label></div>' +
        '<div class="perm-wrap"><div class="soft-label">功能权限' + (r && r.builtin ? ' <small class="muted">（超级管理员默认拥有全部权限）</small>' : '') + '</div>' + permHtml + '</div>';
      const root = openModal(id ? '编辑角色' : '新增角色', body, '<button class="btn btn-ghost" data-close-modal>取消</button><button class="btn btn-primary" id="rf-save">' + ic('save', 15) + ' 保存</button>', 'scroll');
      $('#rf-save', root).addEventListener('click', () => {
        const name = $('#rf-name', root).value.trim();
        if (!name) { A.toast('请输入角色名称', 'warn'); return; }
        if (db.roles.some((x) => x.name === name && (!r || x.id !== r.id))) { A.toast('角色名称已存在', 'warn'); return; }
        const perms = r && r.builtin ? db.permissions.map((p) => p.id) : $$('.perm-cb:checked', root).map((cb) => cb.value);
        if (!perms.length) { A.toast('请至少勾选一项权限', 'warn'); return; }
        const desc = $('#rf-desc', root).value.trim();
        if (r) { r.name = r.builtin ? r.name : name; r.desc = desc; r.perms = perms; logAct('角色管理', '编辑角色权限', r.name); A.toast('角色已更新'); }
        else { db.roles.push({ id: S.uid('r'), name, desc, builtin: false, perms }); logAct('角色管理', '新增角色', name); A.toast('角色已新增'); }
        A.closeModal(); A.render();
      });
    }

    return {
      content,
      mount(root) {
        $('#add-role', root).addEventListener('click', () => openRoleModal(null));
        $$('[data-edit-role]', root).forEach((b) => b.addEventListener('click', () => openRoleModal(b.getAttribute('data-edit-role'))));
        $$('[data-del-role]', root).forEach((b) => b.addEventListener('click', async () => {
          if (b.disabled) return;
          const r = S.findRole(b.getAttribute('data-del-role'));
          const users = db.users.filter((u) => u.roleId === r.id);
          if (users.length) { A.toast('该角色下仍有 ' + users.length + ' 名系统用户，请先调整其角色后再删除', 'warn'); return; }
          const ok = await A.confirmAction({ title: '删除角色', text: '确定删除角色「' + r.name + '」吗？', okText: '删除', danger: true });
          if (!ok) return;
          db.roles = db.roles.filter((x) => x.id !== r.id);
          logAct('角色管理', '删除角色', r.name); A.toast('角色已删除'); A.render();
        }));
      }
    };
  }

  /* ============================================================
   * 10. 操作日志
   * ============================================================ */
  function pageLog() {
    const db = S.db; const f = state.log;
    const modules = ['系统', '学科管理', '学习路线管理', 'B 站课程库', '刷题题库', '面试题库', '学员管理', '系统用户', '角色管理'];
    const list = db.logs.filter((l) => {
      if (f.module !== 'all' && l.module !== f.module) return false;
      if (f.result !== 'all' && l.result !== f.result) return false;
      if (f.kw && !(l.userName + l.action + l.target + l.module).toLowerCase().includes(f.kw.toLowerCase())) return false;
      return true;
    });
    const rows = list.map((l) => '<tr><td class="nowrap small muted">' + esc(l.time) + '</td>' +
      '<td><div class="t-user">' + avatarHTML(l.userName, 28) + '<div><b>' + esc(l.userName) + '</b><small class="muted block">' + esc(l.roleName) + '</small></div></div></td>' +
      '<td>' + chip('gray', l.module) + '</td><td><b>' + esc(l.action) + '</b></td><td class="small">' + esc(l.target) + '</td>' +
      '<td class="small muted">' + esc(l.ip) + '</td><td>' + (l.result === '成功' ? chip('green', '成功') : chip('red', l.result)) + '</td></tr>').join('');
    const content = head('操作日志', '记录后台用户的关键操作行为，便于追溯与审计') +
      '<div class="card card-pad filter-card"><div class="filter-row">' +
      '<div class="search-box">' + ic('search', 16) + '<input class="input" id="lf-kw" value="' + esc(f.kw) + '" placeholder="搜索操作人、操作或对象，回车确认"></div>' +
      '<label class="field inline"><span>模块</span>' + selectHtml('lf-module', [['all', '全部模块']].concat(modules.map((m) => [m, m])), f.module) + '</label>' +
      '<label class="field inline"><span>结果</span>' + selectHtml('lf-result', [['all', '全部结果'], ['成功', '成功'], ['失败', '失败']], f.result) + '</label>' +
      '<span class="filter-count">共 <b>' + list.length + '</b> 条日志</span></div></div>' +
      '<div class="card table-card"><div class="table-wrap"><table class="table"><thead><tr><th>时间</th><th>操作人</th><th>模块</th><th>操作</th><th>操作对象</th><th>IP</th><th>结果</th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="7">' + A.emptyState('list', '没有符合条件的日志', '试试调整筛选条件', '') + '</td></tr>') + '</tbody></table></div></div>';
    return {
      content,
      mount(root) {
        const kw = $('#lf-kw', root);
        kw.addEventListener('change', () => { state.log.kw = kw.value.trim(); A.render(); });
        kw.addEventListener('keydown', (e) => { if (e.key === 'Enter') { state.log.kw = kw.value.trim(); A.render(); } });
        $('#lf-module', root).addEventListener('change', (e) => { state.log.module = e.target.value; A.render(); });
        $('#lf-result', root).addEventListener('change', (e) => { state.log.result = e.target.value; A.render(); });
      }
    };
  }

  const PAGES = {
    dashboard: pageDashboard, subject: pageSubject, route: pageRoute, course: pageCourse,
    question: pageQuestion, interview: pageInterview, student: pageStudent, user: pageUser, role: pageRole, log: pageLog
  };

  function render(parts, root) {
    const key = parts[0] && PAGES[parts[0]] ? parts[0] : 'dashboard';
    const page = PAGES[key]();
    root.innerHTML = shell(key, page.content);
    bindShell(root);
    if (page.mount) page.mount(root);
  }

  YS.Admin = { render, state };
})();
