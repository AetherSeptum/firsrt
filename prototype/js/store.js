/* ============================================================
 * 云枢智学 · 交互原型 - 本地数据仓库（localStorage 持久化）
 * ============================================================ */
(function () {
  const KEY = 'yunshu_proto_v1';
  const VERSION = 1;
  const clone = (o) => JSON.parse(JSON.stringify(o));

  const pad = (n) => String(n).padStart(2, '0');
  function fmtDate(ts, withTime) {
    const d = ts instanceof Date ? ts : new Date(ts);
    const s = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    return withTime ? s + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) : s;
  }
  function nowStr() {
    const d = new Date();
    return fmtDate(d, true) + ':' + pad(d.getSeconds());
  }
  let seq = 0;
  function uid(prefix) {
    seq += 1;
    return prefix + '-' + Date.now().toString(36) + '-' + seq;
  }
  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ---------------- 文本相似度（用于模拟 AI 面试评分） ---------------- */
  function bigrams(text) {
    const clean = String(text || '').replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '').toLowerCase();
    const set = new Set();
    for (let i = 0; i < clean.length - 1; i++) set.add(clean.slice(i, i + 2));
    return set;
  }
  function recallOf(answer, reference) {
    const r = bigrams(reference), a = bigrams(answer);
    if (!r.size) return 0;
    let hit = 0;
    r.forEach((g) => { if (a.has(g)) hit += 1; });
    return hit / r.size;
  }

  function gradeInterviewItem(iq, answer, extraKey) {
    const text = String(answer || '').trim();
    if (!text) return { score: 0, comment: '本题未作答，建议先梳理核心思路，再分点展开作答。', empty: true };
    const lenScore = Math.min(text.length / 110, 1);
    const recall = recallOf(text, iq.reference);
    const jitter = ((hashStr(iq.id + '|' + extraKey + '|' + text) % 1000) / 1000 - 0.5) * 0.6;
    let score = 1.5 + lenScore * 3.4 + recall * 7.0 + jitter;
    score = Math.max(1, Math.min(9.8, Math.round(score * 10) / 10));
    let comment;
    if (score >= 8) comment = '回答要点完整、逻辑清晰，能够结合具体细节展开，整体表现优秀。';
    else if (score >= 6.5) comment = '回答覆盖了主要要点，思路正确；若能补充更具体的实现细节或案例会更有说服力。';
    else if (score >= 5) comment = '抓住了部分核心概念，但回答深度略显不足，建议结合项目经验进一步展开。';
    else comment = '回答与题目要求的匹配度偏低，建议先梳理核心概念，再按“结论—要点—示例”的结构作答。';
    return { score, comment, empty: false };
  }

  function buildInterviewReport(sess) {
    const iqs = YS.seed.interviewQuestions;
    const items = sess.questionIds.map((qid, i) => {
      const iq = iqs.find((x) => x.id === qid) || { question: '（题目已删除）', reference: '', category: '基础概念', difficulty: 'medium', id: qid };
      const g = gradeInterviewItem(iq, sess.answers[i], sess.id);
      return {
        questionId: qid, question: iq.question, reference: iq.reference, category: iq.category,
        difficulty: iq.difficulty, answer: sess.answers[i] || '', score: g.score, comment: g.comment
      };
    });
    const avg = items.reduce((s, it) => s + it.score, 0) / Math.max(items.length, 1);
    const totalScore = Math.round(avg * 10);

    const avgOf = (cats, fallback) => {
      const list = items.filter((it) => cats.includes(it.category));
      if (!list.length) return fallback;
      return (list.reduce((s, it) => s + it.score, 0) / list.length) * 10;
    };
    const overall = avg * 10;
    const jit = (key) => ((hashStr(sess.id + key) % 9) - 4);
    const answeredRatio = items.filter((it) => it.answer.trim()).length / Math.max(items.length, 1);
    const expressBase = items.filter((it) => it.category === '表达沟通').length
      ? avgOf(['表达沟通'], overall) * 0.75 + overall * 0.25
      : overall * 0.86 + 8 * answeredRatio;
    const dims = [
      { key: 'concept', name: '基础概念', desc: '核心概念理解与准确性', score: Math.round(Math.max(30, Math.min(98, avgOf(['基础概念', '场景设计'], overall) + jit('c')))) },
      { key: 'depth', name: '项目深度', desc: '实践经验、方案设计与细节展开', score: Math.round(Math.max(30, Math.min(98, avgOf(['项目深挖', '场景设计'], overall) + jit('d')))) },
      { key: 'express', name: '表达逻辑', desc: '结构条理与表达清晰度', score: Math.round(Math.max(30, Math.min(98, expressBase + jit('e')))) }
    ];

    let summary;
    if (totalScore >= 85) summary = '整体表现优秀，知识基础扎实，回答有细节、有思考，已具备较好的面试竞争力。';
    else if (totalScore >= 70) summary = '整体表现良好，核心知识点掌握较为扎实，部分回答的深度与结构化表达仍有提升空间。';
    else if (totalScore >= 55) summary = '整体表现中等，能够回答部分核心问题，但知识体系与项目表达还需要进一步梳理和练习。';
    else summary = '本次表现还有较大提升空间，建议先巩固阶段核心课程，再通过刷题与再次面试检验提升效果。';

    const sorted = dims.slice().sort((a, b) => a.score - b.score);
    const weakest = sorted[0];
    const advice = [];
    if (weakest.key === 'concept') advice.push('基础概念得分相对偏低：建议回到对应阶段的课程，梳理核心概念卡片，并完成本阶段刷题练习后再来面试。');
    if (weakest.key === 'depth') advice.push('项目深度得分相对偏低：建议整理 1～2 个代表性项目，按“背景—方案—难点—结果”的结构准备，并补充可量化的结果。');
    if (weakest.key === 'express') advice.push('表达逻辑得分相对偏低：作答时先给出结论，再分点展开，结尾做简要总结，可先在草稿区列出关键词再组织语言。');
    const emptyCount = items.filter((it) => !it.answer.trim()).length;
    if (emptyCount) advice.push('本次有 ' + emptyCount + ' 道题未作答，建议遇到不熟悉的题目也先写出思路与关键词，争取部分得分。');
    advice.push('可间隔 1～2 天复盘后再次发起 AI 面试，对比各维度得分变化，检验提升效果。');
    advice.push('AI 评分仅供参考，请结合课程学习与刷题练习综合评估自己的掌握情况。');

    return {
      id: sess.id, directionId: sess.directionId, stageId: sess.stageId,
      date: sess.date || nowStr(), durationSec: sess.durationSec || 0,
      questionIds: sess.questionIds.slice(), answers: sess.answers.slice(),
      items, dimensions: dims, totalScore, summary, advice: advice.slice(0, 4)
    };
  }

  /* ---------------- 初始化 / 读取 ---------------- */
  function buildSeedDB() {
    const seed = clone(YS.seed);
    const learner = seed.learner;
    const seedSess = clone(learner.seedInterview);
    delete learner.seedInterview;
    const report = buildInterviewReport(seedSess);
    learner.interviews = [report];
    // 让种子动态数据与报告得分保持一致
    const act = learner.activities.find((a) => a.id === 'a1');
    if (act) act.text = '完成 AI 面试「AI 全栈开发 · 阶段一」，综合得分 ' + report.totalScore + ' 分';
    const stu = seed.students.find((s) => s.id === 's1');
    if (stu) { stu.interviewCount = 1; stu.avgScore = report.totalScore; }
    return {
      __v: VERSION,
      directions: seed.directions, courses: seed.courses, questions: seed.questions,
      interviewQuestions: seed.interviewQuestions, students: seed.students,
      users: seed.users, roles: seed.roles, permissions: seed.permissions, logs: seed.logs,
      learner,
      session: null,
      ui: {
        practiceSel: { directionId: 'ai-fullstack', stageId: 'ai-s1' },
        interviewSel: { directionId: 'ai-fullstack', stageId: 'ai-s1' },
        mistakeFilter: { directionId: 'all', stageId: 'all', type: 'all' }
      }
    };
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && d.__v === VERSION && d.learner && d.directions) return d;
      }
    } catch (e) { /* 忽略损坏数据 */ }
    return buildSeedDB();
  }

  const db = loadDB();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* 忽略存储失败 */ }
  }
  function reset() {
    const fresh = buildSeedDB();
    Object.keys(db).forEach((k) => delete db[k]);
    Object.assign(db, fresh);
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    save();
  }

  /* ---------------- 查询辅助 ---------------- */
  const findDirection = (id) => db.directions.find((d) => d.id === id);
  function findStage(stageId) {
    for (const d of db.directions) {
      const s = (d.stages || []).find((st) => st.id === stageId);
      if (s) return { direction: d, stage: s };
    }
    return null;
  }
  const findCourse = (id) => db.courses.find((c) => c.id === id);
  const findQuestion = (id) => db.questions.find((q) => q.id === id);
  const findIQ = (id) => db.interviewQuestions.find((q) => q.id === id);
  const findStudent = (id) => db.students.find((s) => s.id === id);
  const findRole = (id) => db.roles.find((r) => r.id === id);
  const findUser = (id) => db.users.find((u) => u.id === id);

  function directionCourses(direction) {
    const out = [];
    (direction.stages || []).forEach((st) => (st.courseIds || []).forEach((cid) => {
      const c = findCourse(cid);
      if (c) out.push(c);
    }));
    return out;
  }
  function activeCount(arr) { return arr.filter((x) => x.status !== 'offline' && x.status !== 'disabled').length; }

  /* ---------------- 通用写入 ---------------- */
  function addActivity(type, text) {
    db.learner.activities.unshift({ id: uid('a'), type, text, time: nowStr().slice(0, 16) });
    if (db.learner.activities.length > 40) db.learner.activities.length = 40;
  }
  function log(module, action, target, result) {
    const s = db.session || {};
    const role = s.role === 'admin' ? (findRole(s.roleId) || {}).name || '管理员' : '学员';
    db.logs.unshift({
      id: uid('l'), time: nowStr().slice(0, 16), userId: s.id || 'anonymous', userName: s.name || '系统',
      roleName: role, module, action, target: target || '-', ip: '127.0.0.1', result: result || '成功'
    });
  }

  /* ---------------- 学习进度 ---------------- */
  function isCompleted(cid) { return db.learner.completed.includes(cid); }
  function isStarted(cid) { return db.learner.started.includes(cid); }
  function startCourse(cid) {
    const c = findCourse(cid);
    if (!c) return;
    if (!isStarted(cid) && !isCompleted(cid)) {
      db.learner.started.push(cid);
      addActivity('start', '开始学习课程《' + c.title + '》');
      save();
    }
  }
  function toggleCourseComplete(cid) {
    const c = findCourse(cid);
    if (!c) return false;
    let done;
    if (isCompleted(cid)) {
      db.learner.completed = db.learner.completed.filter((x) => x !== cid);
      db.learner.started = db.learner.started.filter((x) => x !== cid);
      if (!db.learner.started.includes(cid)) db.learner.started.push(cid);
      delete db.learner.completedAt[cid];
      addActivity('uncomplete', '将课程《' + c.title + '》标记为未完成');
      done = false;
    } else {
      if (!db.learner.started.includes(cid)) db.learner.started.push(cid);
      db.learner.completed.push(cid);
      db.learner.completedAt[cid] = fmtDate(new Date());
      addActivity('complete', '完成课程《' + c.title + '》');
      done = true;
    }
    save();
    return done;
  }
  function directionProgress(direction) {
    const list = directionCourses(direction);
    const done = list.filter((c) => isCompleted(c.id)).length;
    return { total: list.length, done, percent: list.length ? Math.round((done / list.length) * 100) : 0 };
  }
  function stageProgress(stage) {
    const ids = stage.courseIds || [];
    const done = ids.filter((c) => isCompleted(c)).length;
    return { total: ids.length, done, percent: ids.length ? Math.round((done / ids.length) * 100) : 0 };
  }
  function overallProgress() {
    const all = [];
    db.directions.forEach((d) => directionCourses(d).forEach((c) => { if (!all.includes(c.id)) all.push(c.id); }));
    const done = all.filter((c) => isCompleted(c)).length;
    return { total: all.length, done, percent: all.length ? Math.round((done / all.length) * 100) : 0 };
  }
  function currentDirection() {
    // 最近完成课程所在方向；否则默认第一个方向
    const ids = db.learner.completed.concat(db.learner.started);
    for (let i = ids.length - 1; i >= 0; i--) {
      for (const d of db.directions) {
        if (directionCourses(d).some((c) => c.id === ids[i])) return d;
      }
    }
    return db.directions[0];
  }
  function nextCourse(direction) {
    const list = directionCourses(direction);
    return list.find((c) => !isCompleted(c.id)) || list[0];
  }

  /* ---------------- 刷题 ---------------- */
  function stageQuestions(directionId, stageId) {
    return db.questions.filter((q) => q.status !== 'disabled' && q.directionId === directionId && q.stageId === stageId);
  }
  function correctAnswerText(q) {
    if (!q) return '';
    if (q.type === 'multi') return (q.answer || []).map((i) => q.options[i]).join('；');
    if (q.type === 'judge' || q.type === 'single') return q.options[q.answer];
    return q.reference || '';
  }
  function gradeChoice(q, given) {
    let correct = false;
    if (q.type === 'multi') {
      const a = (q.answer || []).slice().sort().join(',');
      const g = (given || []).slice().sort().join(',');
      correct = a === g && g !== '';
    } else {
      correct = given === q.answer;
    }
    return { correct };
  }
  function gradeShort(q, text) {
    const ans = String(text || '').replace(/\s/g, '').toLowerCase();
    const points = q.points || [];
    if (!ans) {
      return { score: 0, hits: points.map(() => false), comment: '未作答，得 0 分。请先写出你对这个问题的理解。', reference: q.reference, correct: false };
    }
    const hits = points.map((p) => {
      const keys = (p.keys || []).map((k) => k.toLowerCase());
      if (!keys.length) return ans.length >= 20;
      const hit = keys.filter((k) => ans.includes(k)).length;
      return hit >= Math.max(1, Math.ceil(keys.length * 0.4));
    });
    const score = points.reduce((s, p, i) => s + (hits[i] ? p.score : 0), 0);
    const hitCount = hits.filter(Boolean).length;
    let comment;
    if (hitCount === points.length && score >= 9) comment = '回答完整，要点覆盖全面，表述清晰，继续保持！';
    else if (hitCount === points.length) comment = '核心要点均已覆盖，表述可以再精炼一些。';
    else if (hitCount > 0) {
      const miss = points.filter((p, i) => !hits[i]).map((p) => p.text);
      comment = '覆盖了 ' + hitCount + ' / ' + points.length + ' 个评分要点，建议补充：' + miss.join('；') + '。';
    } else comment = '暂未命中参考要点，建议重新梳理核心概念后再作答。';
    return { score: Math.max(0, Math.min(10, score)), hits, comment, reference: q.reference, correct: score >= 6 };
  }
  function addMistake(qid) {
    const now = nowStr().slice(0, 16);
    const item = db.learner.mistakes.find((m) => m.questionId === qid);
    if (item) { item.wrongCount += 1; item.lastWrongAt = now; }
    else db.learner.mistakes.unshift({ questionId: qid, wrongCount: 1, addedAt: now, lastWrongAt: now });
    save();
  }
  function removeMistake(qid) { db.learner.mistakes = db.learner.mistakes.filter((m) => m.questionId !== qid); save(); }
  function recordPractice(rec) {
    const item = Object.assign({ id: uid('pr'), date: nowStr().slice(0, 16) }, rec);
    db.learner.practiceRecords.unshift(item);
    const st = findStage(rec.stageId);
    if (st) addActivity('practice', '完成刷题练习「' + st.stage.name + '」，答对 ' + rec.correct + ' / ' + rec.total + ' 题');
    save();
    return item;
  }
  function practiceStats() {
    const recs = db.learner.practiceRecords;
    const total = recs.reduce((s, r) => s + r.total, 0);
    const correct = recs.reduce((s, r) => s + r.correct, 0);
    return { sessions: recs.length, total, correct, accuracy: total ? Math.round((correct / total) * 100) : 0 };
  }
  function interviewStats() {
    const ivs = db.learner.interviews;
    const avg = ivs.length ? Math.round(ivs.reduce((s, x) => s + x.totalScore, 0) / ivs.length) : 0;
    return { count: ivs.length, avg };
  }

  /* ---------------- AI 面试 ---------------- */
  function stageInterviewQuestions(directionId, stageId) {
    return db.interviewQuestions.filter((q) => q.directionId === directionId && q.stageId === stageId);
  }
  function startInterview(directionId, stageId) {
    const st = findStage(stageId);
    if (!st) return null;
    const bank = stageInterviewQuestions(directionId, stageId);
    const count = Math.max(1, parseInt(st.stage.interviewCount, 10) || 5);
    const picked = shuffle(bank).slice(0, Math.min(count, bank.length)).map((q) => q.id);
    if (!picked.length) return null;
    const sess = {
      id: uid('iv'), directionId, stageId, questionIds: picked,
      answers: picked.map(() => ''), current: 0,
      startedAt: Date.now(), date: null, status: 'ongoing'
    };
    db.learner.activeInterview = sess;
    save();
    return sess;
  }
  function finishInterview() {
    const sess = db.learner.activeInterview;
    if (!sess) return null;
    sess.durationSec = Math.max(1, Math.round((Date.now() - sess.startedAt) / 1000));
    const report = buildInterviewReport(sess);
    db.learner.interviews.unshift(report);
    db.learner.activeInterview = null;
    const st = findStage(report.stageId);
    addActivity('interview', '完成 AI 面试「' + (st ? st.direction.name + ' · ' + st.stage.name : '') + '」，综合得分 ' + report.totalScore + ' 分');
    save();
    return report;
  }
  function abandonInterview() { db.learner.activeInterview = null; save(); }

  /* ---------------- 格式化 ---------------- */
  function fmtDuration(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(sec / 60), s = sec % 60;
    if (m >= 60) { const h = Math.floor(m / 60); return h + ' 小时 ' + (m % 60) + ' 分'; }
    return m > 0 ? m + ' 分 ' + s + ' 秒' : s + ' 秒';
  }
  const TYPE_LABEL = { judge: '判断题', single: '单选题', multi: '多选题', short: '简答题' };
  const DIFF_LABEL = { easy: '简单', medium: '中等', hard: '困难' };

  YS.Store = {
    db, save, reset, uid, nowStr, fmtDate, fmtDuration, hashStr, esc,
    findDirection, findStage, findCourse, findQuestion, findIQ, findStudent, findRole, findUser,
    directionCourses, activeCount, addActivity, log,
    isCompleted, isStarted, startCourse, toggleCourseComplete, directionProgress, stageProgress, overallProgress, currentDirection, nextCourse,
    stageQuestions, correctAnswerText, gradeChoice, gradeShort, addMistake, removeMistake, recordPractice, practiceStats, interviewStats,
    stageInterviewQuestions, startInterview, finishInterview, abandonInterview,
    TYPE_LABEL, DIFF_LABEL, buildInterviewReport
  };
})();
