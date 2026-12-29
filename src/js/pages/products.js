import { getProductsPage, PRODUCTS_PAGE_SIZE } from '../services/products.service.js';
import { localizedApiError } from '../services/api.service.js';
import { bindProductCards, renderProductCard } from '../../components/js/product-card.js';
import { showLoadingState } from '../utils/loading.js';

const state = {
  products: [],
  filters: { categories: [], brands: [], minPrice: 0, maxPrice: 0 },
  category: 'all',
  search: '',
  brands: [],
  min: 0,
  max: 0,
  sort: 'recommended',
  page: 1,
  pageCount: 1,
  total: 0,
  priceLimit: 0,
  loadError: '',
  requestId: 0,
};
let categoryItems = [];
let searchTimer;
const formatPrice = (price) => new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en-EG' : 'ar-EG').format(price);
const isEnglish = () => document.documentElement.lang === 'en';
const text = (english, arabic) => isEnglish() ? english : arabic;

function renderFilters() {
  categoryItems = [
    { name: text('All products', 'كل المنتجات'), id: 'all', value: '' },
    ...state.filters.categories.map((name) => ({ name, id: name.toLowerCase(), value: name })),
  ];
  const categoryMarkup = (device) => categoryItems.map(({ id, name }) => (
    `<label class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm text-olive-700 hover:bg-cream-300 dark:text-cream-200 dark:hover:bg-charcoal-elevated"><input class="accent-olive-600" type="radio" name="${device}-category" value="${id}" ${state.category === id ? 'checked' : ''}>${name}</label>`
  )).join('');

  document.querySelector('#desktop-category-filters').innerHTML = categoryMarkup('desktop');
  document.querySelector('#mobile-category-filters').innerHTML = categoryMarkup('mobile');

  ['desktop', 'mobile'].forEach((device) => {
    document.querySelector(`#${device}-brand-filters`).innerHTML = state.filters.brands.map((brand) => (
      `<label class="${device === 'mobile' ? 'rounded-full border border-cream-400 px-3 py-2 text-xs dark:border-charcoal-border' : 'flex items-center gap-2 py-1 text-sm'} text-olive-700 dark:text-cream-200"><input class="accent-olive-600" type="checkbox" data-brand-filter value="${brand}" ${state.brands.includes(brand) ? 'checked' : ''}>${brand}</label>`
    )).join('');
  });
}

function renderPagination() {
  const nav = document.querySelector('#catalog-pagination');
  if (state.pageCount < 2) { nav.innerHTML = ''; return; }
  nav.innerHTML = `<button class="secondary-button !py-2" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''} type="button">${text('Previous', 'السابق')}</button><span class="text-sm text-olive-700 dark:text-cream-200">${text('Page', 'صفحة')} ${state.page} ${text('of', 'من')} ${state.pageCount}</span><button class="secondary-button !py-2" data-page="${state.page + 1}" ${state.page === state.pageCount ? 'disabled' : ''} type="button">${text('Next', 'التالي')}</button>`;
}

function renderActiveChips() {
  const chips = [];
  if (state.category !== 'all') chips.push([categoryItems.find(({ id }) => id === state.category)?.name || state.category, () => { state.category = 'all'; }]);
  state.brands.forEach((brand) => chips.push([brand, () => { state.brands = state.brands.filter((item) => item !== brand); }]));
  if (state.search) chips.push([`${text('Search:', 'بحث:')} ${state.search}`, () => { state.search = ''; }]);
  if (state.min > state.filters.minPrice || state.max < state.priceLimit) {
    chips.push([`${formatPrice(state.min)}–${formatPrice(state.max)} ${text('EGP', 'جنيه')}`, () => { state.min = state.filters.minPrice; state.max = state.priceLimit; }]);
  }
  const container = document.querySelector('#active-filter-chips-container');
  container.innerHTML = chips.map(([label], index) => `<button class="filter-chip" data-remove-chip="${index}" type="button">${label} <span aria-hidden="true">×</span></button>`).join('');
  container.querySelectorAll('[data-remove-chip]').forEach((button) => button.addEventListener('click', () => {
    chips[button.dataset.removeChip][1]();
    syncInputs();
    renderFilters();
    void loadProducts(1);
  }));
}

function render() {
  const grid = document.querySelector('#products-catalog-grid');
  const emptyState = document.querySelector('#no-products-empty-state');
  if (state.loadError) {
    grid.replaceChildren();
    emptyState.classList.remove('hidden');
    emptyState.querySelector('h2').textContent = text('Products could not be loaded', 'تعذر تحميل المنتجات');
    emptyState.querySelector('p').textContent = state.loadError;
    emptyState.querySelector('button').classList.add('hidden');
    document.querySelector('#header-product-count').textContent = '0';
    document.querySelector('#results-count-text').textContent = '';
    document.querySelector('#catalog-pagination').classList.add('hidden');
    return;
  }

  const firstRowCount = window.matchMedia('(max-width: 767px)').matches ? 2 : 4;
  grid.innerHTML = state.products.map((product, index) => renderProductCard(product, 'EGP', { priority: index < firstRowCount })).join('');
  bindProductCards(grid);
  document.querySelector('#header-product-count').textContent = String(state.total);
  const first = state.total ? (state.page - 1) * PRODUCTS_PAGE_SIZE + 1 : 0;
  const last = Math.min(state.page * PRODUCTS_PAGE_SIZE, state.total);
  document.querySelector('#results-count-text').textContent = `${text('Showing', 'عرض')} ${first}–${last} ${text('of', 'من')} ${state.total} ${text('products', 'منتج')}`;
  document.querySelector('#mobile-apply-btn').textContent = text(`Show ${state.total} results`, `عرض ${state.total} نتيجة`);
  emptyState.classList.toggle('hidden', state.total > 0);
  if (!state.total) {
    emptyState.querySelector('h2').textContent = text('No products found', 'مفيش منتجات');
    emptyState.querySelector('p').textContent = text('Try changing your search or filters.', 'جرّب تغيّر البحث أو الفلاتر.');
    emptyState.querySelector('button').classList.remove('hidden');
  }
  document.querySelector('#catalog-pagination').classList.toggle('hidden', state.total === 0 || state.pageCount < 2);
  document.querySelector('#catalog-pagination').classList.toggle('flex', state.total > 0 && state.pageCount > 1);
  renderPagination();
  renderActiveChips();
}

function syncInputs() {
  document.querySelector('#price-min-input').min = state.filters.minPrice;
  document.querySelector('#price-min-input').max = state.priceLimit;
  document.querySelector('#price-min-input').value = state.min;
  document.querySelector('#price-max-input').min = state.filters.minPrice;
  document.querySelector('#price-max-input').max = state.priceLimit;
  document.querySelector('#price-max-input').value = state.max;
  document.querySelector('#price-range-slider').min = state.filters.minPrice;
  document.querySelector('#price-range-slider').max = state.priceLimit;
  document.querySelector('#price-range-slider').value = state.max;
  document.querySelector('#mobile-price-slider').min = state.filters.minPrice;
  document.querySelector('#mobile-price-slider').max = state.priceLimit;
  document.querySelector('#mobile-price-slider').value = state.max;
  const priceLimitLabel = document.querySelector('#price-range-slider').nextElementSibling?.querySelector('span:last-child');
  if (priceLimitLabel) priceLimitLabel.textContent = `${formatPrice(state.priceLimit)} ${text('EGP', 'جنيه')}`;
  document.querySelector('#mobile-price-val').textContent = formatPrice(state.max);
  document.querySelector('#sort-select').value = state.sort;
  document.querySelector('#product-search-input').value = state.search;
  document.querySelector('#search-clear-btn').classList.toggle('hidden', !state.search);
  document.querySelectorAll('[data-brand-filter]').forEach((input) => { input.checked = state.brands.includes(input.value); });
  document.querySelectorAll('input[type="radio"][name$="-category"]').forEach((input) => { input.checked = input.value === state.category; });
}

async function loadProducts(page = 1, includeFilters = false) {
  const requestId = ++state.requestId;
  const grid = document.querySelector('#products-catalog-grid');
  const stopLoading = showLoadingState(grid, text('Loading products…', 'جارٍ تحميل المنتجات…'));
  state.loadError = '';
  try {
    const category = categoryItems.find(({ id }) => id === state.category)?.value || '';
    const result = await getProductsPage({
      page,
      limit: PRODUCTS_PAGE_SIZE,
      search: state.search,
      category,
      brands: state.brands,
      minPrice: includeFilters ? undefined : state.min,
      maxPrice: includeFilters ? undefined : state.max,
      sort: state.sort,
      includeFilters,
    });
    if (requestId !== state.requestId) return;
    state.products = result.products;
    state.total = Number(result.pagination?.total) || 0;
    state.page = Number(result.pagination?.page) || page;
    state.pageCount = Math.max(1, Number(result.pagination?.pages) || 1);
    if (result.filters) {
      state.filters = result.filters;
      state.priceLimit = Number(result.filters.maxPrice) || 0;
      if (includeFilters) {
        state.min = Number(result.filters.minPrice) || 0;
        state.max = state.priceLimit;
      }
    }
  } catch (error) {
    if (requestId === state.requestId) state.loadError = localizedApiError(error);
  } finally {
    stopLoading();
    if (requestId === state.requestId) {
      renderFilters();
      syncInputs();
      render();
    }
  }
}

function resetFilters() {
  Object.assign(state, {
    category: 'all', search: '', brands: [], min: state.filters.minPrice,
    max: state.priceLimit, sort: 'recommended', page: 1,
  });
  syncInputs();
  renderFilters();
  void loadProducts(1);
}

function setCategory(value) {
  state.category = value;
  syncInputs();
  void loadProducts(1);
}

function setPrice(min, max) {
  state.min = Math.max(state.filters.minPrice, Number(min) || state.filters.minPrice);
  state.max = Math.min(state.priceLimit, Math.max(state.min, Number(max) || state.filters.minPrice));
  syncInputs();
  void loadProducts(1);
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
  let touchStartY = 0;
  panel.addEventListener('touchstart', (event) => { touchStartY = event.changedTouches[0].clientY; }, { passive: true });
  panel.addEventListener('touchend', (event) => {
    if (event.changedTouches[0].clientY - touchStartY > 70) setOpen(false);
  }, { passive: true });
}

export async function initProductsPage() {
  renderFilters();
  await loadProducts(1, true);
  const requestedCategory = new URLSearchParams(window.location.search).get('category');
  const matchingCategory = categoryItems.find(({ value }) => value && value.toLowerCase() === requestedCategory?.toLowerCase());
  if (matchingCategory) {
    state.category = matchingCategory.id;
    syncInputs();
    await loadProducts(1);
  }
  initMobileDrawer();

  document.addEventListener('change', (event) => {
    const input = event.target;
    if (input.matches('input[type="radio"][name$="-category"]')) setCategory(input.value);
    if (input.matches('[data-brand-filter]')) {
      state.brands = [...new Set([...document.querySelectorAll('[data-brand-filter]:checked')].map(({ value }) => value))];
      void loadProducts(1);
    }
  });
  document.querySelector('#product-search-input').addEventListener('input', (event) => {
    state.search = event.target.value.trim();
    document.querySelector('#search-clear-btn').classList.toggle('hidden', !state.search);
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => void loadProducts(1), 300);
  });
  if (new URLSearchParams(window.location.search).get('focusSearch') === '1') {
    document.querySelector('#product-search-input').focus({ preventScroll: true });
  }
  document.querySelector('#search-clear-btn').addEventListener('click', () => {
    state.search = '';
    syncInputs();
    void loadProducts(1);
  });
  document.querySelector('#sort-select').addEventListener('change', (event) => { state.sort = event.target.value; void loadProducts(1); });
  document.querySelector('#price-min-input').addEventListener('change', (event) => setPrice(event.target.value, state.max));
  document.querySelector('#price-max-input').addEventListener('change', (event) => setPrice(state.min, event.target.value));
  document.querySelector('#price-range-slider').addEventListener('change', (event) => setPrice(state.min, event.target.value));
  document.querySelector('#mobile-price-slider').addEventListener('change', (event) => setPrice(state.min, event.target.value));
  document.querySelector('#catalog-pagination').addEventListener('click', (event) => {
    const button = event.target.closest('[data-page]');
    if (button && !button.disabled) {
      void loadProducts(Number(button.dataset.page));
      document.querySelector('#products-catalog-grid').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  ['#reset-desktop-filters-btn', '#apply-desktop-filters-btn', '#empty-state-reset-btn'].forEach((selector) => document.querySelector(selector).addEventListener('click', resetFilters));
}
