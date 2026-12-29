import { renderProductCard, bindProductCards } from '../../components/js/product-card.js';
import { getProducts } from '../services/products.service.js';
import { localizedApiError } from '../services/api.service.js';
import { showLoadingState } from '../utils/loading.js';
import { formatEgyptianPrice } from '../utils/format-price.js';

export async function initHomePage() {
  const grid = document.querySelector('#featured-products-grid');
  if (!grid) return;
  const stopLoading = showLoadingState(grid, document.documentElement.lang === 'en' ? 'Loading products…' : '\u062c\u0627\u0631\u064d \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a…');

  try {
    const products = await getProducts('EGP');
    const heroProduct = products.find((product) => /novabook pro x16/i.test(product.name)) || products[0];
    const heroName = document.querySelector('[data-home-product-name]');
    const heroPrice = document.querySelector('[data-home-product-price]');
    const mobileHeroName = document.querySelector('[data-home-mobile-product-name]');
    const mobileHeroPrice = document.querySelector('[data-home-mobile-product-price]');
    const heroImage = document.querySelector('.home-hero-media img');
    if (heroProduct) {
      if (heroName) heroName.textContent = heroProduct.name;
      if (mobileHeroName) mobileHeroName.textContent = heroProduct.name;
      if (mobileHeroPrice) mobileHeroPrice.textContent = formatEgyptianPrice(heroProduct.price, document.documentElement.lang);
      if (heroPrice) {
        heroPrice.textContent = formatEgyptianPrice(heroProduct.price, document.documentElement.lang);
        heroPrice.classList.remove('hidden');
      }
      if (heroImage) heroImage.alt = heroProduct.name;
    }
    stopLoading();
    grid.innerHTML = products.slice(0, 3).map((product) => renderProductCard(product)).join('');
    bindProductCards(grid);
  } catch (error) {
    stopLoading();
    grid.replaceChildren();
    const message = document.createElement('p');
    message.className = 'col-span-full rounded-2xl border border-cream-400 bg-cream-50 p-5 text-center text-sm text-olive-700 dark:border-charcoal-border dark:bg-charcoal-surface dark:text-cream-200';
    message.textContent = localizedApiError(error);
    grid.append(message);
  }
}
