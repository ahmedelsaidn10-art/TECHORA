import comparisonTemplate from '../html/comparison-page.html?raw';
import { getProducts } from '../../js/services/products.service.js';
import { getComparedProductIds, toggleProductComparison, MAX_COMPARISON_PRODUCTS } from '../../js/services/comparison.service.js';
import { updateNavigationCounts } from './product-card.js';
import { showLoadingState } from '../../js/utils/loading.js';
import { localizedApiError } from '../../js/services/api.service.js';
import { setButtonLoading } from '../../js/utils/loading.js';

const state = { products: [], selected: [], pendingRemoval: null, highlightDifferences: true, differencesOnly: false, allExpanded: true };
const formatPrice = (price) => new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en-EG' : 'ar-EG', {
  style: 'currency', currency: 'EGP', maximumFractionDigits: 0,
}).format(price);

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function renderProductCard(product) {
  return `<article class="comparison-product-card rounded-2xl border border-cream-400 bg-cream-50 p-4 shadow-sm dark:border-charcoal-border dark:bg-charcoal-surface">
    <div class="relative mb-4 overflow-hidden rounded-xl bg-cream-200 dark:bg-charcoal-elevated"><img class="aspect-[4/3] w-full object-cover" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy"></div>
    <div class="flex items-start justify-between gap-3"><div class="min-w-0"><p class="text-xs font-semibold text-olive-600 dark:text-olive-300">${escapeHtml(product.brand)}</p><h3 class="mt-1 line-clamp-2 text-lg font-extrabold text-olive-900 dark:text-cream-50">${escapeHtml(product.name)}</h3></div>
    <button class="comparison-remove icon-button shrink-0" data-remove-product="${escapeHtml(product.id)}" type="button" aria-label="${document.documentElement.lang === 'en' ? 'Remove' : 'إزالة'} ${escapeHtml(product.name)}"><span class="material-symbols-outlined" aria-hidden="true">close</span></button></div>
    <div class="mt-4 flex flex-wrap items-center justify-between gap-2"><span class="text-sm font-extrabold text-olive-900 dark:text-cream-50">${formatPrice(product.price)}</span><span class="inline-flex items-center gap-1 rounded-full bg-cream-200 px-2.5 py-1 text-xs font-bold text-olive-800 dark:bg-charcoal-elevated dark:text-cream-100"><span class="material-symbols-outlined text-sm text-gold-light dark:text-gold-dark" aria-hidden="true">star</span>${product.rating} (${product.reviews})</span></div>
  </article>`;
}

function getSpecificationGroups() {
  const groupMap = new Map();
  state.selected.forEach((product) => {
    (product.details?.specs || []).forEach((group) => {
      if (!groupMap.has(group.title)) groupMap.set(group.title, new Map());
      const items = groupMap.get(group.title);
      (group.items || []).forEach(([label, value]) => {
        if (!items.has(label)) items.set(label, new Map());
        items.get(label).set(product.id, value);
      });
    });
  });
  return [...groupMap.entries()].map(([title, items]) => ({ title, items: [...items.entries()] }));
}

function renderSpecRow(label, productValues) {
  const values = state.selected.map((product) => productValues.get(product.id));
  const presentValues = values.filter((value) => value !== undefined && value !== null && value !== '');
  const isDifferent = new Set(presentValues).size > 1 || presentValues.length !== values.length;
  return `<div class="comparison-spec-row ${isDifferent ? 'comparison-different' : ''}">
    <h4 class="comparison-spec-label">${escapeHtml(label)}</h4>
    <div class="comparison-spec-values">${state.selected.map((product, index) => {
      const value = values[index];
      const missing = value === undefined || value === null || value === '';
      let best = false;
      if (label.toLowerCase() === 'price' || label === 'السعر') {
        const prices = state.selected.map((item) => item.price);
        best = product.price === Math.min(...prices);
      } else if (label.toLowerCase() === 'rating' || label === 'التقييم') {
        const ratings = state.selected.map((item) => item.rating);
        best = product.rating === Math.max(...ratings);
      }
      return `<div class="comparison-spec-value ${isDifferent ? 'comparison-diff-value' : ''} ${best ? 'comparison-best-value' : ''}"><span class="comparison-mobile-product">${escapeHtml(product.name)}</span><span>${missing ? (document.documentElement.lang === 'en' ? 'Not available' : 'غير متاح') : escapeHtml(value)}</span>${best ? `<span class="comparison-best-badge">${document.documentElement.lang === 'en' ? 'Best' : 'الأفضل'}</span>` : ''}</div>`;
    }).join('')}</div>
  </div>`;
}

function renderGroups() {
  const root = document.querySelector('#comparison-groups');
  root.style.setProperty('--comparison-count', Math.max(1, state.selected.length));
  const groups = getSpecificationGroups();
  const generalItems = new Map([
    [document.documentElement.lang === 'en' ? 'Brand' : 'العلامة التجارية', new Map(state.selected.map((product) => [product.id, product.brand]))],
    [document.documentElement.lang === 'en' ? 'Category' : 'الفئة', new Map(state.selected.map((product) => [product.id, product.category]))],
    [document.documentElement.lang === 'en' ? 'Price' : 'السعر', new Map(state.selected.map((product) => [product.id, formatPrice(product.price)]))],
    [document.documentElement.lang === 'en' ? 'Rating' : 'التقييم', new Map(state.selected.map((product) => [product.id, `${product.rating} / 5`]))],
    [document.documentElement.lang === 'en' ? 'Reviews' : 'التقييمات', new Map(state.selected.map((product) => [product.id, String(product.reviews)]))],
  ]);
  const allGroups = [{ title: document.documentElement.lang === 'en' ? 'Overview' : 'معلومات أساسية', items: [...generalItems] }, ...groups];
  root.innerHTML = allGroups.map(({ title, items }) => `<details class="comparison-spec-group" ${state.allExpanded ? 'open' : ''}>
    <summary><span>${escapeHtml(title)}</span><span class="material-symbols-outlined comparison-chevron" aria-hidden="true">expand_more</span></summary>
    <div class="comparison-spec-body">${items.map(([label, values]) => renderSpecRow(label, values)).join('')}</div>
  </details>`).join('');
  applyDifferencesOnly();
}

function applyDifferencesOnly() {
  const groups = [...document.querySelectorAll('.comparison-spec-group')];
  let hasDifferences = false;
  groups.forEach((group) => {
    const rows = [...group.querySelectorAll('.comparison-spec-row')];
    const differentRows = rows.filter((row) => row.classList.contains('comparison-different'));
    hasDifferences ||= differentRows.length > 0;
    group.hidden = state.differencesOnly && differentRows.length === 0;
    rows.forEach((row) => {
      row.hidden = state.differencesOnly && !row.classList.contains('comparison-different');
    });
  });
  document.querySelector('#comparison-no-differences').classList.toggle('hidden', !state.differencesOnly || hasDifferences);
  document.querySelector('#comparison-groups').classList.toggle('comparison-differences-only', state.differencesOnly);
}

function renderHighlights() {
  const root = document.querySelector('#comparison-highlights');
  if (!state.selected.length) { root.replaceChildren(); return; }
  const cheapest = Math.min(...state.selected.map((product) => product.price));
  const highestRated = Math.max(...state.selected.map((product) => product.rating));
  const summaries = [
    { icon: 'sell', title: document.documentElement.lang === 'en' ? 'Lowest price' : 'أقل سعر', products: state.selected.filter((product) => product.price === cheapest), value: formatPrice(cheapest) },
    { icon: 'star', title: document.documentElement.lang === 'en' ? 'Highest rating' : 'أعلى تقييم', products: state.selected.filter((product) => product.rating === highestRated), value: `${highestRated} / 5` },
  ];
  root.innerHTML = summaries.map(({ icon, title, products, value }) => `<article class="rounded-2xl border border-cream-400 bg-cream-50 p-5 dark:border-charcoal-border dark:bg-charcoal-surface"><div class="flex items-center gap-2 text-sm font-bold text-olive-700 dark:text-cream-200"><span class="material-symbols-outlined text-olive-600 dark:text-olive-300" aria-hidden="true">${icon}</span>${title}</div><p class="mt-3 text-2xl font-extrabold text-olive-900 dark:text-cream-50">${value}</p><p class="mt-1 text-sm text-olive-700 dark:text-cream-300">${products.map((product) => escapeHtml(product.name)).join('، ')}</p></article>`).join('');
}

function renderPicker() {
  const root = document.querySelector('#comparison-picker-list');
  const selectedIds = state.selected.map((product) => String(product.id));
  const available = state.products.filter((product) => !selectedIds.includes(String(product.id)));
  if (!available.length) {
    root.innerHTML = `<p class="py-6 text-center text-sm text-olive-700 dark:text-cream-300">${document.documentElement.lang === 'en' ? 'All products are already in the comparison.' : 'كل المنتجات موجودة بالفعل في المقارنة.'}</p>`;
    return;
  }
  root.innerHTML = available.map((product) => `<button class="comparison-picker-item" data-add-product="${escapeHtml(product.id)}" type="button"><img src="${escapeHtml(product.image)}" alt="" loading="lazy"><span class="min-w-0 flex-1 text-start"><strong class="block truncate">${escapeHtml(product.name)}</strong><small class="mt-1 block text-olive-700 dark:text-cream-300">${escapeHtml(product.brand)} · ${formatPrice(product.price)}</small></span><span class="material-symbols-outlined" aria-hidden="true">add_circle</span></button>`).join('');
}

async function render() {
  const selectedIds = await getComparedProductIds();
  state.selected = selectedIds.map((id) => state.products.find((product) => String(product.id) === id)).filter(Boolean);
  document.querySelector('#comparison-count').textContent = document.documentElement.lang === 'en'
    ? `${state.selected.length} of ${MAX_COMPARISON_PRODUCTS} products`
    : `${state.selected.length} من ${MAX_COMPARISON_PRODUCTS} منتجات`;
  document.querySelector('#comparison-empty').classList.toggle('hidden', state.selected.length > 0);
  document.querySelector('#comparison-content').classList.toggle('hidden', state.selected.length === 0);
  document.querySelector('#comparison-products').innerHTML = `${state.selected.map(renderProductCard).join('')}${state.selected.length < MAX_COMPARISON_PRODUCTS ? `<button class="comparison-add-card" type="button" data-open-picker><span class="material-symbols-outlined" aria-hidden="true">add_circle</span><strong>${document.documentElement.lang === 'en' ? 'Add a product' : 'أضف منتجًا'}</strong><small>${document.documentElement.lang === 'en' ? 'Compare up to 3 products' : 'قارن حتى 3 منتجات'}</small></button>` : ''}`;
  renderGroups();
  renderHighlights();
  void updateNavigationCounts();
}

function bindEvents() {
  const root = document.querySelector('.comparison-page');
  const picker = document.querySelector('#comparison-picker');
  const removeDialog = document.querySelector('#comparison-remove-dialog');

  root.addEventListener('click', async (event) => {
    if (event.target.closest('[data-open-picker]')) {
      if (state.selected.length >= MAX_COMPARISON_PRODUCTS) return;
      renderPicker();
      picker.showModal();
    }
    if (event.target.closest('[data-close-picker]')) picker.close();
    const addButton = event.target.closest('[data-add-product]');
    if (addButton) {
      const stopLoading = setButtonLoading(addButton, document.documentElement.lang === 'en' ? 'Adding…' : '\u062c\u0627\u0631\u064d \u0627\u0644\u0625\u0636\u0627\u0641\u0629…');
      try {
        const result = await toggleProductComparison(addButton.dataset.addProduct);
        if (result.active) { picker.close(); await render(); }
      } finally {
        stopLoading();
      }
    }
    const removeButton = event.target.closest('[data-remove-product]');
    if (removeButton) {
      state.pendingRemoval = removeButton.dataset.removeProduct;
      const product = state.selected.find((item) => item.id === state.pendingRemoval);
      document.querySelector('#comparison-remove-name').textContent = product?.name || '';
      removeDialog.showModal();
    }
    if (event.target.closest('[data-cancel-remove]')) removeDialog.close();
    if (event.target.closest('[data-confirm-remove]') && state.pendingRemoval) {
      const confirmButton = event.target.closest('[data-confirm-remove]');
      const stopLoading = setButtonLoading(confirmButton, document.documentElement.lang === 'en' ? 'Removing…' : '\u062c\u0627\u0631\u064d \u0627\u0644\u0625\u0632\u0627\u0644\u0629…');
      try {
        await toggleProductComparison(state.pendingRemoval);
        state.pendingRemoval = null;
        removeDialog.close();
        await render();
      } finally {
        stopLoading();
      }
    }
  });

  [picker, removeDialog].forEach((dialog) => dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  }));
  document.querySelector('#comparison-highlight-toggle').addEventListener('change', (event) => {
    state.highlightDifferences = event.target.checked;
    document.querySelector('#comparison-groups').classList.toggle('comparison-highlight-active', state.highlightDifferences);
  });
  document.querySelector('#comparison-differences-only-toggle').addEventListener('change', (event) => {
    state.differencesOnly = event.target.checked;
    applyDifferencesOnly();
  });
  document.querySelector('#comparison-collapse-toggle').addEventListener('click', (event) => {
    state.allExpanded = !state.allExpanded;
    document.querySelectorAll('.comparison-spec-group').forEach((group) => { group.open = state.allExpanded; });
    event.currentTarget.textContent = state.allExpanded
      ? (document.documentElement.lang === 'en' ? 'Collapse specifications' : 'طيّ المواصفات')
      : (document.documentElement.lang === 'en' ? 'Expand specifications' : 'عرض المواصفات');
  });
  document.querySelector('#comparison-groups').classList.toggle('comparison-highlight-active', state.highlightDifferences);
}

export async function initComparisonComponent(container) {
  container.innerHTML = comparisonTemplate;
  const stopLoading = showLoadingState(document.querySelector('#comparison-products'), document.documentElement.lang === 'en' ? 'Loading products…' : '\u062c\u0627\u0631\u064d \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a…');
  try {
    state.products = await getProducts('EGP');
  } catch (error) {
    stopLoading();
    document.querySelector('#comparison-content').classList.add('hidden');
    document.querySelector('#comparison-empty').classList.remove('hidden');
    document.querySelector('#comparison-empty p').textContent = localizedApiError(error);
    return;
  }
  stopLoading();
  bindEvents();
  await render();
}
