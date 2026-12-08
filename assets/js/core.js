/* Ölçüt — core state, scoring, planning */
(function () {
  'use strict';

  const D = window.NP_DATA;
  const SUBJECTS = D.SUBJECTS;
  const SUBJECT_MAP = Object.fromEntries(SUBJECTS.map((s) => [s.id, s]));
  const FIELDS = D.FIELDS;
  const STORAGE_KEY = 'olcut:v1';
  const LEGACY_KEYS = ['netpusula:v1'];
  const VERSION = 1;

  const TASK_TYPES = {
    learn: { label: 'Konu öğrenimi', short: 'Öğren', icon: 'book' },
    practice: { label: 'Soru çözümü', short: 'Soru', icon: 'target' },
    review: { label: 'Tekrar', short: 'Tekrar', icon: 'rotate' },
    test: { label: 'Deneme + analiz', short: 'Deneme', icon: 'chart' },
    custom: { label: 'Özel görev', short: 'Özel', icon: 'check' }
  };

  const NP = {};
  NP.SUBJECTS = SUBJECTS;
  NP.SUBJECT_MAP = SUBJECT_MAP;
  NP.FIELDS = FIELDS;
  NP.TASK_TYPES = TASK_TYPES;

  /* ---------- utilities ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  NP.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  NP.clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  NP.round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;
  NP.firstName = () => {
    const raw = String((NP.state && NP.state.profile && NP.state.profile.name) || '').trim().split(/\s+/)[0] || 'dostum';
    return raw.charAt(0).toLocaleUpperCase('tr-TR') + raw.slice(1);
  };

  NP.isoOf = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  NP.todayISO = () => NP.isoOf(new Date());
  NP.parseISO = (iso) => {
    const [y, m, d] = String(iso).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
  };
  NP.addDays = (iso, n) => {
    const d = NP.parseISO(iso);
    d.setDate(d.getDate() + n);
    return NP.isoOf(d);
  };
  NP.daysBetween = (fromISO, toISO) => {
    const a = NP.parseISO(fromISO);
    const b = NP.parseISO(toISO);
    return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
  };
  NP.weekStart = (iso) => {
    const d = NP.parseISO(iso);
    const diff = (d.getDay() + 6) % 7; // Monday = 0
    return NP.addDays(iso, -diff);
  };
  NP.weekDates = (startISO) => Array.from({ length: 7 }, (_, i) => NP.addDays(startISO, i));
  NP.weekNumber = (iso) => {
    const d = NP.parseISO(iso);
    const target = new Date(d.valueOf());
    const dayNr = (d.getDay() + 6) % 7;
    target.setDate(target.getDate() - dayNr + 3);
    const firstThursday = new Date(target.getFullYear(), 0, 4);
    const diff = target - firstThursday;
    return 1 + Math.round(diff / (7 * 86400000));
  };
  NP.trDate = (iso, opts = { day: 'numeric', month: 'long' }) => {
    if (!iso) return '—';
    return NP.parseISO(iso).toLocaleDateString('tr-TR', opts);
  };
  NP.trWeekday = (iso, style = 'long') => NP.parseISO(iso).toLocaleDateString('tr-TR', { weekday: style });
  NP.relativeDate = (iso) => {
    if (!iso) return 'hiç';
    const diff = NP.daysBetween(iso, NP.todayISO());
    if (diff <= 0) return 'bugün';
    if (diff === 1) return 'dün';
    if (diff < 7) return `${diff} gün önce`;
    return NP.trDate(iso);
  };
  NP.formatNumber = (n) => Number(n || 0).toLocaleString('tr-TR');
  NP.formatMinutes = (mins) => {
    mins = Math.max(0, Math.round(mins || 0));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (!h) return `${m} dk`;
    if (!m) return `${h} sa`;
    return `${h} sa ${m} dk`;
  };
  NP.defaultExamDate = () => {
    const now = new Date();
    let year = now.getFullYear();
    let target = new Date(year, 5, 19, 12, 0, 0);
    // Keep at least ~30 days ahead; otherwise next year's June 19.
    if (target - now < 30 * 86400000) target = new Date(++year, 5, 19, 12, 0, 0);
    return NP.isoOf(target);
  };

  /* ---------- state ---------- */
  function buildTopics() {
    const topics = {};
    SUBJECTS.forEach((s) => {
      topics[s.id] = {};
      s.topics.forEach((t) => {
        topics[s.id][t] = { level: 0, lastStudied: null, attempts: 0, correct: 0, wrong: 0 };
      });
    });
    return topics;
  }

  function defaultState() {
    return {
      version: VERSION,
      createdAt: new Date().toISOString(),
      onboarded: false,
      profile: {
        name: '',
        field: 'sayisal',
        examDate: NP.defaultExamDate(),
        targetUni: '',
        targetDept: '',
        targetScore: 450,
        obp: 80,
        weeklyHours: 20,
        studyDays: 6,
        level: 'sıfırdan'
      },
      settings: {
        theme: 'dark',
        ai: { provider: 'local', apiKey: '', model: '', baseUrl: '' }
      },
      topics: buildTopics(),
      plan: {},
      tests: [],
      questions: [],
      sessions: [],
      chat: [],
      daily: {},
      badges: [],
      meta: {
        xp: 0,
        streak: 0,
        bestStreak: 0,
        lastActive: null,
        totalTasks: 0,
        lastChatXp: null
      }
    };
  }

  function deepMerge(base, saved) {
    if (Array.isArray(base) || Array.isArray(saved)) return saved !== undefined ? saved : base;
    if (base && typeof base === 'object' && saved && typeof saved === 'object') {
      const out = { ...base };
      Object.keys(saved).forEach((k) => {
        out[k] = k in base ? deepMerge(base[k], saved[k]) : saved[k];
      });
      return out;
    }
    return saved !== undefined ? saved : base;
  }

  function ensureTopicState(state) {
    SUBJECTS.forEach((s) => {
      if (!state.topics[s.id]) state.topics[s.id] = {};
      s.topics.forEach((t) => {
        if (!state.topics[s.id][t]) {
          state.topics[s.id][t] = { level: 0, lastStudied: null, attempts: 0, correct: 0, wrong: 0 };
        }
      });
    });
    return state;
  }

  function load() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      let legacyKey = null;
      if (!raw) {
        for (const key of LEGACY_KEYS) {
          const candidate = localStorage.getItem(key);
          if (candidate) {
            raw = candidate;
            legacyKey = key;
            break;
          }
        }
      }
      if (!raw) return defaultState();
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return defaultState();
      const state = ensureTopicState(deepMerge(defaultState(), saved));
      state.version = VERSION;
      if (legacyKey) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          localStorage.removeItem(legacyKey);
        } catch (migrateErr) {
          // Eski anahtar korunur; sonraki kayıtta yeni anahtara yazılır.
        }
      }
      return state;
    } catch (err) {
      console.warn('Ölçüt: kayıt okunamadı', err);
      return defaultState();
    }
  }

  NP.state = load();
  NP.save = () => {
    try {
      // Keep local storage bounded.
      if (NP.state.chat.length > 80) NP.state.chat = NP.state.chat.slice(-80);
      if (NP.state.questions.length > 1500) NP.state.questions = NP.state.questions.slice(-1500);
      if (NP.state.sessions.length > 800) NP.state.sessions = NP.state.sessions.slice(-800);
      if (NP.state.tests.length > 200) NP.state.tests = NP.state.tests.slice(-200);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(NP.state));
    } catch (err) {
      console.warn('Ölçüt: kayıt yazılamadı', err);
      NP.toast('Tarayıcı depolaması dolu olabilir. Verilerini dışa aktarmayı dene.', 'danger');
    }
  };

  NP.toast = (message, type = 'success') => {
    window.dispatchEvent(new CustomEvent('np:toast', { detail: { message, type } }));
  };
  NP.changed = (reason = '') => {
    window.dispatchEvent(new CustomEvent('np:datachange', { detail: { reason } }));
  };

  /* ---------- domain helpers ---------- */
  NP.getSubject = (id) => SUBJECT_MAP[id] || null;
  NP.getField = (id) => FIELDS[id] || FIELDS.sayisal;
  NP.fieldKey = () => NP.state.profile.field || 'sayisal';
  NP.field = () => NP.getField(NP.fieldKey());
  NP.activeSubjectIds = () => {
    const field = NP.field();
    return SUBJECTS.filter((s) => s.group === 'tyt' || field.tests.includes(s.id)).map((s) => s.id);
  };
  NP.activeSubjects = () => NP.activeSubjectIds().map((id) => SUBJECT_MAP[id]);
  NP.isRelevantSubject = (id) => NP.activeSubjectIds().includes(id);
  NP.topicData = (subjectId, topic) => {
    const subj = NP.state.topics[subjectId];
    return (subj && subj[topic]) || { level: 0, lastStudied: null, attempts: 0, correct: 0, wrong: 0 };
  };
  NP.subjectStats = (subjectId) => {
    const subject = SUBJECT_MAP[subjectId];
    if (!subject) return null;
    let levelSum = 0, started = 0, attempts = 0, correct = 0, wrong = 0;
    subject.topics.forEach((t) => {
      const d = NP.topicData(subjectId, t);
      levelSum += d.level || 0;
      if (d.level > 0) started++;
      attempts += d.attempts || 0;
      correct += d.correct || 0;
      wrong += d.wrong || 0;
    });
    const n = subject.topics.length;
    return {
      subjectId,
      subject,
      topics: n,
      started,
      avgLevel: n ? levelSum / n : 0,
      progress: n ? Math.round((levelSum / (n * 5)) * 100) : 0,
      attempts,
      correct,
      wrong,
      accuracy: correct + wrong > 0 ? correct / (correct + wrong) : null,
      weight: NP.subjectWeights()[subjectId] || 0
    };
  };
  NP.avgMastery = (subjectId) => NP.subjectStats(subjectId).avgLevel;

  NP.subjectWeights = (() => {
    let cacheKey = '';
    let cache = {};
    return () => {
      const field = NP.fieldKey();
      if (cacheKey === field) return cache;
      const w = {};
      D.SCORE.tyt.forEach((group) => {
        const totalQ = group.ids.reduce((a, id) => a + (SUBJECT_MAP[id]?.q || 0), 0) || 1;
        group.ids.forEach((id) => {
          w[id] = (w[id] || 0) + group.weight * 0.4 * ((SUBJECT_MAP[id].q || 0) / totalQ);
        });
      });
      (D.SCORE.ayt[field] || []).forEach((group) => {
        const totalQ = group.ids.reduce((a, id) => a + (SUBJECT_MAP[id]?.q || 0), 0) || 1;
        group.ids.forEach((id) => {
          w[id] = (w[id] || 0) + group.weight * ((SUBJECT_MAP[id].q || 0) / totalQ);
        });
      });
      cache = w;
      cacheKey = field;
      return w;
    };
  })();

  /* ---------- scoring ---------- */
  NP.netOf = (details, subjectId) => {
    const d = details && details[subjectId];
    if (!d) return 0;
    const c = Number(d.correct) || 0;
    const w = Number(d.wrong) || 0;
    return c - w / 4;
  };
  const perf = (ids, details, clamp = true) => {
    const totalQ = ids.reduce((a, id) => a + (SUBJECT_MAP[id]?.q || 0), 0);
    if (!totalQ) return 0;
    const net = ids.reduce((a, id) => a + NP.netOf(details, id), 0);
    const p = net / totalQ;
    return clamp ? NP.clamp(p, 0, 1) : p;
  };
  NP.tytScore = (details) => {
    let p = 0;
    D.SCORE.tyt.forEach((g) => {
      p += g.weight * perf(g.ids, details);
    });
    return NP.round(100 + p * 400, 1);
  };
  NP.aytScore = (details, fieldId = NP.fieldKey()) => {
    const groups = D.SCORE.ayt[fieldId] || [];
    const wSum = groups.reduce((a, g) => a + g.weight, 0) || 1;
    let p = 0;
    groups.forEach((g) => {
      p += g.weight * perf(g.ids, details);
    });
    return NP.round(100 + (p / wSum) * 400, 1);
  };
  NP.compositeScore = (tytScore, aytScore, obp = NP.state.profile.obp) => {
    if (tytScore == null || aytScore == null) return null;
    return NP.round(0.4 * tytScore + 0.6 * aytScore + (Number(obp) || 0) * 0.6, 1);
  };
  NP.detailsNets = (details, fieldId = NP.fieldKey()) => {
    const nets = {};
    NP.activeSubjectIds().forEach((id) => {
      nets[id] = NP.round(NP.netOf(details, id), 2);
    });
    const tests = [...new Set([...SUBJECTS.filter((s) => s.group === 'tyt').map((s) => s.id), ...NP.getField(fieldId).tests])];
    tests.forEach((id) => {
      if (!(id in nets)) nets[id] = NP.round(NP.netOf(details, id), 2);
    });
    return nets;
  };
  NP.testTotals = (type, details, fieldId = NP.fieldKey()) => {
    if (type === 'tyt') {
      const ids = SUBJECTS.filter((s) => s.group === 'tyt').map((s) => s.id);
      return {
        net: NP.round(ids.reduce((a, id) => a + NP.netOf(details, id), 0), 2),
        q: ids.reduce((a, id) => a + (SUBJECT_MAP[id]?.q || 0), 0),
        score: NP.tytScore(details)
      };
    }
    const ids = NP.getField(fieldId).tests;
    return {
      net: NP.round(ids.reduce((a, id) => a + NP.netOf(details, id), 0), 2),
      q: ids.reduce((a, id) => a + (SUBJECT_MAP[id]?.q || 0), 0),
      score: NP.aytScore(details, fieldId)
    };
  };

  NP.latestTest = (type, fieldId = NP.fieldKey()) => {
    const list = NP.state.tests
      .filter((t) => t.type === type && (type === 'tyt' || !t.field || t.field === fieldId))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.createdAt || '').localeCompare(a.createdAt || '')));
    return list[0] || null;
  };
  NP.recentTests = (type, limit = 10, fieldId = NP.fieldKey()) => {
    return NP.state.tests
      .filter((t) => t.type === type && (type === 'tyt' || !t.field || t.field === fieldId))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
      .slice(0, limit)
      .reverse();
  };

  /* ---------- streak / xp / badges ---------- */
  NP.levelInfo = (xp = NP.state.meta.xp) => {
    const per = 250;
    return { level: Math.floor(xp / per) + 1, current: xp % per, per, pct: Math.round(((xp % per) / per) * 100) };
  };
  NP.grantXp = (amount) => {
    NP.state.meta.xp = Math.max(0, Math.round(NP.state.meta.xp + amount));
  };
  NP.touchStreak = () => {
    const today = NP.todayISO();
    const meta = NP.state.meta;
    if (meta.lastActive === today) return;
    if (meta.lastActive && NP.daysBetween(meta.lastActive, today) === 1) {
      meta.streak = (meta.streak || 0) + 1;
    } else {
      meta.streak = 1;
    }
    meta.lastActive = today;
    meta.bestStreak = Math.max(meta.bestStreak || 0, meta.streak);
  };
  NP.evaluateBadges = () => {
    const meta = NP.state.meta;
    const totalQuestions = NP.state.questions.reduce((a, q) => a + (q.correct || 0) + (q.wrong || 0) + (q.blank || 0), 0);
    const totalMinutes = Object.values(NP.state.daily).reduce((a, d) => a + (d.minutes || 0), 0);
    const st = NP.stats(false);
    const conditions = {
      'first-task': (meta.totalTasks || 0) >= 1,
      'streak-3': (meta.streak || 0) >= 3,
      'streak-7': (meta.streak || 0) >= 7,
      'streak-30': (meta.streak || 0) >= 30,
      'q-100': totalQuestions >= 100,
      'q-1000': totalQuestions >= 1000,
      'test-1': NP.state.tests.length >= 1,
      'test-10': NP.state.tests.length >= 10,
      'time-10': totalMinutes >= 600,
      'time-50': totalMinutes >= 3000,
      'task-20': (meta.totalTasks || 0) >= 20,
      'goal-close': st.composite != null && st.targetScore && st.targetScore - st.composite <= 30
    };
    const owned = new Set(NP.state.badges.map((b) => b.id));
    const fresh = [];
    D.BADGES.forEach((badge) => {
      if (!owned.has(badge.id) && conditions[badge.id]) {
        NP.state.badges.push({ id: badge.id, earnedAt: new Date().toISOString() });
        NP.grantXp(25);
        fresh.push(badge);
      }
    });
    return fresh;
  };
  NP.afterActivity = () => {
    const fresh = NP.evaluateBadges();
    NP.save();
    fresh.forEach((b) => NP.toast(`Yeni rozet kazandın: ${b.name} ✦`, 'badge'));
    window.dispatchEvent(new CustomEvent('np:datachange', { detail: { reason: 'progress' } }));
    return fresh;
  };

  /* ---------- profile / settings ---------- */
  NP.updateProfile = (patch) => {
    Object.assign(NP.state.profile, patch);
    NP.state.onboarded = true;
    NP.save();
  };
  NP.updateAi = (patch) => {
    Object.assign(NP.state.settings.ai, patch);
    NP.save();
  };
  NP.setTheme = (theme) => {
    NP.state.settings.theme = theme;
    NP.save();
    document.documentElement.setAttribute('data-theme', theme);
  };

  /* ---------- daily ---------- */
  function daily(dateISO) {
    if (!NP.state.daily[dateISO]) {
      NP.state.daily[dateISO] = { minutes: 0, questions: 0, correct: 0, wrong: 0, tasks: 0 };
    }
    return NP.state.daily[dateISO];
  }
  NP.daily = daily;
  NP.bumpDaily = (dateISO, patch) => {
    const d = daily(dateISO);
    Object.keys(patch).forEach((k) => {
      d[k] = Math.max(0, (d[k] || 0) + patch[k]);
    });
  };

  /* ---------- plan helpers ---------- */
  NP.studyDays = () => NP.clamp(Number(NP.state.profile.studyDays) || 6, 3, 7);
  NP.restDays = () => {
    const count = 7 - NP.studyDays();
    const days = [];
    for (let i = 0; i < count; i++) days.push((7 - i) % 7); // Sunday backwards
    return days;
  };
  NP.isRestDay = (iso) => NP.restDays().includes(NP.parseISO(iso).getDay());
  NP.dailyMinutes = () => {
    const hours = NP.clamp(Number(NP.state.profile.weeklyHours) || 20, 3, 60);
    const days = NP.studyDays();
    return NP.clamp(Math.round(((hours * 60) / days) / 15) * 15, 45, 480);
  };
  NP.getPlan = (iso) => NP.state.plan[iso] || [];
  NP.setPlan = (iso, tasks) => {
    if (tasks && tasks.length) NP.state.plan[iso] = tasks;
    else delete NP.state.plan[iso];
    NP.save();
  };

  function makeTask(dateISO, subjectId, topic, minutes, type) {
    const subject = SUBJECT_MAP[subjectId];
    const normalizedType = type || 'learn';
    let title;
    if (normalizedType === 'test') {
      title = topic;
    } else if (subject) {
      title = `${subject.name}: ${topic}`;
    } else {
      title = topic || 'Özel görev';
    }
    return {
      id: NP.uid(),
      subjectId: subjectId || null,
      topic: topic || '',
      title,
      minutes,
      type: normalizedType,
      done: false,
      doneAt: null,
      source: 'auto',
      createdAt: new Date().toISOString()
    };
  }

  NP.taskTypeInfo = (task) => TASK_TYPES[task.type] || TASK_TYPES.custom;

  function pickTopic(subjectId, usedKeys) {
    const subject = SUBJECT_MAP[subjectId];
    if (!subject) return null;
    const candidates = subject.topics.filter((t) => !usedKeys.has(subjectId + '|' + t));
    if (!candidates.length) return null;
    const data = NP.state.topics[subjectId];
    // First unstarted topic in curriculum order, otherwise weakest / longest-unseen.
    const unstarted = candidates.find((t) => (data[t]?.level || 0) === 0);
    if (unstarted) return unstarted;
    candidates.sort((a, b) => {
      const da = data[a] || { level: 0, lastStudied: null };
      const db = data[b] || { level: 0, lastStudied: null };
      if (da.level !== db.level) return da.level - db.level;
      const la = da.lastStudied || '0000-00-00';
      const lb = db.lastStudied || '0000-00-00';
      return la < lb ? -1 : la > lb ? 1 : 0;
    });
    return candidates[0];
  }

  function typeForLevel(level) {
    if (level >= 4) return 'review';
    if (level >= 2) return 'practice';
    return 'learn';
  }

  NP.generateDay = (dateISO, opts = {}) => {
    if (!NP.state.onboarded) return { created: 0 };
    if (dateISO < NP.todayISO()) return { created: 0 };
    if (NP.isRestDay(dateISO) && !NP.getPlan(dateISO).length) return { created: 0, rest: true };

    let existing = NP.getPlan(dateISO);
    if (existing.length && !opts.force) return { created: 0, skipped: true };
    if (opts.force) {
      existing = existing.filter((t) => t.done || t.source !== 'auto');
    }
    const doneMinutes = existing.reduce((a, t) => a + (t.done ? t.minutes : 0), 0);
    const budget = Math.max(0, NP.dailyMinutes() - doneMinutes);
    if (budget < 25) {
      NP.setPlan(dateISO, existing);
      return { created: 0 };
    }

    const tasks = existing.slice();
    const weights = NP.subjectWeights();
    const subjectIds = NP.activeSubjectIds();
    const usedTopics = new Set(tasks.map((t) => t.subjectId + '|' + t.topic));
    const counts = {};
    tasks.forEach((t) => {
      if (t.subjectId) counts[t.subjectId] = (counts[t.subjectId] || 0) + 1;
    });

    const isTestDay = !NP.isRestDay(dateISO) && dateISO === NP.weekDates(NP.weekStart(dateISO)).filter((d) => !NP.isRestDay(d)).slice(-1)[0];
    const wantsTest = isTestDay && NP.daysLeft() > 25 && Number(NP.state.profile.weeklyHours) >= 8 && !tasks.some((t) => t.type === 'test');
    if (wantsTest) {
      const even = NP.weekNumber(dateISO) % 2 === 0;
      const fieldId = NP.fieldKey();
      const label = fieldId === 'dil' ? 'YDT Denemesi + analiz' : even ? 'TYT Denemesi + analiz' : 'AYT Denemesi + analiz';
      tasks.push(makeTask(dateISO, null, label, 75, 'test'));
      usedTopics.add('test|' + label);
    }

    const regularBudget = Math.max(60, budget - (wantsTest ? 60 : 0));
    const taskCount = NP.clamp(Math.round(regularBudget / 50), 2, 5);

    const baseScore = {};
    subjectIds.forEach((id) => {
      const st = NP.subjectStats(id);
      baseScore[id] = Math.max(0.005, weights[id] || 0) * (1 + 1.25 * (1 - (st?.avgLevel || 0) / 5));
    });

    for (let i = 0; i < taskCount; i++) {
      let best = null;
      let bestScore = -1;
      subjectIds.forEach((id) => {
        const adjusted = baseScore[id] / (1 + (counts[id] || 0) * 0.85);
        if (adjusted > bestScore) {
          bestScore = adjusted;
          best = id;
        }
      });
      if (!best) break;
      const topic = pickTopic(best, usedTopics);
      if (!topic) {
        counts[best] = 99;
        continue;
      }
      counts[best] = (counts[best] || 0) + 1;
      usedTopics.add(best + '|' + topic);
      const level = NP.state.topics[best][topic]?.level || 0;
      const type = typeForLevel(level);
      const minutes = NP.clamp(Math.round((regularBudget / taskCount) / 5) * 5, 25, 90);
      tasks.push(makeTask(dateISO, best, topic, minutes, type));
    }

    // Keep the day within a sane bound.
    const total = tasks.reduce((a, t) => a + t.minutes, 0);
    NP.setPlan(dateISO, tasks);
    return { created: tasks.length - existing.length, total };
  };

  NP.generateWeek = (weekStartISO, opts = {}) => {
    const start = NP.weekStart(weekStartISO);
    const today = NP.todayISO();
    const dates = NP.weekDates(start).filter((d) => d >= today);
    let created = 0;
    let days = 0;
    dates.forEach((d) => {
      if (NP.isRestDay(d)) return;
      const has = NP.getPlan(d).length > 0;
      if (has && !opts.force) return;
      const result = NP.generateDay(d, { force: !!opts.force });
      if (result.created) {
        created += result.created;
        days++;
      }
    });
    if (created) NP.save();
    return { created, days };
  };

  NP.ensureCurrentWeekPlan = () => {
    if (!NP.state.onboarded) return;
    const start = NP.weekStart(NP.todayISO());
    const dates = NP.weekDates(start).filter((d) => d >= NP.todayISO() && !NP.isRestDay(d));
    const planned = dates.filter((d) => NP.getPlan(d).length > 0).length;
    const today = NP.todayISO();
    if (!NP.getPlan(today).length && !NP.isRestDay(today)) {
      NP.generateDay(today);
    }
    if (planned < Math.min(3, dates.length)) {
      NP.generateWeek(start);
    }
  };

  NP.completeTask = (dateISO, taskId, done) => {
    const task = NP.getPlan(dateISO).find((t) => t.id === taskId);
    if (!task || task.done === done) return;
    task.done = done;
    task.doneAt = done ? new Date().toISOString() : null;
    if (done) {
      NP.state.meta.totalTasks = (NP.state.meta.totalTasks || 0) + 1;
      NP.bumpDaily(dateISO, { tasks: 1, minutes: task.minutes });
      if (task.subjectId && task.topic) {
        const td = NP.state.topics[task.subjectId]?.[task.topic];
        if (td) td.lastStudied = dateISO;
      }
      NP.grantXp(20);
      NP.touchStreak();
      NP.toast(`Görev tamamlandı · +20 XP`, 'success');
    } else {
      NP.state.meta.totalTasks = Math.max(0, (NP.state.meta.totalTasks || 0) - 1);
      const day = daily(dateISO);
      day.tasks = Math.max(0, (day.tasks || 0) - 1);
      day.minutes = Math.max(0, (day.minutes || 0) - task.minutes);
      NP.grantXp(-20);
    }
    NP.save();
    NP.afterActivity();
  };

  NP.addPlanTask = (dateISO, data) => {
    const subject = data.subjectId ? SUBJECT_MAP[data.subjectId] : null;
    const task = makeTask(dateISO, data.subjectId || null, data.topic || '', Math.max(5, Number(data.minutes) || 30), data.type || 'custom');
    task.source = 'custom';
    task.title = data.title || (subject ? `${subject.name}: ${data.topic}` : data.topic || 'Özel görev');
    if (!NP.state.plan[dateISO]) NP.state.plan[dateISO] = [];
    NP.state.plan[dateISO].push(task);
    NP.save();
    return task;
  };

  NP.deleteTask = (dateISO, taskId) => {
    const tasks = NP.getPlan(dateISO);
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    if (task.done) {
      NP.state.meta.totalTasks = Math.max(0, (NP.state.meta.totalTasks || 0) - 1);
      const day = daily(dateISO);
      day.tasks = Math.max(0, (day.tasks || 0) - 1);
      day.minutes = Math.max(0, (day.minutes || 0) - task.minutes);
      NP.grantXp(-20);
    }
    NP.setPlan(dateISO, tasks.filter((t) => t.id !== taskId));
  };

  /* ---------- topics ---------- */
  NP.setMastery = (subjectId, topic, level, opts = {}) => {
    const td = NP.state.topics[subjectId]?.[topic];
    if (!td) return;
    const next = NP.clamp(Number(level) || 0, 0, 5);
    if (td.level === next) return;
    td.level = next;
    if (next > 0) td.lastStudied = NP.todayISO();
    if (!opts.silent) {
      NP.grantXp(3);
      NP.touchStreak();
      NP.afterActivity();
    } else {
      NP.save();
    }
  };

  /* ---------- questions / sessions / tests ---------- */
  NP.addQuestions = (entry) => {
    const correct = Math.max(0, Number(entry.correct) || 0);
    const wrong = Math.max(0, Number(entry.wrong) || 0);
    const blank = Math.max(0, Number(entry.blank) || 0);
    if (!NP.getSubject(entry.subjectId) || correct + wrong + blank <= 0) return null;
    const date = entry.date || NP.todayISO();
    const topic = entry.topic || NP.getSubject(entry.subjectId).topics[0];
    const rec = {
      id: NP.uid(), date, subjectId: entry.subjectId, topic, correct, wrong, blank,
      createdAt: new Date().toISOString()
    };
    NP.state.questions.push(rec);
    const td = NP.state.topics[entry.subjectId]?.[topic];
    if (td) {
      td.attempts = (td.attempts || 0) + correct + wrong + blank;
      td.correct = (td.correct || 0) + correct;
      td.wrong = (td.wrong || 0) + wrong;
      if (correct + wrong > 0 && td.lastStudied == null) td.lastStudied = date;
      // Nudge mastery up when the data supports it.
      const answered = (td.correct || 0) + (td.wrong || 0);
      const acc = answered ? (td.correct || 0) / answered : 0;
      if (answered >= 20 && acc >= 0.85 && td.level < 3) td.level = 3;
      if (answered >= 50 && acc >= 0.9 && td.level < 4) td.level = 4;
    }
    NP.bumpDaily(date, { questions: correct + wrong + blank, correct, wrong });
    NP.grantXp(5);
    NP.touchStreak();
    NP.save();
    NP.afterActivity();
    return rec;
  };

  NP.deleteQuestions = (id) => {
    const idx = NP.state.questions.findIndex((q) => q.id === id);
    if (idx < 0) return;
    const q = NP.state.questions[idx];
    NP.state.questions.splice(idx, 1);
    const td = NP.state.topics[q.subjectId]?.[q.topic];
    if (td) {
      td.attempts = Math.max(0, (td.attempts || 0) - (q.correct + q.wrong + q.blank));
      td.correct = Math.max(0, (td.correct || 0) - q.correct);
      td.wrong = Math.max(0, (td.wrong || 0) - q.wrong);
    }
    const day = daily(q.date);
    day.questions = Math.max(0, (day.questions || 0) - (q.correct + q.wrong + q.blank));
    day.correct = Math.max(0, (day.correct || 0) - q.correct);
    day.wrong = Math.max(0, (day.wrong || 0) - q.wrong);
    NP.grantXp(-5);
    NP.save();
    NP.afterActivity();
  };

  NP.addSession = (session) => {
    const minutes = NP.clamp(Number(session.minutes) || 0, 1, 480);
    const rec = {
      id: NP.uid(),
      date: session.date || NP.todayISO(),
      minutes,
      subjectId: session.subjectId || null,
      type: session.type || 'pomodoro',
      createdAt: new Date().toISOString()
    };
    NP.state.sessions.push(rec);
    NP.bumpDaily(rec.date, { minutes });
    NP.grantXp(Math.max(5, Math.round(minutes / 2)));
    NP.touchStreak();
    NP.save();
    NP.afterActivity();
    return rec;
  };

  NP.addTest = (entry) => {
    const type = entry.type === 'ayt' ? 'ayt' : 'tyt';
    const details = entry.details || {};
    const fieldId = NP.fieldKey();
    const totals = NP.testTotals(type, details, fieldId);
    const name = entry.name || (type === 'tyt' ? 'TYT Denemesi' : fieldId === 'dil' ? 'YDT Denemesi' : `${NP.field().name} AYT Denemesi`);
    const rec = {
      id: NP.uid(),
      type,
      name,
      date: entry.date || NP.todayISO(),
      field: type === 'ayt' ? fieldId : null,
      details,
      nets: NP.detailsNets(details, fieldId),
      totalNet: totals.net,
      totalQuestions: totals.q,
      score: totals.score,
      createdAt: new Date().toISOString()
    };
    NP.state.tests.push(rec);
    NP.grantXp(30);
    NP.touchStreak();
    NP.save();
    NP.afterActivity();
    return rec;
  };

  NP.deleteTest = (id) => {
    NP.state.tests = NP.state.tests.filter((t) => t.id !== id);
    NP.grantXp(-30);
    NP.save();
    NP.afterActivity();
  };

  NP.pushChat = (role, content) => {
    NP.state.chat.push({ role, content, ts: new Date().toISOString() });
    if (role === 'user' && NP.state.meta.lastChatXp !== NP.todayISO()) {
      NP.state.meta.lastChatXp = NP.todayISO();
      NP.grantXp(2);
      NP.touchStreak();
    }
    if (role === 'user') NP.evaluateBadges();
    NP.save();
  };
  NP.clearChat = () => {
    NP.state.chat = [];
    NP.save();
  };

  /* ---------- analysis ---------- */
  NP.weakTopics = (limit = 5) => {
    const weights = NP.subjectWeights();
    const items = [];
    NP.activeSubjects().forEach((s) => {
      const topicData = NP.state.topics[s.id] || {};
      s.topics.forEach((topic, idx) => {
        const d = topicData[topic] || { level: 0, attempts: 0, correct: 0, wrong: 0 };
        const answered = (d.correct || 0) + (d.wrong || 0);
        const acc = answered >= 5 ? (d.correct || 0) / answered : null;
        const importance = weights[s.id] || 0;
        let score = importance * (1 - (d.level || 0) / 5);
        if (acc != null) score += importance * (1 - acc) * 1.2;
        if ((d.level || 0) === 0) score += importance * 0.25;
        items.push({
          subjectId: s.id, subject: s, topic, level: d.level || 0,
          attempts: d.attempts || 0, accuracy: acc, weight: importance,
          score, order: idx, lastStudied: d.lastStudied
        });
      });
    });
    items.sort((a, b) => b.score - a.score || a.order - b.order);
    return items.slice(0, limit);
  };

  NP.subjectAccuracyList = () => {
    return NP.activeSubjects()
      .map((s) => NP.subjectStats(s.id))
      .filter((s) => s && s.attempts > 0)
      .sort((a, b) => (a.accuracy ?? 1) - (b.accuracy ?? 1));
  };

  NP.daysLeft = () => {
    const left = NP.daysBetween(NP.todayISO(), NP.state.profile.examDate);
    return Math.max(0, left);
  };

  NP.stats = (allowBadges = true) => {
    const s = NP.state;
    const today = NP.todayISO();
    const daysLeft = NP.daysLeft();
    const tytTest = NP.latestTest('tyt');
    const aytTest = NP.latestTest('ayt');
    const tyt = tytTest ? { net: tytTest.totalNet, score: tytTest.score, date: tytTest.date, test: tytTest } : null;
    const ayt = aytTest ? { net: aytTest.totalNet, score: aytTest.score, date: aytTest.date, test: aytTest } : null;
    const composite = tyt && ayt ? NP.compositeScore(tyt.score, ayt.score) : null;
    const targetScore = Number(s.profile.targetScore) || null;
    const gap = composite != null && targetScore ? NP.round(targetScore - composite, 1) : null;

    const totalQuestions = s.questions.reduce((a, q) => a + q.correct + q.wrong + q.blank, 0);
    const totalCorrect = s.questions.reduce((a, q) => a + q.correct, 0);
    const totalWrong = s.questions.reduce((a, q) => a + q.wrong, 0);
    const totalMinutes = Object.values(s.daily).reduce((a, d) => a + (d.minutes || 0), 0);
    const weekStart = NP.weekStart(today);
    const weekDates = NP.weekDates(weekStart);
    const weekMinutes = weekDates.reduce((a, d) => a + (s.daily[d]?.minutes || 0), 0);
    const weekQuestions = weekDates.reduce((a, d) => a + (s.daily[d]?.questions || 0), 0);
    const last14 = Array.from({ length: 14 }, (_, i) => {
      const d = NP.addDays(today, i - 13);
      return { date: d, minutes: s.daily[d]?.minutes || 0, questions: s.daily[d]?.questions || 0 };
    });

    const weekPlanTasks = weekDates.flatMap((d) => NP.getPlan(d));
    const weekPlanDone = weekPlanTasks.filter((t) => t.done).length;
    const todayTasks = NP.getPlan(today);
    const todayDone = todayTasks.filter((t) => t.done).length;

    const relevantTests = s.tests.filter((t) => t.type === 'tyt' || !t.field || t.field === NP.fieldKey());
    const periodTests = relevantTests.filter((t) => NP.daysBetween(t.date, today) <= 30);
    const periodNets = periodTests.map((t) => t.totalNet);
    const avgNet = periodNets.length ? periodNets.reduce((a, n) => a + n, 0) / periodNets.length : null;

    return {
      daysLeft,
      tyt, ayt, composite, targetScore, gap,
      totalQuestions, totalCorrect, totalWrong,
      accuracy: totalCorrect + totalWrong ? totalCorrect / (totalCorrect + totalWrong) : null,
      totalMinutes,
      weekMinutes, weekQuestions, weekStart, weekDates,
      weekPlanTasks, weekPlanDone,
      todayTasks, todayDone,
      last14,
      streak: s.meta.streak || 0,
      bestStreak: s.meta.bestStreak || 0,
      level: NP.levelInfo(),
      totalTasks: s.meta.totalTasks || 0,
      testCount: relevantTests.length,
      avgNet,
      activeSubjects: NP.activeSubjects(),
      weak: NP.weakTopics(6),
      field: NP.field(),
      profile: s.profile
    };
  };

  NP.weekSummary = (startISO) => {
    const dates = NP.weekDates(startISO);
    const tasks = dates.flatMap((d) => NP.getPlan(d).map((t) => ({ ...t, date: d })));
    const done = tasks.filter((t) => t.done);
    const bySubject = {};
    tasks.forEach((t) => {
      if (!t.subjectId) return;
      bySubject[t.subjectId] = bySubject[t.subjectId] || { planned: 0, done: 0 };
      bySubject[t.subjectId].planned += t.minutes;
      if (t.done) bySubject[t.subjectId].done += t.minutes;
    });
    return {
      tasks, done,
      total: tasks.length,
      doneCount: done.length,
      plannedMinutes: tasks.reduce((a, t) => a + t.minutes, 0),
      doneMinutes: done.reduce((a, t) => a + t.minutes, 0),
      bySubject
    };
  };

  /* ---------- data io ---------- */
  NP.exportData = () => {
    const blob = new Blob([JSON.stringify(NP.state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `olcut-yedek-${NP.todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };
  NP.importData = (jsonText) => {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (err) {
      throw new Error('Geçersiz Ölçüt yedeği.');
    }
    if (!parsed || typeof parsed !== 'object' || !parsed.profile || !parsed.topics) {
      throw new Error('Geçersiz Ölçüt yedeği.');
    }
    const merged = ensureTopicState(deepMerge(defaultState(), parsed));
    merged.onboarded = true;
    NP.state = merged;
    NP.save();
    return true;
  };
  NP.resetData = () => {
    localStorage.removeItem(STORAGE_KEY);
    LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
  };

  window.NP = NP;
})();
