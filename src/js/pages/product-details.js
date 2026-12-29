import { getProductById, getProducts } from '../services/products.service.js';
import { getFavoriteIds, toggleFavorite } from '../services/favorites.service.js';
import { getComparedProductIds, toggleProductComparison } from '../services/comparison.service.js';
import { bindProductCards, renderProductCard, updateNavigationCounts, showComparisonLimitNotice } from '../../components/js/product-card.js';
import { addProductReview, deleteProductReview, getAllProductReviews, updateProductReview } from '../services/reviews.service.js';
import { localizedApiError } from '../services/api.service.js';
import { redirectToLogin } from '../services/auth.service.js';
import { showLoadingState } from '../utils/loading.js';
import { setButtonIconLoading, setButtonLoading } from '../utils/loading.js';
import { formatEgyptianPrice } from '../utils/format-price.js';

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
function setText(selector, value, root = document) {
  const element = root.querySelector(selector);
  if (element) element.textContent = value;
}

function renderGallery(product) {
  const images = product.gallery;
  const mainImage = document.querySelector('#main-product-gallery-img');
  const caption = document.querySelector('#gallery-angle-caption');
  const thumbnails = document.querySelector('#gallery-thumbnails');
  const dots = document.querySelector('#gallery-dots');
  let activeIndex = 0;
  const selectImage = (index) => {
    activeIndex = (index + images.length) % images.length;
    mainImage.src = images[activeIndex].src;
    mainImage.alt = images[activeIndex].alt;
    const current = String(activeIndex + 1).padStart(2, '0');
    const total = String(images.length).padStart(2, '0');
    caption.textContent = document.documentElement.lang === 'en'
      ? `Photo ${current} / ${total}`
      : `\u0627\u0644\u0635\u0648\u0631\u0629 ${current} / ${total}`;
    thumbnails.querySelectorAll('button').forEach((item, itemIndex) => {
      item.classList.toggle('ring-2', itemIndex === activeIndex);
      item.classList.toggle('ring-olive-600', itemIndex === activeIndex);
    });
    dots.querySelectorAll('span').forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === activeIndex));
  };
  mainImage.src = images[0].src;
  mainImage.alt = images[0].alt;
  mainImage.decoding = 'async';
  mainImage.sizes = '(max-width: 767px) 100vw, 58vw';
  caption.textContent = document.documentElement.lang === 'en'
    ? `Photo 01 / ${String(images.length).padStart(2, '0')}`
    : `\u0627\u0644\u0635\u0648\u0631\u0629 01 / ${String(images.length).padStart(2, '0')}`;
  thumbnails.replaceChildren();
  dots.replaceChildren(...images.map((_, index) => {
    const dot = document.createElement('span');
    if (index === 0) dot.classList.add('is-active');
    return dot;
  }));

  images.forEach((image, index) => {
    const button = cloneTemplate('gallery-thumb-template');
    const thumbnail = button.querySelector('[data-thumb-image]');
    thumbnail.src = image.src;
    thumbnail.alt = image.alt;
    thumbnail.decoding = 'async';
    thumbnail.sizes = '56px';
    const imageLabel = `\u0627\u0644\u0635\u0648\u0631\u0629 ${String(index + 1).padStart(2, '0')}`;
    button.querySelector('[data-thumb-label]').textContent = imageLabel;
    if (index === 0) button.classList.add('ring-2', 'ring-olive-600');
    button.addEventListener('click', () => selectImage(index));
    thumbnails.append(button);
  });

  let touchStartX = 0;
  const gallery = mainImage.closest('.group');
  gallery.addEventListener('touchstart', (event) => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
  gallery.addEventListener('touchend', (event) => {
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 40) selectImage(activeIndex + (delta < 0 ? 1 : -1));
  }, { passive: true });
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

async function renderReviews(product) {
  const container = document.querySelector('#product-reviews');
  const distribution = document.querySelector('#rating-distribution');
  let reviewData = { reviews: [], averageRating: 0, totalReviews: 0 };
  let loadError = false;

  container.replaceChildren();
  distribution.replaceChildren();
  const stopLoading = showLoadingState(container, document.documentElement.lang === 'en' ? 'Loading reviews…' : '\u062c\u0627\u0631\u064d \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u062a\u0642\u064a\u064a\u0645\u0627\u062a…');

  if (/^\d+$/.test(String(product.id))) {
    try {
      reviewData = await getAllProductReviews(product.id);
    } catch {
      loadError = true;
    }
  }
  stopLoading();

  const average = reviewData.totalReviews ? reviewData.averageRating : '\u2014';
  setText('[data-product-rating]', average);
  setText('[data-product-review-count]', reviewData.totalReviews || 0);
  setText('[data-review-average]', average);
  setText('[data-review-total]', reviewData.totalReviews || 0);

  reviewData.reviews.forEach((review) => {
    const card = cloneTemplate('review-template');
    setText('[data-review-name]', review.name, card);
    setText('[data-review-title]', review.title, card);
    setText('[data-review-text]', review.text, card);
    const stars = card.querySelector('[aria-label]');
    stars?.setAttribute('aria-label', review.rating + ' / 5');
    if (stars) stars.textContent = '\u2605'.repeat(review.rating);
    if (review.isMine) {
      const actions = card.querySelector('[data-review-actions]');
      actions.classList.remove('hidden');
      actions.classList.add('flex');
      card.querySelector('[data-edit-review]').addEventListener('click', () => {
        document.dispatchEvent(new CustomEvent('techora:edit-review', { detail: review }));
      });
      card.querySelector('[data-delete-review]').addEventListener('click', () => {
        document.dispatchEvent(new CustomEvent('techora:delete-review', { detail: review }));
      });
    }
    container.append(card);
  });

  if (!reviewData.reviews.length) {
    const message = document.createElement('p');
    message.className = 'rounded-2xl border border-cream-400/60 bg-cream-200 p-5 text-sm text-olive-700 dark:border-charcoal-border dark:bg-charcoal-surface dark:text-cream-300 md:col-span-3';
    message.textContent = loadError
      ? 'Reviews could not be loaded. Please try again later.'
      : 'There are no customer reviews for this product yet.';
    container.append(message);
  }

  [5, 4, 3, 2, 1].forEach((rating) => {
    const count = reviewData.reviews.filter((review) => Number(review.rating) === rating).length;
    const percentage = reviewData.reviews.length
      ? Math.round((count / reviewData.reviews.length) * 100)
      : 0;
    const row = cloneTemplate('rating-row-template');
    setText('[data-rating-label]', rating + ' / 5', row);
    setText('[data-rating-value]', percentage + '%', row);
    row.querySelector('[data-rating-bar]').style.width = percentage + '%';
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
  if (button.id === 'favorite-toggle-action') button.classList.toggle('is-favorite', active);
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
  const [favorites, compared] = await Promise.all([
    getFavoriteIds().catch(() => []),
    getComparedProductIds(),
  ]);
  const favoriteActive = favorites.includes(String(product.id));
  const compareActive = compared.includes(String(product.id));

  setToggleState(favoriteButton, favoriteActive, favoriteActive ? 'إزالة من المفضلة' : 'أضف للمفضلة', favoriteActive ? 'favorite' : 'favorite_border');
  setToggleState(compareButton, compareActive, compareActive ? 'إزالة من المقارنة' : 'أضف للمقارنة', 'compare_arrows');

  favoriteButton.addEventListener('click', async () => {
    const stopLoading = setButtonIconLoading(favoriteButton);
    let result;
    try {
      result = await toggleFavorite(product.id);
    } catch (error) {
      if (redirectToLogin(error)) return;
      favoriteButton.title = localizedApiError(error);
    } finally {
      stopLoading();
    }
    if (!result) return;
    setToggleState(favoriteButton, result.active, result.active ? '\u0625\u0632\u0627\u0644\u0629 \u0645\u0646 \u0627\u0644\u0645\u0641\u0636\u0644\u0629' : '\u0623\u0636\u0641 \u0644\u0644\u0645\u0641\u0636\u0644\u0629', result.active ? 'favorite' : 'favorite_border');
    await updateNavigationCounts();
  });
  compareButton.addEventListener('click', async () => {
    const stopLoading = setButtonIconLoading(compareButton);
    let result;
    try {
      result = await toggleProductComparison(product.id);
    } catch (error) {
      compareButton.title = localizedApiError(error);
    } finally {
      stopLoading();
    }
    if (!result) return;
    if (result.limitReached) { showComparisonLimitNotice(); return; }
    compareButton.removeAttribute('title');
    setToggleState(compareButton, result.active, result.active ? '\u0625\u0632\u0627\u0644\u0629 \u0645\u0646 \u0627\u0644\u0645\u0642\u0627\u0631\u0646\u0629' : '\u0623\u0636\u0641 \u0644\u0644\u0645\u0642\u0627\u0631\u0646\u0629', 'compare_arrows');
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
  const stopLoading = showLoadingState(document.querySelector('#page-content'), document.documentElement.lang === 'en' ? 'Loading product details…' : '\u062c\u0627\u0631\u064d \u062a\u062d\u0645\u064a\u0644 \u062a\u0641\u0627\u0635\u064a\u0644 \u0627\u0644\u0645\u0646\u062a\u062c…');
  let product;
  const catalogPromise = getProducts('EGP').catch(() => []);
  try {
    product = await getProductById(productId);
  } catch (error) {
    stopLoading();
    const notFound = document.querySelector('#product-not-found');
    notFound.querySelector('p:nth-of-type(2)').textContent = localizedApiError(error);
    notFound.classList.remove('hidden');
    return;
  }
  stopLoading();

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
  setText('[data-product-rating]', '\u2014');
  setText('[data-product-review-count]', 0);
  setText('[data-product-summary]', details.summary);
  const price = formatEgyptianPrice(product.price, document.documentElement.lang);
  setText('[data-product-price]', price);
  setText('[data-mobile-product-price]', price);
  setText('[data-review-average]', '\u2014');
  setText('[data-review-total]', 0);
  renderGallery(product);
  renderQuickSpecs(details.quickSpecs);
  renderSpecifications(details.specs);
  renderStories(details.stories);
  renderHighlights(details.highlights);
  void renderReviews(product);
  initReviewDialog(product);
  initDeleteReviewDialog(product);
  void catalogPromise.then((catalog) => renderRelatedProducts(product, catalog));
  void initProductActions(product);
  initGalleryZoom();
}

function initReviewDialog(product) {
  const dialog = document.querySelector('#review-dialog');
  const form = document.querySelector('#review-form');
  const ratingGroup = document.querySelector('#review-rating');
  const ratingInput = document.querySelector('#review-rating-value');
  const note = document.querySelector('#review-preview-note');
  const submitButton = form.querySelector('[type=submit]');
  const closeDialog = () => dialog.close();
  let editingReview = null;

  document.querySelector('[data-review-product-name]').textContent = product.name;
  ratingGroup.replaceChildren();
  for (let rating = 1; rating <= 5; rating += 1) {
    const star = document.createElement('button');
    star.className = 'review-star';
    star.type = 'button';
    star.textContent = '★';
    star.setAttribute('role', 'radio');
    star.setAttribute('aria-label', document.documentElement.lang === 'ar' ? `${rating} \u0646\u062c\u0648\u0645` : `${rating} stars`);
    star.setAttribute('aria-checked', 'false');
    star.addEventListener('click', () => {
      ratingInput.value = String(rating);
      ratingGroup.querySelectorAll('button').forEach((item, index) => {
        const selected = index < rating;
        item.classList.toggle('is-selected', selected);
        item.setAttribute('aria-checked', String(index + 1 === rating));
      });
    });
    ratingGroup.append(star);
  }

  document.querySelector('#open-review-dialog').addEventListener('click', () => {
    editingReview = null;
    form.reset();
    ratingInput.value = '0';
    ratingGroup.querySelectorAll('button').forEach((star) => {
      star.classList.remove('is-selected');
      star.setAttribute('aria-checked', 'false');
    });
    submitButton.textContent = 'Submit review';
    note.classList.add('hidden');
    dialog.showModal();
  });
  document.addEventListener('techora:edit-review', (event) => {
    editingReview = event.detail;
    form.elements.title.value = editingReview.title || '';
    form.elements.content.value = editingReview.text || '';
    ratingInput.value = String(editingReview.rating);
    ratingGroup.querySelectorAll('button').forEach((star, index) => {
      const selected = index < editingReview.rating;
      star.classList.toggle('is-selected', selected);
      star.setAttribute('aria-checked', String(index + 1 === editingReview.rating));
    });
    submitButton.textContent = 'Save changes';
    note.classList.add('hidden');
    dialog.showModal();
  });
  document.querySelector('#close-review-dialog').addEventListener('click', closeDialog);
  document.querySelector('#cancel-review-dialog').addEventListener('click', closeDialog);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeDialog();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (Number(ratingInput.value) === 0) {
      note.textContent = document.documentElement.lang === 'en'
        ? 'Choose a star rating before submitting.'
        : '\u0627\u062e\u062a\u0631 \u062a\u0642\u064a\u064a\u0645\u064b\u0627 \u0628\u0627\u0644\u0646\u062c\u0648\u0645 \u0642\u0628\u0644 \u0627\u0644\u0625\u0631\u0633\u0627\u0644.';
      note.classList.remove('hidden');
      ratingGroup.querySelector('button')?.focus();
      return;
    }
    if (!/^\d+$/.test(String(product.id))) {
      note.textContent = document.documentElement.lang === 'en'
        ? 'This product is not connected to the review catalog yet.'
        : '\u0627\u0644\u0645\u0646\u062a\u062c \u0645\u0634 \u0645\u0631\u0628\u0648\u0637 \u0628\u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u062a\u0642\u064a\u064a\u0645\u0627\u062a.';
      note.classList.remove('hidden');
      return;
    }

    const stopLoading = setButtonLoading(submitButton, document.documentElement.lang === 'en' ? (editingReview ? 'Saving…' : 'Submitting…') : (editingReview ? '\u062c\u0627\u0631\u064d \u0627\u0644\u062d\u0641\u0638…' : '\u062c\u0627\u0631\u064d \u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u062a\u0642\u064a\u064a\u0645…'));
    try {
      const reviewData = {
        rating: Number(ratingInput.value),
        title: form.elements.title.value.trim(),
        text: form.elements.content.value.trim(),
      };
      if (editingReview) {
        await updateProductReview(product.id, editingReview.id, reviewData);
      } else {
        await addProductReview(product.id, reviewData);
      }
      form.reset();
      ratingInput.value = '0';
      ratingGroup.querySelectorAll('button').forEach((star) => {
        star.classList.remove('is-selected');
        star.setAttribute('aria-checked', 'false');
      });
      editingReview = null;
      submitButton.textContent = 'Submit review';
      closeDialog();
      await renderReviews(product);
    } catch (error) {
      if (redirectToLogin(error, `${window.location.pathname}${window.location.search}`)) return;
      note.textContent = error?.code === 'REVIEW_EXISTS'
        ? (document.documentElement.lang === 'en'
          ? 'You have already reviewed this product.'
          : '\u0623\u0646\u062a \u0639\u0645\u0644\u062a \u062a\u0642\u064a\u064a\u0645 \u0644\u0644\u0645\u0646\u062a\u062c \u062f\u0647 \u0628\u0627\u0644\u0641\u0639\u0644.')
        : localizedApiError(error);
      note.classList.remove('hidden');
    } finally {
      stopLoading();
    }
  });
}

function initDeleteReviewDialog(product) {
  const dialog = document.querySelector('#delete-review-dialog');
  const cancelButton = document.querySelector('#cancel-delete-review');
  const confirmButton = document.querySelector('#confirm-delete-review');
  const note = document.querySelector('#delete-review-note');
  let selectedReview = null;

  document.addEventListener('techora:delete-review', (event) => {
    selectedReview = event.detail;
    note.classList.add('hidden');
    dialog.showModal();
  });

  cancelButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  confirmButton.addEventListener('click', async () => {
    if (!selectedReview) return;
    const stopLoading = setButtonLoading(confirmButton, document.documentElement.lang === 'en' ? 'Deleting…' : '\u062c\u0627\u0631\u064d \u0627\u0644\u062d\u0630\u0641…');
    try {
      await deleteProductReview(product.id, selectedReview.id);
      selectedReview = null;
      dialog.close();
      await renderReviews(product);
    } catch (error) {
      if (redirectToLogin(error, `${window.location.pathname}${window.location.search}`)) return;
      note.textContent = localizedApiError(error);
      note.classList.remove('hidden');
    } finally {
      stopLoading();
    }
  });
}
