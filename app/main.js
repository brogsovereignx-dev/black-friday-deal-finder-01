// DealHound: hash routes, live search and filters. No network requests:
// the deals live in data.js. window.__shotReady is false while a page
// renders and true once it is on screen, so a screenshot script knows
// when to capture.
//
//   #/                  the board, biggest discount first
//   #/deal/<id>         one deal
//   #/cat/<Category>    the board filtered to a category
//   #/off/<n>           the board filtered to n% off or more

import { deals } from './data.js';
import { listPage, dealPage, missing, applyFilters, card as cardHtml } from './views.js';

const app = document.getElementById('app');

const state = { q: '', category: 'All', store: 'All', minOff: 0, sort: 'off' };

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  const catMatch = hash.match(/^#\/cat\/(.+)/);
  const offMatch = hash.match(/^#\/off\/(\d+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | DealHound`;
    app.innerHTML = found ? dealPage(found) : missing();
  } else {
    // A list route is deterministic: reset the filters, then apply only
    // what the route itself names, so #/ always means the full board.
    state.q = ''; state.category = 'All'; state.store = 'All'; state.minOff = 0; state.sort = 'off';
    if (catMatch) state.category = decodeURIComponent(catMatch[1]);
    if (offMatch) state.minOff = Number(offMatch[1]);
    document.title = 'DealHound — Black Friday deals, checked by hand';
    const shown = applyFilters(deals, state);
    app.innerHTML = listPage(state, shown);
    const q = app.querySelector('#q');
    const rerender = () => {
      state.q = q.value;
      state.category = app.querySelector('#cat').value;
      state.store = app.querySelector('#store').value;
      state.minOff = Number(app.querySelector('#minoff').value);
      state.sort = app.querySelector('#sort').value;
      const next = applyFilters(deals, state);
      const grid = app.querySelector('.grid');
      const count = app.querySelector('#count');
      if (grid) grid.innerHTML = next.length ? next.map((d) => cardHtml(d)).join('') : '<p class="empty">No deal matches those filters. Loosen the discount or clear the search.</p>';
      if (count) count.textContent = `${next.length} of ${deals.length} deals shown`;
    };
    q.addEventListener('input', rerender);
    for (const id of ['cat', 'store', 'minoff', 'sort']) {
      app.querySelector('#' + id).addEventListener('change', rerender);
    }
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
