/* 第一部分：外链库报告。回答「有多少外链网站能用、结论怎么来的、怎么发最省事、各独立站发了多少」
   完整外链库 = CCG 外链库 + 用户外链库；没有独立站数据（SKILL 自带的网页、刚建好的用户目录）时不显示跟独立站有关的部分 */
(function () {
  'use strict';
  const R = window.R, C = window.Charts;
  const { h } = R;

  const RANK_BUCKETS = [[0, 9, '0–9'], [10, 19, '10–19'], [20, 29, '20–29'], [30, 39, '30–39'], [40, 49, '40–49'], [50, 100, '50 以上']];
  const NOT_USED = '没发过';
  const NOT_USED_COLOR = 'var(--grid)';
  const OTHER_SOURCE = '其他来源（如 web.cafe 投票）';
  const USED_ANY = '至少一个独立站发过';
  const ORIGIN_DEFAULT = 'CCG 外链库';
  const ORIGIN_USER = '用户外链库';

  const shortName = (site) => site.split('.')[0];
  const groupOf = (s) => s.group || R.UNSET;
  const typeOf = (s) => s.site_type || R.UNSET;

  // userReport：用户目录的报告（还没有独立站时也是）；否则是 SKILL 自带的网页
  function header(data, showList) {
    return h('div', { class: 'view-head' }, h('div', null,
      h('h1', { class: 'view-title' }, '外链库概览'),
      h('p', { class: 'view-desc' }, data.user_report
        ? '汇总 CCG 外链库与用户外链库，同一网站以用户记录为准。'
        : '内置 CCG 外链库，汇总从竞品外链中发现的渠道。',
        h('button', { type: 'button', class: 'jump-link', onclick: showList }, '查看完整清单', R.icon('arrow')))),
      R.updatedBox(data.library_updated_at, data.library_note));
  }

  function kpis(lib, onPick, userReport, hasSites) {
    const by = R.countBy(lib, (s) => s.verdict);
    const free = lib.filter((s) => s.verdict === '免费类');
    const no = lib.filter((s) => s.verdict === '不可用');
    const pageScopeNo = no.filter((s) => s.scope === '页面').length;
    const freeWithPaid = free.filter((s) => s.paid_option).length;
    const userCount = lib.filter((s) => s.origin === ORIGIN_USER).length;
    const included = lib.filter((s) => Object.values(s.used_by).includes('已收录')).length;
    const tested = lib.filter((s) => s.source === '提交实测').length;
    const direct = free.filter((s) => s.group === '直接提交').length;
    const signup = free.filter((s) => s.group === '注册账号提交').length;
    const usable = `可用 ${free.length + (by.get('付费类') || 0)} 个 · 不可用 ${no.length} 个`;
    return h('div', { class: 'kpis' },
      R.kpi('外链网站总数', String(lib.length), userReport ? `${usable} · 用户库 ${userCount} 个` : usable, { hero: true, unit: '个' }),
      R.kpi('免费类', String(free.length), `直接提交 ${direct} · 需注册 ${signup} · 未分类 ${free.length - direct - signup}`, { color: 'var(--free)', onPick: () => onPick('免费类') }),
      R.kpi('付费类', String(by.get('付费类') || 0), `另有 ${freeWithPaid} 个免费渠道可付费加速`, { color: 'var(--paid)', onPick: () => onPick('付费类') }),
      R.kpi('不可用', String(no.length), `其中 ${pageScopeNo} 个仅限已核对页面`, { color: 'var(--no)', onPick: () => onPick('不可用') }),
      hasSites
        ? R.kpi('已收录渠道', String(included), '已为至少一个独立站收录外链', { color: 'var(--st-good)' })
        : R.kpi('提交实测', String(tested), '已通过实际提交核对的渠道', { color: 'var(--ord-3)' }));
  }

  function verdictCard(lib) {
    const by = R.countBy(lib, (s) => s.verdict);
    const no = lib.filter((s) => s.verdict === '不可用');
    const pageScope = no.filter((s) => s.scope === '页面').length;
    const usable = (by.get('免费类') || 0) + (by.get('付费类') || 0);
    return R.card('渠道可用性分布', '免费类和付费类均计入可用渠道',
      C.donut(R.VERDICTS.map((v) => ({ name: v.key, value: by.get(v.key) || 0, color: v.color, desc: v.desc })), R.pct(usable, lib.length), '可用占比'),
      R.note(h('b', null, `${pageScope} 个仅当前页面不可用`), '，其他页面需重新核对。',
        h('b', null, `另有 ${no.length - pageScope} 个整站不可用。`)));
  }

  function sourceCard(lib) {
    const rows = R.VERDICTS.map((v) => {
      const list = lib.filter((s) => s.verdict === v.key);
      return {
        label: v.key,
        segs: R.SOURCES.slice().reverse().map((src) => ({ name: src.key, value: list.filter((s) => s.source === src.key).length, color: src.color })),
        value: String(list.length),
      };
    });
    const freeAuto = lib.filter((s) => s.verdict === '免费类' && s.source === '自动预判').length;
    return R.card('结论的核对来源', '按提交实测、人工复核与自动预判拆分各类渠道',
      C.hbars(rows, { labelW: '64px', valueW: '48px', tipValue: (x, total) => `${x.value} 个 · ${R.pct(x.value, total)}` }),
      C.legend(R.SOURCES.slice().reverse().map((s) => ({ name: s.key, color: s.color, desc: s.desc }))),
      R.note(h('b', null, `${freeAuto} 个免费渠道仅经自动预判`), '，提交前请先核对收录条件。'));
  }

  function howCard(lib) {
    const free = lib.filter((s) => s.verdict === '免费类');
    const rows = [...R.GROUPS, R.UNSET];
    const cols = [...R.SITE_TYPES, R.UNSET];
    const count = (g, t) => free.filter((s) => groupOf(s) === g && typeOf(s) === t).length;
    const best = count('直接提交', '导航与产品发布类');
    return R.card('提交方式与业务类型', `共 ${free.length} 个免费渠道，颜色越深数量越多`,
      C.heat(rows, cols, count, { unitName: '免费类外链网站' }),
      R.note(h('b', null, `「直接提交 × 导航与产品发布类」${best} 个最省事`), '：不用注册，填表就行，对方给独立站建一个收录页。',
        h('b', null, '「要挂回链或徽章」'), '要先在独立站上挂对方链接，刚上线的独立站暂时不做。「还没分类」的是自动预判还没人核对过。'));
  }

  // ---------- 行业组成 ----------
  const verdictSegs = (list) => R.VERDICTS.map((v) => ({ name: v.key, value: list.filter((s) => s.verdict === v.key).length, color: v.color }));
  const groupOfIndustry = (industries) => new Map(industries.map((x) => [x.name, x.group]));

  function industryCard(lib, industries) {
    const industryGroupOf = groupOfIndustry(industries);
    const names = [...industries.map((x) => x.name), R.INDUSTRY_UNSET];
    const rows = names.map((name) => {
      const list = lib.filter((s) => R.industryOf(s) === name);
      const free = list.filter((s) => s.verdict === '免费类').length;
      return { label: name, n: list.length, segs: verdictSegs(list), value: String(list.length), sub: `免费 ${free}`, tipSub: `赛道大类：${industryGroupOf.get(name) || '—'}` };
    }).filter((r) => r.n).sort((a, b) => b.n - a.n);
    const empty = industries.map((x) => x.name).filter((name) => !lib.some((s) => s.industry === name));
    return R.card('按所属行业', '按网站数量降序排列，颜色表示渠道可用性',
      C.hbars(rows, { labelW: '136px', valueW: '86px', tipValue: (x, total) => `${x.value} 个 · ${R.pct(x.value, total)}` }),
      C.legend(R.VERDICTS.map((v) => ({ name: v.key, color: v.color }))),
      empty.length ? R.note(h('b', null, `还没有外链网站的行业 ${empty.length} 个`), `：${empty.join('、')}。`) : null);
  }

  function industryGroupCard(lib, industries) {
    const industryGroupOf = groupOfIndustry(industries);
    const groups = [...new Set(industries.map((x) => x.group)), R.INDUSTRY_UNSET];
    const groupOfSite = (s) => (s.industry ? industryGroupOf.get(s.industry) : R.INDUSTRY_UNSET);
    const rows = groups.map((g) => {
      const list = lib.filter((s) => groupOfSite(s) === g);
      const members = R.countBy(list, (s) => s.industry);
      return {
        label: g, n: list.length, segs: verdictSegs(list), value: String(list.length),
        tipSub: [...members.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join('、') || null,
      };
    }).filter((r) => r.n);
    return R.card('按赛道大类', '同一大类内的行业互为相近赛道，可在图中查看明细',
      C.hbars(rows, { labelW: '72px', valueW: '48px', tipValue: (x, total) => `${x.value} 个 · ${R.pct(x.value, total)}` }),
      C.legend(R.VERDICTS.map((v) => ({ name: v.key, color: v.color }))),
      R.note(h('b', null, '「不分行业」'), '是综合导航站、综合论坛博客这类什么行业都收的外链网站，对任何独立站都能发；只收某个行业的网站归那个行业（比如 AI 工具导航站归 AI产品工具）。'));
  }

  function rankCard(lib) {
    const free = lib.filter((s) => s.verdict === '免费类');
    const withRank = free.filter((s) => s.domain_rank !== null && s.domain_rank !== undefined);
    const rows = RANK_BUCKETS.slice().reverse().map(([lo, hi, label]) => {
      const list = withRank.filter((s) => s.domain_rank >= lo && s.domain_rank <= hi);
      return {
        label: `权重 ${label}`,
        segs: [{ name: '免费类外链网站', value: list.length, color: 'var(--free)' }],
        tipSub: list.slice().sort((a, b) => b.domain_rank - a.domain_rank).slice(0, 5).map((s) => `${s.site}（${s.domain_rank}）`).join('、') || null,
      };
    });
    const dofollow = free.filter((s) => s.dofollow === true).length;
    return R.card('免费类外链网站的域名权重', '权重 = DataForSEO 的域名权重（0–100），越高，这个外链网站给的链接对排名帮助越大',
      C.hbars(rows, { labelW: '86px', valueW: '40px' }),
      R.note(`有权重数据的免费类外链网站 ${withRank.length} 个；`, h('b', null, `${free.length - withRank.length} 个没有`),
        '（不是从竞品外链里查出来的，比如 web.cafe 投票导入的）。竞品在 ', h('b', null, `${dofollow} 个`), '免费类外链网站上拿到的是 dofollow 链接。'));
  }

  function competitorCard(lib) {
    const names = new Set();
    lib.forEach((s) => (s.competitors.length ? s.competitors : [OTHER_SOURCE]).forEach((c) => names.add(c)));
    const rows = [...names].map((name) => {
      const list = lib.filter((s) => (s.competitors.length ? s.competitors.includes(name) : name === OTHER_SOURCE));
      const usable = list.filter((s) => s.verdict !== '不可用').length;
      return {
        label: name,
        segs: R.VERDICTS.map((v) => ({ name: v.key, value: list.filter((s) => s.verdict === v.key).length, color: v.color })),
        value: String(list.length),
        sub: `可用 ${R.pct(usable, list.length)}`,
        free: list.filter((s) => s.verdict === '免费类').length,
        tipSub: `可用率 ${R.pct(usable, list.length)}`,
      };
    }).sort((a, b) => b.free - a.free);
    return R.card('每个竞品挖出了多少能用的外链网站', '每个竞品挖出来的外链网站，按结论分；按免费类网站数排序',
      C.hbars(rows, { labelW: '150px', valueW: '96px', tipValue: (x, total) => `${x.value} 个 · ${R.pct(x.value, total)}` }),
      C.legend(R.VERDICTS.map((v) => ({ name: v.key, color: v.color }))),
      R.note('同一个外链网站可能好几个竞品都有，所以各行加起来比总数多；出处来自用户目录的分析结果目录。'));
  }

  function growthCard(lib) {
    const days = [...new Set(lib.map((s) => s.first_seen).filter(Boolean))].sort();
    const cols = days.map((d) => ({
      label: R.shortDate(d),
      segs: R.VERDICTS.map((v) => ({ name: v.key, value: lib.filter((s) => s.first_seen === d && s.verdict === v.key).length, color: v.color })),
    }));
    return R.card('每天新进库多少外链网站', '按第一次发现的日期算，颜色按结论分',
      C.columns(cols),
      C.legend(R.VERDICTS.map((v) => ({ name: v.key, color: v.color }))));
  }

  function coverageCard(lib, independentSites) {
    const free = lib.filter((s) => s.verdict === '免费类');
    const statuses = [...R.STATUSES.map((s) => s.key), NOT_USED];
    const colorOf = (st) => (st === NOT_USED ? NOT_USED_COLOR : R.STATUS_COLOR[st]);
    const rows = independentSites.map((site) => {
      const by = R.countBy(free, (s) => s.used_by[site] || NOT_USED);
      const used = free.length - (by.get(NOT_USED) || 0);
      return {
        label: site,
        segs: statuses.map((st) => ({ name: st, value: by.get(st) || 0, color: colorOf(st) })),
        value: `${used} / ${free.length}`,
        tipSub: `发过 ${used} 个，还有 ${by.get(NOT_USED) || 0} 个没发过`,
      };
    });
    const present = statuses.filter((st) => rows.some((r) => r.segs.some((x) => x.name === st && x.value > 0)));
    return R.card('每个独立站发了多少', `外链库的 ${free.length} 个免费类外链网站，每个独立站发到了哪一步（没发过的灰色）`,
      C.hbars(rows, { labelW: '140px', valueW: '72px', max: free.length, tipValue: (x) => `${x.value} 个` }),
      C.legend(present.map((st) => ({ name: st, color: colorOf(st) }))),
      R.note('没发过的免费类外链网站清单，在第二部分每个独立站的报告里按权重列出来了。'));
  }

  // ---------- 完整清单 ----------
  function listSection(lib, independentSites, industries, picked) {
    const hasSites = independentSites.length > 0;
    const hasUserLibrary = lib.some((s) => s.origin === ORIGIN_USER);
    const industryGroupOf = groupOfIndustry(industries);
    const industryOptions = [...industries.map((x) => x.name), R.INDUSTRY_UNSET].filter((name) => lib.some((s) => R.industryOf(s) === name));
    const groupOptions = [...new Set(industries.map((x) => x.group))].filter((g) => lib.some((s) => industryGroupOf.get(s.industry) === g));
    const state = { q: '', verdict: picked || '全部', industry: '全部', industryGroup: '全部', group: '全部', type: '全部', source: '全部', usage: '全部', origin: '全部', paid: false };
    const counter = h('span', { class: 'filter-count', role: 'status' });

    const usageOptions = ['全部', ...independentSites.map((s) => `${s} 没发过`), USED_ANY];
    const select = (label, options, key) => h('select', {
      'aria-label': label,
      onchange: (e) => { state[key] = e.target.value; refresh(); },
    }, options.map((o) => h('option', { value: o }, o === '全部' ? `${label}：全部` : o)));

    const chipBox = h('div', { class: 'chips', role: 'group', 'aria-label': '按结论筛' });
    const chipLabels = ['全部', ...R.VERDICTS.map((v) => v.key)];
    const chips = chipLabels.map((label) => {
      const n = label === '全部' ? lib.length : lib.filter((s) => s.verdict === label).length;
      const btn = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(state.verdict === label), onclick: () => { state.verdict = label; refresh(); } },
        label !== '全部' ? h('span', { class: 'legend-swatch', style: { background: R.VERDICT_COLOR[label] } }) : null, label, h('span', { class: 'n' }, String(n)));
      chipBox.appendChild(btn);
      return btn;
    });

    const filters = h('div', { class: 'filters' },
      h('div', { class: 'filter-primary' },
        R.searchField('搜索网站、提交方式或判断依据', (e) => { state.q = e.target.value.trim().toLowerCase(); refresh(); }), chipBox),
      h('div', { class: 'filter-options' },
        select('所属行业', ['全部', ...industryOptions], 'industry'),
        select('赛道大类', ['全部', ...groupOptions], 'industryGroup'),
        select('发外链方式', ['全部', ...R.GROUPS, R.UNSET], 'group'),
        select('业务类型', ['全部', ...R.SITE_TYPES, R.UNSET], 'type'),
        select('结论来源', ['全部', ...R.SOURCES.map((s) => s.key).reverse()], 'source'),
        hasUserLibrary ? select('哪层外链库', ['全部', ORIGIN_DEFAULT, ORIGIN_USER], 'origin') : null,
        hasSites ? select('使用情况', usageOptions, 'usage') : null,
        h('label', { class: 'check-filter' },
          h('input', { type: 'checkbox', onchange: (e) => { state.paid = e.target.checked; refresh(); } }), '有付费档')));

    const columns = [
      { key: 'site', label: '外链网站', cls: 'site', sort: (s) => s.site, firstDir: 'asc', render: (s) => s.site },
      { key: 'verdict', label: '结论', cls: 'nowrap', sort: (s) => R.VERDICTS.findIndex((v) => v.key === s.verdict), firstDir: 'asc', render: (s) => R.verdictBadge(s.verdict) },
      { key: 'industry', label: '所属行业', cls: 'nowrap', sort: (s) => R.industryOf(s), firstDir: 'asc', render: (s) => s.industry || h('span', { class: 'dim' }, R.INDUSTRY_UNSET) },
      { key: 'group', label: '发外链方式', cls: 'nowrap', render: (s) => s.group },
      { key: 'site_type', label: '业务类型', cls: 'nowrap', render: (s) => s.site_type },
      { key: 'rank', label: '权重', cls: 'num', sort: (s) => s.domain_rank, title: 'DataForSEO 域名权重 0–100', render: (s) => (s.domain_rank === null || s.domain_rank === undefined ? null : String(s.domain_rank)) },
      { key: 'dofollow', label: '竞品链接', cls: 'nowrap', title: '竞品在这个外链网站上的链接是不是 dofollow', render: (s) => (s.dofollow === true ? R.relBadge('dofollow') : s.dofollow === false ? R.relBadge('nofollow') : null) },
      { key: 'source', label: '结论来源', cls: 'nowrap', sort: (s) => R.SOURCES.findIndex((x) => x.key === s.source), render: (s) => s.source },
      hasSites ? { key: 'used', label: '独立站用过', render: (s) => (Object.keys(s.used_by).length ? h('div', { class: 'badges' }, Object.entries(s.used_by).map(([site, st]) => R.badge(`${shortName(site)} · ${st}`, R.STATUS_COLOR[st]))) : null) } : null,
      { key: 'checked_at', label: '最近核对', cls: 'num', sort: (s) => s.checked_at, render: (s) => s.checked_at },
    ].filter(Boolean);
    const detail = (s) => R.detailGrid([
      ['赛道大类', s.industry ? industryGroupOf.get(s.industry) : null],
      ['和各独立站的赛道关系', Object.entries(s.tracks || {}).map(([site, track]) => `${site}：${track}`).join('；') || null],
      ['怎么发', s.how],
      ['提交入口', s.entry_url ? R.link(s.entry_url) : null],
      ['要注意', s.check],
      ['付费档', s.paid_option],
      ['判断依据', s.reason],
      ['结论范围', s.scope === '页面' ? '页面（只对看过的这几页成立，别的页面要重新看）' : s.scope],
      ['来自竞品', s.competitors.join('、') || null],
      ['看过的页面', s.pages.length ? h('div', null, s.pages.map((p) => h('div', null, R.link(p)))) : null],
      ['第一次发现', s.first_seen],
      ['在哪层外链库', hasUserLibrary ? s.origin : null],
    ]);
    const tbl = R.table({
      columns, rows: [], detail, sort: { key: 'rank', dir: 'desc' }, maxHeight: '760px',
    });

    function match(s) {
      if (state.verdict !== '全部' && s.verdict !== state.verdict) return false;
      if (state.industry !== '全部' && R.industryOf(s) !== state.industry) return false;
      if (state.industryGroup !== '全部' && industryGroupOf.get(s.industry) !== state.industryGroup) return false;
      if (state.group !== '全部' && groupOf(s) !== state.group) return false;
      if (state.type !== '全部' && typeOf(s) !== state.type) return false;
      if (state.source !== '全部' && s.source !== state.source) return false;
      if (state.paid && !(s.paid_option || s.verdict === '付费类')) return false;
      if (state.origin !== '全部' && s.origin !== state.origin) return false;
      if (state.usage === USED_ANY && !Object.keys(s.used_by).length) return false;
      if (state.usage.endsWith(' 没发过') && s.used_by[state.usage.replace(' 没发过', '')]) return false;
      if (state.q) {
        const text = [s.site, s.industry, s.how, s.reason, s.check, s.paid_option, s.entry_url].filter(Boolean).join(' ').toLowerCase();
        if (!text.includes(state.q)) return false;
      }
      return true;
    }
    function refresh() {
      chips.forEach((btn, i) => btn.setAttribute('aria-pressed', String(chipLabels[i] === state.verdict)));
      const rows = lib.filter(match);
      counter.textContent = `显示 ${rows.length} / ${lib.length} 个外链网站`;
      tbl.update(rows);
    }
    refresh();

    const section = R.chapter('lib-list', '外链网站清单', 'list',
      R.sectionTitle('外链网站清单', '点击表头排序，展开网站可查看提交入口、判断依据和已核对页面。'),
      h('div', { class: 'card list-card' }, filters, counter, tbl.el));
    section._pick = (verdict) => { state.verdict = verdict; refresh(); };
    return section;
  }

  function renderLibrary(root, data) {
    const lib = data.library;
    const independentSites = data.independent_sites.map((s) => s.site);
    const hasSites = independentSites.length > 0;
    const hasProvenance = lib.some((s) => s.competitors.length);  // 竞品出处来自用户目录的分析结果目录
    const list = listSection(lib, independentSites, data.industries);
    const pick = (verdict) => { list._pick(verdict); R.jumpTo(list); };
    const sourceTitle = hasProvenance ? '竞品来源与入库趋势' : '入库趋势';
    root.replaceChildren(
      R.chapter('lib-overview', '外链库概览', 'grid', header(data, () => R.jumpTo(list)), kpis(lib, pick, Boolean(data.user_report), hasSites)),
      R.chapter('lib-verdict', '渠道可用性', 'pie', R.sectionTitle('渠道可用性'),
        h('div', { class: 'grid grid-2' }, verdictCard(lib), sourceCard(lib))),
      R.chapter('lib-industry', '行业与赛道', 'layers', R.sectionTitle('行业与赛道', '优先查看与独立站同赛道、相近赛道的渠道。'),
        h('div', { class: 'grid grid-7-5' }, industryCard(lib, data.industries), industryGroupCard(lib, data.industries))),
      R.chapter('lib-method', '提交方式与权重', 'bars', R.sectionTitle('提交方式与权重', '统计范围为免费类外链网站。'),
        h('div', { class: 'grid grid-7-5' }, howCard(lib), rankCard(lib))),
      R.chapter('lib-source', sourceTitle, 'trend', R.sectionTitle(sourceTitle),
        hasProvenance ? h('div', { class: 'grid grid-2' }, competitorCard(lib), growthCard(lib)) : growthCard(lib)));
    if (hasSites) root.appendChild(R.chapter('lib-coverage', '独立站覆盖', 'globe', R.sectionTitle('独立站覆盖'), coverageCard(lib, independentSites)));
    root.appendChild(list);
  }

  window.renderLibrary = renderLibrary;
})();
