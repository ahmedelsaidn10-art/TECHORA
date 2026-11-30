import productCardTemplate from '../html/product-card.html?raw';
import { getFavoriteCount, getFavoriteIds, toggleFavorite } from '../../js/services/favorites.service.js';
import { getComparedProductIds, toggleProductComparison } from '../../js/services/comparison.service.js';
import { redirectToLogin } from '../../js/services/auth.service.js';
import { localizedApiError } from '../../js/services/api.service.js';
import { setButtonIconLoading, setButtonLoading } from '../../js/utils/loading.js';

const money = (value, currency) => new Intl.NumberFormat('ar-EG', {
  style: 'currency', currency, maximumFractionDigits: 0,
}).format(value);

const badges = { "Editor's pick": 'اختيار المحرر', 'Editor’s pick': 'اختيار المحرر', 'Top rated': 'الأعلى تقييمًا', 'Best value': 'أفضل قيمة', 'New arrival': 'وصل حديثًا' };

export function renderProductCard(product, currency = product.currency || 'USD') {
  const template = document.createElement('template');
  template.innerHTML = productCardTemplate.trim();
  const card = template.content.firstElementChild;
  const detailsUrl = `/product-details.html?id=${encodeURIComponent(product.id)}`;

  card.querySelector('[data-product-image]').src = product.image;
  card.querySelector('[data-product-image]').alt = product.name;
  card.querySelector('[data-product-link]').href = detailsUrl;
  card.querySelector('[data-product-name-link]').textContent = product.name;
  card.querySelector('[data-product-name-link]').href = detailsUrl;
  card.querySelector('[data-product-brand]').textContent = product.brand;
  card.querySelector('[data-product-rating]').textContent = product.reviews ? product.rating : '\u2014';
  card.querySelector('[data-product-reviews]').textContent = `(${product.reviews})`;
  card.querySelector('[data-product-specs]').textContent = product.specs;
  card.querySelector('[data-product-price]').textContent = money(product.price, currency);
  card.querySelector('[data-product-details]').href = detailsUrl;

  const badge = card.querySelector('[data-product-badge]');
  if (product.badge) {
    badge.textContent = badges[product.badge] || product.badge;
    badge.classList.remove('hidden');
  }

  card.querySelectorAll('[data-product-action]').forEach((button) => { button.dataset.productId = product.id; });
  return card.outerHTML;
}

function setActionState(button, isActive) {
  const isFavorite = button.dataset.productAction === 'favorite';
  const className = isFavorite ? 'is-favorite' : 'is-active';
  const label = isFavorite ? 'المفضلة' : 'المقارنة';
  button.classList.toggle(className, isActive);
  button.setAttribute('aria-pressed', String(isActive));
  button.setAttribute('aria-label', `${isActive ? 'إزالة من' : 'إضافة إلى'} ${label}`);
}

export async function updateNavigationCounts() {
  const [favoriteCount, compared] = await Promise.all([
    getFavoriteCount().catch(() => 0),
    getComparedProductIds(),
  ]);
  document.querySelectorAll('[data-count="favorites"]').forEach((badge) => {
    badge.textContent = favoriteCount;
    badge.classList.toggle('hidden', favoriteCount === 0);
  });
  document.querySelectorAll('[data-count="comparison"]').forEach((badge) => {
    badge.textContent = compared.length;
    badge.classList.toggle('hidden', compared.length === 0);
  });
}

export function showComparisonLimitNotice() {
  let notice = document.querySelector('#comparison-limit-notice');
  if (!notice) {
    notice = document.createElement('div');
    notice.id = 'comparison-limit-notice';
    notice.className = 'comparison-limit-toast';
    notice.setAttribute('role', 'status');
    document.body.append(notice);
  }
  notice.textContent = document.documentElement.lang === 'en'
    ? 'You can compare up to 3 products.'
    : 'يمكنك مقارنة 3 منتجات كحد أقصى.';
  notice.classList.add('is-visible');
  window.clearTimeout(notice.hideTimer);
  notice.hideTimer = window.setTimeout(() => notice.classList.remove('is-visible'), 2600);
}

async function restoreSavedActions(root) {
  const [favorites, compared] = await Promise.all([
    getFavoriteIds().catch(() => []),
    getComparedProductIds(),
  ]);
  root.querySelectorAll('[data-product-action]').forEach((button) => {
    const savedIds = button.dataset.productAction === 'favorite' ? favorites : compared;
    setActionState(button, savedIds.includes(button.dataset.productId));
    if (button.dataset.productAction === 'compare') {
      const atLimit = compared.length >= 3 && !savedIds.includes(button.dataset.productId);
      button.title = atLimit ? 'Compare up to 3 products' : '';
    }
  });
  await updateNavigationCounts();
}

export function bindProductCards(root = document) {
  root.querySelectorAll('[data-product-action]').forEach((button) => {
    button.addEventListener('click', async () => {
      const toggle = button.dataset.productAction === 'favorite' ? toggleFavorite : toggleProductComparison;
      const stopLoading = button.dataset.productAction === 'favorite'
        ? setButtonIconLoading(button)
        : setButtonLoading(button, document.documentElement.lang === 'en' ? 'Saving…' : 'جارٍ الحفظ…');
      try {
        const result = await toggle(button.dataset.productId);
        if (result.limitReached) { showComparisonLimitNotice(); return; }
        button.removeAttribute('title');
        setActionState(button, result.active);
        await updateNavigationCounts();
      } catch (error) {
        if (redirectToLogin(error)) return;
        button.title = localizedApiError(error);
      } finally {
        stopLoading();
      }
    });
  });
  void restoreSavedActions(root);
}
