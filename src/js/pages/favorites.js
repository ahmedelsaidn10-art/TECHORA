import favoritesPageTemplate from '../../components/html/favorites-page.html?raw';
import { renderFavoriteCard } from '../../components/js/favorite-card.js';
import { clearOldLocalFavorites, getAllFavorites, removeFavorite } from '../services/favorites.service.js';
import { getComparedProductIds, toggleProductComparison } from '../services/comparison.service.js';
import { updateNavigationCounts, showComparisonLimitNotice } from '../../components/js/product-card.js';
import { redirectToLogin } from '../services/auth.service.js';
import { localizedApiError } from '../services/api.service.js';
import { setButtonIconLoading, showLoadingState } from '../utils/loading.js';

const state = {
  products: [],
  comparedIds: [],
  search: '',
  sort: 'recent',
  loadError: '',
};
const categories = { laptops: 'لابتوبات', smartphones: 'هواتف ذكية', tablets: 'أجهزة لوحية', headphones: 'سماعات', monitors: 'شاشات' };

function getVisibleProducts() {
  const search = state.search.toLowerCase();
  const savedProducts = state.products.filter((product) => (
    `${product.name} ${product.brand} ${product.specs || ''} ${categories[product.category] || product.category}`
      .toLowerCase()
      .includes(search)
  ));
  const sorters = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'rating-desc': (a, b) => b.rating - a.rating,
    recent: (a, b) => new Date(b.favoritedAt || 0) - new Date(a.favoritedAt || 0),
  };
  return savedProducts.sort(sorters[state.sort] || sorters.recent);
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
  const hasFavorites = state.products.length > 0;

  grid.replaceChildren(...visibleProducts.map((product) => (
    renderFavoriteCard(product, state.comparedIds.includes(String(product.id)))
  )));

  grid.classList.toggle('hidden', visibleProducts.length === 0);
  emptyState.classList.toggle('hidden', visibleProducts.length > 0);
  emptyTitle.textContent = hasFavorites ? 'مفيش منتجات مطابقة' : 'مفيش منتجات في المفضلة';
  emptyMessage.textContent = hasFavorites
    ? 'جرّب كلمة بحث تانية عشان تلاقي الجهاز اللي حفظته.'
    : 'احفظ المنتجات اللي تعجبك وهتظهر هنا.';
  emptyLink.classList.toggle('hidden', hasFavorites || Boolean(state.loadError));
  if (state.loadError) {
    emptyTitle.textContent = document.documentElement.lang === 'en' ? 'Favorites could not be loaded' : '\u062a\u0639\u0630\u0631 \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0645\u0641\u0636\u0644\u0629';
    emptyMessage.textContent = state.loadError;
  }

  document.querySelector('#saved-count-indicator').textContent = String(state.products.length);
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
      const product = state.products.find((item) => String(item.id) === removeButton.dataset.productId);
      if (!product || !await confirmFavoriteRemoval(product.name)) return;

      const stopLoading = setButtonIconLoading(removeButton);
      try {
        await removeFavorite(product.id);
        state.products = state.products.filter((item) => String(item.id) !== String(product.id));
      } catch (error) {
        if (redirectToLogin(error, '/favorites.html')) return;
        state.loadError = localizedApiError(error);
      } finally {
        stopLoading();
      }
      render();
      return;
    }

    if (compareButton) {
      const stopLoading = setButtonIconLoading(compareButton);
      let shouldRender = false;
      try {
        const result = await toggleProductComparison(compareButton.dataset.productId);
        if (result.limitReached) { showComparisonLimitNotice(); return; }
        state.comparedIds = await getComparedProductIds();
        shouldRender = true;
      } catch (error) {
        compareButton.title = localizedApiError(error);
      } finally {
        stopLoading();
      }
      if (shouldRender) render();
    }
  });
}

export async function initFavoritesPage() {
  document.querySelector('#page-content').innerHTML = favoritesPageTemplate;
  const stopLoading = showLoadingState(document.querySelector('#favorites-grid'), document.documentElement.lang === 'en' ? 'Loading your favorites…' : '\u062c\u0627\u0631\u064d \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0645\u0641\u0636\u0644\u0629…');
  clearOldLocalFavorites();

  try {
    [state.products, state.comparedIds] = await Promise.all([
      getAllFavorites('newest', 'EGP'),
      getComparedProductIds(),
    ]);
  } catch (error) {
    if (redirectToLogin(error, '/favorites.html')) return;
    state.loadError = localizedApiError(error);
  }

  stopLoading();
  bindControls();
  render();
}
