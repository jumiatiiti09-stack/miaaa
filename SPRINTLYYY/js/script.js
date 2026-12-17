/* ==========================================================
   Sprintly - script.js
   1. Konstanta & helper   2. Penyimpanan & state   3. Sesi login
   4. Kerangka halaman     5. Tema                  6. Aksi tugas
   7. Render per halaman   8. Inisialisasi halaman  9. Foto profil
   ========================================================== */

/* ==================== 1. KONSTANTA & HELPER ==================== */
const KEYS = {
  USERS: 'sprintly_users_v1',
  SESSION: 'sprintly_session_v1',
  STATE: 'sprintly_state_v3', // awalan: tiap akun punya data sendiri
  FOCUS_TASK: 'sprintly_selected_focus_task'
};
const DEFAULT_NAME = 'Pelajar';
const DEMO_EMAIL = 'jumiatiiti09@gmail.com'; // hanya akun ini yang berisi data contoh
const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const NAV_ITEMS = [
  { page: 'index', href: 'index.html', icon: 'home', label: 'Dashboard' },
  { page: 'tugas', href: 'tugas.html', icon: 'check-square', label: 'Tugas' },
  { page: 'fokus', href: 'fokus.html', icon: 'disc', label: 'Fokus' },
  { page: 'statistik', href: 'statistik.html', icon: 'bar-chart-2', label: 'Statistik' },
  { page: 'pengaturan', href: 'pengaturan.html', icon: 'settings', label: 'Pengaturan' }
];
const MASCOT = `<svg class="mascot-svg" viewBox="0 0 56 48" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="7" y="4" width="44" height="36" rx="3.5" fill="#5438DC" /><rect x="10.5" y="4" width="40.5" height="36" rx="3.5" fill="#684CF0" />
  <rect x="14.5" y="8" width="32.5" height="28" rx="2.5" fill="#FFFFFF" />
  <circle cx="25.5" cy="19.5" r="3" fill="#1E1B39" /><circle cx="36.5" cy="19.5" r="3" fill="#1E1B39" />
  <ellipse cx="20.5" cy="24" rx="2.3" ry="1.6" fill="#FF8FA3" /><ellipse cx="41.5" cy="24" rx="2.3" ry="1.6" fill="#FF8FA3" />
  <path d="M28.5 23.5C29.5 25.2 32.5 25.2 33.5 23.5" stroke="#1E1B39" stroke-width="2" stroke-linecap="round" />
  <rect x="4" y="33" width="5" height="9" rx="2" fill="#FDE68A" /></svg>`;

const $ = (id) => document.getElementById(id);
const setText = (id, value) => { $(id).textContent = value; };
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const readJSON = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* Tanggal memakai zona waktu lokal (toISOString memakai UTC, sehingga di WITA/WIB
   antara 00.00-08.00 tanggalnya bisa mundur satu hari). */
const pad = (n) => String(n).padStart(2, '0');
const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDateKey = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (date, n) => { const copy = new Date(date); copy.setDate(copy.getDate() + n); return copy; };
const daysFromToday = (key) => Math.round((parseDateKey(key) - parseDateKey(dateKey())) / 86400000);

function formatDueLabel(key) {
  const label = { 0: 'Hari ini', 1: 'Besok', '-1': 'Kemarin' }[daysFromToday(key)];
  return label || parseDateKey(key).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function getGreeting() {
  const h = new Date().getHours();
  if (h >= 4 && h < 11) return 'Selamat pagi';
  if (h >= 11 && h < 15) return 'Selamat siang';
  if (h >= 15 && h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

/* ==================== 2. PENYIMPANAN & STATE ==================== */
function createDefaultState() {
  const today = new Date();
  const task = (id, title, subject, priority, offset, completed) =>
    ({ id, title, subject, priority, dueDate: dateKey(addDays(today, offset)), completed });
  return {
    username: getAccountName(), // otomatis memakai nama saat mendaftar
    focusDuration: 25,
    breakDuration: 5,
    avatar: '', // foto profil (data URL); kosong = avatar inisial nama
    theme: 'system',
    currentFilter: 'semua',
    // { 'YYYY-MM-DD': menit fokus }. Akun demo diberi data contoh, akun lain mulai dari kosong.
    focusLog: getSession()?.email !== DEMO_EMAIL ? {} : {
      [dateKey(addDays(today, -6))]: 50,
      [dateKey(addDays(today, -5))]: 100,
      [dateKey(addDays(today, -2))]: 75,
      [dateKey(addDays(today, -1))]: 50,
      [dateKey(today)]: 25
    },
    tasks: [
      task(1, 'Latihan soal integral', 'Matematika', 'Tinggi', 0, false),
      task(2, 'Ringkas bab 4 Sistem Pencernaan', 'Biologi', 'Sedang', 1, false),
      task(3, 'Esai tentang globalisasi', 'Sosiologi', 'Rendah', 13, false),
      task(4, 'Membaca modul Sejarah Indonesia', 'Sejarah', 'Sedang', -3, true)
    ]
  };
}

const loadUsers = () => readJSON(KEYS.USERS, []);
const saveUsers = (users) => localStorage.setItem(KEYS.USERS, JSON.stringify(users));
const saveState = () => localStorage.setItem(stateKey(), JSON.stringify(state));

function loadState() {
  const fallback = createDefaultState();
  const saved = readJSON(stateKey(), null);
  if (!saved) return fallback;
  const merged = {
    ...fallback,
    ...saved,
    tasks: Array.isArray(saved.tasks) ? saved.tasks : fallback.tasks,
    focusLog: saved.focusLog && Object.keys(saved.focusLog).length > 0 ? saved.focusLog : fallback.focusLog
  };
  if (!merged.username || merged.username === DEFAULT_NAME) merged.username = fallback.username;
  return merged;
}

/* Data turunan: dihitung dari log fokus, bukan ditulis manual. */
const getFocusToday = () => state.focusLog[dateKey()] || 0;
const getFocusTotal = () => Object.values(state.focusLog).reduce((sum, m) => sum + m, 0);

function addFocusMinutes(minutes) {
  const key = dateKey();
  state.focusLog[key] = (state.focusLog[key] || 0) + minutes;
  saveState();
}

function getStreak() {
  const day = new Date();
  if (!(state.focusLog[dateKey(day)] > 0)) day.setDate(day.getDate() - 1); // hari ini belum fokus: hitung dari kemarin
  let streak = 0;
  while (state.focusLog[dateKey(day)] > 0) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

/* ==================== 3. SESI LOGIN, NAMA & FOTO PROFIL ==================== */
function getSession() {
  const session = readJSON(KEYS.SESSION, null);
  return session?.loggedIn === true ? session : null;
}

const hasSession = () => getSession() !== null;
const stateKey = () => `${KEYS.STATE}_${getSession()?.email || 'tamu'}`; // data per akun (email)

// Nama akun = nama yang diisi saat mendaftar (cadangan: nama di sesi, lalu "Pelajar").
function getAccountName() {
  const session = getSession();
  const user = session && loadUsers().find((u) => u.email === session.email);
  return user?.name || session?.name || DEFAULT_NAME;
}

// Foto profil: foto unggahan pengguna, atau avatar berisi huruf pertama namanya.
function initialAvatar(name) {
  const letter = escapeHTML((Array.from(name.trim())[0] || '?').toUpperCase());
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#EDE9FE"/><text x="50" y="50" dy=".35em" text-anchor="middle" font-family="Arial,sans-serif" font-size="52" font-weight="700" fill="#6347EB">${letter}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const getAvatar = () => state.avatar || initialAvatar(state.username);
const refreshAvatars = () => document.querySelectorAll('.brand-avatar img, #avatar-preview').forEach((img) => { img.src = getAvatar(); });

function handleLogout() {
  localStorage.removeItem(KEYS.SESSION);
  window.location.href = 'login.html';
}

/* ==================== 4. KERANGKA HALAMAN ==================== */
/* Sidebar, header, maskot, dan bottom-nav dibuat dari satu template,
   jadi mengubah menu cukup di satu tempat. */
function renderShell() {
  const container = document.querySelector('.app-container');
  if (!container) return;
  const current = document.body.dataset.page;

  const brand = (extraClass = '') => `
    <div class="brand ${extraClass}">
      <div class="brand-avatar"><img src="${getAvatar()}" alt="" /></div>
      <span class="brand-name">Sprintly</span>
    </div>`;
  const icon = (n) => `<i data-lucide="${n.icon}"></i>`;
  const navLinks = (itemClass, inner) => NAV_ITEMS.map((n) => {
    const active = n.page === current;
    return `<a class="${itemClass}${active ? ' active' : ''}" href="${n.href}"${active ? ' aria-current="page"' : ''}>${inner(n)}</a>`;
  }).join('');
  const logoutBtn = document.body.dataset.logout === 'true'
    ? '<button type="button" class="btn-logout" data-action="logout"><i data-lucide="log-out"></i><span>Log Out</span></button>'
    : '';

  container.insertAdjacentHTML('afterbegin', `
    <aside class="desktop-sidebar">
      ${brand('sidebar-brand')}
      <nav class="sidebar-nav" aria-label="Menu utama">${navLinks('sidebar-item', (n) => `${icon(n)}<span>${n.label}</span>`)}</nav>
    </aside>
    <header class="app-header">${brand()}${logoutBtn}</header>`);

  container.insertAdjacentHTML('beforeend', `
    <div class="floating-mascot" title="Semangat belajar!" aria-hidden="true">${MASCOT}</div>
    <nav class="bottom-nav" aria-label="Menu utama">${navLinks('nav-item', (n) => `<div class="nav-icon-wrap">${icon(n)}</div><span>${n.label}</span>`)}</nav>`);

  if (window.lucide) window.lucide.createIcons();
}

/* ==================== 5. TEMA ==================== */
function applyTheme() {
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  document.body.classList.toggle('dark-mode', state.theme === 'dark' || (state.theme === 'system' && prefersDark));
}
window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

/* ==================== 6. AKSI TUGAS ==================== */
const getPriorityClass = (priority) => ({ Tinggi: 'badge-tinggi', Sedang: 'badge-sedang' }[priority] || 'badge-rendah');

function toggleTask(id) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveState();
  renderPageData();
}

function deleteTask(id) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task || !confirm(`Hapus tugas "${task.title}"?`)) return;
  state.tasks = state.tasks.filter((t) => t.id !== id);
  saveState();
  renderPageData();
}

function startFocusWithTask(id) {
  localStorage.setItem(KEYS.FOCUS_TASK, id);
  window.location.href = 'fokus.html';
}

/* Satu listener untuk semua tombol ber-atribut data-action. */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const id = Number(el.dataset.id);
  const actions = { toggle: () => toggleTask(id), delete: () => deleteTask(id), focus: () => startFocusWithTask(id), logout: handleLogout };
  actions[el.dataset.action]?.();
});

/* ==================== 7. RENDER PER HALAMAN ==================== */
function taskItemHTML(task, showFocus = false) {
  const overdue = !task.completed && daysFromToday(task.dueDate) < 0;
  const title = escapeHTML(task.title);
  const action = showFocus
    ? `<button type="button" class="btn-action-text btn-kerjakan" data-action="focus" data-id="${task.id}">Kerjakan</button>`
    : `<button type="button" class="btn-action-text btn-hapus" data-action="delete" data-id="${task.id}" aria-label="Hapus tugas ${title}">Hapus</button>`;

  return `
    <article class="task-item">
      <div class="task-left">
        <button type="button" class="task-checkbox${task.completed ? ' checked' : ''}" data-action="toggle" data-id="${task.id}"
          aria-pressed="${task.completed}" aria-label="Tandai ${title} sebagai ${task.completed ? 'belum selesai' : 'selesai'}">${task.completed ? '✓' : ''}</button>
        <div class="task-info">
          <h4 class="${task.completed ? 'done' : ''}">${title}</h4>
          <div class="task-meta">
            <span class="badge badge-subject">${escapeHTML(task.subject)}</span>
            <span class="badge ${getPriorityClass(task.priority)}">${escapeHTML(task.priority)}</span>
            <span class="task-date${overdue ? ' overdue' : ''}">${overdue ? 'Terlambat · ' : ''}${formatDueLabel(task.dueDate)}</span>
          </div>
        </div>
      </div>
      ${action}
    </article>`;
}

function renderDashboard() {
  if (!$('display-username')) return;
  const total = state.tasks.length;
  const done = state.tasks.filter((t) => t.completed).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  setText('greeting', getGreeting());
  setText('display-username', state.username);
  setText('dash-active-tasks', total - done);
  setText('dash-focus-mins', getFocusToday());
  setText('dash-streak', getStreak());
  setText('dash-progress-text', `${done} dari ${total} tugas selesai (${percent}%)`);
  $('dash-progress-fill').style.width = `${percent}%`;
  $('dash-progress-bar').setAttribute('aria-valuenow', percent);

  const upcoming = state.tasks.filter((t) => !t.completed).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 3);
  $('dashboard-task-list').innerHTML = upcoming.length === 0
    ? '<p class="empty-state">Semua tugas selesai! Kerja bagus 🎉</p>'
    : upcoming.map((t) => taskItemHTML(t, true)).join('');
}

function renderTaskPage() {
  const list = $('full-task-list');
  if (!list) return;

  document.querySelectorAll('.pill').forEach((p) => {
    const active = p.dataset.filter === state.currentFilter;
    p.classList.toggle('active', active);
    p.setAttribute('aria-pressed', active);
  });

  const filters = { aktif: (t) => !t.completed, selesai: (t) => t.completed };
  const filtered = state.tasks.filter(filters[state.currentFilter] || (() => true));
  list.innerHTML = filtered.length === 0
    ? '<p class="empty-state">Tidak ada tugas di kategori ini.</p>'
    : filtered.map((t) => taskItemHTML(t)).join('');
}

function renderStats() {
  if (!$('stat-total-time')) return;
  const total = getFocusTotal();
  setText('stat-total-time', `${Math.floor(total / 60)}j ${total % 60}m`);
  setText('stat-completed-tasks', state.tasks.filter((t) => t.completed).length);
  setText('stat-streak', getStreak());

  // Grafik batang 7 hari terakhir (hari ini di paling kanan)
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(new Date(), i - 6);
    return { label: DAY_NAMES[d.getDay()], minutes: state.focusLog[dateKey(d)] || 0 };
  });
  const maxMinutes = Math.max(...days.map((d) => d.minutes));
  $('focus-chart').innerHTML = days.map((d) => {
    const height = d.minutes > 0 ? Math.max(10, Math.round((d.minutes / maxMinutes) * 120)) : 4;
    return `
      <div class="bar-col">
        <span class="bar-num">${d.minutes > 0 ? d.minutes : ''}</span>
        <div class="bar-fill${d.minutes > 0 ? '' : ' empty'}" style="height: ${height}px;"></div>
        <span class="bar-day">${d.label}</span>
      </div>`;
  }).join('');
}

function renderSettings() {
  if (!$('set-username')) return;
  $('set-username').value = state.username;
  $('set-focus-dur').value = state.focusDuration;
  $('set-break-dur').value = state.breakDuration;
  $('set-theme').value = state.theme;
  refreshAvatars();
}

function renderPageData() {
  renderDashboard();
  renderTaskPage();
  renderStats();
  renderSettings();
}

/* ==================== 8. INISIALISASI HALAMAN ==================== */
/* ----- Login & daftar ----- */
function initLogin() {
  const form = $('login-form');
  if (!form) return;

  let authMode = 'masuk';
  const tabs = document.querySelectorAll('.auth-tab');
  const [nameInput, emailInput, passInput] = ['register-name', 'login-email', 'login-password'].map($);
  const feedback = $('auth-feedback');
  const footer = $('auth-footer-text');

  const setFeedback = (message, isSuccess = false) => {
    feedback.textContent = message;
    feedback.classList.toggle('success', isSuccess);
  };

  // Simpan sesi (email + nama), lalu muat data milik akun itu.
  function enterDashboard(email, name) {
    localStorage.setItem(KEYS.SESSION, JSON.stringify({ loggedIn: true, email, name }));
    state = loadState();
    saveState();
    window.location.href = 'index.html';
  }

  function setAuthMode(mode) {
    authMode = mode;
    setFeedback('');
    tabs.forEach((t) => t.classList.toggle('active', t.dataset.auth === mode));
    $('register-name-group').classList.toggle('hidden', mode !== 'daftar');
    $('btn-auth-submit').textContent = capitalize(mode);
    passInput.autocomplete = mode === 'masuk' ? 'current-password' : 'new-password';
    footer.innerHTML = mode === 'masuk'
      ? 'Belum punya akun? <a href="#" id="toggle-auth-link">Daftar sekarang</a>'
      : 'Sudah punya akun? <a href="#" id="toggle-auth-link">Masuk di sini</a>';
  }

  tabs.forEach((tab) => tab.addEventListener('click', () => setAuthMode(tab.dataset.auth)));

  // Delegasi: link footer dibuat ulang tiap ganti mode.
  footer.addEventListener('click', (e) => {
    if (!e.target.closest('#toggle-auth-link')) return;
    e.preventDefault();
    setAuthMode(authMode === 'masuk' ? 'daftar' : 'masuk');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailInput.value.trim().toLowerCase();
    const password = passInput.value;
    const users = loadUsers();

    if (!email || !password) return setFeedback('Email dan kata sandi wajib diisi.');

    if (authMode === 'daftar') {
      const name = nameInput.value.trim() || capitalize(email.split('@')[0]) || DEFAULT_NAME;
      if (password.length < 4) return setFeedback('Kata sandi minimal 4 karakter.');
      if (users.some((u) => u.email === email)) return setFeedback('Email ini sudah terdaftar. Silakan pindah ke tab Masuk.');

      users.push({ name, email, password });
      saveUsers(users);
      setFeedback('Akun berhasil dibuat! Mengalihkan ke Dashboard...', true);
      setTimeout(() => enterDashboard(email, name), 300);
    } else {
      const user = users.find((u) => u.email === email);
      if (!user) return setFeedback('Akun belum terdaftar. Klik tab Daftar atau gunakan Lanjut dengan Google.');
      if (user.password !== password) return setFeedback('Kata sandi salah. Coba periksa kembali.');
      setFeedback('Berhasil masuk!', true);
      enterDashboard(email, user.name);
    }
  });

  // Simulasi: tidak ada OAuth sungguhan, hanya masuk memakai nama dari email yang diketik.
  $('btn-google-login').addEventListener('click', () => {
    const email = emailInput.value.trim().toLowerCase();
    const hasEmail = email.includes('@');
    enterDashboard(hasEmail ? email : 'tamu@google.local', hasEmail ? capitalize(email.split('@')[0]) : DEFAULT_NAME);
  });
}

/* ----- Halaman Tugas ----- */
function initTaskPage() {
  const form = $('task-form');
  if (!form) return;

  const [titleInput, subjectInput, dateInput, priorityInput] =
    ['input-task-title', 'input-task-subject', 'input-task-date', 'input-task-priority'].map($);
  const errorBox = $('task-error');
  dateInput.value = dateKey(); // default: hari ini

  // Mengembalikan pesan error, atau '' kalau semua valid.
  function validateTask(title, dueDate) {
    if (!title) return 'Judul tugas wajib diisi.';
    if (title.length < 3) return 'Judul tugas minimal 3 karakter.';
    if (!dueDate) return 'Tanggal tenggat wajib diisi.';
    if (Number.isNaN(parseDateKey(dueDate).getTime())) return 'Format tanggal tidak valid.';
    return '';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const message = validateTask(title, dateInput.value);
    titleInput.classList.toggle('invalid', title.length < 3);
    errorBox.textContent = message;
    if (message) return (title.length < 3 ? titleInput : dateInput).focus();

    state.tasks.unshift({
      id: Date.now(),
      title,
      subject: subjectInput.value.trim() || 'Umum',
      priority: priorityInput.value,
      dueDate: dateInput.value,
      completed: false
    });
    form.reset();
    dateInput.value = dateKey();
    saveState();
    renderPageData();
    titleInput.focus();
  });

  titleInput.addEventListener('input', () => {
    titleInput.classList.remove('invalid');
    errorBox.textContent = '';
  });

  document.querySelectorAll('.pill').forEach((pill) => pill.addEventListener('click', () => {
    state.currentFilter = pill.dataset.filter;
    saveState();
    renderPageData();
  }));
}

/* ----- Halaman Fokus ----- */
function initFocusPage() {
  const timerText = $('timer-text');
  if (!timerText) return;

  const ring = $('timer-ring');
  const btnStart = $('btn-timer-start');
  const select = $('focus-task-select');
  const RING_LENGTH = 615.75; // keliling lingkaran r=98

  let mode = 'fokus';
  let totalSeconds = state.focusDuration * 60;
  let remaining = totalSeconds;
  let interval = null;
  let endAt = 0;
  let running = false;

  // Isi dropdown tugas aktif; pilih otomatis kalau datang dari tombol "Kerjakan".
  select.innerHTML = '<option value="">Tanpa tugas tertentu</option>' +
    state.tasks.filter((t) => !t.completed).map((t) => `<option value="${t.id}">${escapeHTML(t.title)}</option>`).join('');
  const preselected = localStorage.getItem(KEYS.FOCUS_TASK);
  if (preselected) {
    select.value = preselected;
    localStorage.removeItem(KEYS.FOCUS_TASK);
  }

  function updateDisplay() {
    timerText.textContent = `${pad(Math.floor(remaining / 60))}:${pad(remaining % 60)}`;
    ring.style.strokeDashoffset = RING_LENGTH * (1 - (totalSeconds === 0 ? 0 : remaining / totalSeconds));
  }

  const stopTimer = () => { clearInterval(interval); running = false; };
  const secondsLeft = () => Math.max(0, Math.round((endAt - Date.now()) / 1000));

  function setMode(newMode) {
    stopTimer();
    btnStart.textContent = 'Mulai';
    mode = newMode;
    $('mode-fokus').classList.toggle('active', mode === 'fokus');
    $('mode-istirahat').classList.toggle('active', mode === 'istirahat');
    totalSeconds = (mode === 'fokus' ? state.focusDuration : state.breakDuration) * 60;
    remaining = totalSeconds;
    updateDisplay();
  }

  function finishSession() {
    stopTimer();
    const wasFocus = mode === 'fokus';
    if (wasFocus) addFocusMinutes(state.focusDuration);
    setMode(wasFocus ? 'istirahat' : 'fokus');
    setTimeout(() => alert(wasFocus ? 'Sesi fokus selesai! Waktunya istirahat sejenak.' : 'Waktu istirahat selesai! Siap fokus lagi?'), 50);
  }

  // Waktu dihitung dari jam sistem, jadi tetap akurat walau tab di latar belakang.
  function tick() {
    remaining = secondsLeft();
    updateDisplay();
    if (remaining === 0) finishSession();
  }

  $('mode-fokus').addEventListener('click', () => setMode('fokus'));
  $('mode-istirahat').addEventListener('click', () => setMode('istirahat'));
  $('btn-timer-reset').addEventListener('click', () => setMode(mode));

  btnStart.addEventListener('click', () => {
    if (running) {
      remaining = secondsLeft();
      stopTimer();
      btnStart.textContent = 'Lanjut';
    } else {
      running = true;
      endAt = Date.now() + remaining * 1000;
      btnStart.textContent = 'Jeda';
      interval = setInterval(tick, 250);
    }
  });

  updateDisplay();
}

/* ----- Halaman Pengaturan ----- */
function initSettingsPage() {
  const usernameInput = $('set-username');
  if (!usernameInput) return;

  // Nama panggilan; dikosongkan -> kembali ke nama saat mendaftar.
  usernameInput.addEventListener('input', (e) => {
    state.username = e.target.value.trim() || getAccountName();
    saveState();
    if (!state.avatar) refreshAvatars(); // huruf avatar ikut berubah
  });

  // Durasi dibatasi sesuai atribut min/max di HTML, lalu nilainya ditulis balik ke input.
  const bindDuration = (inputId, prop) => {
    const input = $(inputId);
    input.addEventListener('change', () => {
      const value = parseInt(input.value, 10);
      if (!Number.isNaN(value)) state[prop] = Math.min(Number(input.max), Math.max(Number(input.min), value));
      input.value = state[prop];
      saveState();
    });
  };
  bindDuration('set-focus-dur', 'focusDuration');
  bindDuration('set-break-dur', 'breakDuration');

  $('set-theme').addEventListener('change', (e) => {
    state.theme = e.target.value;
    saveState();
    applyTheme();
  });

  initAvatarUpload();
}

/* ==================== 9. FOTO PROFIL ==================== */
const AVATAR_SIZE = 128; // dikecilkan agar hemat ruang localStorage
const MAX_AVATAR_FILE = 5 * 1024 * 1024; // 5 MB

// Membaca gambar, memotong jadi persegi di tengah, lalu mengubahnya ke data URL JPEG.
function imageFileToAvatar(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const canvas = Object.assign(document.createElement('canvas'), { width: AVATAR_SIZE, height: AVATAR_SIZE });
        canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function initAvatarUpload() {
  const fileInput = $('set-avatar');
  const errorBox = $('avatar-error');

  $('btn-avatar-pick').addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    errorBox.textContent = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      errorBox.textContent = 'File harus berupa gambar (JPG, PNG, dsb.).';
    } else if (file.size > MAX_AVATAR_FILE) {
      errorBox.textContent = 'Ukuran foto maksimal 5 MB.';
    } else {
      try {
        state.avatar = await imageFileToAvatar(file);
        saveState();
        refreshAvatars();
      } catch (err) {
        errorBox.textContent = err.message;
      }
    }
    fileInput.value = ''; // supaya foto yang sama bisa dipilih lagi
  });

  $('btn-avatar-reset').addEventListener('click', () => {
    state.avatar = '';
    saveState();
    refreshAvatars();
    errorBox.textContent = '';
  });
}

/* ==================== MULAI ==================== */
let state = loadState();

function init() {
  const isLoginPage = Boolean($('login-form'));

  // Penjaga halaman: belum login -> ke login; sudah login -> jangan tampilkan login lagi.
  if (!isLoginPage && !hasSession()) return window.location.replace('login.html');
  if (isLoginPage && hasSession()) return window.location.replace('index.html');

  applyTheme();
  renderShell();
  if (window.lucide) window.lucide.createIcons(); // ikon di halaman login

  initLogin();
  initTaskPage();
  initFocusPage();
  initSettingsPage();
  renderPageData();
}

init();