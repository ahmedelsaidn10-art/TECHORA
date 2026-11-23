const STORAGE_KEY = 'techora-theme';

export function initThemeToggle() {
  const button = document.querySelector('#theme-toggle-btn');
  const icon = button?.querySelector('[data-theme-icon]');
  if (!button || !icon) return;

  const updateIcon = () => {
    const isDark = document.documentElement.classList.contains('dark');
    icon.textContent = isDark ? 'dark_mode' : 'light_mode';
    const isEnglish = document.documentElement.lang === 'en';
    button.setAttribute('aria-label', isEnglish
      ? (isDark ? 'Switch to light mode' : 'Switch to dark mode')
      : (isDark ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'));
  };

  updateIcon();
  button.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem(STORAGE_KEY, isDark ? 'dark' : 'light');
    updateIcon();
  });
}
