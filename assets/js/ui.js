/* Ölçüt — UI primitives, icons, charts, modals, toasts */
(function () {
  'use strict';

  const UI = {};
  window.UI = UI;

  const ICONS = {
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    home: '<path d="M3 9.5 12 2l9 7.5V21a1.5 1.5 0 0 1-1.5 1.5H15v-7H9v7H4.5A1.5 1.5 0 0 1 3 21z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    'calendar-plus': '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M12 14v4M10 16h4"/>',
    layers: '<path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="m2 12 10 5 10-5"/><path d="m2 17 10 5 10-5"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 14 4-5 4 3 5-7"/>',
    sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/><path d="M5 3v4M3 5h4"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><circle cx="4" cy="10" r="2"/><circle cx="12" cy="8" r="2"/><circle cx="20" cy="14" r="2"/>',
    flame: '<path d="M12 2c2.8 4 5 6 5 10a5 5 0 0 1-10 0c0-2.2 1-3.8 2.6-5.4C10 8.2 11 9.3 12 10c0-3-.6-5.3-2-8 1.4.7 2 1.6 2 0z"/><path d="M12 22a7 7 0 0 0 7-7c0-3-1.4-5.5-3.5-7.5C15 10 15 13 15 13c-1-1-2-2.5-2.5-4.5C11 11 10 12 10 13c-1-1-1.8-2.3-2.2-3.8A8.5 8.5 0 0 0 12 22z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>',
    pause: '<rect x="7" y="4" width="3.5" height="16" rx="1"/><rect x="13.5" y="4" width="3.5" height="16" rx="1"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    'arrow-left': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    'arrow-right': '<path d="M5 12h14M12 5l7 7-7 7"/>',
    'arrow-up-right': '<path d="M7 17 17 7M7 7h10v10"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-right': '<path d="m9 6 6 6-6 6"/>',
    'chevron-left': '<path d="m15 6-6 6 6 6"/>',
    brain: '<path d="M12 5a3 3 0 0 0-5.6-1.5A2.5 2.5 0 0 0 4 8.5 3 3 0 0 0 4.5 14 3 3 0 0 0 9 18.5V5z"/><path d="M12 5a3 3 0 0 1 5.6-1.5A2.5 2.5 0 0 1 20 8.5a3 3 0 0 1-.5 5.5A3 3 0 0 1 15 18.5V5z"/><path d="M9 9h.01M15 9h.01M9 14h.01M15 14h.01"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    timer: '<path d="M10 2h4M12 8v5M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16"/><path d="m18.5 3.5-1.8 1.8"/>',
    send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trophy: '<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',
    crown: '<path d="m3 7 4 4 5-7 5 7 4-4-2 12H5z"/><path d="M5 22h14"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M8.2 13.1 7 22l5-3 5 3-1.2-8.9"/>',
    coffee: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z"/><path d="M6 1v3M10 1v3M14 1v3"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    minus: '<path d="M5 12h14"/>',
    'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'
  };

  UI.icon = (name, size = 20, cls = '') => {
    const body = ICONS[name] || ICONS.sparkles;
    return `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  };

  UI.esc = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  UI.markdown = (text) => {
    const escaped = UI.esc(text || '');
    const lines = escaped.split(/\r?\n/);
    let html = '';
    let listOpen = false;
    let paragraph = [];
    const flushParagraph = () => {
      if (paragraph.length) {
        html += `<p>${paragraph.join('<br>')}</p>`;
        paragraph = [];
      }
    };
    const flushList = () => {
      if (listOpen) {
        html += '</ul>';
        listOpen = false;
      }
    };
    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        flushParagraph();
        flushList();
        return;
      }
      const bullet = trimmed.match(/^[-•*]\s+(.*)$/);
      const numbered = trimmed.match(/^\d+[.)]\s+(.*)$/);
      if (bullet || numbered) {
        flushParagraph();
        if (!listOpen) {
          html += '<ul>';
          listOpen = true;
        }
        html += `<li>${inline(bullet ? bullet[1] : numbered[1])}</li>`;
        return;
      }
      const heading = trimmed.match(/^#{2,4}\s+(.*)$/);
      if (heading) {
        flushParagraph();
        flushList();
        html += `<h4>${inline(heading[1])}</h4>`;
        return;
      }
      flushList();
      paragraph.push(inline(trimmed));
    });
    flushParagraph();
    flushList();
    return html;
  };
  const inline = (text) => text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code>$1</code>');

  /* ---------- toasts ---------- */
  UI.toast = (message, type = 'success') => {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const icons = { success: 'check-circle', badge: 'award', danger: 'alert', info: 'info', xp: 'zap' };
    const el = document.createElement('div');
    el.className = `toast toast--${type}`;
    el.innerHTML = `${UI.icon(icons[type] || 'info', 18)}<span>${UI.esc(message)}</span>`;
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-visible'));
    setTimeout(() => {
      el.classList.remove('is-visible');
      setTimeout(() => el.remove(), 280);
    }, type === 'badge' ? 5200 : 3600);
  };

  /* ---------- modal ---------- */
  let modalCloseHandler = null;
  UI.openModal = (opts = {}) => {
    const root = document.getElementById('modal-root');
    if (!root) return;
    const {
      title = '', subtitle = '', body = '', footer = '', size = 'md', onMount, onClose
    } = opts;
    modalCloseHandler = onClose || null;
    root.innerHTML = `
      <div class="modal-backdrop" data-modal-backdrop>
        <div class="modal modal--${size}" role="dialog" aria-modal="true" aria-label="${UI.esc(title)}">
          <div class="modal-head">
            <div>
              <h3>${UI.esc(title)}</h3>
              ${subtitle ? `<p>${UI.esc(subtitle)}</p>` : ''}
            </div>
            <button class="icon-btn" data-modal-close aria-label="Kapat">${UI.icon('x', 20)}</button>
          </div>
          <div class="modal-body">${body}</div>
          ${footer ? `<div class="modal-foot">${footer}</div>` : ''}
        </div>
      </div>`;
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => root.querySelector('.modal-backdrop')?.classList.add('is-visible'));
    root.querySelectorAll('[data-modal-close]').forEach((btn) => {
      btn.addEventListener('click', () => UI.closeModal());
    });
    const backdrop = root.querySelector('[data-modal-backdrop]');
    backdrop?.addEventListener('mousedown', (e) => {
      if (e.target === backdrop) UI.closeModal();
    });
    if (onMount) onMount(root);
    setTimeout(() => root.querySelector('input:not([type=hidden]), select, textarea')?.focus(), 60);
  };
  UI.closeModal = () => {
    const root = document.getElementById('modal-root');
    if (!root || !root.innerHTML) return;
    root.innerHTML = '';
    document.body.classList.remove('modal-open');
    if (modalCloseHandler) {
      const fn = modalCloseHandler;
      modalCloseHandler = null;
      fn();
    }
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') UI.closeModal();
  });

  UI.confirm = ({ title = 'Emin misin?', message = '', confirmLabel = 'Evet, sil', danger = true }) => {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (value) => {
        if (settled) return;
        settled = true;
        resolve(value);
      };
      UI.openModal({
        title,
        size: 'sm',
        body: `<p class="modal-text">${UI.esc(message)}</p>`,
        footer: `
          <button class="btn btn--ghost" data-modal-close>Vazgeç</button>
          <button class="btn ${danger ? 'btn--danger' : 'btn--primary'}" data-confirm-yes>${UI.esc(confirmLabel)}</button>`,
        onMount: (root) => {
          root.querySelector('[data-confirm-yes]').addEventListener('click', () => {
            finish(true);
            UI.closeModal();
          });
        },
        onClose: () => finish(false)
      });
    });
  };

  /* ---------- small components ---------- */
  UI.bar = (pct, cls = '') => `<div class="bar ${cls}"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></div>`;
  UI.ring = (pct, opts = {}) => {
    const { size = 64, stroke = 6, color = 'var(--accent)', track = 'var(--line-strong)', label = '' } = opts;
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return `<div class="ring" style="width:${size}px;height:${size}px">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}"/>
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${offset}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
      </svg>
      <span class="ring-label">${label}</span>
    </div>`;
  };
  UI.subjectBadge = (subjectId, size = 'md') => {
    const s = window.NP.getSubject(subjectId);
    if (!s) return '';
    return `<span class="subject-badge subject-badge--${size}" style="--subject-color:${s.color}">${UI.esc(s.short)}</span>`;
  };
  UI.empty = ({ icon = 'sparkles', title = '', text = '', action = '' }) => `
    <div class="empty">
      <div class="empty-icon">${UI.icon(icon, 26)}</div>
      <h4>${UI.esc(title)}</h4>
      <p>${UI.esc(text)}</p>
      ${action}
    </div>`;

  UI.scoreLabel = (score) => (score == null ? '—' : Math.round(score));

  /* ---------- SVG line chart ---------- */
  let chartSeq = 0;
  UI.lineChart = (points, opts = {}) => {
    if (!points || !points.length) return '';
    const W = 720, H = 250;
    const padL = 42, padR = 18, padT = 20, padB = 36;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const values = points.map((p) => Number(p.value) || 0);
    let max = opts.max != null ? opts.max : Math.max(...values, 10) * 1.15;
    let min = opts.min != null ? opts.min : 0;
    if (max === min) max = min + 10;
    const x = (i) => padL + (points.length === 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
    const y = (v) => padT + plotH - ((v - min) / (max - min)) * plotH;
    const id = 'grad' + (++chartSeq);
    const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(values[i]).toFixed(1)}`).join(' ');
    const area = `${line} L${x(points.length - 1).toFixed(1)},${padT + plotH} L${x(0).toFixed(1)},${padT + plotH} Z`;
    const grid = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const gy = padT + plotH * t;
      const val = Math.round(max - (max - min) * t);
      return `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" class="chart-grid"/><text x="${padL - 10}" y="${gy + 4}" class="chart-axis" text-anchor="end">${val}</text>`;
    }).join('');
    const labels = points.map((p, i) => {
      const show = points.length <= 8 || i === 0 || i === points.length - 1 || i % Math.ceil(points.length / 6) === 0;
      if (!show) return '';
      return `<text x="${x(i)}" y="${H - 12}" class="chart-axis" text-anchor="middle">${UI.esc(p.label || '')}</text>`;
    }).join('');
    const dots = points.map((p, i) => `
      <g class="chart-dot">
        <circle cx="${x(i)}" cy="${y(values[i])}" r="5.5" fill="var(--surface)" stroke="${opts.color || 'var(--primary)'}" stroke-width="2.5"/>
        <title>${UI.esc(p.fullLabel || `${p.label}: ${values[i]}`)}</title>
      </g>`).join('');
    return `<svg class="line-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${UI.esc(opts.aria || 'Gelişim grafiği')}">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${opts.color || 'var(--primary)'}" stop-opacity=".32"/>
        <stop offset="100%" stop-color="${opts.color || 'var(--primary)'}" stop-opacity="0"/>
      </linearGradient></defs>
      ${grid}
      <path d="${area}" fill="url(#${id})"/>
      <path d="${line}" fill="none" stroke="${opts.color || 'var(--primary)'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${dots}${labels}
    </svg>`;
  };

  UI.weeklyBars = (last14, opts = {}) => {
    if (!last14 || !last14.length) return '';
    const max = Math.max(...last14.map((d) => d.minutes), 30);
    const today = window.NP.todayISO();
    return `<div class="weekly-bars" role="img" aria-label="Son 14 günün çalışma süreleri">
      ${last14.map((d) => {
        const h = Math.max(3, Math.round((d.minutes / max) * 100));
        const isToday = d.date === today;
        return `<div class="wb-col ${isToday ? 'is-today' : ''}" title="${window.NP.trDate(d.date)} · ${window.NP.formatMinutes(d.minutes)}">
          <div class="wb-value">${d.minutes ? Math.round(d.minutes / 60 * 10) / 10 : ''}</div>
          <div class="wb-track"><div class="wb-fill" style="height:${h}%"></div></div>
          <div class="wb-label">${window.NP.trWeekday(d.date, 'short')}${isToday ? ' ·' : ''}</div>
        </div>`;
      }).join('')}
    </div>`;
  };

  UI.masteryStars = (subjectId, topic, level, opts = {}) => {
    const stars = Array.from({ length: 5 }, (_, i) => {
      const active = i < level;
      return `<button class="star-btn ${active ? 'is-on' : ''}" data-action="set-mastery" data-subject="${UI.esc(subjectId)}" data-topic="${UI.esc(topic)}" data-level="${i + 1}" aria-label="${UI.esc(topic)} ustalığı ${i + 1} yıldız" title="${i + 1} / 5">${UI.icon('star', opts.size || 15)}</button>`;
    }).join('');
    return `<div class="mastery-stars" role="group" aria-label="Konu ustalığı">${stars}${level ? `<button class="star-clear" data-action="set-mastery" data-subject="${UI.esc(subjectId)}" data-topic="${UI.esc(topic)}" data-level="0" title="Sıfırla" aria-label="Ustalığı sıfırla">${UI.icon('x', 11)}</button>` : ''}</div>`;
  };

  UI.masteryLabel = (level) => ['Başlanmadı', 'Başlangıç', 'Gelişiyor', 'İyi', 'Çok iyi', 'Uzman'][level] || 'Başlanmadı';
})();
