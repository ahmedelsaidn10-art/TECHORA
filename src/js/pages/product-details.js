import { sampleReviews } from '../data/product-reviews.data.js';
import { getProductById, getProducts } from '../services/products.service.js';
import { getFavoriteIds, toggleFavorite } from '../services/favorites.service.js';
import { getComparedProductIds, toggleProductComparison } from '../services/comparison.service.js';
import { bindProductCards, renderProductCard, updateNavigationCounts, showComparisonLimitNotice } from '../../components/js/product-card.js';

const ratingPercentages = [68, 22, 7, 2, 1];
const cloneTemplate = (id) => document.querySelector(`#${id}`).content.firstElementChild.cloneNode(true);
const categories = { laptops: 'لابتوبات', smartphones: 'هواتف ذكية', tablets: 'أجهزة لوحية', headphones: 'سماعات', monitors: 'شاشات' };
const specTitles = {
  'Compute & AI': 'المعالجة والذكاء الاصطناعي', 'Compute & Graphics': 'المعالجة والرسوميات',
  'Memory & Storage': 'الذاكرة والتخزين', 'Display & Visuals': 'الشاشة والصورة',
  'Power & Thermals': 'الطاقة والتبريد', 'Ports & Connectivity': 'المنافذ والاتصال',
  'Chassis & Dimensions': 'الهيكل والأبعاد', 'Display & Cameras': 'الشاشة والكاميرات',
  'Power & Charging': 'الطاقة والشحن', 'Build & Protection': 'الخامات والحماية',
  'Audio & Drivers': 'الصوت ومكبراته', 'Noise Control': 'التحكم في الضوضاء',
  'Battery & Charging': 'البطارية والشحن', 'Controls & Features': 'التحكم والمميزات',
  'Fit & Materials': 'الراحة والخامات', 'Fit & Protection': 'الملاءمة والحماية',
  'Listening Profile': 'خصائص الصوت', 'Power & Amplification': 'الطاقة والتضخيم',
  'Panel & Resolution': 'اللوحة والدقة', 'Color & Picture': 'الألوان والصورة',
  'Motion & Gaming': 'الحركة والألعاب', 'Power & Ergonomics': 'الطاقة وراحة الاستخدام',
  'Motion & Viewing': 'الحركة والمشاهدة', 'Build & Dimensions': 'التصميم والأبعاد',
};
const specLabels = {
  Processor: 'المعالج', Graphics: 'معالج الرسوميات', NPU: 'وحدة معالجة AI', 'AI engine': 'محرك AI',
  Memory: 'الذاكرة', Storage: 'التخزين', Expansion: 'التوسعة', Panel: 'نوع الشاشة',
  'Refresh rate': 'معدل التحديث', Color: 'الألوان', Battery: 'البطارية', Charging: 'الشحن',
  Cooling: 'التبريد', USB: 'منافذ USB', Wireless: 'الاتصال اللاسلكي', Other: 'منافذ أخرى',
  Material: 'الخامات', Weight: 'الوزن', Camera: 'الكاميرا', Drivers: 'المشغلات الصوتية',
  Codec: 'ترميز الصوت', 'Noise cancellation': 'عزل الضوضاء', Microphones: 'الميكروفونات',
  Controls: 'عناصر التحكم', Fit: 'الملاءمة', Protection: 'الحماية', Brightness: 'السطوع',
  Contrast: 'التباين', 'Color coverage': 'نطاق الألوان', 'Response time': 'زمن الاستجابة',
  Ergonomics: 'إمكانية الضبط', Stand: 'الحامل', Resolution: 'الدقة', 'Viewing angle': 'زاوية الرؤية',
};
const badges = { "Editor's pick": 'اختيار المحرر', 'Editor’s pick': 'اختيار المحرر', 'Top rated': 'الأعلى تقييمًا', 'Best value': 'أفضل قيمة', 'New arrival': 'وصل حديثًا' };

function setText(selector, value, root = document) {
  const element = root.querySelector(selector);
  if (element) element.textContent = value;
}

function renderGallery(product) {
  const images = product.gallery;
  const mainImage = document.querySelector('#main-product-gallery-img');
  const caption = document.querySelector('#gallery-angle-caption');
  const thumbnails = document.querySelector('#gallery-thumbnails');
  mainImage.src = images[0].src;
  mainImage.alt = images[0].alt;
  caption.textContent = 'الصورة 01';
  thumbnails.replaceChildren();

  images.forEach((image, index) => {
    const button = cloneTemplate('gallery-thumb-template');
    const thumbnail = button.querySelector('[data-thumb-image]');
    thumbnail.src = image.src;
    thumbnail.alt = image.alt;
    const imageLabel = `الصورة ${String(index + 1).padStart(2, '0')}`;
    button.querySelector('[data-thumb-label]').textContent = imageLabel;
    if (index === 0) button.classList.add('ring-2', 'ring-olive-600');
    button.addEventListener('click', () => {
      mainImage.src = image.src;
      mainImage.alt = image.alt;
      caption.textContent = imageLabel;
      thumbnails.querySelectorAll('button').forEach((item) => item.classList.remove('ring-2', 'ring-olive-600'));
      button.classList.add('ring-2', 'ring-olive-600');
    });
    thumbnails.append(button);
  });
}

function renderQuickSpecs(quickSpecs) {
  const container = document.querySelector('#quick-specs');
  container.replaceChildren();
  quickSpecs.forEach((spec) => {
    const chip = document.createElement('span');
    chip.className = 'rounded-full border border-cream-400 bg-cream-200 px-3 py-1.5 text-[10px] font-semibold text-olive-700 dark:border-charcoal-border dark:bg-charcoal-surface dark:text-cream-200';
    chip.textContent = spec;
    container.append(chip);
  });
}

function renderSpecifications(specifications) {
  const grid = document.querySelector('#specification-grid');
  grid.replaceChildren();

  specifications.forEach((specification) => {
    const card = cloneTemplate('spec-card-template');
    const icon = document.createElement('span');
    icon.className = 'material-symbols-outlined';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = specification.icon;
    card.querySelector('[data-spec-icon]').append(icon);
    setText('[data-spec-title]', document.documentElement.lang === 'en'
      ? specification.title
      : specTitles[specification.title] || specification.title, card);

    const list = card.querySelector('[data-spec-items]');
    specification.items.forEach(([label, value]) => {
      const row = cloneTemplate('spec-row-template');
      setText('[data-spec-label]', document.documentElement.lang === 'en' ? label : specLabels[label] || label, row);
      setText('[data-spec-value]', value, row);
      list.append(row);
    });
    grid.append(card);
  });
}

function renderStories(stories) {
  const container = document.querySelector('#editorial-stories');
  container.replaceChildren();

  stories.forEach((story, index) => {
    const card = cloneTemplate('story-template');
    const image = card.querySelector('[data-story-image]');
    image.src = story.image;
    image.alt = story.alt;
    setText('[data-story-label]', `تفصيلة ${String(index + 1).padStart(2, '0')}`, card);
    setText('[data-story-title]', story.title, card);
    setText('[data-story-text]', story.text, card);
    if (index % 2 === 1) card.firstElementChild.classList.add('md:order-2');
    container.append(card);
  });
}

function renderHighlights(highlights) {
  const container = document.querySelector('#product-highlights');
  container.replaceChildren();
  highlights.forEach((highlight) => {
    const card = cloneTemplate('highlight-template');
    setText('[data-highlight-text]', highlight, card);
    container.append(card);
  });
}

function renderReviews(product) {
  const reviews = sampleReviews[product.category] || sampleReviews.laptops;
  const container = document.querySelector('#product-reviews');
  container.replaceChildren();
  reviews.forEach((review) => {
    const card = cloneTemplate('review-template');
    setText('[data-review-name]', review.name, card);
    setText('[data-review-title]', review.title, card);
    setText('[data-review-text]', review.text, card);
    container.append(card);
  });

  const distribution = document.querySelector('#rating-distribution');
  distribution.replaceChildren();
  ratingPercentages.forEach((percentage, index) => {
    const row = cloneTemplate('rating-row-template');
    const stars = 5 - index;
    setText('[data-rating-label]', `${stars} نجوم`, row);
    setText('[data-rating-value]', `${percentage}%`, row);
    row.querySelector('[data-rating-bar]').style.width = `${percentage}%`;
    distribution.append(row);
  });
}

function renderRelatedProducts(product, products) {
  const related = products
    .filter((item) => item.id !== product.id)
    .sort((first, second) => Number(second.category === product.category) - Number(first.category === product.category))
    .slice(0, 4);
  const grid = document.querySelector('#related-products-grid');
  grid.innerHTML = related.map((item) => renderProductCard({ ...item, price: item.priceEgp, currency: 'EGP' }, 'EGP')).join('');
  bindProductCards(grid);
}

function setToggleState(button, active, label, icon) {
  button.setAttribute('aria-pressed', String(active));
  const englishLabels = {
    'إزالة من المفضلة': 'Remove from favorites', 'أضف للمفضلة': 'Add to favorites',
    'إزالة من المقارنة': 'Remove from comparison', 'أضف للمقارنة': 'Add to comparison',
  };
  button.querySelector('[data-favorite-text], [data-compare-text]').textContent = document.documentElement.lang === 'en'
    ? englishLabels[label] || label
    : label;
  button.querySelector('[data-favorite-icon], [data-compare-icon]').textContent = icon;
}

async function initProductActions(product) {
  const favoriteButton = document.querySelector('#favorite-toggle-action');
  const compareButton = document.querySelector('#compare-toggle-action');
  const [favorites, compared] = await Promise.all([getFavoriteIds(), getComparedProductIds()]);
  const favoriteActive = favorites.includes(product.id);
  const compareActive = compared.includes(product.id);

  setToggleState(favoriteButton, favoriteActive, favoriteActive ? 'إزالة من المفضلة' : 'أضف للمفضلة', favoriteActive ? 'favorite' : 'favorite_border');
  setToggleState(compareButton, compareActive, compareActive ? 'إزالة من المقارنة' : 'أضف للمقارنة', 'compare_arrows');

  favoriteButton.addEventListener('click', async () => {
    const result = await toggleFavorite(product.id);
    setToggleState(favoriteButton, result.active, result.active ? 'إزالة من المفضلة' : 'أضف للمفضلة', result.active ? 'favorite' : 'favorite_border');
    await updateNavigationCounts();
  });
  compareButton.addEventListener('click', async () => {
    const result = await toggleProductComparison(product.id);
    if (result.limitReached) { showComparisonLimitNotice(); return; }
    compareButton.removeAttribute('title');
    setToggleState(compareButton, result.active, result.active ? 'إزالة من المقارنة' : 'أضف للمقارنة', 'compare_arrows');
    await updateNavigationCounts();
  });
}

function initGalleryZoom() {
  const modal = document.querySelector('#gallery-zoom-modal');
  const zoomImage = document.querySelector('#gallery-zoom-image');
  const closeButton = document.querySelector('#close-gallery-zoom');
  const close = () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    modal.setAttribute('aria-hidden', 'true');
  };
  const open = () => {
    const mainImage = document.querySelector('#main-product-gallery-img');
    zoomImage.src = mainImage.src;
    zoomImage.alt = mainImage.alt;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    modal.setAttribute('aria-hidden', 'false');
    closeButton.focus();
  };

  document.querySelector('#zoom-toggle-btn').addEventListener('click', open);
  closeButton.addEventListener('click', close);
  modal.addEventListener('click', (event) => { if (event.target === modal) close(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });
}

export async function initProductDetailsPage() {
  const productId = new URLSearchParams(window.location.search).get('id');
  const [product, allProducts] = await Promise.all([
    getProductById(productId),
    getProducts('EGP'),
  ]);

  if (!product || !product.details) {
    document.querySelector('#product-not-found').classList.remove('hidden');
    return;
  }
  const details = product.details;

  document.querySelector('#product-not-found').classList.add('hidden');
  document.querySelector('#product-details-content').classList.remove('hidden');
  document.title = document.documentElement.lang === 'en'
    ? `${product.name} | Product details | TECHORA`
    : `${product.name} | تفاصيل المنتج | TECHORA`;

  setText('[data-product-breadcrumb]', product.name);
  setText('[data-product-brand]', product.brand);
  setText('[data-product-category]', categories[product.category] || product.category);
  setText('[data-product-name]', product.name);
  setText('[data-product-rating]', product.rating);
  setText('[data-product-review-count]', product.reviews);
  setText('[data-product-summary]', details.summary);
  setText('[data-product-price]', new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en-EG' : 'ar-EG', { style: 'currency', currency: product.currency, maximumFractionDigits: 0 }).format(product.price));
  setText('[data-review-average]', product.rating);
  setText('[data-review-total]', product.reviews);
  setText('[data-product-badge]', badges[product.badge] || product.badge || 'اختيار TECHORA');

  renderGallery(product);
  renderQuickSpecs(details.quickSpecs);
  renderSpecifications(details.specs);
  renderStories(details.stories);
  renderHighlights(details.highlights);
  renderReviews(product);
  renderRelatedProducts(product, allProducts);
  void initProductActions(product);
  initGalleryZoom();
}
