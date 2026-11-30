import { renderProductCard, bindProductCards } from '../../components/js/product-card.js';
import { getProducts } from '../services/products.service.js';
import { localizedApiError } from '../services/api.service.js';

export async function initHomePage() {
  const grid = document.querySelector('#featured-products-grid');
  if (!grid) return;

  try {
    const products = await getProducts('USD');
    grid.innerHTML = products.slice(0, 3).map((product) => renderProductCard(product)).join('');
    bindProductCards(grid);
  } catch (error) {
    grid.replaceChildren();
    const message = document.createElement('p');
    message.className = 'col-span-full rounded-2xl border border-cream-400 bg-cream-50 p-5 text-center text-sm text-olive-700 dark:border-charcoal-border dark:bg-charcoal-surface dark:text-cream-200';
    message.textContent = localizedApiError(error);
    grid.append(message);
  }
}
