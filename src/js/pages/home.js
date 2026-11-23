import { renderProductCard, bindProductCards } from '../../components/js/product-card.js';
import { getProducts } from '../services/products.service.js';

export async function initHomePage() {
  const grid = document.querySelector('#featured-products-grid');
  if (!grid) return;

  const products = await getProducts('USD');
  grid.innerHTML = products.slice(0, 3).map((product) => renderProductCard(product)).join('');
  bindProductCards(grid);
}
