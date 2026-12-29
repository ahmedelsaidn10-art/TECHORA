import { getCurrentUser, signOut } from '../../js/services/auth.service.js';
import { setButtonLoading } from '../../js/utils/loading.js';

import navbarTemplate from '../html/navbar.html?raw';

const activeClasses = 'bg-olive-600 font-semibold text-cream-50 shadow-sm dark:bg-olive-400 dark:text-charcoal-bg';

export function renderNavbar(active = 'home') {
  return navbarTemplate.replace(/<a data-nav-link="([^"]+)" class="([^"]+)"/g, (match, key, classes) => {
    if (key !== active) return match;
    return `<a data-nav-link="${key}" class="${classes} ${activeClasses}" aria-current="page"`;
  });
}

export function initNavbar() {
  const loginLinks = [...document.querySelectorAll('[data-nav-link="login"]')];
  getCurrentUser().then(() => {
    loginLinks.forEach((link) => {
      link.href = '#logout';
      link.textContent = document.documentElement.lang === 'en' ? 'Sign out' : '\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062e\u0631\u0648\u062c';
      link.addEventListener('click', async (event) => {
        event.preventDefault();
        const stopLoading = setButtonLoading(link, document.documentElement.lang === 'en' ? 'Signing out…' : '\u062c\u0627\u0631\u064d \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062e\u0631\u0648\u062c…');
        try {
          await signOut();
          window.location.reload();
        } catch {
          // Keep the current page open if the backend cannot end the session.
        } finally {
          stopLoading();
        }
      });
    });
  }).catch(() => {});
  const button = document.querySelector('#mobile-menu-trigger');
  const panel = document.querySelector('#mobile-nav-panel');
  const scrim = document.querySelector('#mobile-nav-scrim');
  if (!button || !panel) return;

  const closeMenu = () => {
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Open navigation menu' : 'فتح قائمة التنقل');
    button.querySelector('[data-menu-icon]').textContent = 'menu';
    panel.classList.add('hidden');
    panel.classList.remove('flex');
    panel.setAttribute('aria-hidden', 'true');
    scrim?.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  };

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
    panel.setAttribute('aria-hidden', String(isOpen));
    scrim?.classList.toggle('hidden', isOpen);
    document.body.classList.toggle('overflow-hidden', !isOpen);
  });
  scrim?.addEventListener('click', closeMenu);
  panel.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  let touchStartX = 0;
  panel.addEventListener('touchstart', (event) => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
  panel.addEventListener('touchend', (event) => {
    if (event.changedTouches[0].clientX - touchStartX > 70) closeMenu();
  }, { passive: true });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
}
