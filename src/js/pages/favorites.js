import favoritesPageTemplate from '../../components/html/favorites-page.html?raw';
import { renderFavoriteCard } from '../../components/js/favorite-card.js';
import { getProducts } from '../services/products.service.js';
import { getFavoriteIds, toggleFavorite } from '../services/favorites.service.js';
import { getComparedProductIds, toggleProductComparison } from '../services/comparison.service.js';
import { updateNavigationCounts, showComparisonLimitNotice } from '../../components/js/product-card.js';

const state = {
  products: [],
  favoriteIds: [],
  comparedIds: [],
  search: '',
  sort: 'recent',
};
const categories = { laptops: 'لابتوبات', smartphones: 'هواتف ذكية', tablets: 'أجهزة لوحية', headphones: 'سماعات', monitors: 'شاشات' };

function getVisibleProducts() {
  const search = state.search.toLowerCase();
  const savedProducts = state.favoriteIds
    .map((id) => state.products.find((product) => product.id === id))
    .filter(Boolean)
    .filter((product) => `${product.name} ${product.brand} ${product.specs} ${categories[product.category] || product.category}`.toLowerCase().includes(search));

  const sorters = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'rating-desc': (a, b) => b.rating - a.rating,
  };

  return sorters[state.sort]
    ? savedProducts.sort(sorters[state.sort])
    : savedProducts.reverse();
}

function confirmFavoriteRemoval(productName) {
  const dialog = document.querySelector('#remove-favorite-dialog');
  document.querySelector('#remove-favorite-name').textContent = productName;
  dialog.showModal();

  return new Promise((resolve) => {
    dialog.addEventListener('close', () => {
      resolve(dialog.returnValue === 'remove');
    }, { once: true });
  });
}

function render() {
  const grid = document.querySelector('#favorites-grid');
  const emptyState = document.querySelector('#favorites-empty-state');
  const emptyTitle = document.querySelector('#favorites-empty-title');
  const emptyMessage = document.querySelector('#favorites-empty-message');
  const emptyLink = emptyState.querySelector('a');
  const visibleProducts = getVisibleProducts();
  const hasFavorites = state.favoriteIds.length > 0;

  grid.replaceChildren(...visibleProducts.map((product) => (
    renderFavoriteCard(product, state.comparedIds.includes(product.id))
  )));

  grid.classList.toggle('hidden', visibleProducts.length === 0);
  emptyState.classList.toggle('hidden', visibleProducts.length > 0);
  emptyTitle.textContent = hasFavorites ? 'مفيش منتجات مطابقة' : 'مفيش منتجات في المفضلة';
  emptyMessage.textContent = hasFavorites
    ? 'جرّب كلمة بحث تانية عشان تلاقي الجهاز اللي حفظته.'
    : 'احفظ المنتجات اللي تعجبك وهتظهر هنا.';
  emptyLink.classList.toggle('hidden', hasFavorites);

  document.querySelector('#saved-count-indicator').textContent = `${state.favoriteIds.length} ${state.favoriteIds.length === 1 ? 'منتج محفوظ' : 'منتجات محفوظة'}`;
  document.querySelector('#header-compare-count').textContent = `${state.comparedIds.length} في المقارنة`;
  document.querySelector('#favorite-results-count').textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? 'منتج' : 'منتجات'}`;
  document.querySelector('#search-clear-btn').classList.toggle('hidden', !state.search);

  void updateNavigationCounts();
}

function bindControls() {
  const searchInput = document.querySelector('#favorite-search-input');
  searchInput.addEventListener('input', () => {
    state.search = searchInput.value.trim();
    render();
  });

  document.querySelector('#search-clear-btn').addEventListener('click', () => {
    searchInput.value = '';
    state.search = '';
    render();
    searchInput.focus();
  });

  document.querySelector('#favorite-sort-select').addEventListener('change', (event) => {
    state.sort = event.target.value;
    render();
  });

  const removeDialog = document.querySelector('#remove-favorite-dialog');
  removeDialog.addEventListener('click', (event) => {
    if (event.target === removeDialog) removeDialog.close('cancel');
  });

  document.querySelector('#favorites-grid').addEventListener('click', async (event) => {
    const removeButton = event.target.closest('[data-remove-favorite]');
    const compareButton = event.target.closest('[data-favorite-compare]');

    if (removeButton) {
      const product = state.products.find((item) => item.id === removeButton.dataset.productId);
      if (!product || !await confirmFavoriteRemoval(product.name)) return;

      await toggleFavorite(product.id);
      state.favoriteIds = await getFavoriteIds();
      render();
      return;
    }

    if (compareButton) {
      const result = await toggleProductComparison(compareButton.dataset.productId);
      if (result.limitReached) { showComparisonLimitNotice(); return; }
      state.comparedIds = await getComparedProductIds();
      render();
    }
  });
}

export async function initFavoritesPage() {
  document.querySelector('#page-content').innerHTML = favoritesPageTemplate;

  [state.products, state.favoriteIds, state.comparedIds] = await Promise.all([
    getProducts('EGP'),
    getFavoriteIds(),
    getComparedProductIds(),
  ]);

  bindControls();
  render();
}
