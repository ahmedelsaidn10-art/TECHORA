import navbarTemplate from '../html/navbar.html?raw';

const activeClasses = 'bg-olive-600 font-semibold text-cream-50 shadow-sm dark:bg-olive-400 dark:text-charcoal-bg';

export function renderNavbar(active = 'home') {
  return navbarTemplate.replace(/<a data-nav-link="([^"]+)" class="([^"]+)"/g, (match, key, classes) => {
    if (key !== active) return match;
    return `<a data-nav-link="${key}" class="${classes} ${activeClasses}" aria-current="page"`;
  });
}

export function initNavbar() {
  const button = document.querySelector('#mobile-menu-trigger');
  const panel = document.querySelector('#mobile-nav-panel');
  if (!button || !panel) return;

  button.addEventListener('click', () => {
    const isOpen = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isOpen));
    const isEnglish = document.documentElement.lang === 'en';
    button.setAttribute('aria-label', isOpen
      ? (isEnglish ? 'Close navigation menu' : 'إغلاق قائمة التنقل')
      : (isEnglish ? 'Open navigation menu' : 'فتح قائمة التنقل'));
    button.querySelector('[data-menu-icon]').textContent = isOpen ? 'menu' : 'close';
    panel.classList.toggle('hidden', isOpen);
    panel.classList.toggle('flex', !isOpen);
  });
}
