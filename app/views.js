// DealHound views: list, detail and filter controls. Every value is
// escaped before it goes into the page; store links are the only outbound
// links, and they open in a new tab.

import { deals, discount, saved, signal, CHECKED_AT } from './data.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

export const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
export const STORES = [...new Set(deals.map((d) => d.store))].sort();

export function stats() {
  const totalSaved = deals.reduce((a, d) => a + saved(d), 0);
  const ds = deals.map(discount).sort((a, b) => a - b);
  return {
    count: deals.length,
    stores: STORES.length,
    categories: CATEGORIES.length,
    median: ds[Math.floor(ds.length / 2)],
    totalSaved: Math.round(totalSaved * 100) / 100,
    best: deals.reduce((a, d) => (discount(d) > discount(a) ? d : a), deals[0]),
  };
}

export function applyFilters(list, f) {
  const q = (f.q || '').trim().toLowerCase();
  let out = list.filter((d) =>
    (f.category === 'All' || d.category === f.category) &&
    (f.store === 'All' || d.store === f.store) &&
    discount(d) >= (f.minOff || 0) &&
    (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
  const sorters = {
    off: (a, b) => discount(b) - discount(a) || saved(b) - saved(a),
    saved: (a, b) => saved(b) - saved(a),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
  };
  return out.sort(sorters[f.sort] || sorters.off);
}

export function card(d) {
  const s = signal(d);
  return `<article class="card">
  <div class="card-top"><span class="cat">${escape(d.category)}</span><span class="store">${escape(d.store)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s> <span class="off">${discount(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p><span class="signal ${s.cls}">${escape(s.label)}</span></p>
  <p class="meta">Checked ${day(d.checked)}</p>
  <p><a class="cta" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &nearr;</a></p>
</article>`;
}

export function listPage(f, shown) {
  const st = stats();
  const catOptions = ['All', ...CATEGORIES].map((c) => `<option value="${escape(c)}" ${f.category === c ? 'selected' : ''}>${escape(c)}</option>`).join('');
  const storeOptions = ['All', ...STORES].map((s) => `<option value="${escape(s)}" ${f.store === s ? 'selected' : ''}>${escape(s)}</option>`).join('');
  const minOptions = [0, 20, 30, 40, 50].map((m) => `<option value="${m}" ${f.minOff === m ? 'selected' : ''}>${m === 0 ? 'Any discount' : m + '% off or more'}</option>`).join('');
  const sortOptions = [['off', 'Biggest discount'], ['saved', 'Biggest saving ($)'], ['priceAsc', 'Lowest price'], ['priceDesc', 'Highest price']]
    .map(([v, l]) => `<option value="${v}" ${f.sort === v ? 'selected' : ''}>${l}</option>`).join('');
  return `<section class="hero">
  <h1>Black Friday deals, checked by hand</h1>
  <p class="lede">${st.count} real deals across ${st.categories} categories and ${st.stores} stores. Every price was read from a live Black Friday roundup on 27 Nov 2026 — each deal shows its store, its usual price, when it was checked, and whether the cut is genuinely a deal.</p>
  <p class="stats"><strong>${st.count} deals</strong> &middot; median discount <strong>${st.median}%</strong> &middot; total saving if you bought them all <strong>${usd(st.totalSaved)}</strong> &middot; steepest cut: <strong>${escape(st.best.title)} — ${discount(st.best)}% off</strong></p>
  <p class="checked">Prices checked ${day(CHECKED_AT)}. Black Friday prices move fast — the store page is the final word.</p>
</section>
<section class="controls" aria-label="Find a deal">
  <label>Search <input id="q" type="search" placeholder="Try “AirPods”, “LEGO”, “vacuum”…" value="${escape(f.q || '')}"></label>
  <label>Category <select id="cat">${catOptions}</select></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>Discount <select id="minoff">${minOptions}</select></label>
  <label>Sort <select id="sort">${sortOptions}</select></label>
</section>
<p class="count" id="count">${shown.length} of ${st.count} deals shown</p>
<div class="grid">${shown.length ? shown.map(card).join('') : '<p class="empty">No deal matches those filters. Loosen the discount or clear the search.</p>'}</div>
<section class="method">
  <h2>How a deal earns its badge</h2>
  <p>Each deal carries a signal computed only from its discount against the usual price the source stated: <span class="signal sig-best">Half-price or better</span> (50%+ off), <span class="signal sig-strong">Strong deal</span> (40–49%), <span class="signal sig-good">Good deal</span> (30–39%), <span class="signal sig-decent">Decent deal</span> (20–29%), <span class="signal sig-small">Small saving</span> (under 20%). No price history is claimed that was not read. Two deals on this board are small savings on purpose — a finder that hides weak deals is not a finder.</p>
  <p>Sources read on 27 Nov 2026: AppleInsider, PCWorld, Product Bible, Android Authority, MacRumors, Popular Science, Polygon, Digital Trends, Inksight, Tasting Table, 9to5Toys, TrendyBuys, The Sun Report, CNN Underscored, BladeConcept, The Gadgeteer and Home Stuff Reviews.</p>
</section>`;
}

export function dealPage(d) {
  const s = signal(d);
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="cat">${escape(d.category)}</span><span class="store">${escape(d.store)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="price big">${usd(d.price)} <s>${usd(d.was)}</s> <span class="off">${discount(d)}% off</span></p>
  <p class="save big">You save ${usd(saved(d))} against the usual price of ${usd(d.was)}.</p>
  <p><span class="signal ${s.cls}">${escape(s.label)}</span></p>
  <p class="why"><strong>Why this signal:</strong> ${escape(s.why)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="cta" href="${escape(d.url)}" target="_blank" rel="noopener">Find it at ${escape(d.store)} &nearr;</a></p>
  <p class="note">Prices move during Black Friday — if the store page shows a different price, the store page wins.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
