    const I18N = {
      en: {
        appName: 'Sprint-Check',
        signIn: 'Sign In',
        register: 'Create Account',
        signOut: 'Sign out',
        fullName: 'Full name (e.g. Ferhat Çavdar)',
        email: 'Email address',
        password: 'Password (min 6 characters)',
        rolePM: 'PM — Projects, epics, sprints and team roles; also requirements and tests',
        roleBA: 'BA — Writes and updates requirements; writes and runs tests',
        roleQA: 'QA — Writes and runs tests (403 on project, epic, requirement and sprint changes)',
        authTitle: 'Welcome to Sprint-Check',
        authSubtitle: 'Sign in or create a team account so every requirement change and test run shows who made it.',
        qaWaitingTitle: 'No projects yet',
        qaWaitingDesc: 'You are signed in as QA or BA. Ask a PM to create the first project.',
        roleLabel: 'Role',
        signupRoleNote: 'New accounts start with the QA role. A PM can change it later.',
        team: 'Team',
        teamTitle: 'Team roles',
        teamHint: 'Only a PM can change roles. At least one PM must remain.',
        roleUpdated: 'Role updated.',
        close: 'Close',
        newProject: 'New project',
        createProject: 'Create project',
        projectName: 'Project name (e.g. Campus Library Portal)',
        projectDesc: 'Short description',
        archive: 'Archive',
        restore: 'Restore',
        edit: 'Edit',
        delete: 'Delete',
        save: 'Save',
        cancel: 'Cancel',
        copy: 'Copy',
        runReset: 'Start Run',
        pass: 'Pass',
        fail: 'Fail',
        stepProject: '1. Project',
        stepEpic: '2. Epic',
        stepReq: '3. Requirement',
        stepTest: '4. Test Case',
        stepSprint: '5. Sprint & Run',
        tabDashboard: 'Dashboard',
        tabBoard: 'Sprint Board',
        tabTrace: 'Traceability',
        tabEpics: 'Epics',
        tabReqs: 'Requirements',
        tabTests: 'Test Cases',
        tabHistory: 'History',
        welcomeStep: 'Step 1 of 5 · Start your workspace',
        welcomeTitle: 'Create your first project',
        welcomeDesc: 'After creating a project, we guide you step by step: Epic → Requirement → Test Case → Sprint & Live Run.',
        guideEpic: 'Step 2 of 5: Create an Epic to group your requirements (e.g. Book Borrowing Flow).',
        guideReq: 'Step 3 of 5: Add a functional Requirement under this Epic.',
        guideTest: 'Step 4 of 5: Add a Test Case with ordered steps for this Requirement.',
        guideSprint: 'Step 5 of 5: Run steps below or create a Sprint to see the Live Board update!',
        goToBoard: 'Next: Sprint Board →',
        dashboardTitle: 'Project Quality Dashboard',
        kpiReqs: 'Requirements',
        kpiVerified: 'Verified',
        kpiFailed: 'Failed',
        kpiCoverage: 'Test Coverage',
        needsAttention: 'Requirements Needing Attention',
        allGood: 'No failing requirements right now.',
        boardTitle: 'Live Sprint Board',
        newSprint: 'New sprint',
        sprintName: 'Sprint name (e.g. Sprint 1)',
        noSprints: 'No sprints yet. Create one to track requirements on the live board.',
        add: 'Add',
        progress: 'Progress',
        verifiedOf: 'verified',
        colWaiting: 'Waiting for tests',
        colFailed: 'Failed',
        colVerified: 'Verified',
        linkedTests: 'linked test(s)',
        traceTitle: 'Traceability Matrix',
        coverage: 'Coverage',
        showGaps: 'Show Gaps Only (No Tests)',
        showAll: 'Show All Requirements',
        thEpic: 'Epic',
        thReq: 'Requirement',
        thStatus: 'Status',
        thTests: 'Linked Test Cases & Steps',
        noTestsYet: 'No tests linked',
        epicsTitle: 'Epics',
        newEpic: 'New epic',
        epicTitle: 'Epic title (e.g. Ticket Purchasing)',
        epicDesc: 'Short description (optional)',
        noEpics: 'No epics yet. Add your first epic above.',
        reqsTitle: 'Requirements',
        newReq: 'New requirement',
        reqTitle: 'Requirement title (e.g. Block booking when capacity is full)',
        reqCriteria: 'Acceptance criteria (optional)',
        searchReqs: 'Search requirements...',
        allEpics: 'All epics',
        allStatuses: 'All statuses',
        noReqs: 'No matching requirements.',
        testsTitle: 'Test Cases & Execution',
        newTest: 'New test case',
        testTitle: 'Test case title (e.g. Capacity limit validation)',
        testSteps: 'One step per line (at least 1 required):\nOpen an active event\nTry booking ticket #101\nVerify "Capacity full" error appears',
        stepRequiredErr: 'Please enter at least one test step.',
        noTests: 'No test cases yet. Add a test case to verify requirements.',
        selectReqFirst: 'Create a requirement first.',
        selectEpicFirst: 'Create an epic first.',
        historyTitle: 'Audit History',
        noLogs: 'No activity recorded yet.',
        st_verified: 'VERIFIED',
        st_passed: 'PASSED',
        st_failed: 'FAILED',
        st_waiting: 'WAITING',
        st_pending: 'PENDING',
        st_not_run: 'NOT RUN',
        st_planned: 'PLANNED',
        st_active: 'ACTIVE',
        st_completed: 'COMPLETED',
        prio_High: 'High',
        prio_Medium: 'Medium',
        prio_Low: 'Low',
        mode: 'Mode',
        by: 'by',
        editProject: 'Edit project',
        editEpic: 'Edit epic',
        editReq: 'Edit requirement',
        remove: 'Remove',
        stepsCount: 'step(s)',
        reqCount: 'req(s)'
      },
      tr: {
        appName: 'Sprint-Check',
        signIn: 'Giriş Yap',
        register: 'Kayıt Ol',
        signOut: 'Çıkış',
        fullName: 'Ad Soyad (ör. Ferhat Çavdar)',
        email: 'E-posta adresi',
        password: 'Şifre (en az 6 karakter)',
        rolePM: 'PM — Proje, epik, sprint ve ekip rolleri; ayrıca gereksinim ve testler',
        roleBA: 'BA — Gereksinim yazma ve güncelleme; test yazma ve koşma',
        roleQA: 'QA — Test yazma ve koşma (proje, epik, gereksinim ve sprint değişikliğinde 403)',
        authTitle: 'Sprint-Check\'e Hoş Geldiniz',
        authSubtitle: 'Her gereksinim değişikliğini ve test koşumunu kimin yaptığının görünmesi için giriş yapın veya hesap oluşturun.',
        qaWaitingTitle: 'Henüz proje yok',
        qaWaitingDesc: 'QA veya BA rolüyle giriş yaptınız. İlk projeyi bir PM oluşturmalı.',
        roleLabel: 'Rol',
        signupRoleNote: 'Yeni hesaplar QA rolüyle açılır. Rolü daha sonra bir PM değiştirebilir.',
        team: 'Ekip',
        teamTitle: 'Ekip rolleri',
        teamHint: 'Rolleri yalnızca PM değiştirebilir. En az bir PM kalmalıdır.',
        roleUpdated: 'Rol güncellendi.',
        close: 'Kapat',
        newProject: 'Yeni proje',
        createProject: 'Proje oluştur',
        projectName: 'Proje adı (ör. OkanBilet)',
        projectDesc: 'Kısa açıklama',
        archive: 'Arşivle',
        restore: 'Geri Al',
        edit: 'Düzenle',
        delete: 'Sil',
        save: 'Kaydet',
        cancel: 'İptal',
        copy: 'Kopyala',
        runReset: 'Koşum Başlat',
        pass: 'Geçti',
        fail: 'Kaldı',
        stepProject: '1. Proje',
        stepEpic: '2. Epik',
        stepReq: '3. Gereksinim',
        stepTest: '4. Test',
        stepSprint: '5. Sprint & Koşum',
        tabDashboard: 'Özet',
        tabBoard: 'Sprint Panosu',
        tabTrace: 'İzlenebilirlik',
        tabEpics: 'Epikler',
        tabReqs: 'Gereksinimler',
        tabTests: 'Test Senaryoları',
        tabHistory: 'Geçmiş',
        welcomeStep: 'Adım 1 / 5 · Çalışma alanını başlat',
        welcomeTitle: 'İlk projeni oluştur',
        welcomeDesc: 'Proje adını girdikten sonra sistem seni sırayla yönlendirecek: Epik → Gereksinim → Test → Sprint & Canlı Koşum.',
        guideEpic: 'Adım 2 / 5: Gereksinimleri gruplamak için ilk epik kaydını oluştur.',
        guideReq: 'Adım 3 / 5: Bu epik altına bir fonksiyonel gereksinim ekle.',
        guideTest: 'Adım 4 / 5: Bu gereksinim için sıralı adımlı bir test senaryosu yaz.',
        guideSprint: 'Adım 5 / 5: Aşağıdan adımları Geçti/Kaldı yap veya Sprint oluşturup canlı panoyu gör!',
        goToBoard: 'Sonraki: Sprint Panosu →',
        dashboardTitle: 'Proje Kalite Özeti',
        kpiReqs: 'Gereksinim',
        kpiVerified: 'Doğrulandı',
        kpiFailed: 'Başarısız',
        kpiCoverage: 'Test Kapsama',
        needsAttention: 'Dikkat Gerektiren Gereksinimler',
        allGood: 'Şu an başarısız gereksinim yok.',
        boardTitle: 'Canlı Sprint Panosu',
        newSprint: 'Yeni sprint',
        sprintName: 'Sprint adı (ör. Sprint 1)',
        noSprints: 'Henüz sprint yok. Canlı panoda takip etmek için oluşturun.',
        add: 'Ekle',
        progress: 'İlerleme',
        verifiedOf: 'doğrulandı',
        colWaiting: 'Test bekliyor',
        colFailed: 'Başarısız',
        colVerified: 'Doğrulandı',
        linkedTests: 'bağlı test',
        traceTitle: 'İzlenebilirlik Matrisi',
        coverage: 'Kapsama',
        showGaps: 'Sadece Testi Olmayanları Göster',
        showAll: 'Tüm Gereksinimleri Göster',
        thEpic: 'Epik',
        thReq: 'Gereksinim',
        thStatus: 'Durum',
        thTests: 'Bağlı Test Senaryoları ve Adımlar',
        noTestsYet: 'Test bağlı değil',
        epicsTitle: 'Epikler',
        newEpic: 'Yeni epik',
        epicTitle: 'Epik başlığı (ör. Bilet Alma)',
        epicDesc: 'Kısa açıklama (opsiyonel)',
        noEpics: 'Henüz epik yok. Yukarıdan ilk epiki ekleyin.',
        reqsTitle: 'Gereksinimler',
        newReq: 'Yeni gereksinim',
        reqTitle: 'Gereksinim (ör. Kontenjan dolunca bilet satılmamalı)',
        reqCriteria: 'Kabul kriteri (opsiyonel)',
        searchReqs: 'Gereksinim ara...',
        allEpics: 'Tüm epikler',
        allStatuses: 'Tüm durumlar',
        noReqs: 'Eşleşen gereksinim bulunamadı.',
        testsTitle: 'Test Senaryoları ve Koşum',
        newTest: 'Yeni test senaryosu',
        testTitle: 'Test başlığı (ör. Kontenjan sınırı kontrolü)',
        testSteps: 'Her satıra bir adım yazın (en az 1 adım zorunlu):\nEtkinliği aç\n101. bileti al\nKontenjan dolu uyarısını gör',
        stepRequiredErr: 'En az bir test adımı girmeniz gerekiyor.',
        noTests: 'Henüz test senaryosu yok. Gereksinimleri doğrulamak için ekleyin.',
        selectReqFirst: 'Önce bir gereksinim oluşturun.',
        selectEpicFirst: 'Önce bir epik oluşturun.',
        historyTitle: 'İşlem Geçmişi',
        noLogs: 'Henüz işlem kaydı yok.',
        st_verified: 'DOĞRULANDI',
        st_passed: 'GEÇTİ',
        st_failed: 'BAŞARISIZ',
        st_waiting: 'BEKLİYOR',
        st_pending: 'BEKLİYOR',
        st_not_run: 'KOŞULMADI',
        st_planned: 'PLANLANDI',
        st_active: 'AKTİF',
        st_completed: 'TAMAMLANDI',
        prio_High: 'Yüksek',
        prio_Medium: 'Orta',
        prio_Low: 'Düşük',
        mode: 'Mod',
        by: 'ekleyen:',
        editProject: 'Projeyi düzenle',
        editEpic: 'Epiki düzenle',
        editReq: 'Gereksinimi düzenle',
        remove: 'Çıkar',
        stepsCount: 'adım',
        reqCount: 'gereksinim'
      }
    };

    const state = {
      lang: localStorage.getItem('sc_lang') || 'en',
      theme: localStorage.getItem('sc_theme') || 'light',
      dbMode: '...',
      dbError: null,
      user: null,
      authMode: 'login',
      authError: '',
      projects: [],
      selectedProjectId: Number(localStorage.getItem('sc_project_id')) || null,
      ws: null,
      tab: 'dashboard',
      selectedSprintId: null,
      showEpicForm: false,
      showReqForm: false,
      showTestForm: false,
      showSprintForm: false,
      selectedEpicForReq: null,
      selectedReqForTest: null,
      reqSearch: '',
      reqEpicFilter: 'all',
      reqStatusFilter: 'all',
      traceGapsOnly: false,
      modal: null,
      toast: null
    };

    const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    function esc(v) { return String(v ?? '').replace(/[&<>"']/g, ch => ESC_MAP[ch]); }
    function t(k) { return (I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k; }
    function badgeLabel(st) { return t('st_' + st) || String(st || '').toUpperCase(); }
    function canManageEpics() { return Boolean(state.user && state.user.role === 'PM'); }
    function canManageReqs() { return Boolean(state.user && ['PM', 'BA'].includes(state.user.role)); }
    function canManageSprints() { return Boolean(state.user && state.user.role === 'PM'); }
    function canManageProjects() { return Boolean(state.user && state.user.role === 'PM'); }

    function applyTheme() {
      document.documentElement.setAttribute('data-theme', state.theme);
      document.documentElement.setAttribute('lang', state.lang);
    }

    let toastTimer = null;
    function notify(msg) {
      state.toast = msg;
      renderToast();
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { state.toast = null; renderToast(); }, 3200);
    }

    function renderToast() {
      const old = document.querySelector('.toast');
      if (old) old.remove();
      if (!state.toast) return;
      const el = document.createElement('div');
      el.className = 'toast';
      el.textContent = state.toast;
      document.body.appendChild(el);
    }

    async function api(url, opts = {}) {
      const res = await fetch(url, {
        ...opts,
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) }
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: 'Request failed' }));
        const err = new Error(body.error || 'Request failed');
        err.status = res.status;
        err.code = body.code;
        if (res.status === 401 && !url.startsWith('/api/auth/')) {
          state.user = null;
          state.ws = null;
          state.projects = [];
          render();
        }
        throw err;
      }
      return res.status === 204 ? null : res.json();
    }

    async function init() {
      applyTheme();
      const st = await api('/api/status').catch(() => ({ database: 'Unknown', db_error: null }));
      state.dbMode = st.database;
      state.dbError = st.db_error || null;
      const me = await api('/api/auth/me').catch(() => ({ user: null }));
      state.user = me.user || null;
      if (state.user) {
        await bootstrapWorkspace();
      }
      render();
    }

    async function bootstrapWorkspace() {
      await loadProjects();
      if (state.selectedProjectId && state.projects.some(p => p.id === state.selectedProjectId)) {
        await loadWorkspace(state.selectedProjectId);
      } else if (state.projects.length) {
        const firstActive = state.projects.find(p => !p.archived) || state.projects[0];
        state.selectedProjectId = firstActive.id;
        localStorage.setItem('sc_project_id', String(firstActive.id));
        await loadWorkspace(firstActive.id);
      } else {
        state.selectedProjectId = null;
        state.ws = null;
      }
    }

    async function loadProjects() {
      state.projects = await api('/api/projects');
    }

    async function loadWorkspace(projectId) {
      state.ws = await api(`/api/projects/${projectId}/workspace`);
      if (state.ws.epics.length && !state.ws.epics.some(e => e.id === state.selectedEpicForReq)) {
        state.selectedEpicForReq = state.ws.epics[0].id;
      }
      if (state.ws.requirements.length && !state.ws.requirements.some(r => r.id === state.selectedReqForTest)) {
        state.selectedReqForTest = state.ws.requirements[0].id;
      }
      if (state.ws.sprints.length && !state.ws.sprints.some(s => s.id === state.selectedSprintId)) {
        state.selectedSprintId = state.ws.sprints[0].id;
      } else if (!state.ws.sprints.length) {
        state.selectedSprintId = null;
      }
    }

    function renderTopbar() {
      const options = state.projects.map(p =>
        `<option value="${p.id}" ${p.id === state.selectedProjectId ? 'selected' : ''}>${esc(p.name)}${p.archived ? ' (Archived)' : ''}</option>`
      ).join('');

      const authArea = state.user ? `
        ${state.projects.length ? `<select id="projectSelect">${options}</select>` : ''}
        ${canManageProjects() ? `<button class="primary" data-action="open-new-project">${esc(t('newProject'))}</button>` : ''}
        ${canManageProjects() ? `<button data-action="open-team">${esc(t('team'))}</button>` : ''}
        <span class="badge role">${esc(t('roleLabel'))}: ${esc(state.user.role)}</span>
        <button data-action="logout">${esc(state.user.name)} · ${esc(t('signOut'))}</button>
      ` : '';

      return `
        <header class="topbar">
          <div class="brand">
            <div class="brand-icon">✓</div>
            <span>${esc(t('appName'))}</span>
            <span class="badge ${state.dbError ? 'failed' : 'neutral'}">${esc(t('mode'))}: ${esc(state.dbMode)}</span>
          </div>
          <div class="topbar-right">
            ${authArea}
            <button data-action="toggle-lang">${state.lang === 'en' ? 'TR' : 'EN'}</button>
            <button data-action="toggle-theme" title="Theme">${state.theme === 'light' ? '☾' : '☀'}</button>
          </div>
        </header>
      `;
    }

    function renderAuth() {
      const isReg = state.authMode === 'register';
      return `
        <main class="shell">
          <div class="card wizard-center">
            <h2 style="margin:0 0 6px">${esc(t('authTitle'))}</h2>
            <p class="muted" style="margin:0 0 18px">${esc(t('authSubtitle'))}</p>
            <div class="auth-tabs">
              <button type="button" class="auth-tab ${!isReg ? 'active' : ''}" data-action="auth-mode" data-mode="login">${esc(t('signIn'))}</button>
              <button type="button" class="auth-tab ${isReg ? 'active' : ''}" data-action="auth-mode" data-mode="register">${esc(t('register'))}</button>
            </div>
            ${state.authError ? `<div class="alert-err" style="margin-bottom:12px">${esc(state.authError)}</div>` : ''}
            <form id="authForm" style="display:grid;gap:10px">
              ${isReg ? `<input name="name" required maxlength="200" placeholder="${esc(t('fullName'))}" />` : ''}
              <input name="email" type="email" required maxlength="200" placeholder="${esc(t('email'))}" />
              <input name="password" type="password" required minlength="6" placeholder="${esc(t('password'))}" />
              ${isReg ? `<p class="muted" style="margin:0">${esc(t('signupRoleNote'))}</p>` : ''}
              <button type="submit" class="primary">${esc(isReg ? t('register') : t('signIn'))}</button>
            </form>
          </div>
        </main>
      `;
    }

    function renderWelcome() {
      if (!canManageProjects()) {
        return `
          <main class="shell">
            <div class="card wizard-center">
              <h2 style="margin:0 0 8px">${esc(t('qaWaitingTitle'))}</h2>
              <p class="muted" style="margin:0">${esc(t('qaWaitingDesc'))}</p>
            </div>
          </main>
        `;
      }
      return `
        <main class="shell">
          <div class="card wizard-center">
            <div class="wizard-step-tag">${esc(t('welcomeStep'))}</div>
            <h2 style="margin:0 0 8px">${esc(t('welcomeTitle'))}</h2>
            <p class="muted" style="margin:0 0 18px">${esc(t('welcomeDesc'))}</p>
            <form id="welcomeProjectForm" style="display:grid;gap:10px">
              <input name="name" required maxlength="200" placeholder="${esc(t('projectName'))}" autofocus />
              <input name="description" maxlength="2000" placeholder="${esc(t('projectDesc'))}" />
              <button type="submit" class="primary">${esc(t('createProject'))} →</button>
            </form>
          </div>
        </main>
      `;
    }

    function renderHero() {
      const ws = state.ws;
      const p = ws.project;
      const hasEpic = ws.epics.length > 0;
      const hasReq = ws.requirements.length > 0;
      const hasTest = ws.requirements.some(r => r.tests.length > 0);
      const hasSprint = ws.sprints.length > 0;

      const pills = [
        { label: t('stepProject'), done: true, current: false, tab: 'dashboard' },
        { label: t('stepEpic'), done: hasEpic, current: !hasEpic && state.tab === 'epics', tab: 'epics' },
        { label: t('stepReq'), done: hasReq, current: hasEpic && !hasReq && state.tab === 'requirements', tab: 'requirements' },
        { label: t('stepTest'), done: hasTest, current: hasReq && !hasTest && state.tab === 'tests', tab: 'tests' },
        { label: t('stepSprint'), done: hasSprint, current: hasTest && !hasSprint && state.tab === 'board', tab: 'board' }
      ];

      return `
        <section class="hero">
          <div class="hero-top">
            <div>
              <h1>${esc(p.name)}</h1>
              <p>${esc(p.description || 'CENG413 · Requirements, sprints & live test tracker')}${p.created_by ? ` · ${esc(t('by'))} ${esc(p.created_by)}` : ''}</p>
            </div>
            ${canManageProjects() ? `
              <div class="row-actions">
                <button class="sm" data-action="open-edit-project">${esc(t('edit'))}</button>
                <button class="sm" data-action="toggle-archive-project">${esc(p.archived ? t('restore') : t('archive'))}</button>
              </div>
            ` : ''}
          </div>
          <div class="stepper">
            ${pills.map(s => `
              <button class="step-pill ${s.done ? 'done' : ''} ${s.current ? 'current' : ''}" data-action="set-tab" data-tab="${s.tab}">
                ${s.done ? '✓ ' : ''}${esc(s.label)}
              </button>
            `).join('')}
          </div>
        </section>
      `;
    }

    function renderTabs() {
      const items = [
        ['dashboard', t('tabDashboard')],
        ['board', t('tabBoard')],
        ['trace', t('tabTrace')],
        ['epics', t('tabEpics')],
        ['requirements', t('tabReqs')],
        ['tests', t('tabTests')],
        ['history', t('tabHistory')]
      ];
      return `
        <nav class="tabs">
          ${items.map(([id, label]) => `
            <button class="tab ${state.tab === id ? 'active' : ''}" data-action="set-tab" data-tab="${id}">${esc(label)}</button>
          `).join('')}
        </nav>
      `;
    }

    function renderDashboard() {
      const { summary, requirements, epics, sprints } = state.ws;
      const failedReqs = requirements.filter(r => r.derived_status === 'failed');
      const hasTest = requirements.some(r => r.tests.length > 0);
      const nextStepBtn = !epics.length
        ? (canManageEpics() ? `<button class="primary" data-action="goto-step" data-tab="epics">${esc(t('stepEpic'))} →</button>` : '')
        : !requirements.length
          ? (canManageReqs() ? `<button class="primary" data-action="goto-step" data-tab="requirements">${esc(t('stepReq'))} →</button>` : '')
          : !hasTest
            ? `<button class="primary" data-action="goto-step" data-tab="tests">${esc(t('stepTest'))} →</button>`
            : !sprints.length && canManageSprints()
              ? `<button class="primary" data-action="goto-step" data-tab="board">${esc(t('goToBoard'))}</button>`
              : '';

      return `
        <div class="card">
          <div class="card-header">
            <h2>${esc(t('dashboardTitle'))}</h2>
            ${nextStepBtn}
          </div>
          <div class="kpis">
            <div class="kpi"><div class="num">${summary.total_requirements}</div><div class="lbl">${esc(t('kpiReqs'))}</div></div>
            <div class="kpi"><div class="num">${summary.verified}</div><div class="lbl">${esc(t('kpiVerified'))}</div></div>
            <div class="kpi"><div class="num">${summary.failed}</div><div class="lbl">${esc(t('kpiFailed'))}</div></div>
            <div class="kpi"><div class="num">${summary.coverage_pct}%</div><div class="lbl">${esc(t('kpiCoverage'))}</div></div>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h2>${esc(t('needsAttention'))}</h2></div>
          ${failedReqs.length
            ? failedReqs.map(r => `
              <div class="row">
                <div class="row-main">
                  <strong>${esc(r.code)} · ${esc(r.title)}</strong>
                  <div class="muted">${esc(r.epic_title)}</div>
                </div>
                <div class="row-actions">
                  <span class="badge failed">${esc(badgeLabel('failed'))}</span>
                  <button class="sm" data-action="open-req-tests" data-id="${r.id}">${esc(t('tabTests'))}</button>
                </div>
              </div>
            `).join('')
            : `<p class="muted" style="margin:0">${esc(t('allGood'))}</p>`
          }
        </div>
      `;
    }

    function renderEpics() {
      const { epics } = state.ws;
      const allowEpics = canManageEpics();
      const showGuide = epics.length === 0 && allowEpics;
      return `
        ${showGuide ? `<div class="guide-banner"><span>${esc(t('guideEpic'))}</span></div>` : ''}
        <div class="card">
          <div class="card-header">
            <h2>${esc(t('epicsTitle'))}</h2>
            ${allowEpics ? `<button class="primary" data-action="toggle-form" data-form="epic">${esc(t('newEpic'))}</button>` : ''}
          </div>
          ${(allowEpics && (state.showEpicForm || showGuide)) ? `
            <form id="epicForm" class="form-box">
              <div class="form-row">
                <input name="title" required maxlength="200" placeholder="${esc(t('epicTitle'))}" />
                <select name="priority">
                  <option value="High">${esc(t('prio_High'))}</option>
                  <option value="Medium" selected>${esc(t('prio_Medium'))}</option>
                  <option value="Low">${esc(t('prio_Low'))}</option>
                </select>
              </div>
              <input name="description" maxlength="2000" placeholder="${esc(t('epicDesc'))}" />
              <div class="row-actions">
                <button type="submit" class="primary">${esc(t('save'))}</button>
                ${!showGuide ? `<button type="button" data-action="toggle-form" data-form="epic">${esc(t('cancel'))}</button>` : ''}
              </div>
            </form>
          ` : ''}
          ${epics.length ? epics.map(e => `
            <div class="row">
              <div class="row-main">
                <strong>${esc(e.title)}</strong>${e.description ? ` — <span class="muted">${esc(e.description)}</span>` : ''}
                <div class="muted">${e.requirement_count} ${esc(t('reqCount'))}${e.created_by ? ` · ${esc(t('by'))} ${esc(e.created_by)}` : ''}</div>
              </div>
              <div class="row-actions">
                <span class="badge ${esc(e.priority)}">${esc(t('prio_' + e.priority))}</span>
                ${canManageReqs() ? `<button class="sm" data-action="add-req-for-epic" data-id="${e.id}">+ ${esc(t('stepReq'))}</button>` : ''}
                ${allowEpics ? `
                  <button class="sm" data-action="open-edit-epic" data-id="${e.id}">${esc(t('edit'))}</button>
                  <button class="sm danger" data-action="delete-epic" data-id="${e.id}">${esc(t('delete'))}</button>
                ` : ''}
              </div>
            </div>
          `).join('') : `<p class="muted" style="margin:0">${esc(t('noEpics'))}</p>`}
        </div>
      `;
    }

    function getFilteredReqs() {
      const q = state.reqSearch.toLowerCase();
      return state.ws.requirements.filter(r => {
        if (state.reqEpicFilter !== 'all' && String(r.epic_id) !== String(state.reqEpicFilter)) return false;
        if (state.reqStatusFilter !== 'all' && r.derived_status !== state.reqStatusFilter) return false;
        if (q && !(`${r.code} ${r.title} ${r.acceptance_criteria} ${r.epic_title}`.toLowerCase().includes(q))) return false;
        return true;
      });
    }

    function renderReqRowsHtml() {
      const list = getFilteredReqs();
      const allowReqs = canManageReqs();
      if (!list.length) return `<p class="muted" style="margin:8px 0 0">${esc(t('noReqs'))}</p>`;
      return list.map(r => `
        <div class="row">
          <div class="row-main">
            <strong>${esc(r.code)} · ${esc(r.title)}</strong>
            <div class="muted">${esc(r.epic_title)} · ${r.tests.length} ${esc(t('linkedTests'))}${r.created_by ? ` · ${esc(t('by'))} ${esc(r.created_by)}` : ''}${r.acceptance_criteria ? ' · ' + esc(r.acceptance_criteria) : ''}</div>
          </div>
          <div class="row-actions">
            <span class="badge ${esc(r.derived_status)}">${esc(badgeLabel(r.derived_status))}</span>
            <button class="sm" data-action="open-req-tests" data-id="${r.id}">${esc(t('tabTests'))}</button>
            ${allowReqs ? `
              <button class="sm" data-action="open-edit-req" data-id="${r.id}">${esc(t('edit'))}</button>
              <button class="sm danger" data-action="delete-req" data-id="${r.id}">${esc(t('delete'))}</button>
            ` : ''}
          </div>
        </div>
      `).join('');
    }

    function renderRequirements() {
      const { epics, requirements } = state.ws;
      const allowReqs = canManageReqs();
      const showGuide = epics.length > 0 && requirements.length === 0 && allowReqs;
      const epicOptions = epics.map(e =>
        `<option value="${e.id}" ${e.id === state.selectedEpicForReq ? 'selected' : ''}>${esc(e.title)}</option>`
      ).join('');
      const filterEpicOptions = epics.map(e =>
        `<option value="${e.id}" ${String(e.id) === String(state.reqEpicFilter) ? 'selected' : ''}>${esc(e.title)}</option>`
      ).join('');

      return `
        ${showGuide ? `<div class="guide-banner"><span>${esc(t('guideReq'))}</span></div>` : ''}
        <div class="card">
          <div class="card-header">
            <h2>${esc(t('reqsTitle'))}</h2>
            ${(epics.length && allowReqs) ? `<button class="primary" data-action="toggle-form" data-form="req">${esc(t('newReq'))}</button>` : ''}
          </div>
          ${!epics.length ? `<p class="muted">${esc(t('selectEpicFirst'))}${canManageEpics() ? ` <button class="sm primary" data-action="goto-step" data-tab="epics">${esc(t('stepEpic'))}</button>` : ''}</p>` : `
            ${(allowReqs && (state.showReqForm || showGuide)) ? `
              <form id="reqForm" class="form-box">
                <div class="form-row">
                  <select name="epic_id" required>${epicOptions}</select>
                  <input name="title" required maxlength="200" placeholder="${esc(t('reqTitle'))}" />
                </div>
                <input name="acceptance_criteria" maxlength="2000" placeholder="${esc(t('reqCriteria'))}" />
                <div class="row-actions">
                  <button type="submit" class="primary">${esc(t('save'))}</button>
                  ${!showGuide ? `<button type="button" data-action="toggle-form" data-form="req">${esc(t('cancel'))}</button>` : ''}
                </div>
              </form>
            ` : ''}
            <div class="form-row" style="margin-bottom:10px">
              <input id="reqSearchInput" placeholder="${esc(t('searchReqs'))}" value="${esc(state.reqSearch)}" />
              <select id="reqEpicFilter">
                <option value="all">${esc(t('allEpics'))}</option>
                ${filterEpicOptions}
              </select>
              <select id="reqStatusFilter">
                <option value="all" ${state.reqStatusFilter === 'all' ? 'selected' : ''}>${esc(t('allStatuses'))}</option>
                <option value="verified" ${state.reqStatusFilter === 'verified' ? 'selected' : ''}>${esc(badgeLabel('verified'))}</option>
                <option value="failed" ${state.reqStatusFilter === 'failed' ? 'selected' : ''}>${esc(badgeLabel('failed'))}</option>
                <option value="waiting" ${state.reqStatusFilter === 'waiting' ? 'selected' : ''}>${esc(badgeLabel('waiting'))}</option>
              </select>
            </div>
            <div id="reqListWrap">${renderReqRowsHtml()}</div>
          `}
        </div>
      `;
    }

    function renderTests() {
      const { requirements } = state.ws;
      const allTests = requirements.flatMap(r => r.tests.map(tc => ({ ...tc, req_code: r.code, req_title: r.title, req_status: r.derived_status })));
      const showGuide = requirements.length > 0 && allTests.length === 0;
      const reqOptions = requirements.map(r =>
        `<option value="${r.id}" ${r.id === state.selectedReqForTest ? 'selected' : ''}>${esc(r.code)} · ${esc(r.title)}</option>`
      ).join('');

      return `
        ${showGuide ? `<div class="guide-banner"><span>${esc(t('guideTest'))}</span></div>` : ''}
        ${(!showGuide && allTests.length > 0) ? `
          <div class="guide-banner">
            <span>${esc(t('guideSprint'))}</span>
            <button class="primary sm" data-action="set-tab" data-tab="board">${esc(t('goToBoard'))}</button>
          </div>
        ` : ''}
        <div class="card">
          <div class="card-header">
            <h2>${esc(t('testsTitle'))}</h2>
            <div class="row-actions">
              ${requirements.length ? `<button class="primary" data-action="toggle-form" data-form="test">${esc(t('newTest'))}</button>` : ''}
            </div>
          </div>
          ${!requirements.length ? `<p class="muted">${esc(t('selectReqFirst'))}${canManageReqs() ? ` <button class="sm primary" data-action="goto-step" data-tab="requirements">${esc(t('stepReq'))}</button>` : ''}</p>` : `
            ${(state.showTestForm || showGuide) ? `
              <form id="testForm" class="form-box">
                <div class="form-row">
                  <select name="requirement_id" required>${reqOptions}</select>
                  <input name="title" required maxlength="200" placeholder="${esc(t('testTitle'))}" />
                </div>
                <textarea name="steps" required rows="3" placeholder="${esc(t('testSteps'))}"></textarea>
                <div class="row-actions">
                  <button type="submit" class="primary">${esc(t('save'))}</button>
                  ${!showGuide ? `<button type="button" data-action="toggle-form" data-form="test">${esc(t('cancel'))}</button>` : ''}
                </div>
              </form>
            ` : ''}
            ${allTests.length ? allTests.map(tc => `
              <div class="row" style="display:block">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
                  <div>
                    <strong>${esc(tc.code)} · ${esc(tc.title)}</strong>
                    <div class="muted">${esc(tc.req_code)} · ${esc(tc.req_title)} · ${tc.steps.length} ${esc(t('stepsCount'))}${tc.created_by ? ` · ${esc(t('by'))} ${esc(tc.created_by)}` : ''} · <span class="badge ${esc(tc.req_status)}">${esc(badgeLabel(tc.req_status))}</span></div>
                  </div>
                  <div class="row-actions">
                    <button class="sm" data-action="copy-test" data-id="${tc.id}">${esc(t('copy'))}</button>
                    <button class="sm primary" data-action="reset-test" data-id="${tc.id}">${esc(t('runReset'))}</button>
                    <button class="sm danger" data-action="delete-test" data-id="${tc.id}">${esc(t('delete'))}</button>
                  </div>
                </div>
                <div class="step-list">
                  <div style="margin-bottom:6px"><span class="badge ${esc(tc.run_state)}">${esc(badgeLabel(tc.run_state))}</span></div>
                  ${tc.steps.map(s => `
                    <div class="step-item">
                      <span><strong>#${s.step_order}</strong> ${esc(s.instruction)} <span class="badge ${esc(s.status)}">${esc(badgeLabel(s.status))}</span></span>
                      <span class="row-actions">
                        <button class="sm ok" data-action="step-status" data-id="${s.id}" data-status="passed">${esc(t('pass'))}</button>
                        <button class="sm danger" data-action="step-status" data-id="${s.id}" data-status="failed">${esc(t('fail'))}</button>
                      </span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('') : `<p class="muted" style="margin:0">${esc(t('noTests'))}</p>`}
          `}
        </div>
      `;
    }

    function renderBoard() {
      const { sprints, requirements } = state.ws;
      const allowSprints = canManageSprints();
      const activeSprint = sprints.find(s => s.id === state.selectedSprintId) || null;
      const sprintReqIds = new Set(activeSprint ? activeSprint.requirement_ids : []);
      const inSprint = requirements.filter(r => sprintReqIds.has(r.id));
      const available = requirements.filter(r => !sprintReqIds.has(r.id));

      const waiting = inSprint.filter(r => r.derived_status === 'waiting');
      const failed = inSprint.filter(r => r.derived_status === 'failed');
      const verified = inSprint.filter(r => r.derived_status === 'verified');
      const pct = inSprint.length ? Math.round((verified.length / inSprint.length) * 100) : 0;

      const renderCard = r => `
        <div class="b-card">
          <div class="b-card-title" data-action="open-req-tests" data-id="${r.id}">${esc(r.code)} · ${esc(r.title)}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
            <span class="muted">${r.tests.length} ${esc(t('linkedTests'))}</span>
            ${allowSprints ? `<button class="sm danger" data-action="remove-sprint-req" data-sprint="${activeSprint.id}" data-req="${r.id}">${esc(t('remove'))}</button>` : ''}
          </div>
        </div>
      `;

      return `
        <div class="card">
          <div class="card-header">
            <h2>${esc(t('boardTitle'))}</h2>
            <div class="row-actions">
              ${sprints.length ? `
                <select id="sprintSelect" style="width:auto">
                  ${sprints.map(s => `<option value="${s.id}" ${s.id === state.selectedSprintId ? 'selected' : ''}>${esc(s.name)} (${esc(badgeLabel(s.status))})</option>`).join('')}
                </select>
              ` : ''}
              ${allowSprints ? `<button class="primary" data-action="toggle-form" data-form="sprint">${esc(t('newSprint'))}</button>` : ''}
            </div>
          </div>
          ${(allowSprints && (state.showSprintForm || !sprints.length)) ? `
            <form id="sprintForm" class="form-box">
              <div class="form-row">
                <input name="name" required maxlength="200" placeholder="${esc(t('sprintName'))}" />
                <select name="status">
                  <option value="active">${esc(badgeLabel('active'))}</option>
                  <option value="planned">${esc(badgeLabel('planned'))}</option>
                  <option value="completed">${esc(badgeLabel('completed'))}</option>
                </select>
              </div>
              <div class="row-actions">
                <button type="submit" class="primary">${esc(t('save'))}</button>
                ${sprints.length ? `<button type="button" data-action="toggle-form" data-form="sprint">${esc(t('cancel'))}</button>` : ''}
              </div>
            </form>
          ` : ''}
          ${!activeSprint ? `<p class="muted" style="margin:0">${esc(t('noSprints'))}</p>` : `
            ${allowSprints ? `
              <div class="form-row" style="align-items:center;margin-bottom:10px">
                <select id="sprintStateSelect">
                  <option value="planned" ${activeSprint.status === 'planned' ? 'selected' : ''}>${esc(badgeLabel('planned'))}</option>
                  <option value="active" ${activeSprint.status === 'active' ? 'selected' : ''}>${esc(badgeLabel('active'))}</option>
                  <option value="completed" ${activeSprint.status === 'completed' ? 'selected' : ''}>${esc(badgeLabel('completed'))}</option>
                </select>
                ${available.length ? `
                  <form id="sprintAddReqForm" style="display:flex;gap:8px;flex:2">
                    <select name="requirement_id" style="flex:1">
                      ${available.map(r => `<option value="${r.id}">${esc(r.code)} · ${esc(r.title)}</option>`).join('')}
                    </select>
                    <button type="submit" class="primary">${esc(t('add'))}</button>
                  </form>
                ` : ''}
                <button class="sm danger" data-action="delete-sprint" data-id="${activeSprint.id}" style="flex:0">${esc(t('delete'))}</button>
              </div>
            ` : ''}
            <div class="muted">${esc(t('progress'))}: ${pct}% (${verified.length}/${inSprint.length} ${esc(t('verifiedOf'))})${activeSprint.created_by ? ` · ${esc(t('by'))} ${esc(activeSprint.created_by)}` : ''}</div>
            <div class="progress-wrap"><div class="progress-bar" style="width:${pct}%"></div></div>
            <div class="board">
              <div class="col"><h4>${esc(t('colWaiting'))} (${waiting.length})</h4>${waiting.map(renderCard).join('')}</div>
              <div class="col"><h4>${esc(t('colFailed'))} (${failed.length})</h4>${failed.map(renderCard).join('')}</div>
              <div class="col"><h4>${esc(t('colVerified'))} (${verified.length})</h4>${verified.map(renderCard).join('')}</div>
            </div>
          `}
        </div>
      `;
    }

    function renderTrace() {
      const { requirements, summary } = state.ws;
      const rows = state.traceGapsOnly ? requirements.filter(r => r.tests.length === 0) : requirements;
      return `
        <div class="card">
          <div class="card-header">
            <h2>${esc(t('traceTitle'))} · ${esc(t('coverage'))} ${summary.coverage_pct}%</h2>
            <button data-action="toggle-gaps">${esc(state.traceGapsOnly ? t('showAll') : t('showGaps'))}</button>
          </div>
          <table>
            <thead>
              <tr>
                <th>${esc(t('thEpic'))}</th>
                <th>${esc(t('thReq'))}</th>
                <th>${esc(t('thStatus'))}</th>
                <th>${esc(t('thTests'))}</th>
              </tr>
            </thead>
            <tbody>
              ${rows.length ? rows.map(r => `
                <tr>
                  <td>${esc(r.epic_title)} (${esc(t('prio_' + r.epic_priority))})</td>
                  <td><strong>${esc(r.code)}</strong> · ${esc(r.title)}</td>
                  <td><span class="badge ${esc(r.derived_status)}">${esc(badgeLabel(r.derived_status))}</span></td>
                  <td>
                    ${r.tests.length ? r.tests.map(tc => `
                      <div style="margin-bottom:4px">
                        <strong>${esc(tc.code)}</strong> ${esc(tc.title)}
                        <span class="badge ${esc(tc.run_state)}">${esc(badgeLabel(tc.run_state))}</span>
                      </div>
                    `).join('') : `<span class="muted">${esc(t('noTestsYet'))}</span>`}
                  </td>
                </tr>
              `).join('') : `<tr><td colspan="4" class="muted">${esc(t('noReqs'))}</td></tr>`}
            </tbody>
          </table>
        </div>
      `;
    }

    function renderHistory() {
      const { logs } = state.ws;
      return `
        <div class="card">
          <div class="card-header"><h2>${esc(t('historyTitle'))}</h2></div>
          ${logs.length ? logs.map(l => `
            <div class="log-row">
              <span>[${esc(l.entity)}] <strong>${esc(l.action)}</strong> — ${esc(l.message)}</span>
              <span class="muted">${l.actor_name ? `<strong>${esc(l.actor_name)} (${esc(l.actor_role)})</strong> · ` : ''}${new Date(l.created_at).toLocaleString(state.lang === 'tr' ? 'tr-TR' : 'en-US')}</span>
            </div>
          `).join('') : `<p class="muted" style="margin:0">${esc(t('noLogs'))}</p>`}
        </div>
      `;
    }

    function renderModal() {
      if (!state.modal) return '';
      const m = state.modal;
      if (m.type === 'new-project') {
        return `
          <div class="modal-backdrop">
            <form id="modalForm" class="modal">
              <h3 style="margin:0">${esc(t('newProject'))}</h3>
              <input name="name" required maxlength="200" placeholder="${esc(t('projectName'))}" autofocus />
              <input name="description" maxlength="2000" placeholder="${esc(t('projectDesc'))}" />
              <div class="row-actions" style="justify-content:flex-end">
                <button type="button" data-action="close-modal">${esc(t('cancel'))}</button>
                <button type="submit" class="primary">${esc(t('createProject'))}</button>
              </div>
            </form>
          </div>
        `;
      }
      if (m.type === 'edit-project') {
        return `
          <div class="modal-backdrop">
            <form id="modalForm" class="modal">
              <h3 style="margin:0">${esc(t('editProject'))}</h3>
              <input name="name" required maxlength="200" value="${esc(m.data.name)}" />
              <input name="description" maxlength="2000" value="${esc(m.data.description || '')}" />
              <div class="row-actions" style="justify-content:flex-end">
                <button type="button" data-action="close-modal">${esc(t('cancel'))}</button>
                <button type="submit" class="primary">${esc(t('save'))}</button>
              </div>
            </form>
          </div>
        `;
      }
      if (m.type === 'edit-epic') {
        return `
          <div class="modal-backdrop">
            <form id="modalForm" class="modal">
              <h3 style="margin:0">${esc(t('editEpic'))}</h3>
              <input name="title" required maxlength="200" value="${esc(m.data.title)}" />
              <select name="priority">
                <option value="High" ${m.data.priority === 'High' ? 'selected' : ''}>${esc(t('prio_High'))}</option>
                <option value="Medium" ${m.data.priority === 'Medium' ? 'selected' : ''}>${esc(t('prio_Medium'))}</option>
                <option value="Low" ${m.data.priority === 'Low' ? 'selected' : ''}>${esc(t('prio_Low'))}</option>
              </select>
              <input name="description" maxlength="2000" value="${esc(m.data.description || '')}" />
              <div class="row-actions" style="justify-content:flex-end">
                <button type="button" data-action="close-modal">${esc(t('cancel'))}</button>
                <button type="submit" class="primary">${esc(t('save'))}</button>
              </div>
            </form>
          </div>
        `;
      }
      if (m.type === 'edit-req') {
        return `
          <div class="modal-backdrop">
            <form id="modalForm" class="modal">
              <h3 style="margin:0">${esc(t('editReq'))}</h3>
              <select name="epic_id">
                ${state.ws.epics.map(e => `<option value="${e.id}" ${e.id === m.data.epic_id ? 'selected' : ''}>${esc(e.title)}</option>`).join('')}
              </select>
              <input name="title" required maxlength="200" value="${esc(m.data.title)}" />
              <input name="acceptance_criteria" maxlength="2000" value="${esc(m.data.acceptance_criteria || '')}" />
              <div class="row-actions" style="justify-content:flex-end">
                <button type="button" data-action="close-modal">${esc(t('cancel'))}</button>
                <button type="submit" class="primary">${esc(t('save'))}</button>
              </div>
            </form>
          </div>
        `;
      }
      if (m.type === 'team') {
        const roleOptions = current => ['PM', 'BA', 'QA'].map(r =>
          `<option value="${r}" ${r === current ? 'selected' : ''}>${esc(t('role' + r))}</option>`
        ).join('');
        return `
          <div class="modal-backdrop">
            <div class="modal">
              <h3 style="margin:0">${esc(t('teamTitle'))}</h3>
              <p class="muted" style="margin:0">${esc(t('teamHint'))}</p>
              ${m.users.map(u => `
                <div style="display:grid;gap:4px">
                  <strong>${esc(u.name)} <span class="muted">${esc(u.email)}</span></strong>
                  <select class="team-role" data-id="${u.id}">${roleOptions(u.role)}</select>
                </div>
              `).join('')}
              <div class="row-actions" style="justify-content:flex-end">
                <button type="button" data-action="close-modal">${esc(t('close'))}</button>
              </div>
            </div>
          </div>
        `;
      }
      return '';
    }

    function render() {
      const root = document.getElementById('app');
      if (!state.user) {
        root.innerHTML = renderTopbar() + renderAuth() + renderModal();
        renderToast();
        return;
      }
      if (!state.ws) {
        root.innerHTML = renderTopbar() + renderWelcome() + renderModal();
        renderToast();
        return;
      }
      const views = {
        dashboard: renderDashboard,
        board: renderBoard,
        trace: renderTrace,
        epics: renderEpics,
        requirements: renderRequirements,
        tests: renderTests,
        history: renderHistory
      };
      root.innerHTML = renderTopbar() + `
        <main class="shell">
          ${renderHero()}
          ${renderTabs()}
          ${(views[state.tab] || renderDashboard)()}
        </main>
      ` + renderModal();
      renderToast();
    }

    async function refresh() {
      await loadProjects();
      if (state.selectedProjectId && state.projects.some(p => p.id === state.selectedProjectId)) {
        await loadWorkspace(state.selectedProjectId);
      }
      render();
    }

    document.addEventListener('click', async e => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const id = Number(btn.dataset.id);

      try {
        if (action === 'toggle-lang') {
          state.lang = state.lang === 'en' ? 'tr' : 'en';
          localStorage.setItem('sc_lang', state.lang);
          applyTheme();
          render();
        } else if (action === 'toggle-theme') {
          state.theme = state.theme === 'light' ? 'dark' : 'light';
          localStorage.setItem('sc_theme', state.theme);
          applyTheme();
          render();
        } else if (action === 'auth-mode') {
          state.authMode = btn.dataset.mode;
          state.authError = '';
          render();
        } else if (action === 'logout') {
          await api('/api/auth/logout', { method: 'POST' });
          state.user = null;
          state.ws = null;
          state.projects = [];
          state.modal = null;
          state.tab = 'dashboard';
          render();
        } else if (action === 'set-tab' || action === 'goto-step') {
          state.tab = btn.dataset.tab;
          if (action === 'goto-step') {
            if (state.tab === 'epics' && canManageEpics()) state.showEpicForm = true;
            if (state.tab === 'requirements' && canManageReqs()) state.showReqForm = true;
            if (state.tab === 'tests') state.showTestForm = true;
          }
          render();
        } else if (action === 'toggle-form') {
          const f = btn.dataset.form;
          if (f === 'epic' && canManageEpics()) state.showEpicForm = !state.showEpicForm;
          if (f === 'req' && canManageReqs()) state.showReqForm = !state.showReqForm;
          if (f === 'test') state.showTestForm = !state.showTestForm;
          if (f === 'sprint' && canManageSprints()) state.showSprintForm = !state.showSprintForm;
          render();
        } else if (action === 'open-new-project') {
          if (!canManageProjects()) return;
          state.modal = { type: 'new-project' };
          render();
        } else if (action === 'open-edit-project') {
          if (!canManageProjects()) return;
          state.modal = { type: 'edit-project', data: state.ws.project };
          render();
        } else if (action === 'open-edit-epic') {
          if (!canManageEpics()) return;
          const data = state.ws.epics.find(x => x.id === id);
          if (data) { state.modal = { type: 'edit-epic', data }; render(); }
        } else if (action === 'open-edit-req') {
          if (!canManageReqs()) return;
          const data = state.ws.requirements.find(x => x.id === id);
          if (data) { state.modal = { type: 'edit-req', data }; render(); }
        } else if (action === 'open-team') {
          if (!canManageProjects()) return;
          state.modal = { type: 'team', users: await api('/api/users') };
          render();
        } else if (action === 'close-modal') {
          state.modal = null;
          render();
        } else if (action === 'toggle-archive-project') {
          if (!canManageProjects()) return;
          await api(`/api/projects/${state.ws.project.id}`, {
            method: 'PUT', body: JSON.stringify({ archived: !state.ws.project.archived })
          });
          await refresh();
        } else if (action === 'add-req-for-epic') {
          if (!canManageReqs()) return;
          state.selectedEpicForReq = id;
          state.showReqForm = true;
          state.tab = 'requirements';
          render();
        } else if (action === 'open-req-tests') {
          state.selectedReqForTest = id;
          state.tab = 'tests';
          render();
        } else if (action === 'delete-epic') {
          if (!canManageEpics()) return;
          await api(`/api/epics/${id}`, { method: 'DELETE' });
          await refresh();
        } else if (action === 'delete-req') {
          if (!canManageReqs()) return;
          await api(`/api/requirements/${id}`, { method: 'DELETE' });
          await refresh();
        } else if (action === 'copy-test') {
          await api(`/api/tests/${id}/copy`, { method: 'POST' });
          await refresh();
        } else if (action === 'reset-test') {
          await api(`/api/tests/${id}/reset`, { method: 'POST' });
          await refresh();
        } else if (action === 'delete-test') {
          await api(`/api/tests/${id}`, { method: 'DELETE' });
          await refresh();
        } else if (action === 'step-status') {
          await api(`/api/steps/${id}`, {
            method: 'PATCH', body: JSON.stringify({ status: btn.dataset.status })
          });
          await refresh();
        } else if (action === 'delete-sprint') {
          if (!canManageSprints()) return;
          await api(`/api/sprints/${id}`, { method: 'DELETE' });
          await refresh();
        } else if (action === 'remove-sprint-req') {
          if (!canManageSprints()) return;
          await api(`/api/sprints/${btn.dataset.sprint}/requirements/${btn.dataset.req}`, { method: 'DELETE' });
          await refresh();
        } else if (action === 'toggle-gaps') {
          state.traceGapsOnly = !state.traceGapsOnly;
          render();
        }
      } catch (err) {
        notify(err.message);
      }
    });

    document.addEventListener('change', async e => {
      try {
        if (e.target.id === 'projectSelect') {
          state.selectedProjectId = Number(e.target.value);
          localStorage.setItem('sc_project_id', String(state.selectedProjectId));
          state.selectedSprintId = null;
          state.tab = 'dashboard';
          await loadWorkspace(state.selectedProjectId);
          render();
        } else if (e.target.id === 'sprintSelect') {
          state.selectedSprintId = Number(e.target.value);
          render();
        } else if (e.target.id === 'sprintStateSelect' && state.selectedSprintId) {
          if (!canManageSprints()) return;
          await api(`/api/sprints/${state.selectedSprintId}`, {
            method: 'PATCH', body: JSON.stringify({ status: e.target.value })
          });
          await refresh();
        } else if (e.target.classList.contains('team-role')) {
          if (!canManageProjects()) return;
          const userId = Number(e.target.dataset.id);
          try {
            const updated = await api(`/api/users/${userId}/role`, {
              method: 'PATCH', body: JSON.stringify({ role: e.target.value })
            });
            if (updated.id === state.user.id) state.user = { ...state.user, role: updated.role };
            notify(t('roleUpdated'));
          } finally {
            state.modal = canManageProjects() ? { type: 'team', users: await api('/api/users') } : null;
            render();
          }
        } else if (e.target.id === 'reqEpicFilter') {
          state.reqEpicFilter = e.target.value;
          document.getElementById('reqListWrap').innerHTML = renderReqRowsHtml();
        } else if (e.target.id === 'reqStatusFilter') {
          state.reqStatusFilter = e.target.value;
          document.getElementById('reqListWrap').innerHTML = renderReqRowsHtml();
        }
      } catch (err) {
        notify(err.message);
      }
    });

    document.addEventListener('input', e => {
      if (e.target.id === 'reqSearchInput') {
        state.reqSearch = e.target.value;
        document.getElementById('reqListWrap').innerHTML = renderReqRowsHtml();
      }
    });

    document.addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());

      try {
        if (e.target.id === 'authForm') {
          state.authError = '';
          const endpoint = state.authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
          const res = await api(endpoint, { method: 'POST', body: JSON.stringify(data) });
          state.user = res.user;
          state.tab = 'dashboard';
          await bootstrapWorkspace();
          render();
        } else if (e.target.id === 'welcomeProjectForm') {
          const p = await api('/api/projects', { method: 'POST', body: JSON.stringify(data) });
          state.selectedProjectId = p.id;
          localStorage.setItem('sc_project_id', String(p.id));
          state.tab = 'epics';
          state.showEpicForm = true;
          await refresh();
        } else if (e.target.id === 'modalForm' && state.modal) {
          const m = state.modal;
          if (m.type === 'new-project') {
            const p = await api('/api/projects', { method: 'POST', body: JSON.stringify(data) });
            state.selectedProjectId = p.id;
            localStorage.setItem('sc_project_id', String(p.id));
            state.tab = 'epics';
            state.showEpicForm = true;
          } else if (m.type === 'edit-project') {
            await api(`/api/projects/${m.data.id}`, { method: 'PUT', body: JSON.stringify(data) });
          } else if (m.type === 'edit-epic') {
            await api(`/api/epics/${m.data.id}`, { method: 'PUT', body: JSON.stringify(data) });
          } else if (m.type === 'edit-req') {
            await api(`/api/requirements/${m.data.id}`, { method: 'PUT', body: JSON.stringify(data) });
          }
          state.modal = null;
          await refresh();
        } else if (e.target.id === 'epicForm') {
          const wasFirst = state.ws.epics.length === 0;
          const epic = await api(`/api/projects/${state.ws.project.id}/epics`, { method: 'POST', body: JSON.stringify(data) });
          state.selectedEpicForReq = epic.id;
          state.showEpicForm = false;
          if (wasFirst) { state.tab = 'requirements'; state.showReqForm = true; }
          await refresh();
        } else if (e.target.id === 'reqForm') {
          const wasFirst = state.ws.requirements.length === 0;
          const reqObj = await api(`/api/epics/${data.epic_id}/requirements`, {
            method: 'POST', body: JSON.stringify({ title: data.title, acceptance_criteria: data.acceptance_criteria })
          });
          state.selectedReqForTest = reqObj.id;
          state.showReqForm = false;
          if (wasFirst) { state.tab = 'tests'; state.showTestForm = true; }
          await refresh();
        } else if (e.target.id === 'testForm') {
          const steps = String(data.steps || '').split('\n').map(s => s.trim()).filter(Boolean);
          if (!steps.length) {
            notify(t('stepRequiredErr'));
            return;
          }
          await api(`/api/requirements/${data.requirement_id}/tests`, {
            method: 'POST', body: JSON.stringify({ title: data.title, steps })
          });
          state.showTestForm = false;
          await refresh();
        } else if (e.target.id === 'sprintForm') {
          const sp = await api(`/api/projects/${state.ws.project.id}/sprints`, { method: 'POST', body: JSON.stringify(data) });
          state.selectedSprintId = sp.id;
          state.showSprintForm = false;
          await refresh();
        } else if (e.target.id === 'sprintAddReqForm' && state.selectedSprintId) {
          await api(`/api/sprints/${state.selectedSprintId}/requirements`, {
            method: 'POST', body: JSON.stringify({ requirement_id: Number(data.requirement_id) })
          });
          await refresh();
        }
      } catch (err) {
        if (e.target.id === 'authForm') {
          state.authError = err.message;
          render();
        } else {
          notify(err.message);
        }
      }
    });

    init();
