import { getProducts } from '../services/products.service.js';
import { localizedApiError } from '../services/api.service.js';
import { bindProductCards, renderProductCard } from '../../components/js/product-card.js';
import { showLoadingState } from '../utils/loading.js';

const pageSize = 6;
const state = { products: [], category: 'all', search: '', brands: [], min: 0, max: 0, priceLimit: 0, sort: 'recommended', page: 1, loadError: '' };
const categoryNames = { Laptops: 'لابتوبات', Smartphones: 'هواتف ذكية', Tablets: 'أجهزة لوحية', Headphones: 'سماعات', Monitors: 'شاشات' };
let categoryItems = [{ name: '\u0643\u0644 \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a', id: 'all' }];
const formatPrice = (price) => new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en-EG' : 'ar-EG').format(price);

function renderFilters() {
  const categories = [...new Set(state.products.map(({ category }) => category).filter(Boolean))];
  categoryItems = [{ name: document.documentElement.lang === 'en' ? 'All products' : '\u0643\u0644 \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a', id: 'all' }, ...categories.map((name) => ({ name: document.documentElement.lang === 'en' ? name : categoryNames[name] || name, id: name.toLowerCase() }))];
  const pills = document.querySelector('#category-pills');
  pills.innerHTML = categoryItems.map(({ id, name }) => `<button class="filter-chip category-pill ${state.category === id ? 'is-selected' : ''}" data-category="${id}" type="button" aria-pressed="${state.category === id}">${name}</button>`).join('');

  ['desktop', 'mobile'].forEach((device) => {
    const container = document.querySelector(`#${device}-category-filters`);
    container.innerHTML = categoryItems.map(({ id, name }) => `<label class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm text-olive-700 hover:bg-cream-300 dark:text-cream-200 dark:hover:bg-charcoal-elevated"><input class="accent-olive-600" type="radio" name="${device}-category" value="${id}" ${state.category === id ? 'checked' : ''}>${name}</label>`).join('');
  });

  const brands = [...new Set(state.products.map(({ brand }) => brand))].sort();
  ['desktop', 'mobile'].forEach((device) => {
    const container = document.querySelector(`#${device}-brand-filters`);
    container.innerHTML = brands.map((brand) => `<label class="${device === 'mobile' ? 'rounded-full border border-cream-400 px-3 py-2 text-xs dark:border-charcoal-border' : 'flex items-center gap-2 py-1 text-sm'} text-olive-700 dark:text-cream-200"><input class="accent-olive-600" type="checkbox" data-brand-filter value="${brand}" ${state.brands.includes(brand) ? 'checked' : ''}>${brand}</label>`).join('');
  });
}

function filteredProducts() {
  const result = state.products.filter((product) => {
    const query = state.search.toLowerCase();
    return (state.category === 'all' || String(product.category).toLowerCase() === state.category)
      && (!query || `${product.name} ${product.brand} ${product.specs}`.toLowerCase().includes(query))
      && (!state.brands.length || state.brands.includes(product.brand))
      && product.price >= state.min && product.price <= state.max;
  });

  const sorters = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    newest: (a, b) => state.products.indexOf(b) - state.products.indexOf(a),
  };
  return sorters[state.sort] ? result.sort(sorters[state.sort]) : result;
}

function renderPagination(pageCount) {
  const nav = document.querySelector('#catalog-pagination');
  if (pageCount < 2) { nav.innerHTML = ''; return; }
  nav.innerHTML = `<button class="secondary-button !py-2" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''} type="button">السابق</button><span class="text-sm text-olive-700 dark:text-cream-200">صفحة ${state.page} من ${pageCount}</span><button class="secondary-button !py-2" data-page="${state.page + 1}" ${state.page === pageCount ? 'disabled' : ''} type="button">التالي</button>`;
}

function render() {
  const grid = document.querySelector('#products-catalog-grid');
  if (state.loadError) {
    grid.replaceChildren();
    const emptyState = document.querySelector('#no-products-empty-state');
    emptyState.classList.remove('hidden');
    emptyState.querySelector('h2').textContent = document.documentElement.lang === 'en' ? 'Products could not be loaded' : '\u062a\u0639\u0630\u0631 \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a';
    emptyState.querySelector('p').textContent = state.loadError;
    emptyState.querySelector('button').classList.add('hidden');
    document.querySelector('#header-product-count').textContent = '0';
    document.querySelector('#results-count-text').textContent = '';
    document.querySelector('#catalog-pagination').classList.add('hidden');
    return;
  }
  const result = filteredProducts();
  const pageCount = Math.max(1, Math.ceil(result.length / pageSize));
  state.page = Math.min(state.page, pageCount);
  const start = (state.page - 1) * pageSize;
  const visible = result.slice(start, start + pageSize);
  grid.innerHTML = visible.map((product) => renderProductCard(product, 'EGP')).join('');
  bindProductCards(grid);
  document.querySelector('#header-product-count').textContent = result.length;
  document.querySelector('#results-count-text').textContent = `عرض ${result.length ? start + 1 : 0}–${Math.min(start + pageSize, result.length)} من ${result.length} منتج`;
  document.querySelector('#no-products-empty-state').classList.toggle('hidden', result.length > 0);
  document.querySelector('#catalog-pagination').classList.toggle('hidden', result.length === 0);
  document.querySelector('#catalog-pagination').classList.toggle('flex', result.length > 0);
  renderPagination(pageCount);
  renderActiveChips();
}

function renderActiveChips() {
  const chips = [];
  if (state.category !== 'all') chips.push([categoryItems.find(({ id }) => id === state.category)?.name || state.category, () => { state.category = 'all'; }]);
  state.brands.forEach((brand) => chips.push([brand, () => { state.brands = state.brands.filter((item) => item !== brand); }]));
  if (state.search) chips.push([`بحث: ${state.search}`, () => { state.search = ''; document.querySelector('#product-search-input').value = ''; }]);
  if (state.min > 0 || state.max < state.priceLimit) chips.push([`${formatPrice(state.min)}–${formatPrice(state.max)} جنيه`, () => { state.min = 0; state.max = state.priceLimit; }]);
  const container = document.querySelector('#active-filter-chips-container');
  container.innerHTML = chips.map(([label], index) => `<button class="filter-chip" data-remove-chip="${index}" type="button">${label} <span aria-hidden="true">×</span></button>`).join('');
  container.querySelectorAll('[data-remove-chip]').forEach((button) => button.addEventListener('click', () => { chips[button.dataset.removeChip][1](); syncInputs(); renderFilters(); render(); }));
}

function syncInputs() {
  document.querySelector('#price-min-input').value = state.min;
  document.querySelector('#price-max-input').max = state.priceLimit;
  document.querySelector('#price-range-slider').max = state.priceLimit;
  document.querySelector('#mobile-price-slider').max = state.priceLimit;
  const priceLimitLabel = document.querySelector('#price-range-slider').nextElementSibling?.querySelector('span:last-child');
  if (priceLimitLabel) priceLimitLabel.textContent = `${formatPrice(state.priceLimit)} ${document.documentElement.lang === 'en' ? 'EGP' : '\u062c\u0646\u064a\u0647'}`;
  document.querySelector('#price-max-input').value = state.max;
  document.querySelector('#price-range-slider').value = state.max;
  document.querySelector('#mobile-price-slider').value = state.max;
  document.querySelector('#mobile-price-val').textContent = formatPrice(state.max);
  document.querySelector('#sort-select').value = state.sort;
  document.querySelector('#product-search-input').value = state.search;
  document.querySelector('#search-clear-btn').classList.toggle('hidden', !state.search);
  document.querySelectorAll('[data-brand-filter]').forEach((input) => { input.checked = state.brands.includes(input.value); });
  document.querySelectorAll('input[type="radio"][name$="-category"]').forEach((input) => { input.checked = input.value === state.category; });
}

function resetFilters() {
  Object.assign(state, { category: 'all', search: '', brands: [], min: 0, max: state.priceLimit, sort: 'recommended', page: 1 });
  syncInputs();
  renderFilters();
  render();
}

function setCategory(value) {
  state.category = value;
  state.page = 1;
  syncInputs();
  renderFilters();
  render();
}

function setPrice(min, max) {
  state.min = Math.max(0, Number(min) || 0);
  state.max = Math.min(state.priceLimit, Math.max(state.min, Number(max) || 0));
  syncInputs();
  render();
}

function initMobileDrawer() {
  const backdrop = document.querySelector('#mobile-filter-backdrop');
  const panel = document.querySelector('#mobile-filter-panel');
  const setOpen = (open) => {
    backdrop.classList.toggle('hidden', !open);
    panel.classList.toggle('translate-x-full', !open);
    panel.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('overflow-hidden', open);
  };
  document.querySelector('#open-filter-drawer-btn').addEventListener('click', () => setOpen(true));
  document.querySelector('#close-mobile-filter-btn').addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', (event) => { if (event.target === backdrop) setOpen(false); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setOpen(false); });
  document.querySelector('#mobile-apply-btn').addEventListener('click', () => setOpen(false));
  document.querySelector('#mobile-reset-btn').addEventListener('click', resetFilters);
}

export async function initProductsPage() {
  const stopLoading = showLoadingState(document.querySelector('#products-catalog-grid'), document.documentElement.lang === 'en' ? 'Loading products…' : '\u062c\u0627\u0631\u064d \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a…');
  try {
    state.products = await getProducts();
    state.priceLimit = Math.max(1, Math.ceil(Math.max(...state.products.map((product) => Number(product.price) || 0), 0)));
    state.max = state.priceLimit;
  } catch (error) {
    state.loadError = localizedApiError(error);
  }
  stopLoading();
  renderFilters();
  syncInputs();
  render();
  initMobileDrawer();

  document.querySelector('#category-pills').addEventListener('click', (event) => {
    const button = event.target.closest('[data-category]');
    if (button) setCategory(button.dataset.category);
  });
  document.addEventListener('change', (event) => {
    const input = event.target;
    if (input.matches('input[type="radio"][name$="-category"]')) setCategory(input.value);
    if (input.matches('[data-brand-filter]')) {
      state.brands = [...new Set([...document.querySelectorAll('[data-brand-filter]:checked')].map(({ value }) => value))];
      state.page = 1;
      syncInputs();
      render();
    }
  });
  document.querySelector('#product-search-input').addEventListener('input', (event) => {
    state.search = event.target.value.trim(); state.page = 1;
    document.querySelector('#search-clear-btn').classList.toggle('hidden', !state.search);
    render();
  });
  document.querySelector('#search-clear-btn').addEventListener('click', () => { state.search = ''; syncInputs(); render(); });
  document.querySelector('#sort-select').addEventListener('change', (event) => { state.sort = event.target.value; state.page = 1; render(); });
  document.querySelector('#price-min-input').addEventListener('change', (event) => setPrice(event.target.value, state.max));
  document.querySelector('#price-max-input').addEventListener('change', (event) => setPrice(state.min, event.target.value));
  document.querySelector('#price-range-slider').addEventListener('input', (event) => setPrice(state.min, event.target.value));
  document.querySelector('#mobile-price-slider').addEventListener('input', (event) => setPrice(state.min, event.target.value));
  document.querySelector('#catalog-pagination').addEventListener('click', (event) => {
    const button = event.target.closest('[data-page]');
    if (button && !button.disabled) { state.page = Number(button.dataset.page); render(); document.querySelector('#products-catalog-grid').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  ['#reset-desktop-filters-btn', '#apply-desktop-filters-btn', '#empty-state-reset-btn'].forEach((selector) => document.querySelector(selector).addEventListener('click', resetFilters));
}
