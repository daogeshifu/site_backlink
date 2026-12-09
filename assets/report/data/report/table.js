/* 通用表格：点表头排序，点行展开详情 */
(function () {
  'use strict';
  const { h } = window.R;

  // cfg: {columns:[{key, label, render(row), sort(row), cls, title}], rows, detail(row), sort:{key, dir}, emptyText, maxHeight}
  function table(cfg) {
    const state = { rows: cfg.rows || [], sort: cfg.sort || null, open: new Set() };
    const wrap = h('div', { class: 'table-wrap', style: cfg.maxHeight ? { maxHeight: cfg.maxHeight } : null });

    function sorted() {
      if (!state.sort) return state.rows;
      const col = cfg.columns.find((c) => c.key === state.sort.key);
      if (!col || !col.sort) return state.rows;
      const dir = state.sort.dir === 'asc' ? 1 : -1;
      return state.rows.slice().sort((a, b) => {
        const va = col.sort(a), vb = col.sort(b);
        const na = va === null || va === undefined || va === '', nb = vb === null || vb === undefined || vb === '';
        if (na && nb) return 0;
        if (na) return 1;  // 空值永远排最后
        if (nb) return -1;
        return (va < vb ? -1 : va > vb ? 1 : 0) * dir;
      });
    }

    const body = h('tbody');
    const headers = new Map();
    const head = h('thead', null, h('tr', null, cfg.columns.map((col) => {
      const th = h('th', { scope: 'col', class: col.cls === 'num' ? 'num' : null, title: col.title || null });
      if (!col.sort) { th.textContent = col.label; return th; }
      const arrow = h('span', { class: 'arrow', 'aria-hidden': 'true' });
      th.appendChild(h('button', { class: 'sort-button', type: 'button' }, col.label, arrow));
      th.addEventListener('click', () => {
        const same = state.sort && state.sort.key === col.key;
        const dir = same ? (state.sort.dir === 'asc' ? 'desc' : 'asc') : (col.firstDir || 'desc');
        state.sort = { key: col.key, dir };
        render();
      });
      headers.set(col.key, { th, arrow });
      return th;
    })));
    wrap.appendChild(h('table', { class: 'data' }, head, body));

    function detailRow(row) {
      return h('tr', { class: 'detail' }, h('td', { colspan: cfg.columns.length }, cfg.detail(row)));
    }

    function render() {
      for (const [key, { th, arrow }] of headers) {
        const active = state.sort && state.sort.key === key;
        if (active) th.setAttribute('aria-sort', state.sort.dir === 'asc' ? 'ascending' : 'descending');
        else th.removeAttribute('aria-sort');
        arrow.textContent = active ? (state.sort.dir === 'asc' ? '↑' : '↓') : '↕';
      }
      const rows = sorted();
      const fragment = document.createDocumentFragment();
      if (!rows.length) {
        fragment.appendChild(h('tr', null, h('td', { colspan: cfg.columns.length }, h('div', { class: 'empty' }, cfg.emptyText || '没有符合条件的外链网站'))));
      }
      for (const row of rows) {
        const open = state.open.has(row);
        const toggle = cfg.detail ? h('button', {
          type: 'button', class: 'row-toggle', 'aria-expanded': String(open), 'aria-label': `查看 ${row.site || ''} 详情`,
        }, h('span', { 'aria-hidden': 'true' })) : null;
        const tr = h('tr', { class: `row${open ? ' open' : ''}` }, cfg.columns.map((col, i) => {
          const value = col.render ? col.render(row) : row[col.key];
          return h('td', { class: col.cls || null }, i === 0 ? toggle : null, value === null || value === undefined || value === '' ? '—' : value);
        }));
        if (toggle) tr.addEventListener('click', (event) => {
          if (event.target.closest('a')) return;
          const opening = !state.open.has(row);
          if (opening) {
            state.open.add(row);
            tr.after(detailRow(row));
          } else {
            state.open.delete(row);
            tr.nextElementSibling.remove();
          }
          tr.classList.toggle('open', opening);
          toggle.setAttribute('aria-expanded', String(opening));
        });
        fragment.appendChild(tr);
        if (open && cfg.detail) fragment.appendChild(detailRow(row));
      }
      body.replaceChildren(fragment);
    }

    render();
    return {
      el: wrap,
      update(rows) { state.rows = rows; render(); },
    };
  }

  // 展开详情：两列（名称 / 内容），内容为空的行不显示
  function detailGrid(pairs) {
    return h('div', { class: 'detail-grid' }, pairs.filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length))
      .map(([k, v]) => [h('div', { class: 'k' }, k), h('div', { class: 'v' }, v)]));
  }

  window.R.table = table;
  window.R.detailGrid = detailGrid;
})();
