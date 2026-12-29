import { renderNavbar, initNavbar } from '../components/js/navbar.js';
import { renderFooter } from '../components/js/footer.js';
import { initThemeToggle } from '../components/js/theme-toggle.js';
import { renderAiChat, initAiChat } from '../components/js/ai-chat.js';
import { initHomePage } from './pages/home.js';
import { initProductsPage } from './pages/products.js';
import { initProductDetailsPage } from './pages/product-details.js';
import { initFavoritesPage } from './pages/favorites.js';
import { initComparisonPage } from './pages/comparison.js';
import { updateNavigationCounts } from '../components/js/product-card.js';
import { initLanguage } from './utils/language.js';

const pageName = window.location.pathname.split('/').filter(Boolean).pop() || 'index.html';
const pageKeys = {
  'index.html': 'home',
  'products.html': 'products',
  'product-details.html': 'product-details',
  'comparison.html': 'comparison',
  'favorites.html': 'favorites',
};
const pageKey = pageKeys[pageName] || 'home';

document.querySelector('#site-header').innerHTML = renderNavbar(pageKey);
startHomeHeroIntro();
document.querySelector('#site-footer').innerHTML = renderFooter();
document.querySelector('#global-ai-chat').innerHTML = renderAiChat();
initNavbar();

const pageContent = document.querySelector('#page-content');
if (pageKey === 'home') {
  void initHomePage();
} else if (pageKey === 'products') {
  void initProductsPage();
} else if (pageKey === 'product-details') {
  void initProductDetailsPage();
} else if (pageKey === 'favorites') {
  void initFavoritesPage();
} else if (pageKey === 'comparison') {
  void initComparisonPage();
} else {
  const titles = { comparison: 'مقارنة المنتجات', favorites: 'المفضلة' };
  pageContent.innerHTML = `<section class="mx-auto max-w-7xl px-5 py-20 lg:px-10"><p class="text-xs font-bold text-olive-600 dark:text-olive-400">TECHORA</p><h1 class="mt-3 text-3xl font-extrabold text-olive-800 dark:text-cream-50">${titles[pageKey] || 'TECHORA'}</h1><p class="mt-3 text-olive-700 dark:text-cream-300">قريبًا هتقدر تقارن المنتجات المحفوظة وتشوف مواصفاتها جنب بعض.</p><a class="primary-button mt-6" href="/products.html">تصفّح المنتجات <span class="material-symbols-outlined">arrow_forward</span></a></section>`;
}

initThemeToggle();
initLanguage();
initAiChat();
void updateNavigationCounts();

function startHomeHeroIntro() {
  const wordmark = document.querySelector('.home-hero-wordmark');
  if (!wordmark) return;
  const start = () => document.documentElement.classList.add('home-hero-ready');
  const timer = setTimeout(start, 700);
  const finish = () => {
    clearTimeout(timer);
    requestAnimationFrame(start);
  };
  if (!document.fonts) {
    finish();
    return;
  }
  const waitForFonts = () => document.fonts.ready.then(finish).catch(finish);
  if (document.readyState === 'complete') waitForFonts();
  else window.addEventListener('load', waitForFonts, { once: true });
}
