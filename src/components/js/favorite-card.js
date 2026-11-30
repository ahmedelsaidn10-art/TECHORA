import favoriteCardTemplate from '../html/favorite-card.html?raw';

const categories = { laptops: 'لابتوبات', smartphones: 'هواتف ذكية', tablets: 'أجهزة لوحية', headphones: 'سماعات', monitors: 'شاشات' };

function setText(card, selector, value) {
  const element = card.querySelector(selector);
  if (element) element.textContent = value;
}

export function renderFavoriteCard(product, isCompared) {
  const template = document.createElement('template');
  template.innerHTML = favoriteCardTemplate.trim();
  const card = template.content.firstElementChild;
  const detailsUrl = `/product-details.html?id=${encodeURIComponent(product.id)}`;
  const image = card.querySelector('[data-favorite-image]');

  image.src = product.image;
  image.alt = product.name;
  card.querySelectorAll('[data-favorite-link], [data-favorite-details]').forEach((link) => {
    link.href = detailsUrl;
  });
  card.querySelector('[data-remove-favorite]').dataset.productId = product.id;
  card.querySelector('[data-favorite-compare]').dataset.productId = product.id;

  setText(card, '[data-favorite-category]', categories[product.category] || product.category);
  setText(card, '[data-favorite-brand]', product.brand);
  setText(card, '[data-favorite-name]', product.name);
  setText(card, '[data-favorite-rating]', product.reviews ? product.rating : '\u2014');
  setText(card, '[data-favorite-reviews]', `(${product.reviews})`);
  setText(card, '[data-favorite-price]', new Intl.NumberFormat('ar-EG', {
    style: 'currency',
    currency: product.currency || 'EGP',
    maximumFractionDigits: 0,
  }).format(product.price));

  const specs = card.querySelector('[data-favorite-specs]');
  (product.details?.quickSpecs || [product.specs]).slice(0, 4).forEach((spec) => {
    const chip = document.createElement('span');
    chip.className = 'rounded-lg bg-cream-200 px-2.5 py-1.5 text-[10px] font-semibold text-olive-700 dark:bg-charcoal-elevated dark:text-cream-200';
    chip.textContent = spec;
    specs.append(chip);
  });

  const compareButton = card.querySelector('[data-favorite-compare]');
  compareButton.classList.toggle('is-active', isCompared);
  compareButton.setAttribute('aria-pressed', String(isCompared));
  setText(card, '[data-favorite-compare-label]', isCompared ? 'في المقارنة' : 'قارن');

  return card;
}
