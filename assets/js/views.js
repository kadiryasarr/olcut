/* Ölçüt — views */
(function () {
  'use strict';

  const NP = window.NP;
  const UI = window.UI;
  const D = window.NP_DATA;

  const V = { state: {} };
  window.NP_VIEWS = V;

  V.state = {
    planWeekStart: NP.weekStart(NP.todayISO()),
    planDate: NP.todayISO(),
    analysisTab: 'tests',
    topicTrack: 'tyt',
    topicSearch: '',
    topicWeakOnly: false,
    expanded: {},
    onboardingStep: 1,
    typing: false,
    chatPending: null
  };

  const esc = UI.esc;
  const icon = UI.icon;
  const firstName = () => NP.firstName();
  const field = () => NP.field();
  const examLabel = () => (field().id === 'dil' ? 'YDT' : 'AYT');

  function logoMark(size = 'md', withMark = true) {
    return `<span class="logo-mark logo-mark--${size}">${withMark ? icon('target', size === 'sm' ? 18 : size === 'lg' ? 30 : 22) : ''}</span>`;
  }

  function fullDate() {
    return new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
  function greeting() {
    const h = new Date().getHours();
    if (h < 6) return 'İyi geceler';
    if (h < 12) return 'Günaydın';
    if (h < 18) return 'İyi günler';
    return 'İyi akşamlar';
  }
  function shortDate(iso) {
    return NP.trDate(iso, { day: 'numeric', month: 'short' });
  }
  function dayNum(iso) {
    return NP.parseISO(iso).getDate();
  }
  function netStr(n) {
    if (n == null) return '—';
    return NP.round(n, 2).toLocaleString('tr-TR');
  }
  function pctLabel(v) {
    return v == null ? '—' : `%${Math.round(v * 100)}`;
  }
  function pctColor(v) {
    if (v == null) return 'var(--muted)';
    if (v < 0.6) return 'var(--danger)';
    if (v < 0.8) return 'var(--amber)';
    return 'var(--accent)';
  }
  function scoreColor(score) {
    if (score == null) return 'var(--muted)';
    if (score >= 450) return 'var(--accent)';
    if (score >= 300) return 'var(--primary)';
    return 'var(--amber)';
  }
  function badgeNeutral(iconName = 'chart') {
    return `<span class="subject-badge subject-badge--md subject-badge--neutral">${icon(iconName, 13)}</span>`;
  }

  function options(values, selected, labels = null) {
    return values.map((v, i) => `<option value="${esc(v)}" ${String(v) === String(selected) ? 'selected' : ''}>${esc(labels ? labels[i] : v)}</option>`).join('');
  }
  function subjectOptions(selected, group = 'all') {
    const list = group === 'all' ? NP.activeSubjects() : NP.activeSubjects().filter((s) => s.group === group);
    const groups = { tyt: [], ayt: [] };
    list.forEach((s) => {
      if (s.group === 'ydt') groups.ayt.push(s);
      else groups[s.group].push(s);
    });
    let html = '';
    if (groups.tyt.length) {
      html += '<optgroup label="TYT">' + groups.tyt.map((s) => `<option value="${s.id}" ${s.id === selected ? 'selected' : ''}>${esc(s.name)}</option>`).join('') + '</optgroup>';
    }
    if (groups.ayt.length) {
      html += `<optgroup label="${examLabel()}">` + groups.ayt.map((s) => `<option value="${s.id}" ${s.id === selected ? 'selected' : ''}>${esc(s.name)}</option>`).join('') + '</optgroup>';
    }
    return html;
  }
  function topicOptions(subjectId, selected) {
    const subject = NP.getSubject(subjectId);
    if (!subject) return '';
    return subject.topics.map((t) => `<option value="${esc(t)}" ${t === selected ? 'selected' : ''}>${esc(t)}</option>`).join('');
  }

  /* ---------- shared pieces ---------- */
  function taskRow(task, date, opts = {}) {
    const subject = task.subjectId ? NP.getSubject(task.subjectId) : null;
    const type = NP.taskTypeInfo(task);
    const badge = subject ? UI.subjectBadge(subject.id) : badgeNeutral();
    return `<div class="task ${task.done ? 'is-done' : ''}">
      <button class="task-check ${task.done ? 'is-checked' : ''}" data-action="toggle-task" data-date="${esc(date)}" data-id="${esc(task.id)}" aria-label="${task.done ? 'Geri al' : 'Tamamla'}: ${esc(task.title)}" aria-pressed="${task.done}">
        ${task.done ? icon('check', 14) : ''}
      </button>
      <div class="task-body">
        <div class="task-title">${esc(task.title)}</div>
        <div class="task-meta">
          ${badge}
          <span>${esc(type.label)}</span>
          <span class="dot-sep">·</span>
          <span>${task.minutes} dk</span>
          ${task.source === 'custom' ? '<span class="task-tag">özel</span>' : ''}
        </div>
      </div>
      ${opts.deletable ? `<button class="icon-btn icon-btn--ghost task-del" data-action="delete-task" data-date="${esc(date)}" data-id="${esc(task.id)}" aria-label="Görevi sil">${icon('trash', 16)}</button>` : ''}
    </div>`;
  }

  function planCard(st, compact) {
    const tasks = compact ? st.todayTasks.slice(0, 5) : st.todayTasks;
    const pending = st.todayTasks.filter((t) => !t.done);
    const remaining = pending.reduce((a, t) => a + t.minutes, 0);
    let body;
    if (!tasks.length) {
      body = UI.empty({
        icon: NP.isRestDay(NP.todayISO()) ? 'coffee' : 'calendar',
        title: NP.isRestDay(NP.todayISO()) ? 'Bugün dinlenme günü' : 'Bugünün planı hazır değil',
        text: NP.isRestDay(NP.todayISO()) ? 'Zihnini dinlendir; yarın için yeni bir plan seni bekliyor.' : 'Ders ağırlıklarına ve zayıf konularına göre birkaç saniyede plan oluşturabilirsin.',
        action: NP.isRestDay(NP.todayISO()) ? '' : `<button class="btn btn--primary btn--sm" data-action="generate-today">${icon('sparkles', 16)} Planımı oluştur</button>`
      });
    } else {
      body = `<div class="task-list">${tasks.map((t) => taskRow(t, NP.todayISO())).join('')}</div>`;
    }
    return `<article class="card plan-card">
      <div class="card-head">
        <div>
          <span class="kicker">BUGÜNÜN PLANI</span>
          <h3>Bugünün rotası</h3>
        </div>
        <div class="plan-head-right">
          ${st.todayTasks.length ? `<span class="muted small">${st.todayDone}/${st.todayTasks.length} tamam</span>` : ''}
          <a class="icon-btn icon-btn--ghost" href="#/plan" aria-label="Planı aç" title="Planı aç">${icon('arrow-up-right', 18)}</a>
        </div>
      </div>
      ${st.todayTasks.length ? `<div class="plan-progress">
        ${UI.bar(st.todayTasks.length ? (st.todayDone / st.todayTasks.length) * 100 : 0)}
        <span>${remaining ? `${remaining} dk kaldı` : 'hepsi tamam'}</span>
      </div>` : ''}
      ${body}
      ${compact && st.todayTasks.length > 5 ? `<a class="card-foot-link" href="#/plan">Tüm görevleri gör ${icon('chevron-right', 14)}</a>` : ''}
    </article>`;
  }

  /* ---------- TODAY ---------- */
  V.today = () => {
    const st = NP.stats();
    const insight = window.NP_COACH.insight();
    const planPending = st.todayTasks.filter((t) => !t.done);
    let heroLine = 'Bugün rotanı netleştirelim.';
    let heroText = 'Küçük ve net bir adım, günün geri kalanını değiştirir.';
    if (!st.tyt && !st.ayt) {
      heroLine = 'Önce ölçelim, sonra rota çizelim.';
      heroText = 'İlk denemeni ekle; koçun netlerini yorumlasın ve planını gerçek verine göre kursun.';
    } else if (planPending.length) {
      heroText = `${planPending.length} görev ve yaklaşık ${planPending.reduce((a, t) => a + t.minutes, 0)} dakika seni bekliyor. İlk adımı atmak için yeterli.`;
    } else if (st.todayTasks.length) {
      heroLine = 'Bugünü sen kazandın.';
      heroText = 'Planın tamam. İstersen hafif bir tekrar yap, sonra hak ettiğin molayı ver.';
    }
    const targetScore = st.targetScore || 500;
    const goalPct = st.composite != null ? NP.clamp((st.composite / targetScore) * 100, 0, 100) : 0;
    const quotes = D.QUOTES;
    const quote = quotes[(NP.parseISO(NP.todayISO()).getDate() + NP.parseISO(NP.todayISO()).getMonth()) % quotes.length];

    return `
    <div class="view-enter">
      <div class="top-grid">
        <section class="hero">
          <div class="hero-glow"></div>
          <div class="hero-copy">
            <div class="hero-eyebrow"><span class="live-dot"></span>${esc(fullDate())} · ${esc(field().name)}</div>
            <h1>${esc(greeting())}, ${esc(firstName())}.<br><span class="text-gradient">${esc(heroLine)}</span></h1>
            <p>${esc(heroText)}</p>
            <div class="hero-actions">
              <button class="btn btn--primary" data-action="quick-ask" data-prompt="Bugün ne çalışmalıyım?">${icon('sparkles', 17)} Koça sor</button>
              <button class="btn btn--glass" data-action="open-timer">${icon('timer', 17)} Pomodoro</button>
            </div>
            <div class="hero-quote">${icon('message', 14)} <span>${esc(quote)}</span></div>
          </div>
          <div class="hero-count">
            <div class="hero-count-num">${st.daysLeft}<span>gün</span></div>
            <div class="hero-count-label">${esc(NP.trDate(NP.state.profile.examDate, { day: 'numeric', month: 'long', year: 'numeric' }))}</div>
            <div class="hero-count-sub">${esc(field().name)} hedefine kalan</div>
            <div class="hero-count-bar">${UI.bar(100 - NP.clamp((st.daysLeft / 365) * 100, 0, 100))}</div>
          </div>
        </section>

        <aside class="card goal-card">
          <div class="card-head">
            <div>
              <span class="kicker">HEDEFİN</span>
              <h3>${esc(NP.state.profile.targetDept || 'Hedefini belirle')}</h3>
            </div>
            <a class="icon-btn icon-btn--ghost" href="#/ayarlar" aria-label="Hedefi düzenle">${icon('edit', 16)}</a>
          </div>
          <p class="goal-uni">${esc(NP.state.profile.targetUni || 'Hayalindeki üniversiteyi ekle')}</p>
          <div class="goal-score">
            <strong style="color:${scoreColor(st.composite)}">${st.composite != null ? Math.round(st.composite) : '—'}</strong>
            <span>/ ${st.targetScore || '—'} puan</span>
          </div>
          ${UI.bar(goalPct)}
          <div class="goal-gap">
            ${st.composite == null
              ? `<span class="muted">Tahmin için TYT + ${examLabel()} denemesi ekle</span><a href="#/analiz" class="mini-link">Ekle →</a>`
              : st.gap > 0
                ? `<span>Hedefe <strong>${Math.round(st.gap)} puan</strong> kaldı</span><a href="#/analiz" class="mini-link">Analiz →</a>`
                : `<span class="text-accent">Hedefin üzerindesin — istikrarı koru</span><a href="#/analiz" class="mini-link">Analiz →</a>`}
          </div>
          <div class="goal-rings">
            <div>${UI.ring(st.tyt ? Math.round(st.tyt.score / 5) : 0, { size: 52, stroke: 5, color: 'var(--primary)', label: st.tyt ? Math.round(st.tyt.score) : '—' })}<small>TYT</small></div>
            <div>${UI.ring(st.ayt ? Math.round(st.ayt.score / 5) : 0, { size: 52, stroke: 5, color: 'var(--accent)', label: st.ayt ? Math.round(st.ayt.score) : '—' })}<small>${examLabel()}</small></div>
          </div>
        </aside>
      </div>

      <div class="stat-grid">
        <article class="stat-card">
          <div class="stat-icon" style="--tint:var(--primary)">${icon('calendar', 19)}</div>
          <div class="stat-body">
            <span class="stat-label">Bugünün planı</span>
            <strong>${st.todayTasks.length ? `${st.todayDone}<small>/${st.todayTasks.length}</small>` : '—'}</strong>
            <span class="stat-sub">${st.todayTasks.length ? (planPending.length ? `${planPending.reduce((a, t) => a + t.minutes, 0)} dk kaldı` : 'tamamlandı') : 'henüz oluşmadı'}</span>
          </div>
          <div class="stat-ring">${UI.ring(st.todayTasks.length ? (st.todayDone / st.todayTasks.length) * 100 : 0, { size: 44, stroke: 4, label: st.todayTasks.length ? `%${Math.round((st.todayDone / st.todayTasks.length) * 100)}` : '' })}</div>
        </article>
        <article class="stat-card">
          <div class="stat-icon" style="--tint:var(--amber)">${icon('flame', 19)}</div>
          <div class="stat-body">
            <span class="stat-label">Günlük seri</span>
            <strong>${st.streak}<small> gün</small></strong>
            <span class="stat-sub">En iyi: ${st.bestStreak} gün</span>
          </div>
          <div class="streak-dots">${Array.from({ length: 7 }, (_, i) => `<span class="${i < Math.min(7, st.streak) ? 'on' : ''}"></span>`).join('')}</div>
        </article>
        <article class="stat-card">
          <div class="stat-icon" style="--tint:var(--primary)">${icon('book', 19)}</div>
          <div class="stat-body">
            <span class="stat-label">Son TYT</span>
            <strong>${st.tyt ? netStr(st.tyt.net) : '—'}<small> net</small></strong>
            <span class="stat-sub">${st.tyt ? `Tahmini ${Math.round(st.tyt.score)} puan · ${shortDate(st.tyt.date)}` : 'Henüz deneme yok'}</span>
          </div>
        </article>
        <article class="stat-card">
          <div class="stat-icon" style="--tint:var(--accent)">${icon('target', 19)}</div>
          <div class="stat-body">
            <span class="stat-label">Son ${examLabel()}</span>
            <strong>${st.ayt ? netStr(st.ayt.net) : '—'}<small> net</small></strong>
            <span class="stat-sub">${st.ayt ? `Tahmini ${Math.round(st.ayt.score)} puan · ${shortDate(st.ayt.date)}` : 'Henüz deneme yok'}</span>
          </div>
        </article>
      </div>

      <div class="dashboard-grid">
        <div class="dash-main">
          ${planCard(st, true)}
          <article class="card activity-card">
            <div class="card-head">
              <div>
                <span class="kicker">RİTMİN</span>
                <h3>Son 14 gün</h3>
              </div>
              <div class="activity-total"><strong>${NP.formatMinutes(st.weekMinutes)}</strong><span>bu hafta</span></div>
            </div>
            ${UI.weeklyBars(st.last14)}
            <div class="activity-foot">
              <span>${icon('zap', 14)} Bu hafta ${NP.formatNumber(st.weekQuestions)} soru</span>
              <span>${icon('clock', 14)} Bugün ${NP.formatMinutes(NP.daily(NP.todayISO()).minutes)}</span>
              <a href="#/analiz" class="mini-link">Detaylı analiz →</a>
            </div>
          </article>
        </div>

        <aside class="dash-side">
          <article class="card coach-note">
            <div class="coach-note-head">
              <span class="coach-orb">${icon('sparkles', 18)}</span>
              <div class="coach-note-id">
                <strong>Ölçüt Koçu</strong>
                <span><i class="online-dot"></i>${esc(window.NP_COACH.providerLabel())}</span>
              </div>
              <span class="coach-note-tag">AI</span>
            </div>
            <h3>${esc(insight.title)}</h3>
            <p>${esc(insight.text)}</p>
            <div class="coach-note-actions">
              <button class="btn btn--soft btn--sm" data-action="quick-ask" data-prompt="${esc(insight.prompt)}">${icon('message', 15)} Detaylı konuş</button>
              <a class="mini-link" href="#/koc">Sohbet →</a>
            </div>
          </article>

          <article class="card achievements-card">
            <div class="card-head">
              <div>
                <span class="kicker">SEVİYE ${st.level.level}</span>
                <h3>Başarımlar</h3>
              </div>
              <span class="muted small">${NP.state.badges.length}/${D.BADGES.length}</span>
            </div>
            <div class="level-row">
              <span class="level-chip">LV ${st.level.level}</span>
              ${UI.bar(st.level.pct)}
              <span class="muted small">${st.level.current}/${st.level.per} XP</span>
            </div>
            <div class="badge-grid">
              ${D.BADGES.map((b) => {
                const earned = NP.state.badges.some((x) => x.id === b.id);
                return `<span class="badge ${earned ? 'is-earned' : ''}" title="${esc(b.name)} — ${esc(b.desc)}">${icon(earned ? b.icon : 'lock', 16)}</span>`;
              }).join('')}
            </div>
            <div class="quick-actions">
              <button data-action="open-question">${icon('plus', 16)} Soru</button>
              <button data-action="open-test-picker">${icon('chart', 16)} Deneme</button>
              <button data-action="open-task">${icon('calendar', 16)} Görev</button>
            </div>
          </article>
        </aside>
      </div>
    </div>`;
  };

  /* ---------- PLAN ---------- */
  V.plan = () => {
    const weekStart = V.state.planWeekStart;
    const dates = NP.weekDates(weekStart);
    const currentWeekStart = NP.weekStart(NP.todayISO());
    const selected = dates.includes(V.state.planDate) ? V.state.planDate : dates[0];
    const tasks = NP.getPlan(selected);
    const done = tasks.filter((t) => t.done).length;
    const totalMin = tasks.reduce((a, t) => a + t.minutes, 0);
    const summary = NP.weekSummary(weekStart);
    const isPast = dates[0] < currentWeekStart;
    const endLabel = NP.parseISO(dates[6]).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    const startLabel = NP.parseISO(dates[0]).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
    const weekLabel = dates[0].slice(0, 4) === dates[6].slice(0, 4) ? `${startLabel} – ${endLabel}` : `${startLabel}, ${dates[0].slice(0, 4)} – ${endLabel}`;
    const bySubject = Object.entries(summary.bySubject)
      .map(([sid, v]) => ({ subject: NP.getSubject(sid), ...v }))
      .filter((x) => x.subject)
      .sort((a, b) => b.planned - a.planned)
      .slice(0, 5);
    const restDay = NP.isRestDay(selected);
    const today = NP.todayISO();

    return `
    <div class="view-enter">
      <div class="page-actions">
        <div class="week-nav">
          <button class="icon-btn" data-action="week-prev" aria-label="Önceki hafta">${icon('chevron-left', 18)}</button>
          <div class="week-nav-label">
            <strong>${esc(weekLabel)}</strong>
            <span>${dates.includes(today) ? 'Bu hafta' : isPast ? 'Geçmiş hafta' : 'Gelecek hafta'} · ${NP.studyDays()} çalışma günü</span>
          </div>
          <button class="icon-btn" data-action="week-next" aria-label="Sonraki hafta">${icon('chevron-right', 18)}</button>
          ${weekStart !== currentWeekStart ? `<button class="chip chip--sm" data-action="week-current">Bu hafta</button>` : ''}
        </div>
        <div class="action-row">
          <button class="btn btn--ghost btn--sm" data-action="open-task" data-date="${esc(selected)}">${icon('plus', 15)} Görev ekle</button>
          <button class="btn btn--primary btn--sm" data-action="generate-week" data-start="${esc(weekStart)}" ${isPast ? 'disabled' : ''} title="${isPast ? 'Geçmiş haftayı planlayamazsın' : 'Zayıf konulara göre haftayı planla'}">${icon('sparkles', 15)} ${summary.tasks.length ? 'Haftayı yenile' : 'Haftayı planla'}</button>
        </div>
      </div>

      <div class="week-strip card">
        ${dates.map((d) => {
          const dt = NP.getPlan(d);
          const dtDone = dt.filter((t) => t.done).length;
          const isSelected = d === selected;
          return `<button class="week-day ${isSelected ? 'is-selected' : ''} ${d === today ? 'is-today' : ''} ${NP.isRestDay(d) ? 'is-rest' : ''}" data-action="pick-day" data-date="${d}">
            <span class="wd-name">${esc(NP.trWeekday(d, 'short'))}</span>
            <strong>${dayNum(d)}</strong>
            <span class="wd-meta">${NP.isRestDay(d) ? 'dinlenme' : dt.length ? `${dtDone}/${dt.length}` : '—'}</span>
          </button>`;
        }).join('')}
      </div>

      <div class="plan-layout">
        <article class="card day-card">
          <div class="card-head">
            <div>
              <span class="kicker">${selected === today ? 'BUGÜN' : 'SEÇİLİ GÜN'}</span>
              <h3>${esc(NP.trDate(selected, { day: 'numeric', month: 'long' }))}, ${esc(NP.trWeekday(selected))}</h3>
              <p class="muted small">${tasks.length ? `${tasks.length} görev · ${totalMin} dk · ${done} tamamlandı` : restDay ? 'Dinlenme günü' : 'Henüz görev yok'}</p>
            </div>
            ${tasks.length ? `<div class="day-head-ring">${UI.ring(tasks.length ? (done / tasks.length) * 100 : 0, { size: 54, stroke: 5, label: `%${Math.round((done / tasks.length) * 100)}` })}</div>` : ''}
          </div>
          ${restDay && !tasks.length
            ? UI.empty({ icon: 'coffee', title: 'Dinlenme günü', text: 'Doğru planlama, dinlenmeyi de içerir. İstersen bu güne kendi görevini ekleyebilirsin.', action: `<button class="btn btn--soft btn--sm" data-action="open-task" data-date="${esc(selected)}">${icon('plus', 15)} Görev ekle</button>` })
            : tasks.length
              ? `<div class="task-list task-list--roomy">${tasks.map((t) => taskRow(t, selected, { deletable: true })).join('')}</div>
                 <div class="day-foot">
                   <span>${icon('info', 14)} Görev tamamlayınca süre günlük istatistiğine eklenir.</span>
                   <button class="mini-link" data-action="generate-day" data-date="${esc(selected)}">${icon('rotate', 13)} Bu günü yenile</button>
                 </div>`
              : UI.empty({ icon: 'calendar-plus', title: 'Bu gün boş', text: 'Koçun ders ağırlıklarına göre otomatik plan oluşturabilir veya kendi görevini ekleyebilirsin.', action: `<div class="empty-actions"><button class="btn btn--primary btn--sm" data-action="generate-day" data-date="${esc(selected)}">${icon('sparkles', 15)} Otomatik planla</button><button class="btn btn--ghost btn--sm" data-action="open-task" data-date="${esc(selected)}">${icon('plus', 15)} Kendim ekleyeyim</button></div>` })}
        </article>

        <aside class="plan-side">
          <article class="card week-summary">
            <div class="card-head">
              <div><span class="kicker">HAFTA ÖZETİ</span><h3>${NP.formatMinutes(summary.doneMinutes)} <span class="muted">/ ${NP.formatMinutes(summary.plannedMinutes)}</span></h3></div>
              ${UI.ring(summary.plannedMinutes ? (summary.doneMinutes / summary.plannedMinutes) * 100 : 0, { size: 52, stroke: 5, label: summary.plannedMinutes ? `%${Math.round((summary.doneMinutes / summary.plannedMinutes) * 100)}` : '—' })}
            </div>
            <div class="summary-stats">
              <div><strong>${summary.doneCount}/${summary.total}</strong><span>görev</span></div>
              <div><strong>${NP.studyDays()}</strong><span>çalışma günü</span></div>
              <div><strong>${NP.dailyMinutes()} dk</strong><span>günlük hedef</span></div>
            </div>
            ${bySubject.length ? `<div class="subject-breakdown">
              <span class="kicker">DERS DAĞILIMI</span>
              ${bySubject.map((x) => `<div class="breakdown-row">
                ${UI.subjectBadge(x.subject.id, 'sm')}
                <span class="breakdown-name">${esc(x.subject.short)}</span>
                <div class="breakdown-bar">${UI.bar(x.planned ? (x.done / x.planned) * 100 : 0, 'bar--thin')}</div>
                <span class="breakdown-val">${Math.round(x.done / 60)}/${Math.round(x.planned / 60)} sa</span>
              </div>`).join('')}
            </div>` : ''}
          </article>
          <article class="card tip-card">
            <div class="tip-icon">${icon('brain', 18)}</div>
            <h4>Plan nasıl çalışır?</h4>
            <p>Koçun; sınav ağırlıkları, alanın ve konu ustalığına göre görev üretir. Yenilersen tamamladıkların korunur, sadece bitmemiş otomatik görevler güncellenir.</p>
            <button class="mini-link" data-action="go-ayarlar">Hedeflerini güncelle →</button>
          </article>
        </aside>
      </div>
    </div>`;
  };

  /* ---------- TOPICS ---------- */
  V.topics = () => {
    const isDil = field().id === 'dil';
    const track = V.state.topicTrack;
    const search = (V.state.topicSearch || '').trim().toLocaleLowerCase('tr-TR');
    const subjects = track === 'tyt'
      ? NP.SUBJECTS.filter((s) => s.group === 'tyt')
      : (isDil ? NP.SUBJECTS.filter((s) => s.group === 'ydt') : NP.SUBJECTS.filter((s) => field().tests.includes(s.id)));
    const totalStats = subjects.map((s) => NP.subjectStats(s.id));
    const totalTopics = totalStats.reduce((a, s) => a + s.topics, 0);
    const started = totalStats.reduce((a, s) => a + s.started, 0);
    const mastered = subjects.reduce((a, s) => a + s.topics.filter((t) => NP.topicData(s.id, t).level >= 4).length, 0);
    const overall = totalTopics ? Math.round((totalStats.reduce((a, s) => a + s.avgLevel, 0) / totalTopics) * 20) : 0;
    const weakCount = NP.weakTopics(999).filter((w) => subjects.some((s) => s.id === w.subjectId)).length;

    const cards = subjects.map((s) => {
      let topics = s.topics;
      if (search) topics = topics.filter((t) => t.toLocaleLowerCase('tr-TR').includes(search) || s.name.toLocaleLowerCase('tr-TR').includes(search));
      if (V.state.topicWeakOnly) {
        topics = topics.filter((t) => {
          const d = NP.topicData(s.id, t);
          const answered = d.correct + d.wrong;
          const acc = answered >= 5 ? d.correct / answered : null;
          return d.level < 3 || (acc != null && acc < 0.7);
        });
      }
      if (!topics.length) return '';
      const stats = NP.subjectStats(s.id);
      const expanded = !!(V.state.expanded[s.id] || search || V.state.topicWeakOnly);
      return `<article class="subject-card ${expanded ? 'is-open' : ''}">
        <button class="subject-head" data-action="toggle-subject" data-subject="${s.id}" aria-expanded="${expanded}">
          ${UI.subjectBadge(s.id, 'lg')}
          <span class="subject-head-main">
            <span class="subject-name">${esc(s.name)}</span>
            <span class="subject-meta">${s.q} soru · ${stats.started}/${stats.topics} konu · ${stats.accuracy != null ? `doğruluk ${pctLabel(stats.accuracy)}` : 'soru verisi yok'}</span>
            <span class="subject-progress">${UI.bar(stats.progress, 'bar--thin')}</span>
          </span>
          <span class="subject-head-pct">%${stats.progress}</span>
          <span class="subject-chevron">${icon('chevron-down', 18)}</span>
        </button>
        <div class="subject-topics">
          ${topics.map((t) => {
            const d = NP.topicData(s.id, t);
            const answered = (d.correct || 0) + (d.wrong || 0);
            const acc = answered >= 5 ? d.correct / answered : null;
            return `<div class="topic-row">
              <div class="topic-main">
                <span class="topic-name">${esc(t)}</span>
                <span class="topic-meta">${UI.masteryLabel(d.level)}${acc != null ? ` · %${Math.round(acc * 100)} doğruluk` : ''}${d.attempts ? ` · ${d.attempts} soru` : ''}</span>
              </div>
              <div class="topic-side">
                ${UI.masteryStars(s.id, t, d.level)}
                <button class="icon-btn icon-btn--ghost icon-btn--xs" data-action="open-question" data-subject="${s.id}" data-topic="${esc(t)}" title="Bu konuya soru ekle" aria-label="${esc(t)} konusuna soru ekle">${icon('plus', 15)}</button>
              </div>
            </div>`;
          }).join('')}
        </div>
      </article>`;
    }).filter(Boolean).join('');

    return `
    <div class="view-enter">
      <div class="topics-head">
        <div class="segmented">
          <button class="${track === 'tyt' ? 'is-active' : ''}" data-action="topic-track" data-track="tyt">TYT</button>
          <button class="${track === 'ayt' ? 'is-active' : ''}" data-action="topic-track" data-track="ayt">${isDil ? 'YDT' : 'AYT'}</button>
        </div>
        <label class="search-box">
          ${icon('search', 17)}
          <input type="search" placeholder="Konu ara..." value="${esc(V.state.topicSearch)}" data-search-topics aria-label="Konu ara">
          ${V.state.topicSearch ? `<button type="button" class="search-clear" data-action="clear-topic-search" aria-label="Aramayı temizle">${icon('x', 14)}</button>` : ''}
        </label>
        <button class="chip chip--toggle ${V.state.topicWeakOnly ? 'is-active' : ''}" data-action="toggle-weak-topics">${icon('filter', 14)} Sadece zayıflar</button>
      </div>

      <div class="topics-summary card">
        <div class="ts-main">
          <span class="kicker">${isDil && track === 'ayt' ? 'YDT' : track.toUpperCase()} KONU HARİTASI</span>
          <h2>${started}/${totalTopics} konuya başladın</h2>
          <p>${mastered} konu ustalık seviyesinde. ${weakCount} konu öncelikli görünüyor. Yıldızları güncelledikçe koçun planı da seninle birlikte değişir.</p>
        </div>
        <div class="ts-ring">${UI.ring(overall, { size: 84, stroke: 7, label: `%${overall}` })}</div>
        <div class="ts-stats">
          <div><strong>${started}</strong><span>başlanan</span></div>
          <div><strong>${mastered}</strong><span>ustalık</span></div>
          <div><strong>${weakCount}</strong><span>öncelikli</span></div>
        </div>
      </div>

      ${search || V.state.topicWeakOnly ? `<div class="filter-note">${icon('filter', 14)} ${search ? `"${esc(V.state.topicSearch)}" için ` : ''}filtrelenmiş konular gösteriliyor. <button class="mini-link" data-action="clear-topic-filters">Filtreleri temizle</button></div>` : ''}

      <div class="subject-grid">
        ${cards || UI.empty({ icon: 'search', title: 'Sonuç bulunamadı', text: 'Farklı bir kelime dene veya filtreleri temizle.', action: `<button class="btn btn--soft btn--sm" data-action="clear-topic-filters">Filtreleri temizle</button>` })}
      </div>

      <div class="legend-row">
        <span>${UI.icon('star', 13)} 1 yıldız: başlangıç · 3: iyi · 5: uzman</span>
        <span>${UI.icon('info', 13)} Soru ekledikçe doğruluk verileri otomatik güncellenir.</span>
      </div>
    </div>`;
  };

  /* ---------- ANALYSIS ---------- */
  function scoreCard(label, data, totalQ, addType, color) {
    return `<article class="score-card" style="--score-color:${color}">
      <div class="score-card-head">
        <span class="score-label">${esc(label)}</span>
        <span class="score-date">${data ? shortDate(data.date) : 'veri yok'}</span>
      </div>
      <div class="score-value">${data ? Math.round(data.score) : '—'}</div>
      <div class="score-net">${data ? `${netStr(data.net)} / ${totalQ} net` : 'Henüz deneme eklenmedi'}</div>
      <button class="btn btn--soft btn--sm score-add" data-action="open-test" data-type="${addType}">${icon('plus', 14)} Deneme ekle</button>
    </article>`;
  }

  function testsPanel(st) {
    const tytTests = NP.recentTests('tyt', 8);
    const aytTests = NP.recentTests('ayt', 8);
    const chronological = [...NP.state.tests]
      .filter((t) => t.type === 'tyt' || !t.field || t.field === NP.fieldKey())
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    const deltaMap = {};
    let prevT = null, prevA = null;
    chronological.forEach((t) => {
      if (t.type === 'tyt') {
        if (prevT) deltaMap[t.id] = NP.round(t.totalNet - prevT.totalNet, 2);
        prevT = t;
      } else {
        if (prevA) deltaMap[t.id] = NP.round(t.totalNet - prevA.totalNet, 2);
        prevA = t;
      }
    });
    const history = [...NP.state.tests]
      .filter((t) => t.type === 'tyt' || !t.field || t.field === NP.fieldKey())
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const makePoints = (arr) => arr.map((t) => ({
      label: NP.trDate(t.date, { day: '2-digit', month: 'short' }),
      value: t.totalNet,
      fullLabel: `${t.name} · ${NP.trDate(t.date)} · ${netStr(t.totalNet)} net`
    }));
    return `
      <div class="analysis-actions">
        <p class="muted small">${icon('info', 14)} Deneme netleri kaydedildikçe grafik ve puan tahminleri güncellenir.</p>
        <div class="action-row">
          <button class="btn btn--ghost btn--sm" data-action="open-test" data-type="tyt">${icon('plus', 15)} TYT denemesi</button>
          <button class="btn btn--primary btn--sm" data-action="open-test" data-type="ayt">${icon('plus', 15)} ${examLabel()} denemesi</button>
        </div>
      </div>

      <div class="chart-grid">
        <article class="card chart-card">
          <div class="card-head">
            <div><span class="kicker">TYT</span><h3>Net gelişimi</h3></div>
            <span class="chart-badge">${tytTests.length ? `${netStr(tytTests[tytTests.length - 1].totalNet)} son net` : 'veri yok'}</span>
          </div>
          ${tytTests.length ? UI.lineChart(makePoints(tytTests), { max: 120, color: 'var(--primary)', aria: 'TYT net gelişim grafiği' }) : UI.empty({ icon: 'chart', title: 'Henüz TYT denemesi yok', text: 'İlk denemeni ekle, gelişimini buradan takip et.', action: `<button class="btn btn--soft btn--sm" data-action="open-test" data-type="tyt">Deneme ekle</button>` })}
        </article>
        <article class="card chart-card">
          <div class="card-head">
            <div><span class="kicker">${esc(examLabel())}</span><h3>Net gelişimi</h3></div>
            <span class="chart-badge">${aytTests.length ? `${netStr(aytTests[aytTests.length - 1].totalNet)} son net` : 'veri yok'}</span>
          </div>
          ${aytTests.length ? UI.lineChart(makePoints(aytTests), { max: 80, color: 'var(--accent)', aria: `${examLabel()} net gelişim grafiği` }) : UI.empty({ icon: 'chart', title: `Henüz ${examLabel()} denemesi yok`, text: 'İlk denemeni ekle, gelişimini buradan takip et.', action: `<button class="btn btn--soft btn--sm" data-action="open-test" data-type="ayt">Deneme ekle</button>` })}
        </article>
      </div>

      <article class="card tests-card">
        <div class="card-head">
          <div><span class="kicker">KAYITLAR</span><h3>Deneme geçmişi</h3></div>
          <span class="muted small">${history.length} deneme</span>
        </div>
        ${history.length ? `<div class="test-list">
          ${history.map((t) => {
            const isTyt = t.type === 'tyt';
            const subjects = isTyt ? NP.SUBJECTS.filter((s) => s.group === 'tyt') : NP.getField(t.field || NP.fieldKey()).tests.map((id) => NP.getSubject(id)).filter(Boolean);
            const delta = deltaMap[t.id];
            return `<details class="test-item">
              <summary>
                <span class="test-type ${isTyt ? 'test-type--tyt' : 'test-type--ayt'}">${isTyt ? 'TYT' : (t.field === 'dil' ? 'YDT' : 'AYT')}</span>
                <span class="test-summary-main">
                  <span class="test-name">${esc(t.name)}</span>
                  <span class="test-meta">${esc(NP.trDate(t.date, { day: 'numeric', month: 'long', year: 'numeric' }))} · ${t.totalQuestions} soru</span>
                </span>
                <span class="test-delta ${delta > 0 ? 'is-up' : delta < 0 ? 'is-down' : ''}">${delta == null ? '' : delta > 0 ? `+${netStr(delta)}` : netStr(delta)}</span>
                <span class="test-net"><strong>${netStr(t.totalNet)}</strong><small>net</small></span>
                <span class="test-score">${Math.round(t.score)}<small>puan</small></span>
                ${icon('chevron-down', 16)}
              </summary>
              <div class="test-detail">
                <div class="test-subjects">
                  ${subjects.map((s) => `<div class="test-subject-row">
                    ${UI.subjectBadge(s.id, 'sm')}
                    <span>${esc(s.name.replace('TYT ', '').replace('AYT ', ''))}</span>
                    <strong>${netStr(NP.netOf(t.details, s.id))}</strong>
                    <small>/${s.q}</small>
                  </div>`).join('')}
                </div>
                <div class="test-detail-foot">
                  <span>${icon('info', 13)} Net = doğru − yanlış / 4 · Puan tahminidir.</span>
                  <button class="btn btn--danger-ghost btn--xs" data-action="delete-test" data-id="${t.id}">${icon('trash', 14)} Sil</button>
                </div>
              </div>
            </details>`;
          }).join('')}
        </div>` : UI.empty({ icon: 'chart', title: 'Henüz deneme yok', text: 'İlk denemeni ekleyerek netlerini, eksik konularını ve hedef farkını görmeye başla.', action: `<div class="empty-actions"><button class="btn btn--primary btn--sm" data-action="open-test" data-type="tyt">TYT denemesi ekle</button><button class="btn btn--ghost btn--sm" data-action="open-test" data-type="ayt">${examLabel()} denemesi ekle</button></div>` })}
      </article>

      <article class="card tip-card tip-card--wide">
        <div class="tip-icon">${icon('brain', 18)}</div>
        <div>
          <h4>Denemeden sonra 30 dakika kuralı</h4>
          <p>Yeni denemeye geçmeden önce yanlışlarını üç kategoriye ayır: <strong>bilgi eksikliği</strong>, <strong>dikkat hatası</strong> ve <strong>süre yönetimi</strong>. Haftada sadece bir kategoriyi kapatmaya çalış. Koçtan deneme analizini birlikte yapmasını isteyebilirsin.</p>
        </div>
        <button class="btn btn--soft btn--sm" data-action="quick-ask" data-prompt="Son denememi birlikte analiz edelim. Netlerim ve zayıf konularıma göre ne yapmalıyım?">${icon('sparkles', 15)} Analiz et</button>
      </article>`;
  }

  function questionsPanel(st) {
    const logs = [...NP.state.questions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.createdAt || '').localeCompare(a.createdAt || ''))).slice(0, 10);
    const accList = NP.subjectAccuracyList();
    const weak = NP.weakTopics(5);
    return `
      <div class="analysis-actions">
        <p class="muted small">${icon('info', 14)} Soru kayıtları konu ustalığını ve koç önerilerini besler.</p>
        <button class="btn btn--primary btn--sm" data-action="open-question">${icon('plus', 15)} Soru kaydet</button>
      </div>

      <div class="kpi-grid">
        <article class="kpi-card"><span>Toplam soru</span><strong>${NP.formatNumber(st.totalQuestions)}</strong><small>${st.weekQuestions ? `bu hafta ${NP.formatNumber(st.weekQuestions)}` : 'bu hafta henüz yok'}</small></article>
        <article class="kpi-card"><span>Doğruluk</span><strong style="color:${pctColor(st.accuracy)}">${pctLabel(st.accuracy)}</strong><small>${NP.formatNumber(st.totalCorrect)} doğru / ${NP.formatNumber(st.totalWrong)} yanlış</small></article>
        <article class="kpi-card"><span>En zayıf ders</span><strong class="kpi-text">${accList.length ? accList[0].subject.short : '—'}</strong><small>${accList.length ? `doğruluk ${pctLabel(accList[0].accuracy)}` : 'veri bekleniyor'}</small></article>
        <article class="kpi-card"><span>Çalışma süresi</span><strong>${NP.formatMinutes(st.weekMinutes)}</strong><small>bu hafta</small></article>
      </div>

      <div class="question-grid">
        <article class="card accuracy-card">
          <div class="card-head"><div><span class="kicker">DERS BAZINDA</span><h3>Doğruluk oranları</h3></div><span class="muted small">soru takibi</span></div>
          ${accList.length ? accList.map((s) => `<div class="accuracy-row">
            ${UI.subjectBadge(s.subjectId, 'sm')}
            <span class="acc-name">${esc(s.subject.name.replace('TYT ', '').replace('AYT ', ''))}</span>
            <div class="acc-bar">${UI.bar(s.accuracy * 100, `bar--acc bar--${s.accuracy < 0.6 ? 'danger' : s.accuracy < 0.8 ? 'amber' : 'accent'}`)}</div>
            <span class="acc-value" style="color:${pctColor(s.accuracy)}">${pctLabel(s.accuracy)}</span>
            <span class="acc-count">${s.attempts} soru</span>
          </div>`).join('') : UI.empty({ icon: 'target', title: 'Henüz soru verisi yok', text: 'İlk soru kaydını eklediğinde doğruluk oranların burada görünecek.', action: `<button class="btn btn--soft btn--sm" data-action="open-question">Soru ekle</button>` })}
          <div class="accuracy-note">${icon('info', 13)} Doğruluk; boş bırakılan sorular hariç doğru / (doğru + yanlış) olarak hesaplanır.</div>
        </article>

        <article class="card weak-card">
          <div class="card-head"><div><span class="kicker">KOÇ ÖNCELİĞİ</span><h3>Zayıf konular</h3></div></div>
          ${weak.length ? weak.map((w, i) => `<div class="weak-row">
            <span class="weak-index">${i + 1}</span>
            <div class="weak-main">
              <span class="weak-subject">${esc(w.subject.short)} <small>· ${UI.masteryLabel(w.level)}</small></span>
              <strong>${esc(w.topic)}</strong>
              <span class="weak-acc">${w.accuracy != null ? `doğruluk ${pctLabel(w.accuracy)}` : 'soru verisi yok'} · ağırlık %${(w.weight * 100).toFixed(1)}</span>
            </div>
            <button class="icon-btn icon-btn--ghost icon-btn--xs" data-action="open-question" data-subject="${w.subjectId}" data-topic="${esc(w.topic)}" aria-label="${esc(w.topic)} için soru ekle" title="Soru ekle">${icon('plus', 15)}</button>
          </div>`).join('') : UI.empty({ icon: 'sparkles', title: 'Öncelik listesi temiz', text: 'Konu verisi geldikçe koçun önceliklendirmesi burada görünecek.' })}
        </article>
      </div>

      <article class="card recent-card">
        <div class="card-head"><div><span class="kicker">SON KAYITLAR</span><h3>Soru günlüğü</h3></div><span class="muted small">${NP.state.questions.length} kayıt</span></div>
        ${logs.length ? `<div class="log-list">
          ${logs.map((q) => {
            const subject = NP.getSubject(q.subjectId);
            return `<div class="log-row">
              ${subject ? UI.subjectBadge(subject.id, 'sm') : ''}
              <div class="log-main"><span class="log-topic">${esc(q.topic)}</span><span class="log-meta">${esc(subject ? subject.short : '')} · ${esc(NP.trDate(q.date))}</span></div>
              <span class="log-nums"><b class="is-correct">${q.correct}</b>D <b class="is-wrong">${q.wrong}</b>Y <b>${q.blank}</b>B</span>
              <span class="log-net">${netStr(q.correct - q.wrong / 4)} net</span>
              <button class="icon-btn icon-btn--ghost icon-btn--xs" data-action="delete-question" data-id="${q.id}" aria-label="Kaydı sil">${icon('trash', 14)}</button>
            </div>`;
          }).join('')}
        </div>` : UI.empty({ icon: 'target', title: 'Soru günlüğü boş', text: 'Konu bazında çözdüğün soruları ekle; koçun eksiklerini daha net görsün.', action: `<button class="btn btn--soft btn--sm" data-action="open-question">Soru kaydet</button>` })}
      </article>`;
  }

  V.analysis = () => {
    const st = NP.stats();
    const tab = V.state.analysisTab;
    const isDil = field().id === 'dil';
    return `
    <div class="view-enter">
      <div class="score-grid">
        ${scoreCard('TYT PUANI', st.tyt, 120, 'tyt', 'var(--primary)')}
        ${scoreCard(isDil ? 'YDT PUANI' : 'AYT PUANI', st.ayt, 80, 'ayt', 'var(--accent)')}
        <article class="score-card score-card--total">
          <div class="score-card-head"><span class="score-label">TAHMİNİ YERLEŞTİRME</span><a class="mini-link" href="#/ayarlar">Hedefi düzenle</a></div>
          <div class="score-value">${st.composite != null ? Math.round(st.composite) : '—'}</div>
          <div class="score-net">${st.targetScore ? `Hedef: ${st.targetScore}${st.composite == null ? ' · tahmin için deneme ekle' : st.gap > 0 ? ` · ${Math.round(st.gap)} puan kaldı` : ' · hedefin üzerinde'}` : 'Hedef puan girilmedi'}</div>
          ${UI.bar(st.composite != null && st.targetScore ? NP.clamp((st.composite / st.targetScore) * 100, 0, 100) : 0)}
          <p class="score-disclaimer">${icon('info', 12)} OBP ve son denemelere göre yaklaşık tahmin. Gerçek puan standart sapmaya göre değişir.</p>
        </article>
      </div>

      <div class="tab-bar">
        <button class="${tab === 'tests' ? 'is-active' : ''}" data-action="analysis-tab" data-tab="tests">${icon('chart', 16)} Denemeler <span>${NP.state.tests.length}</span></button>
        <button class="${tab === 'questions' ? 'is-active' : ''}" data-action="analysis-tab" data-tab="questions">${icon('target', 16)} Soru takibi <span>${NP.formatNumber(st.totalQuestions)}</span></button>
      </div>

      ${tab === 'tests' ? testsPanel(st) : questionsPanel(st)}
    </div>`;
  };

  /* ---------- COACH ---------- */
  const QUICK_PROMPTS = [
    'Bugün ne çalışmalıyım?',
    'Netlerimi analiz et',
    'Zayıf konularım neler?',
    'Hedefime ne kadar kaldı?',
    'Motivasyonum düştü',
    'Nasıl daha verimli çalışırım?'
  ];

  function chatBubble(m, i) {
    const isUser = m.role === 'user';
    if (isUser) {
      return `<div class="msg msg--user" data-msg="${i}"><div class="msg-bubble">${UI.markdown(m.content)}</div></div>`;
    }
    return `<div class="msg msg--assistant" data-msg="${i}">
      <div class="msg-avatar">${logoMark('sm')}</div>
      <div class="msg-content">
        <span class="msg-name">Ölçüt Koçu</span>
        <div class="msg-bubble">${UI.markdown(m.content)}</div>
      </div>
    </div>`;
  }

  V.coach = () => {
    const messages = NP.state.chat;
    const remote = window.NP_COACH.isRemote();
    const typing = V.state.typing;
    const inner = messages.length
      ? `<div class="msg-list">${messages.map(chatBubble).join('')}${typing ? `<div class="msg msg--assistant msg--typing"><div class="msg-avatar">${logoMark('sm')}</div><div class="msg-bubble typing"><span></span><span></span><span></span></div></div>` : ''}</div>`
      : `<div class="coach-welcome">
          <div class="coach-orb coach-orb--lg">${icon('sparkles', 28)}</div>
          <h2>Merhaba ${esc(firstName())}, ben koçun.</h2>
          <p>Planını, netlerini ve motivasyonunu birlikte yönetelim. Verilerine bakarak somut öneriler veririm; boş motivasyon cümleleri yok.</p>
          <div class="welcome-prompts">
            ${QUICK_PROMPTS.slice(0, 3).map((p) => `<button data-action="quick-ask" data-prompt="${esc(p)}">${icon('arrow-up-right', 15)} ${esc(p)}</button>`).join('')}
          </div>
          <div class="welcome-note">${icon(remote ? 'zap' : 'info', 14)} ${remote ? `${esc(window.NP_COACH.providerLabel())} bağlı — gerçek yapay zekâ ile konuşuyorsun.` : 'Yerel koç modundasın. Ayarlar → Yapay zekâ bölümünden Gemini, OpenAI veya Ollama bağlayabilirsin.'}</div>
        </div>`;
    return `
    <div class="view-enter coach-view">
      <div class="coach-shell card">
        <div class="coach-head">
          <div class="coach-head-id">
            ${logoMark('md')}
            <div>
              <h2>Ölçüt Koçu <span class="ai-pill">AI</span></h2>
              <span class="coach-status"><i class="online-dot"></i>${esc(window.NP_COACH.providerLabel())} · YKS odaklı</span>
            </div>
          </div>
          <div class="coach-head-actions">
            <a class="icon-btn icon-btn--ghost" href="#/ayarlar" title="Koç ayarları" aria-label="Koç ayarları">${icon('sliders', 18)}</a>
            ${messages.length ? `<button class="icon-btn icon-btn--ghost" data-action="clear-chat" title="Sohbeti temizle" aria-label="Sohbeti temizle">${icon('trash', 18)}</button>` : ''}
          </div>
        </div>
        <div class="coach-body" id="coach-body">
          ${inner}
        </div>
        <div class="coach-quick">
          ${QUICK_PROMPTS.map((p) => `<button class="quick-chip" data-action="quick-ask" data-prompt="${esc(p)}" ${V.state.typing ? 'disabled' : ''}>${esc(p)}</button>`).join('')}
        </div>
        <form class="composer" data-form="chat">
          <textarea name="message" id="chat-input" rows="1" placeholder="Koçuna bir şey sor..." aria-label="Mesaj" maxlength="1200" ${V.state.typing ? 'disabled' : ''}></textarea>
          <button type="submit" class="composer-send" aria-label="Gönder" ${V.state.typing ? 'disabled' : ''}>${icon('send', 19)}</button>
        </form>
        <div class="coach-foot">
          <span>${icon(remote ? 'zap' : 'shield', 13)} ${remote ? 'Yanıtlar yapay zekâ tarafından üretilir; kritik bilgileri doğrula.' : 'Yerel koç verilerinle çalışır, internet gerektirmez.'}</span>
          <span>Puan tahminleri yaklaşıktır.</span>
        </div>
      </div>
    </div>`;
  };

  /* ---------- SETTINGS ---------- */
  V.settings = () => {
    const p = NP.state.profile;
    const ai = NP.state.settings.ai;
    const provider = ai.provider || 'local';
    const preset = D.API_PRESETS[provider] || {};
    const currentTheme = NP.state.settings.theme;
    const fieldOpts = Object.values(D.FIELDS).map((f) => `<option value="${f.id}" ${f.id === p.field ? 'selected' : ''}>${esc(f.name)}</option>`).join('');
    const studyOpts = [3, 4, 5, 6, 7].map((n) => `<option value="${n}" ${Number(p.studyDays) === n ? 'selected' : ''}>${n} gün</option>`).join('');
    return `
    <div class="view-enter settings-view">
      <div class="settings-grid">
        <article class="card settings-card">
          <div class="card-head"><div><span class="kicker">PROFİL</span><h3>Seni tanıyalım</h3><p class="muted small">Plan ve analizler bu bilgilere göre kişiselleşir.</p></div>${icon('user', 20)}</div>
          <form data-form="profile" class="form-grid">
            <label class="field"><span>Adın</span><input name="name" value="${esc(p.name)}" required maxlength="60" placeholder="Adın"></label>
            <label class="field"><span>Alanın</span><select name="field">${fieldOpts}</select></label>
            <label class="field"><span>Hedef üniversite</span><input name="targetUni" value="${esc(p.targetUni)}" maxlength="80" placeholder="Örn. Boğaziçi Üniversitesi"></label>
            <label class="field"><span>Hedef bölüm</span><input name="targetDept" value="${esc(p.targetDept)}" maxlength="80" placeholder="Örn. Bilgisayar Mühendisliği"></label>
            <label class="field"><span>Hedef puan <small>(100–560)</small></span><input type="number" name="targetScore" value="${p.targetScore || ''}" min="100" max="560" step="1" placeholder="450"></label>
            <label class="field"><span>OBP / diploma notu <small>(50–100)</small></span><input type="number" name="obp" value="${p.obp || ''}" min="50" max="100" step="0.1" placeholder="80"></label>
            <label class="field"><span>Sınav tarihi</span><input type="date" name="examDate" value="${esc(p.examDate)}" required></label>
            <label class="field"><span>Haftalık çalışma saati</span><input type="number" name="weeklyHours" value="${p.weeklyHours}" min="3" max="60" step="1"></label>
            <label class="field"><span>Haftada çalışma günü</span><select name="studyDays">${studyOpts}</select></label>
            <div class="field field--full form-note">${icon('info', 14)} Sınav tarihini ÖSYM takvimine göre güncellemeyi unutma.</div>
            <div class="field--full form-actions"><button class="btn btn--primary" type="submit">${icon('check', 16)} Profili kaydet</button></div>
          </form>
        </article>

        <aside class="settings-side">
          <article class="card settings-card">
            <div class="card-head"><div><span class="kicker">GÖRÜNÜM</span><h3>Tema</h3></div>${icon(currentTheme === 'dark' ? 'moon' : 'sun', 20)}</div>
            <div class="theme-toggle">
              <button class="${currentTheme === 'dark' ? 'is-active' : ''}" data-action="set-theme" data-theme="dark">${icon('moon', 16)} Koyu</button>
              <button class="${currentTheme === 'light' ? 'is-active' : ''}" data-action="set-theme" data-theme="light">${icon('sun', 16)} Açık</button>
            </div>
          </article>

          <article class="card settings-card danger-card">
            <div class="card-head"><div><span class="kicker">VERİLER</span><h3>Yedekleme</h3></div>${icon('shield', 20)}</div>
            <p class="muted small">Tüm verilerin yalnızca bu tarayıcıda saklanır. Cihaz değiştirmeden önce yedek al.</p>
            <div class="data-stats">
              <span><strong>${NP.state.tests.length}</strong> deneme</span>
              <span><strong>${NP.state.questions.length}</strong> soru kaydı</span>
              <span><strong>${NP.state.badges.length}</strong> rozet</span>
            </div>
            <div class="data-actions">
              <button class="btn btn--soft btn--sm" data-action="export-data">${icon('download', 15)} Yedek al</button>
              <button class="btn btn--soft btn--sm" data-action="import-data">${icon('upload', 15)} Yedeği yükle</button>
              <input type="file" id="import-file" accept="application/json,.json" hidden>
            </div>
            <button class="btn btn--danger-ghost btn--sm" data-action="reset-data">${icon('trash', 15)} Tüm verileri sıfırla</button>
          </article>
        </aside>

        <article class="card settings-card settings-ai">
          <div class="card-head">
            <div><span class="kicker">YAPAY ZEKÂ</span><h3>Koç bağlantısı</h3><p class="muted small">Yerel koç ücretsizdir. İstersen gerçek bir dil modeli bağla.</p></div>
            <span class="ai-status ${provider !== 'local' ? 'is-on' : ''}"><i></i>${provider === 'local' ? 'Yerel mod' : 'Bağlı'}</span>
          </div>
          <form data-form="ai" class="form-grid">
            <label class="field field--full"><span>Sağlayıcı</span>
              <select name="provider" data-ai-provider>
                <option value="local" ${provider === 'local' ? 'selected' : ''}>Yerel koç · ücretsiz, çevrimdışı</option>
                <option value="gemini" ${provider === 'gemini' ? 'selected' : ''}>Google Gemini</option>
                <option value="openai" ${provider === 'openai' ? 'selected' : ''}>OpenAI / uyumlu servis</option>
                <option value="ollama" ${provider === 'ollama' ? 'selected' : ''}>Ollama · kendi bilgisayarında</option>
              </select>
            </label>
            <div class="field field--full provider-hint" id="provider-hint">${icon('info', 14)} <span>${provider === 'local' ? 'Yerel koç; verilerin ve kurallarla çalışır, API anahtarı gerektirmez.' : esc(preset.hint || '')}</span></div>
            <div class="field field--full ai-fields ${provider === 'local' ? 'is-hidden' : ''}" id="ai-fields">
              <div class="form-grid">
                <label class="field"><span>API anahtarı ${provider === 'ollama' ? '<small>(gerekmez)</small>' : ''}</span>
                  <div class="input-with-btn"><input type="password" name="apiKey" value="${esc(ai.apiKey)}" placeholder="${provider === 'ollama' ? 'Gerekmiyor' : 'API anahtarını yapıştır'}" autocomplete="off"><button type="button" class="icon-btn" data-action="toggle-key" aria-label="Anahtarı göster">${icon('eye', 16)}</button></div>
                </label>
                <label class="field"><span>Model</span><input name="model" value="${esc(ai.model || '')}" placeholder="${esc(preset.model || 'model adı')}"></label>
                <label class="field field--full"><span>Base URL</span><input name="baseUrl" value="${esc(ai.baseUrl || '')}" placeholder="${esc(preset.baseUrl || 'https://...')}"></label>
              </div>
            </div>
            <div class="field--full form-actions form-actions--between">
              <div id="ai-status" class="ai-test-status"></div>
              <div class="action-row">
                <button type="button" class="btn btn--ghost btn--sm" data-action="test-ai">${icon('zap', 15)} Bağlantıyı test et</button>
                <button type="submit" class="btn btn--primary btn--sm">${icon('check', 15)} Kaydet</button>
              </div>
            </div>
            <p class="field--full security-note">${icon('shield', 14)} API anahtarın yalnızca bu cihazın tarayıcısında saklanır ve istekler doğrudan seçtiğin sağlayıcıya gider. Anahtarını paylaşmadığın bir cihazda kullan.</p>
          </form>
        </article>

        <article class="card settings-card about-card">
          <div class="logo-lockup">${logoMark('md')}<div><strong>Ölçüt</strong><span>v1.0 · YKS çalışma sistemi</span></div></div>
          <p>Tüm puan hesaplamaları ve koç yorumları yaklaşık/tavsiye niteliğindedir; resmî ÖSYM sonucu yerine geçmez. Sınav yapısı 2026 YKS kılavuzu esas alınarak hazırlanmıştır.</p>
          <div class="about-links">
            <a href="https://www.osym.gov.tr" target="_blank" rel="noopener">ÖSYM ${icon('external', 13)}</a>
            <a href="https://yokatlas.yok.gov.tr" target="_blank" rel="noopener">YÖK Atlas ${icon('external', 13)}</a>
          </div>
        </article>
      </div>
    </div>`;
  };

  /* ---------- ONBOARDING ---------- */
  V.onboarding = () => {
    const step = V.state.onboardingStep;
    const p = NP.state.profile;
    const fields = Object.values(D.FIELDS).map((f) => `
      <label class="field-card ${p.field === f.id ? 'is-checked' : ''}">
        <input type="radio" name="field" value="${f.id}" ${p.field === f.id ? 'checked' : ''}>
        <span class="field-card-top"><strong>${esc(f.name)}</strong><span class="field-card-short">${esc(f.short)}</span></span>
        <span class="field-card-desc">${esc(f.desc)}</span>
      </label>`).join('');
    return `
    <div class="onboarding">
      <div class="onboarding-left">
        <div class="ob-brand">${logoMark('lg')}<span>Ölçüt</span></div>
        <div class="ob-copy">
          <span class="ob-kicker">HER NET BİR ÖLÇÜT</span>
          <h1>Netlerin değil,<br>seninle çalışan<br><span class="text-gradient">bir koç.</span></h1>
          <p>Planını, deneme analizini ve konu haritanı tek yerde topla. Ölçüt; hedeflerine göre her gün ne yapacağını söyler.</p>
          <ul class="ob-features">
            <li>${icon('sparkles', 16)} Zayıf konularına göre kişisel plan</li>
            <li>${icon('chart', 16)} TYT–AYT net takibi ve puan tahmini</li>
            <li>${icon('message', 16)} Verilerini bilen yapay zekâ koçu</li>
            <li>${icon('shield', 16)} Veriler cihazında, hesap gerekmez</li>
          </ul>
        </div>
        <div class="ob-orbit"><div class="ob-orbit-inner">${icon('target', 30)}</div></div>
        <div class="ob-foot">${icon('shield', 13)} Reklam yok, veri satışı yok. Her şey senin tarayıcında.</div>
      </div>

      <div class="onboarding-right">
        <div class="ob-mobile-brand">${logoMark('md')}<span>Ölçüt</span></div>
        <div class="ob-form-wrap">
          <div class="ob-progress">
            <span class="${step >= 1 ? 'is-done' : ''}"></span><span class="${step >= 2 ? 'is-done' : ''}"></span>
            <small>Adım ${step} / 2</small>
          </div>
          <form data-form="onboarding">
            <section class="ob-step ${step === 1 ? 'is-active' : ''}" data-ob-step="1">
              <span class="kicker">BAŞLANGIÇ</span>
              <h2>Seni tanıyalım.</h2>
              <p class="ob-sub">İsmin ve alanın; planın ve koçunun dili buradan şekillenecek.</p>
              <label class="field"><span>Adın</span><input name="name" value="${esc(p.name)}" placeholder="Adın" maxlength="60" required autofocus></label>
              <div class="field"><span>Hangi alanda hazırlanıyorsun?</span><div class="field-cards">${fields}</div></div>
              <label class="field"><span>Şu anki seviyen</span>
                <select name="level">
                  <option value="sıfırdan" ${p.level === 'sıfırdan' ? 'selected' : ''}>Sıfırdan başlıyorum</option>
                  <option value="temel" ${p.level === 'temel' ? 'selected' : ''}>Temelim var</option>
                  <option value="orta" ${p.level === 'orta' ? 'selected' : ''}>Orta seviyedeyim</option>
                  <option value="iyi" ${p.level === 'iyi' ? 'selected' : ''}>İyi durumdayım</option>
                </select>
              </label>
              <div class="ob-actions">
                <span class="muted small">${icon('clock', 13)} 1 dakikadan kısa sürer</span>
                <button type="button" class="btn btn--primary" data-action="ob-next">Devam ${icon('arrow-right', 16)}</button>
              </div>
            </section>

            <section class="ob-step ${step === 2 ? 'is-active' : ''}" data-ob-step="2">
              <span class="kicker">HEDEF</span>
              <h2>Rotanı netleştirelim.</h2>
              <p class="ob-sub">Hedefin ne kadar net olursa koçun o kadar isabetli çalışır.</p>
              <div class="form-grid">
                <label class="field"><span>Hedef üniversite</span><input name="targetUni" value="${esc(p.targetUni)}" placeholder="Örn. Boğaziçi Üniversitesi"></label>
                <label class="field"><span>Hedef bölüm</span><input name="targetDept" value="${esc(p.targetDept)}" placeholder="Örn. Bilgisayar Mühendisliği"></label>
                <label class="field"><span>Hedef puan <small>(100–560)</small></span><input type="number" name="targetScore" value="${p.targetScore}" min="100" max="560" step="1"></label>
                <label class="field"><span>OBP / diploma notu <small>(50–100)</small></span><input type="number" name="obp" value="${p.obp}" min="50" max="100" step="0.1"><small class="field-hint">Puanına en fazla 60 puan ekler.</small></label>
                <label class="field"><span>Sınav tarihi</span><input type="date" name="examDate" value="${esc(p.examDate)}" required></label>
                <label class="field"><span>Haftalık çalışma saati</span><input type="number" name="weeklyHours" value="${p.weeklyHours}" min="3" max="60" step="1"></label>
                <label class="field field--full"><span>Haftada kaç gün çalışacaksın?</span>
                  <select name="studyDays">
                    ${[3, 4, 5, 6, 7].map((n) => `<option value="${n}" ${Number(p.studyDays) === n ? 'selected' : ''}>${n} gün</option>`).join('')}
                  </select>
                </label>
              </div>
              <div class="ob-actions">
                <button type="button" class="btn btn--ghost" data-action="ob-back">${icon('arrow-left', 16)} Geri</button>
                <button type="submit" class="btn btn--primary">${icon('sparkles', 16)} Koçumu oluştur</button>
              </div>
              <p class="ob-small">Kişisel verilerin tarayıcından dışarı çıkmaz.</p>
            </section>
          </form>
        </div>
      </div>
    </div>`;
  };

  /* ---------- meta ---------- */
  V.titles = {
    bugun: { title: 'Bugün', sub: 'Günün özeti ve rotası' },
    plan: { title: 'Plan', sub: 'Haftalık çalışma takvimin' },
    konular: { title: 'Konular', sub: 'Konu ustalık haritan' },
    analiz: { title: 'Analiz', sub: 'Denemeler ve soru performansın' },
    koc: { title: 'Koç', sub: 'Her zaman yanındaki YKS koçun' },
    ayarlar: { title: 'Ayarlar', sub: 'Uygulamayı kendine göre ayarla' }
  };

  /* rota adları (app.js ile uyumlu) */
  V.bugun = V.today;
  V.konular = V.topics;
  V.analiz = V.analysis;
  V.koc = V.coach;
  V.ayarlar = V.settings;

  window.NP_VIEWS = V;
})();
