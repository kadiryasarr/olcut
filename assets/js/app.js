/* Ölçüt — app shell, router, actions, modals */
(function () {
  'use strict';

  const NP = window.NP;
  const V = window.NP_VIEWS;
  const UI = window.UI;
  const COACH = window.NP_COACH;
  const D = window.NP_DATA;
  const app = document.getElementById('app');
  const esc = UI.esc;
  const icon = UI.icon;

  const ROUTES = ['bugun', 'plan', 'konular', 'analiz', 'koc', 'ayarlar'];
  const NAV = [
    { id: 'bugun', label: 'Bugün', icon: 'home' },
    { id: 'plan', label: 'Plan', icon: 'calendar' },
    { id: 'konular', label: 'Konular', icon: 'layers' },
    { id: 'analiz', label: 'Analiz', icon: 'chart' },
    { id: 'koc', label: 'Koç', icon: 'sparkles' },
    { id: 'ayarlar', label: 'Ayarlar', icon: 'sliders' }
  ];

  let lastRoute = null;

  const currentRoute = () => {
    const raw = String(location.hash || '').replace(/^#\/?/, '').split('?')[0];
    return ROUTES.includes(raw) ? raw : 'bugun';
  };
  const examLabel = () => (NP.field().id === 'dil' ? 'YDT' : 'AYT');
  const firstName = () => NP.firstName();
  const num = (v, fallback = 0) => {
    const n = Number(String(v == null ? '' : v).replace(',', '.'));
    return Number.isFinite(n) ? n : fallback;
  };
  const int = (v, fallback = 0) => Math.round(num(v, fallback));
  const clampInt = (v, min, max, fallback = min) => NP.clamp(int(v, fallback), min, max);
  const clampNum = (v, min, max, fallback = min) => NP.clamp(num(v, fallback), min, max);
  const netText = (n) => NP.round(n, 2).toLocaleString('tr-TR');

  /* =========================================================
     shell
  ========================================================= */
  function themeIcon() {
    const theme = NP.state.settings.theme || 'dark';
    return icon(theme === 'dark' ? 'sun' : 'moon', 18);
  }

  function navLink(item, mobile = false) {
    return `<a class="${mobile ? 'bottom-link' : 'side-link'}" href="#/${item.id}" data-nav="${item.id}">
      ${icon(item.icon, mobile ? 21 : 19)}
      <span>${item.label}</span>
      ${item.id === 'bugun' && !mobile ? '<em class="nav-badge" data-pending-badge hidden>0</em>' : ''}
    </a>`;
  }

  function shellHTML() {
    return `<div class="app-shell">
      <aside class="sidebar">
        <a class="side-brand" href="#/bugun">
          <span class="logo-mark logo-mark--md">${icon('target', 22)}</span>
          <span class="side-brand-text"><strong>Ölçüt</strong><small>YKS ÇALIŞMA SİSTEMİ</small></span>
        </a>

        <div class="side-profile">
          <span class="avatar avatar--lg" id="side-avatar">N</span>
          <div class="side-profile-main">
            <strong id="side-name">Öğrenci</strong>
            <span id="side-field">Sayısal</span>
          </div>
        </div>

        <div class="side-level">
          <div class="side-level-head">
            <span id="side-level">LV 1</span>
            <span id="side-xp">0 / 250 XP</span>
          </div>
          <div class="bar bar--thin"><span id="side-xp-bar" style="width:0%"></span></div>
        </div>

        <nav class="side-nav" aria-label="Ana menü">
          ${NAV.map((n) => navLink(n)).join('')}
        </nav>

        <div class="side-countdown">
          <span class="kicker">SINAVA KALAN</span>
          <strong><span id="side-days">—</span> gün</strong>
          <span id="side-exam">—</span>
          <div class="countdown-bar"><span id="side-countdown-bar"></span></div>
        </div>

        <div class="side-actions">
          <button class="side-action" data-action="open-timer">${icon('timer', 18)}<span>Pomodoro</span></button>
          <button class="side-action" data-action="toggle-theme"><span class="theme-slot">${themeIcon()}</span><span>Tema</span></button>
        </div>
        <div class="side-note">${icon('shield', 13)} Verilerin cihazında kalır</div>
      </aside>

      <div class="main">
        <header class="topbar">
          <div class="topbar-title">
            <span>ÖLÇÜT</span>
            <div>
              <h1 id="page-title">Bugün</h1>
              <p id="page-sub">Günün özeti ve rotası</p>
            </div>
          </div>
          <div class="topbar-actions">
            <button class="top-chip" data-action="open-timer">${icon('timer', 16)}<span>Pomodoro</span></button>
            <button class="icon-btn" data-action="toggle-theme" aria-label="Temayı değiştir"><span class="theme-slot">${themeIcon()}</span></button>
            <a class="user-chip" href="#/ayarlar" aria-label="Profil ve ayarlar">
              <span class="avatar" id="top-avatar">N</span>
              <span class="user-chip-name" id="top-name">Öğrenci</span>
            </a>
          </div>
        </header>
        <main class="view-root" id="view-root"></main>
      </div>

      <nav class="bottom-nav" aria-label="Mobil menü">
        ${NAV.filter((n) => n.id !== 'ayarlar').map((n) => navLink(n, true)).join('')}
      </nav>
    </div>`;
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function updateShell() {
    const p = NP.state.profile;
    const st = NP.stats(false);
    const name = (p.name || '').trim() || 'Öğrenci';
    const initial = name.charAt(0).toLocaleUpperCase('tr-TR');
    setText('side-name', name);
    setText('top-name', name);
    setText('side-avatar', initial);
    setText('top-avatar', initial);
    setText('side-field', `${NP.field().name} · TYT–${examLabel()}`);
    setText('side-level', `LV ${st.level.level}`);
    setText('side-xp', `${st.level.current} / ${st.level.per} XP`);
    const xpBar = document.getElementById('side-xp-bar');
    if (xpBar) xpBar.style.width = `${st.level.pct}%`;
    setText('side-days', String(st.daysLeft));
    setText('side-exam', NP.trDate(p.examDate, { day: 'numeric', month: 'long', year: 'numeric' }));
    const cbar = document.getElementById('side-countdown-bar');
    if (cbar) cbar.style.width = `${100 - NP.clamp((st.daysLeft / 365) * 100, 0, 100)}%`;

    const route = currentRoute();
    document.querySelectorAll('[data-nav]').forEach((el) => {
      const active = el.dataset.nav === route;
      el.classList.toggle('is-active', active);
      if (active) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
    const pending = st.todayTasks.filter((t) => !t.done).length;
    document.querySelectorAll('[data-pending-badge]').forEach((el) => {
      el.textContent = String(pending);
      el.hidden = pending === 0;
    });
    document.querySelectorAll('.theme-slot').forEach((el) => { el.innerHTML = themeIcon(); });
  }

  function mountShell() {
    app.innerHTML = shellHTML();
    updateShell();
  }

  /* =========================================================
     rendering
  ========================================================= */
  function renderView(opts = {}) {
    const root = document.getElementById('view-root');
    if (!root) return;
    const route = currentRoute();
    const active = document.activeElement;
    let focusSel = null;
    let selStart = null;
    if (active && active.matches) {
      if (active.matches('[data-search-topics]')) {
        focusSel = '[data-search-topics]';
        selStart = active.selectionStart;
      } else if (active.id === 'chat-input') {
        focusSel = '#chat-input';
        selStart = active.selectionStart;
      }
    }
    const scrollY = window.scrollY;
    root.innerHTML = V[route]();
    const meta = V.titles[route] || V.titles.bugun;
    setText('page-title', meta.title);
    setText('page-sub', meta.sub);
    document.title = `${meta.title} · Ölçüt`;
    if (focusSel) {
      const el = document.querySelector(focusSel);
      if (el) {
        el.focus({ preventScroll: true });
        if (selStart != null && typeof el.setSelectionRange === 'function') {
          el.setSelectionRange(selStart, selStart);
        }
      }
    }
    updateShell();
    if (route === 'koc') requestAnimationFrame(scrollChatBottom);
    requestAnimationFrame(() => {
      if (opts.scrollTop) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
      else window.scrollTo(0, scrollY);
    });
  }

  function renderAll(opts = {}) {
    if (!NP.state.onboarded) {
      document.body.classList.add('onboarding-mode');
      app.innerHTML = V.onboarding();
      return;
    }
    document.body.classList.remove('onboarding-mode');
    if (!document.getElementById('view-root')) mountShell();
    const route = currentRoute();
    renderView(opts);
    lastRoute = route;
  }

  function scrollChatBottom() {
    const body = document.getElementById('coach-body');
    if (body) body.scrollTop = body.scrollHeight;
  }

  /* =========================================================
     actions
  ========================================================= */
  async function handleAction(action, el) {
    const ds = el.dataset;
    switch (action) {
      case 'toggle-task': {
        const tasks = NP.getPlan(ds.date);
        const task = tasks.find((t) => t.id === ds.id);
        if (!task) return;
        NP.completeTask(ds.date, ds.id, !task.done);
        break;
      }
      case 'delete-task': {
        const tasks = NP.getPlan(ds.date);
        const task = tasks.find((t) => t.id === ds.id);
        if (!task) return;
        const ok = await UI.confirm({
          title: 'Görevi sil',
          message: `"${task.title}" görevi plandan kaldırılacak.${task.done ? ' Tamamlanan görevin istatistikleri de geri alınır.' : ''}`,
          confirmLabel: 'Görevi sil'
        });
        if (!ok) return;
        NP.deleteTask(ds.date, ds.id);
        UI.toast('Görev silindi.', 'info');
        renderAll({ preserveScroll: true });
        break;
      }
      case 'generate-today': {
        const res = NP.generateDay(NP.todayISO(), { force: false });
        if (res.rest) UI.toast('Bugün dinlenme günün; yeni görev eklenmedi.', 'info');
        else if (res.created) UI.toast(`${res.created} görevlik plan hazır.`, 'success');
        else UI.toast('Bugünün planı zaten hazır.', 'info');
        renderAll({ preserveScroll: true });
        break;
      }
      case 'generate-day': {
        if (ds.date < NP.todayISO()) {
          UI.toast('Geçmiş bir güne otomatik plan oluşturulamaz.', 'info');
          return;
        }
        const res = NP.generateDay(ds.date, { force: true });
        if (res.rest) UI.toast('Bu gün dinlenme günü. İstersen kendi görevini ekleyebilirsin.', 'info');
        else if (res.created) UI.toast(`${res.created} görev eklendi.`, 'success');
        else UI.toast('Plan güncellendi.', 'success');
        renderAll({ preserveScroll: true });
        break;
      }
      case 'generate-week': {
        if (ds.start < NP.weekStart(NP.todayISO())) {
          UI.toast('Geçmiş hafta planlanamaz.', 'info');
          return;
        }
        const res = NP.generateWeek(ds.start, { force: true });
        if (res.created) UI.toast(`${res.days} gün için ${res.created} görev oluşturuldu.`, 'success');
        else UI.toast('Bu hafta için oluşturulacak yeni görev yok.', 'info');
        renderAll({ preserveScroll: true });
        break;
      }
      case 'week-prev':
        V.state.planWeekStart = NP.addDays(V.state.planWeekStart, -7);
        V.state.planDate = V.state.planWeekStart;
        renderAll({ preserveScroll: true });
        break;
      case 'week-next':
        V.state.planWeekStart = NP.addDays(V.state.planWeekStart, 7);
        V.state.planDate = V.state.planWeekStart;
        renderAll({ preserveScroll: true });
        break;
      case 'week-current':
        V.state.planWeekStart = NP.weekStart(NP.todayISO());
        V.state.planDate = NP.todayISO();
        renderAll({ preserveScroll: true });
        break;
      case 'pick-day':
        V.state.planDate = ds.date;
        renderAll({ preserveScroll: true });
        break;
      case 'set-mastery':
        NP.setMastery(ds.subject, ds.topic, Number(ds.level));
        break;
      case 'toggle-subject':
        V.state.expanded[ds.subject] = !V.state.expanded[ds.subject];
        renderAll({ preserveScroll: true });
        break;
      case 'topic-track':
        V.state.topicTrack = ds.track;
        renderAll({ preserveScroll: true });
        break;
      case 'clear-topic-search':
        V.state.topicSearch = '';
        renderAll({ preserveScroll: true });
        break;
      case 'toggle-weak-topics':
        V.state.topicWeakOnly = !V.state.topicWeakOnly;
        renderAll({ preserveScroll: true });
        break;
      case 'clear-topic-filters':
        V.state.topicSearch = '';
        V.state.topicWeakOnly = false;
        renderAll({ preserveScroll: true });
        break;
      case 'analysis-tab':
        V.state.analysisTab = ds.tab;
        renderAll({ preserveScroll: true });
        break;
      case 'quick-ask':
        if (V.state.typing) {
          UI.toast('Koç şu an yanıt yazıyor; bir saniye.', 'info');
          return;
        }
        startChat(ds.prompt || 'Bugün ne çalışmalıyım?');
        break;
      case 'open-timer':
        openTimer();
        break;
      case 'open-question':
        openQuestionModal(ds.subject, ds.topic);
        break;
      case 'open-task':
        openTaskModal(ds.date);
        break;
      case 'open-test':
        openTestEntry(ds.type || 'tyt');
        break;
      case 'open-test-picker':
        openTestPicker();
        break;
      case 'delete-test': {
        const test = NP.state.tests.find((t) => t.id === ds.id);
        if (!test) return;
        const ok = await UI.confirm({
          title: 'Denemeyi sil',
          message: `${test.name} (${NP.trDate(test.date)}) kaydı silinecek. Bu işlem geri alınamaz.`,
          confirmLabel: 'Denemeyi sil'
        });
        if (!ok) return;
        NP.deleteTest(ds.id);
        UI.toast('Deneme silindi.', 'info');
        break;
      }
      case 'delete-question': {
        const q = NP.state.questions.find((x) => x.id === ds.id);
        if (!q) return;
        const ok = await UI.confirm({
          title: 'Soru kaydını sil',
          message: `${q.topic} için girilen soru kaydı silinecek. Konu istatistikleri de güncellenir.`,
          confirmLabel: 'Kaydı sil'
        });
        if (!ok) return;
        NP.deleteQuestions(ds.id);
        UI.toast('Soru kaydı silindi.', 'info');
        break;
      }
      case 'clear-chat': {
        const ok = await UI.confirm({
          title: 'Sohbeti temizle',
          message: 'Koçla olan tüm sohbet geçmişin silinecek. Plan ve analiz verilerin korunur.',
          confirmLabel: 'Sohbeti temizle'
        });
        if (!ok) return;
        NP.clearChat();
        V.state.typing = false;
        UI.toast('Sohbet temizlendi.', 'info');
        renderAll({ preserveScroll: true });
        break;
      }
      case 'set-theme':
        NP.setTheme(ds.theme === 'light' ? 'light' : 'dark');
        renderAll({ preserveScroll: true });
        break;
      case 'toggle-theme':
        NP.setTheme(NP.state.settings.theme === 'dark' ? 'light' : 'dark');
        renderAll({ preserveScroll: true });
        break;
      case 'export-data':
        NP.exportData();
        UI.toast('Yedek dosyası indirildi.', 'success');
        break;
      case 'import-data':
        openImportDialog();
        break;
      case 'reset-data': {
        const ok = await UI.confirm({
          title: 'Tüm verileri sıfırla',
          message: 'Profilin, planların, denemelerin, soru kayıtların ve sohbetin kalıcı olarak silinecek. Önce yedek almanı öneririz.',
          confirmLabel: 'Evet, her şeyi sıfırla'
        });
        if (!ok) return;
        NP.resetData();
        location.hash = '';
        location.reload();
        break;
      }
      case 'toggle-key': {
        const input = document.querySelector('[data-form="ai"] input[name="apiKey"]');
        if (!input) return;
        input.type = input.type === 'password' ? 'text' : 'password';
        el.innerHTML = icon(input.type === 'password' ? 'eye' : 'lock', 16);
        break;
      }
      case 'test-ai':
        await testAiConnection(el);
        break;
      case 'go-ayarlar':
        location.hash = '#/ayarlar';
        break;
      case 'ob-next':
        onboardingNext();
        break;
      case 'ob-back':
        onboardingBack();
        break;
      default:
        break;
    }
  }

  /* =========================================================
     coach chat
  ========================================================= */
  async function startChat(text) {
    const clean = String(text || '').trim();
    if (!clean || V.state.typing) return;
    if (currentRoute() !== 'koc') location.hash = '#/koc';
    NP.pushChat('user', clean);
    V.state.typing = true;
    renderAll({ preserveScroll: true });
    const res = await COACH.ask(clean);
    V.state.typing = false;
    renderAll({ preserveScroll: true });
    if (res && res.error) {
      UI.toast('Yapay zekâya ulaşılamadı; yerel koç yanıtladı.', 'info');
    }
  }

  /* =========================================================
     forms
  ========================================================= */
  function readOnboardingForm(form) {
    const fd = new FormData(form);
    const fieldId = String(fd.get('field') || 'sayisal');
    const targetDefault = (D.FIELDS[fieldId] && D.FIELDS[fieldId].targetDefault) || 450;
    const examDate = /^\d{4}-\d{2}-\d{2}$/.test(String(fd.get('examDate') || ''))
      ? String(fd.get('examDate'))
      : NP.defaultExamDate();
    return {
      name: String(fd.get('name') || '').trim(),
      field: D.FIELDS[fieldId] ? fieldId : 'sayisal',
      level: String(fd.get('level') || 'sıfırdan'),
      targetUni: String(fd.get('targetUni') || '').trim(),
      targetDept: String(fd.get('targetDept') || '').trim(),
      targetScore: clampInt(fd.get('targetScore'), 100, 560, targetDefault),
      obp: NP.round(clampNum(fd.get('obp'), 50, 100, 80), 1),
      examDate,
      weeklyHours: clampInt(fd.get('weeklyHours'), 3, 60, 20),
      studyDays: clampInt(fd.get('studyDays'), 3, 7, 6)
    };
  }

  function onboardingNext() {
    const form = document.querySelector('[data-form="onboarding"]');
    if (!form) return;
    const data = readOnboardingForm(form);
    if (!data.name) {
      UI.toast('Devam etmek için adını yaz.', 'danger');
      const nameInput = form.querySelector('[name="name"]');
      if (nameInput) nameInput.focus();
      return;
    }
    Object.assign(NP.state.profile, data);
    NP.save();
    V.state.onboardingStep = 2;
    renderAll({ scrollTop: true });
    requestAnimationFrame(() => {
      const input = document.querySelector('.ob-step.is-active input[name="targetUni"]');
      if (input) input.focus();
    });
  }

  function onboardingBack() {
    const form = document.querySelector('[data-form="onboarding"]');
    if (form) {
      const data = readOnboardingForm(form);
      Object.assign(NP.state.profile, data);
      NP.save();
    }
    V.state.onboardingStep = 1;
    renderAll({ scrollTop: true });
  }

  function completeOnboarding(form) {
    const data = readOnboardingForm(form);
    if (!data.name) {
      UI.toast('Devam etmek için adını yaz.', 'danger');
      V.state.onboardingStep = 1;
      renderAll();
      return;
    }
    Object.assign(NP.state.profile, data);
    NP.state.onboarded = true;
    V.state.onboardingStep = 1;
    NP.save();
    NP.ensureCurrentWeekPlan();
    NP.save();
    if (location.hash === '#/bugun') renderAll({ scrollTop: true });
    else location.hash = '#/bugun';
    UI.toast(`Hoş geldin ${firstName()}! İlk planın hazır.`, 'success');
    if (!NP.state.badges.length) {
      setTimeout(() => UI.toast('İpucu: Bugün ekranından günlük planını ve koç önerilerini görebilirsin.', 'info'), 1600);
    }
  }

  function readProfileForm(form) {
    const fd = new FormData(form);
    return {
      name: String(fd.get('name') || '').trim(),
      field: D.FIELDS[String(fd.get('field'))] ? String(fd.get('field')) : 'sayisal',
      targetUni: String(fd.get('targetUni') || '').trim(),
      targetDept: String(fd.get('targetDept') || '').trim(),
      targetScore: clampInt(fd.get('targetScore'), 100, 560, 450),
      obp: NP.round(clampNum(fd.get('obp'), 50, 100, 80), 1),
      examDate: /^\d{4}-\d{2}-\d{2}$/.test(String(fd.get('examDate') || '')) ? String(fd.get('examDate')) : NP.defaultExamDate(),
      weeklyHours: clampInt(fd.get('weeklyHours'), 3, 60, 20),
      studyDays: clampInt(fd.get('studyDays'), 3, 7, 6)
    };
  }

  function readAiForm(form) {
    const fd = new FormData(form);
    return {
      provider: String(fd.get('provider') || 'local'),
      apiKey: String(fd.get('apiKey') || '').trim(),
      model: String(fd.get('model') || '').trim(),
      baseUrl: String(fd.get('baseUrl') || '').trim()
    };
  }

  function syncProviderUI() {
    const form = document.querySelector('[data-form="ai"]');
    if (!form) return;
    const select = form.querySelector('[data-ai-provider]');
    if (!select) return;
    const provider = select.value;
    const preset = D.API_PRESETS[provider];
    const fields = document.getElementById('ai-fields');
    const hint = document.getElementById('provider-hint');
    const model = form.querySelector('[name="model"]');
    const base = form.querySelector('[name="baseUrl"]');
    if (fields) fields.classList.toggle('is-hidden', provider === 'local');
    if (hint) {
      hint.innerHTML = `${icon('info', 14)} <span>${esc(provider === 'local'
        ? 'Yerel koç; verilerine ve kurallara dayanarak çalışır, API anahtarı gerektirmez.'
        : (preset && preset.hint) || '')}</span>`;
    }
    if (provider !== 'local' && preset) {
      if (model) model.value = preset.model || '';
      if (base) base.value = preset.baseUrl || '';
    }
  }

  async function testAiConnection(btn) {
    const form = document.querySelector('[data-form="ai"]');
    if (!form) return;
    const cfg = readAiForm(form);
    NP.updateAi(cfg);
    const status = document.getElementById('ai-status');
    if (status) {
      status.className = 'ai-test-status is-loading';
      status.textContent = 'Bağlantı test ediliyor…';
    }
    if (btn) btn.disabled = true;
    const res = await COACH.testConnection();
    if (status) {
      status.className = `ai-test-status ${res.ok ? 'is-ok' : 'is-error'}`;
      status.innerHTML = `${icon(res.ok ? 'check-circle' : 'alert', 14)} ${esc(res.message)}`;
    }
    UI.toast(res.message, res.ok ? 'success' : 'danger');
    if (btn) btn.disabled = false;
  }

  function openImportDialog() {
    const input = document.getElementById('import-file');
    if (!input) return;
    input.value = '';
    input.onchange = async () => {
      const file = input.files && input.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const ok = await UI.confirm({
          title: 'Yedeği yükle',
          message: `"${file.name}" dosyasındaki veriler mevcut verilerin yerine geçecek. Devam etmek istiyor musun?`,
          confirmLabel: 'Yedeği yükle',
          danger: false
        });
        if (!ok) return;
        NP.importData(text);
        NP.setTheme(NP.state.settings.theme === 'light' ? 'light' : 'dark');
        V.state.planWeekStart = NP.weekStart(NP.todayISO());
        V.state.planDate = NP.todayISO();
        V.state.analysisTab = 'tests';
        V.state.topicTrack = 'tyt';
        V.state.topicSearch = '';
        V.state.topicWeakOnly = false;
        V.state.expanded = {};
        V.state.onboardingStep = 1;
        if (location.hash === '#/bugun') renderAll({ scrollTop: true });
        else location.hash = '#/bugun';
        UI.toast('Yedek başarıyla yüklendi.', 'success');
      } catch (err) {
        UI.toast(`Yedek yüklenemedi: ${err.message || err}`, 'danger');
      }
    };
    input.click();
  }

  async function handleSubmit(event) {
    const form = event.target.closest('[data-form]');
    if (!form) return;
    const kind = form.dataset.form;
    event.preventDefault();

    if (kind === 'chat') {
      const field = form.querySelector('textarea[name="message"]');
      const text = field ? field.value : '';
      if (!String(text).trim() || V.state.typing) return;
      form.reset();
      if (field) field.style.height = 'auto';
      startChat(text);
      return;
    }

    if (kind === 'onboarding') {
      completeOnboarding(form);
      return;
    }

    if (kind === 'profile') {
      const data = readProfileForm(form);
      if (!data.name) {
        UI.toast('Adın boş olamaz.', 'danger');
        return;
      }
      const fieldChanged = data.field !== NP.state.profile.field;
      NP.updateProfile(data);
      if (fieldChanged) {
        V.state.topicTrack = 'tyt';
        V.state.expanded = {};
      }
      UI.toast('Profil güncellendi.', 'success');
      renderAll({ preserveScroll: true });
      return;
    }

    if (kind === 'ai') {
      const cfg = readAiForm(form);
      if (cfg.provider !== 'local' && cfg.provider !== 'ollama' && !cfg.apiKey) {
        UI.toast('Bu sağlayıcı için API anahtarı gerekli.', 'danger');
        return;
      }
      NP.updateAi(cfg);
      UI.toast(cfg.provider === 'local' ? 'Yerel koç aktif.' : 'Koç bağlantı ayarları kaydedildi.', 'success');
      renderAll({ preserveScroll: true });
      return;
    }

    if (kind === 'task') {
      submitTaskForm(form);
      return;
    }
    if (kind === 'question') {
      submitQuestionForm(form);
      return;
    }
    if (kind === 'test') {
      submitTestForm(form);
    }
  }

  /* =========================================================
     modals — task & question
  ========================================================= */
  function subjectOptionsMarkup(selected, includeEmpty = false) {
    const list = NP.activeSubjects();
    const groups = { tyt: [], ayt: [] };
    list.forEach((s) => {
      if (s.group === 'tyt') groups.tyt.push(s);
      else groups.ayt.push(s);
    });
    let html = includeEmpty ? `<option value="">Ders seçme (opsiyonel)</option>` : '';
    if (groups.tyt.length) {
      html += `<optgroup label="TYT">${groups.tyt.map((s) => `<option value="${s.id}" ${s.id === selected ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</optgroup>`;
    }
    if (groups.ayt.length) {
      html += `<optgroup label="${examLabel()}">${groups.ayt.map((s) => `<option value="${s.id}" ${s.id === selected ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</optgroup>`;
    }
    return html;
  }

  function topicOptionsMarkup(subjectId, selected) {
    const subject = NP.getSubject(subjectId);
    if (!subject) return '';
    return subject.topics.map((t) => `<option value="${esc(t)}" ${t === selected ? 'selected' : ''}>${esc(t)}</option>`).join('');
  }

  function openTaskModal(date) {
    const targetDate = date || NP.todayISO();
    const name = firstName();
    UI.openModal({
      title: 'Görev ekle',
      subtitle: 'Planına kendi görevini ekle',
      size: 'md',
      body: `<form id="np-task-form" data-form="task" class="form-grid">
        <label class="field field--full"><span>Görev adı <small>(opsiyonel)</small></span>
          <input name="title" maxlength="110" placeholder="Örn. TYT Matematik 30 soru" autofocus>
        </label>
        <label class="field"><span>Tarih</span><input type="date" name="date" value="${esc(targetDate)}" required></label>
        <label class="field"><span>Süre (dakika)</span><input type="number" name="minutes" value="40" min="5" max="240" step="5" required></label>
        <label class="field"><span>Ders <small>(opsiyonel)</small></span>
          <select name="subjectId" data-task-subject>${subjectOptionsMarkup('', true)}</select>
        </label>
        <label class="field"><span>Konu</span>
          <input name="topic" list="np-task-topics" maxlength="110" placeholder="Ders seçersen konu önerileri gelir" autocomplete="off">
          <datalist id="np-task-topics"></datalist>
        </label>
        <label class="field field--full"><span>Tür</span>
          <select name="type">
            <option value="custom">Özel görev</option>
            <option value="learn">Konu öğrenimi</option>
            <option value="practice">Soru çözümü</option>
            <option value="review">Tekrar</option>
            <option value="test">Deneme</option>
          </select>
        </label>
        <p class="field--full form-note">${icon('info', 14)} Görev tamamlandığında süre günlük istatistiğine işlenir.</p>
      </form>`,
      footer: `<button class="btn btn--ghost" data-modal-close>Vazgeç</button>
        <button class="btn btn--primary" type="submit" form="np-task-form">${icon('plus', 16)} Görevi ekle</button>`
    });
  }

  function submitTaskForm(form) {
    const fd = new FormData(form);
    const date = String(fd.get('date') || '');
    const minutes = clampInt(fd.get('minutes'), 5, 240, 40);
    const subjectId = String(fd.get('subjectId') || '');
    let topic = String(fd.get('topic') || '').trim();
    const title = String(fd.get('title') || '').trim();
    const type = String(fd.get('type') || 'custom');
    if (!date) {
      UI.toast('Bir tarih seç.', 'danger');
      return;
    }
    if (!subjectId && !title) {
      UI.toast('Görev adı yaz veya bir ders seç.', 'danger');
      return;
    }
    const subject = subjectId ? NP.getSubject(subjectId) : null;
    if (subject && !topic) topic = subject.topics[0];
    NP.addPlanTask(date, {
      subjectId: subject ? subject.id : null,
      topic,
      title,
      minutes,
      type
    });
    UI.closeModal();
    V.state.planWeekStart = NP.weekStart(date);
    V.state.planDate = date;
    UI.toast('Görev plana eklendi.', 'success');
    if (date !== NP.todayISO() && currentRoute() !== 'plan') location.hash = '#/plan';
    else renderAll({ preserveScroll: true });
  }

  function openQuestionModal(subjectId, topic) {
    const active = NP.activeSubjects();
    const valid = subjectId && NP.getSubject(subjectId) && NP.isRelevantSubject(subjectId);
    const sid = valid ? subjectId : (active[0] && active[0].id) || 'tyt-turkce';
    const subject = NP.getSubject(sid);
    const selectedTopic = topic && subject.topics.includes(topic) ? topic : subject.topics[0];
    UI.openModal({
      title: 'Soru kaydı ekle',
      subtitle: 'Doğru, yanlış ve boş sayılarını gir',
      size: 'md',
      body: `<form id="np-question-form" data-form="question" class="form-grid">
        <label class="field"><span>Tarih</span><input type="date" name="date" value="${NP.todayISO()}" required></label>
        <label class="field"><span>Ders</span>
          <select name="subjectId" data-question-subject>${subjectOptionsMarkup(sid)}</select>
        </label>
        <label class="field field--full"><span>Konu</span>
          <select name="topic">${topicOptionsMarkup(sid, selectedTopic)}</select>
        </label>
        <label class="field"><span>Doğru</span><input type="number" name="correct" min="0" max="500" inputmode="numeric" placeholder="0"></label>
        <label class="field"><span>Yanlış</span><input type="number" name="wrong" min="0" max="500" inputmode="numeric" placeholder="0"></label>
        <label class="field field--full"><span>Boş</span><input type="number" name="blank" min="0" max="500" inputmode="numeric" placeholder="0">
          <small class="field-hint">Boşları da yazarsan toplam soru doğru sayılır. Net = doğru − yanlış / 4.</small>
        </label>
        <p class="field--full form-note">${icon('sparkles', 14)} Soru kaydı konu ustalığını ve koç önerilerini besler.</p>
      </form>`,
      footer: `<button class="btn btn--ghost" data-modal-close>Vazgeç</button>
        <button class="btn btn--primary" type="submit" form="np-question-form">${icon('plus', 16)} Kaydet</button>`
    });
  }

  function refreshQuestionTopics(form) {
    const subjectId = form.querySelector('[data-question-subject]').value;
    const topicSelect = form.querySelector('[name="topic"]');
    if (topicSelect) topicSelect.innerHTML = topicOptionsMarkup(subjectId);
  }

  function submitQuestionForm(form) {
    const fd = new FormData(form);
    const subjectId = String(fd.get('subjectId') || '');
    const topic = String(fd.get('topic') || '');
    const correct = Math.max(0, int(fd.get('correct')));
    const wrong = Math.max(0, int(fd.get('wrong')));
    const blank = Math.max(0, int(fd.get('blank')));
    const date = String(fd.get('date') || NP.todayISO());
    if (!subjectId || !NP.getSubject(subjectId)) {
      UI.toast('Bir ders seç.', 'danger');
      return;
    }
    if (correct + wrong + blank <= 0) {
      UI.toast('En az bir soru sayısı gir.', 'danger');
      return;
    }
    const rec = NP.addQuestions({ subjectId, topic, correct, wrong, blank, date });
    if (!rec) {
      UI.toast('Kayıt eklenemedi; bilgileri kontrol et.', 'danger');
      return;
    }
    UI.closeModal();
    V.state.analysisTab = 'questions';
    UI.toast('Soru kaydı eklendi · +5 XP', 'success');
    renderAll({ preserveScroll: true });
  }

  /* =========================================================
     modals — tests
  ========================================================= */
  function testSubjects(type) {
    if (type === 'tyt') return NP.SUBJECTS.filter((s) => s.group === 'tyt');
    return NP.field().tests.map((id) => NP.getSubject(id)).filter(Boolean);
  }

  function openTestPicker() {
    UI.openModal({
      title: 'Deneme ekle',
      subtitle: 'Hangi sınavın denemesini kaydediyorsun?',
      size: 'md',
      body: `<div class="test-picker">
        <button class="picker-card" data-pick-test="tyt">
          <span class="picker-icon" style="--tint:var(--primary)">${icon('book', 22)}</span>
          <strong>TYT Denemesi</strong>
          <span>120 soru · 165 dakika</span>
          <small>Türkçe, sosyal, matematik ve fen</small>
        </button>
        <button class="picker-card" data-pick-test="ayt">
          <span class="picker-icon" style="--tint:var(--accent)">${icon('target', 22)}</span>
          <strong>${examLabel()} Denemesi</strong>
          <span>${testSubjects('ayt').reduce((a, s) => a + s.q, 0)} soru · 180 dakika</span>
          <small>${esc(NP.field().name)} alanı testleri</small>
        </button>
      </div>`,
      onMount: (root) => {
        root.querySelectorAll('[data-pick-test]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const type = btn.dataset.pickTest;
            UI.closeModal();
            openTestEntry(type);
          });
        });
      }
    });
  }

  function openTestEntry(type) {
    const testType = type === 'ayt' ? 'ayt' : 'tyt';
    const subjects = testSubjects(testType);
    const label = testType === 'tyt' ? 'TYT' : examLabel();
    const namePlaceholder = testType === 'tyt' ? 'Örn. TYT Genel Deneme 3' : `Örn. ${NP.field().name} AYT Denemesi 2`;
    UI.openModal({
      title: `${label} denemesi ekle`,
      subtitle: 'Doğru, yanlış ve boşları ders bazında gir; netler otomatik hesaplansın.',
      size: 'lg',
      body: `<form id="np-test-form" data-form="test" data-test-type="${testType}">
        <div class="test-form-head">
          <label class="field"><span>Tarih</span><input type="date" name="date" value="${NP.todayISO()}" required></label>
          <label class="field"><span>Deneme adı <small>(opsiyonel)</small></span><input name="name" maxlength="80" placeholder="${esc(namePlaceholder)}"></label>
        </div>
        <div class="test-entry-grid">
          ${subjects.map((s) => `<div class="test-entry-row" data-subject-row="${s.id}">
            <div class="ter-name">
              ${UI.subjectBadge(s.id, 'sm')}
              <div><strong>${esc(s.name.replace('TYT ', '').replace('AYT ', ''))}</strong><span>${s.q} soru</span></div>
            </div>
            <div class="entry-inputs">
              <label><span>D</span><input type="number" name="c_${s.id}" min="0" max="${s.q}" inputmode="numeric" placeholder="0"></label>
              <label><span>Y</span><input type="number" name="w_${s.id}" min="0" max="${s.q}" inputmode="numeric" placeholder="0"></label>
              <label><span>B</span><input type="number" name="b_${s.id}" min="0" max="${s.q}" inputmode="numeric" placeholder="0"></label>
              <span class="ter-net" data-row-net>0 net</span>
            </div>
          </div>`).join('')}
        </div>
        <div class="test-summary">
          <div><span>Toplam net</span><strong data-test-total-net>0,00</strong></div>
          <div><span>Tahmini puan</span><strong data-test-score>—</strong></div>
          <p data-test-note>${icon('info', 13)} Net = doğru − yanlış / 4. Puan tahmini yaklaşıktır.</p>
        </div>
      </form>`,
      footer: `<button class="btn btn--ghost" data-modal-close>Vazgeç</button>
        <button class="btn btn--primary" type="submit" form="np-test-form" data-test-submit>${icon('check', 16)} Denemeyi kaydet</button>`,
      onMount: (root) => {
        const form = root.querySelector('[data-form="test"]');
        if (form) updateTestSummary(form);
      }
    });
  }

  function readTestDetails(form) {
    const type = form.dataset.testType === 'ayt' ? 'ayt' : 'tyt';
    const fd = new FormData(form);
    const details = {};
    let invalid = false;
    let answered = 0;
    testSubjects(type).forEach((s) => {
      const c = Math.max(0, int(fd.get(`c_${s.id}`)));
      const w = Math.max(0, int(fd.get(`w_${s.id}`)));
      const b = Math.max(0, int(fd.get(`b_${s.id}`)));
      if (c + w + b > s.q) invalid = true;
      answered += c + w + b;
      details[s.id] = { correct: c, wrong: w, blank: b };
    });
    return { type, details, invalid, answered };
  }

  function updateTestSummary(form) {
    const { type, details, invalid } = readTestDetails(form);
    testSubjects(type).forEach((s) => {
      const row = form.querySelector(`[data-subject-row="${s.id}"]`);
      if (!row) return;
      const d = details[s.id];
      const net = d.correct - d.wrong / 4;
      const over = d.correct + d.wrong + d.blank > s.q;
      row.classList.toggle('is-invalid', over);
      const netEl = row.querySelector('[data-row-net]');
      if (netEl) netEl.textContent = `${netText(net)} net`;
    });
    const totals = NP.testTotals(type, details);
    const totalEl = form.querySelector('[data-test-total-net]');
    const scoreEl = form.querySelector('[data-test-score]');
    const note = form.querySelector('[data-test-note]');
    const submit = document.querySelector('[data-test-submit]');
    if (totalEl) totalEl.textContent = netText(totals.net);
    if (scoreEl) scoreEl.textContent = Math.round(totals.score).toString();
    if (note) {
      note.classList.toggle('is-error', invalid);
      note.innerHTML = invalid
        ? `${icon('alert', 13)} Bir dersin doğru + yanlış + boş toplamı soru sayısını aşamaz.`
        : `${icon('info', 13)} Net = doğru − yanlış / 4. Puan tahmini yaklaşıktır.`;
    }
    if (submit) submit.disabled = invalid;
  }

  function submitTestForm(form) {
    const { type, details, invalid, answered } = readTestDetails(form);
    if (invalid) {
      UI.toast('Doğru + yanlış + boş toplamı soru sayısını aşamaz.', 'danger');
      return;
    }
    const fd = new FormData(form);
    const date = String(fd.get('date') || NP.todayISO());
    const name = String(fd.get('name') || '').trim();
    if (!date) {
      UI.toast('Deneme tarihini seç.', 'danger');
      return;
    }
    NP.addTest({ type, details, date, name });
    UI.closeModal();
    V.state.analysisTab = 'tests';
    UI.toast(answered === 0 ? 'Deneme 0 net olarak kaydedildi.' : 'Deneme kaydedildi · +30 XP', 'success');
    renderAll({ preserveScroll: true });
  }

  /* =========================================================
     pomodoro
  ========================================================= */
  function pageTitle() {
    return `${(V.titles[currentRoute()] || V.titles.bugun).title} · Ölçüt`;
  }

  function playChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(1174, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
      osc.start();
      osc.stop(ctx.currentTime + 0.85);
      setTimeout(() => ctx.close(), 1200);
    } catch (err) { /* ses desteklenmiyorsa sessiz devam */ }
  }

  function openTimer() {
    const MODES = {
      focus: { min: 25, label: 'Odak' },
      short: { min: 5, label: 'Kısa mola' },
      deep: { min: 50, label: 'Derin odak' }
    };
    let mode = 'focus';
    let total = MODES[mode].min * 60;
    let remaining = total;
    let running = false;
    let finished = false;
    let tick = null;
    let doneTimeout = null;
    let rootEl = null;

    const subjects = NP.activeSubjects();

    UI.openModal({
      title: 'Pomodoro',
      subtitle: 'Tek işe odaklan; süre bitince mola ver.',
      size: 'sm',
      body: `<div class="timer-modal">
        <div class="timer-modes">
          <button type="button" class="is-active" data-timer-mode="focus">Odak · 25</button>
          <button type="button" data-timer-mode="short">Mola · 5</button>
          <button type="button" data-timer-mode="deep">Derin · 50</button>
        </div>
        <div class="timer-visual">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle class="timer-track" cx="60" cy="60" r="54"></circle>
            <circle class="timer-progress" cx="60" cy="60" r="54" data-timer-progress></circle>
          </svg>
          <div class="timer-time" data-timer-time>25:00</div>
          <span class="timer-state" data-timer-state>Hazır</span>
        </div>
        <label class="field"><span>Ders <small>(opsiyonel)</small></span>
          <select data-timer-subject>
            <option value="">Ders seçme</option>
            ${subjects.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}
          </select>
        </label>
        <div class="timer-controls">
          <button type="button" class="btn btn--primary" data-timer-start>${icon('play', 17)}<span data-timer-start-label>Başlat</span></button>
          <button type="button" class="btn btn--ghost" data-timer-reset>${icon('rotate', 16)} Sıfırla</button>
        </div>
        <p class="timer-note">${icon('info', 13)} Tamamlanan odak seansları otomatik olarak çalışma kaydına eklenir.</p>
      </div>`,
      onMount: (root) => {
        rootEl = root;
        const progress = root.querySelector('[data-timer-progress]');
        const timeEl = root.querySelector('[data-timer-time]');
        const stateEl = root.querySelector('[data-timer-state]');
        const startBtn = root.querySelector('[data-timer-start]');
        const startLabel = root.querySelector('[data-timer-start-label]');
        const subjectSelect = root.querySelector('[data-timer-subject]');
        const C = 2 * Math.PI * 54;
        if (progress) {
          progress.style.strokeDasharray = String(C);
          progress.style.strokeDashoffset = '0';
        }

        const clockText = () => `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;

        const update = () => {
          if (!rootEl) return;
          if (timeEl) timeEl.textContent = clockText();
          if (progress) {
            const pct = total ? remaining / total : 0;
            progress.style.strokeDashoffset = String(C * (1 - pct));
            progress.style.stroke = mode === 'short' ? 'var(--accent)' : 'var(--primary)';
          }
          if (stateEl) {
            stateEl.textContent = finished ? 'Tamamlandı ✓' : running ? `${MODES[mode].label} sürüyor` : remaining === total ? 'Hazır' : 'Duraklatıldı';
            stateEl.classList.toggle('is-running', running);
          }
          if (startBtn && startLabel) {
            startBtn.innerHTML = `${icon(running ? 'pause' : 'play', 17)}<span data-timer-start-label>${running ? 'Duraklat' : finished ? 'Yeniden başlat' : remaining === total ? 'Başlat' : 'Devam et'}</span>`;
          }
          if (running) document.title = `${clockText()} · ${MODES[mode].label} — Ölçüt`;
          else if (!finished) document.title = pageTitle();
        };

        const stopTick = () => {
          if (tick) clearInterval(tick);
          tick = null;
        };

        const finish = () => {
          stopTick();
          running = false;
          finished = true;
          const doneMode = mode;
          const minutes = MODES[doneMode].min;
          remaining = total;
          playChime();
          if (doneMode === 'focus' || doneMode === 'deep') {
            const subjectId = subjectSelect && subjectSelect.value ? subjectSelect.value : null;
            NP.addSession({ minutes, subjectId, type: 'pomodoro' });
            UI.toast(`${minutes} dakikalık odak tamamlandı ve kaydedildi.`, 'success');
          } else {
            UI.toast('Mola bitti. Hazırsan yeni bir odak seansı başlat.', 'info');
          }
          update();
          if (doneTimeout) clearTimeout(doneTimeout);
          doneTimeout = setTimeout(() => {
            finished = false;
            update();
          }, 1800);
        };

        const startPause = () => {
          if (running) {
            stopTick();
            running = false;
            update();
            return;
          }
          if (finished) {
            finished = false;
            if (doneTimeout) clearTimeout(doneTimeout);
          }
          running = true;
          update();
          tick = setInterval(() => {
            remaining = Math.max(0, remaining - 1);
            update();
            if (remaining <= 0) finish();
          }, 1000);
        };

        root.querySelector('[data-timer-start]')?.addEventListener('click', startPause);
        root.querySelector('[data-timer-reset]')?.addEventListener('click', () => {
          stopTick();
          running = false;
          finished = false;
          if (doneTimeout) clearTimeout(doneTimeout);
          remaining = total;
          update();
        });
        root.querySelectorAll('[data-timer-mode]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (running) {
              UI.toast('Modu değiştirmek için önce seansı duraklat.', 'info');
              return;
            }
            mode = btn.dataset.timerMode === 'short' || btn.dataset.timerMode === 'deep' ? btn.dataset.timerMode : 'focus';
            total = MODES[mode].min * 60;
            remaining = total;
            finished = false;
            if (doneTimeout) clearTimeout(doneTimeout);
            root.querySelectorAll('[data-timer-mode]').forEach((b) => b.classList.toggle('is-active', b.dataset.timerMode === mode));
            update();
          });
        });
        update();
      },
      onClose: () => {
        if (tick) clearInterval(tick);
        if (doneTimeout) clearTimeout(doneTimeout);
        rootEl = null;
        document.title = pageTitle();
      }
    });
  }

  /* =========================================================
     global events & boot
  ========================================================= */
  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el) return;
    if (el.tagName === 'A' && !el.getAttribute('href')) event.preventDefault();
    handleAction(el.dataset.action, el);
  });

  document.addEventListener('submit', handleSubmit);

  document.addEventListener('input', (event) => {
    const target = event.target;
    if (target.matches('[data-search-topics]')) {
      V.state.topicSearch = target.value;
      renderView({ preserveScroll: true });
      return;
    }
    if (target.id === 'chat-input') {
      target.style.height = 'auto';
      target.style.height = `${Math.min(target.scrollHeight, 132)}px`;
      return;
    }
    const testForm = target.closest('[data-form="test"]');
    if (testForm) updateTestSummary(testForm);
  });

  document.addEventListener('change', (event) => {
    const target = event.target;
    if (target.matches('[data-ai-provider]')) {
      syncProviderUI();
      return;
    }
    if (target.matches('[data-question-subject]')) {
      const form = target.closest('[data-form="question"]');
      if (form) refreshQuestionTopics(form);
      return;
    }
    if (target.matches('[data-task-subject]')) {
      const form = target.closest('[data-form="task"]');
      if (!form) return;
      const subject = NP.getSubject(target.value);
      const input = form.querySelector('[name="topic"]');
      const list = form.querySelector('#np-task-topics');
      if (list) list.innerHTML = subject ? subject.topics.map((t) => `<option value="${esc(t)}"></option>`).join('') : '';
      if (input) input.placeholder = subject ? `${subject.name} konusu (opsiyonel)` : 'Ders seçersen konu önerileri gelir';
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.target.id === 'chat-input') {
      const form = event.target.closest('form');
      if (form) {
        event.preventDefault();
        form.requestSubmit();
      }
    }
  });

  window.addEventListener('np:toast', (event) => {
    const detail = event.detail || {};
    UI.toast(detail.message || '', detail.type || 'success');
  });

  window.addEventListener('np:datachange', () => {
    if (!NP.state.onboarded) return;
    renderAll({ preserveScroll: true });
  });

  window.addEventListener('hashchange', () => {
    if (!NP.state.onboarded) {
      renderAll();
      return;
    }
    const route = currentRoute();
    const changed = route !== lastRoute;
    renderAll({ scrollTop: changed });
    lastRoute = route;
  });

  /* ----- boot ----- */
  NP.setTheme(NP.state.settings.theme === 'light' ? 'light' : 'dark');
  if (!location.hash || !ROUTES.some((r) => location.hash === `#/${r}`)) {
    history.replaceState(null, '', '#/bugun');
  }
  if (NP.state.onboarded) {
    NP.ensureCurrentWeekPlan();
    NP.save();
    mountShell();
  }
  renderAll();
})();
