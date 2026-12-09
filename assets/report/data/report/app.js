/* 入口：两部分报告切换（网址 # 后面记住看的是哪部分、哪个独立站，刷新不丢），深浅色切换
   没有独立站数据（SKILL 自带的网页）时只有外链库这一部分 */
(function () {
  'use strict';
  const R = window.R;
  const { h } = R;
  const data = window.REPORT_DATA;
  const hasSites = Boolean(data && data.independent_sites && data.independent_sites.length);

  const views = { library: document.getElementById('view-library'), sites: document.getElementById('view-sites') };
  const tabs = [...document.querySelectorAll('.view-switch button')];
  const rendered = { library: false, sites: null };
  const nav = document.getElementById('report-nav');
  const navItems = document.getElementById('nav-items');
  const navSelect = document.getElementById('nav-select');
  let sections = [];
  let currentSection;
  let navFrame;

  function syncNav() {
    navFrame = null;
    if (!sections.length) return;
    const offset = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) || 0;
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top > offset + 2) break;
      current = section;
    }
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = sections[sections.length - 1];
    if (current === currentSection) return;
    currentSection = current;
    for (const button of navItems.children) {
      if (button.dataset.target === current.id) button.setAttribute('aria-current', 'location');
      else button.removeAttribute('aria-current');
    }
    navSelect.value = current.id;
  }

  function scheduleNav() {
    if (!navFrame) navFrame = requestAnimationFrame(syncNav);
  }

  function updateNav(root) {
    const next = [...root.querySelectorAll('.report-section')];
    if (sections[0] !== next[0]) {
      sections = next;
      currentSection = null;
      navItems.replaceChildren(...sections.map((section) => h('button', {
        type: 'button', class: 'nav-item', dataset: { target: section.id }, 'aria-controls': section.id, onclick: () => R.jumpTo(section),
      }, R.icon(section.dataset.symbol), section.dataset.label)));
      navSelect.replaceChildren(...sections.map((section) => h('option', { value: section.id }, section.dataset.label)));
    }
    nav.hidden = !sections.length;
    syncNav();
  }

  function showMissing() {
    document.querySelector('main').replaceChildren(h('div', { class: 'missing-data' },
      h('h2', null, '还没有报告数据'),
      h('p', null, '在 SKILL 目录运行 scripts/main.py：用户目录里的报告选菜单 5，SKILL 自带的外链库网页选菜单 8，再刷新这个页面。'),
      h('p', null, h('code', null, '$env:PYTHONDONTWRITEBYTECODE="1"; "5" | python scripts/main.py'))));
  }

  // #library 或 #site/<独立站>；没有独立站数据时只有 #library
  function parseHash() {
    const raw = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    if (hasSites && raw.startsWith('site')) return { view: 'sites', site: raw.split('/')[1] || null };
    return { view: 'library', site: null };
  }

  function go(view, site) {
    const hash = view === 'sites' ? `#site/${site || ''}` : '#library';
    if (location.hash !== hash) history.replaceState(null, '', hash);
    route();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function route() {
    const { view, site } = parseHash();
    tabs.forEach((t) => {
      t.setAttribute('aria-selected', String(t.dataset.view === view));
      t.tabIndex = t.dataset.view === view ? 0 : -1;
    });
    Object.entries(views).forEach(([k, el]) => { el.hidden = k !== view; });
    if (view === 'library' && !rendered.library) {
      window.renderLibrary(views.library, data);
      rendered.library = true;
    }
    if (view === 'sites') {
      const want = site || (rendered.sites || (data.independent_sites[0] || {}).site);
      if (rendered.sites !== want) {
        rendered.sites = window.renderSites(views.sites, data, want, (next) => {
          go('sites', next);
          views.sites.querySelector('.site-tab[aria-selected="true"]').focus({ preventScroll: true });
        });
      }
      if (rendered.sites && site !== rendered.sites) history.replaceState(null, '', `#site/${rendered.sites}`);  // 网址里补上实际显示的独立站
    }
    updateNav(views[view]);
    redrawCharts();
  }

  // 折线图按容器宽度画，切换视图、改窗口大小后重画
  function redrawCharts() {
    requestAnimationFrame(() => document.querySelectorAll('.linechart').forEach((el) => {
      if (el.offsetParent && el._redraw) el._redraw();
    }));
  }

  function init() {
    const toggle = document.getElementById('theme-toggle');
    const labelTheme = () => {
      toggle.title = document.documentElement.dataset.theme === 'dark' ? '切换为浅色' : '切换为深色';
      toggle.setAttribute('aria-label', toggle.title);
    };
    labelTheme();
    toggle.addEventListener('click', () => {
      const root = document.documentElement;
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      labelTheme();
      redrawCharts();
    });
    if (!data) { showMissing(); return; }
    R.Tip.init();
    const libCount = data.library.length;
    const sitesText = hasSites ? `${data.independent_sites.length} 个独立站` : '还没有独立站';
    document.getElementById('generated-at').append(
      h('span', { class: 'meta-scope' }, data.user_report ? `${libCount} 个外链网站 · ${sitesText}` : `CCG 外链库 · ${libCount} 个网站`),
      h('span', { class: 'meta-date' }, '生成于 ', h('time', null, data.generated_at)));
    let footer = '本报告使用内置 CCG 外链库，域名权重由 DataForSEO 提供。设置用户目录后，运行 scripts/main.py 菜单 5 可生成包含用户外链库和独立站进度的报告。';
    if (data.user_report) {
      const live = location.protocol.startsWith('http');  // 菜单 10 的本机网页：数据每次打开现算
      footer = '数据来自 CCG 外链库、用户外链库、独立站提交台账和竞品分析记录。域名权重由 DataForSEO 提供。密码已省略，邮箱只显示前两位。'
        + (live ? '刷新本机网页即可更新数据。' : '数据更新后可运行 scripts/main.py 菜单 5 重新生成。')
        + (hasSites ? '' : `建立独立站并开始提交外链后，${live ? '刷新' : '重新生成'}即可查看独立站进度。`);
    }
    document.getElementById('footer').textContent = footer;
    document.querySelector('.view-switch').hidden = !hasSites;
    if (hasSites) Object.entries(views).forEach(([key, el]) => {
      el.setAttribute('role', 'tabpanel');
      el.setAttribute('aria-labelledby', 'tab-' + key);
    });
    tabs.forEach((t) => t.addEventListener('click', () => go(t.dataset.view, t.dataset.view === 'sites' ? rendered.sites : null)));
    document.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) || !e.target.matches('[role="tab"]')) return;
      const peers = [...e.target.closest('[role="tablist"]').querySelectorAll('[role="tab"]')];
      const step = e.key === 'ArrowLeft' ? -1 : 1;
      const index = e.key === 'Home' ? 0 : e.key === 'End' ? peers.length - 1 : (peers.indexOf(e.target) + step + peers.length) % peers.length;
      e.preventDefault();
      peers[index].focus();
      peers[index].click();
    });
    navSelect.addEventListener('change', () => R.jumpTo(document.getElementById(navSelect.value)));
    window.addEventListener('scroll', scheduleNav, { passive: true });
    window.addEventListener('hashchange', route);
    let timer = null;
    window.addEventListener('resize', () => { scheduleNav(); clearTimeout(timer); timer = setTimeout(redrawCharts, 150); });
    route();
  }

  init();
})();
