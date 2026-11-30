import { initLanguage } from '../utils/language.js';
import { initThemeToggle } from '../../components/js/theme-toggle.js';
import { renderNavbar, initNavbar } from '../../components/js/navbar.js';
import { renderFooter } from '../../components/js/footer.js';
import { renderAiChat, initAiChat } from '../../components/js/ai-chat.js';
import { updateNavigationCounts } from '../../components/js/product-card.js';
import { resendEmailCode, verifyEmailCode } from '../services/auth.service.js';
import { localizedApiError } from '../services/api.service.js';
import { setButtonLoading } from '../utils/loading.js';

const email = new URLSearchParams(window.location.search).get('email') || '';
const requestedReturn = new URLSearchParams(window.location.search).get('return');
const returnTo = requestedReturn?.startsWith('/') && !requestedReturn.startsWith('//') ? requestedReturn : '/';
const form = document.querySelector('#otp-form');
const codeInput = document.querySelector('#otp-code');
const error = document.querySelector('#otp-error');
const feedback = document.querySelector('#otp-feedback');

document.querySelector('#site-header').innerHTML = renderNavbar('login');
document.querySelector('#site-footer').innerHTML = renderFooter();
document.querySelector('#global-ai-chat').innerHTML = renderAiChat();
document.querySelector('#otp-email').textContent = email || '\u2014';
initNavbar();
initAiChat();
void updateNavigationCounts();
initLanguage();
initThemeToggle();
document.querySelector('#otp-panel').dir = document.documentElement.dir;
document.querySelector('#otp-showcase').dir = document.documentElement.dir;

codeInput.addEventListener('input', () => {
  codeInput.value = codeInput.value.replace(/\D/g, '').slice(0, 6);
  codeInput.setAttribute('aria-invalid', 'false');
  error.classList.add('hidden');
  feedback.classList.add('hidden');
});

document.querySelector('#resend-otp').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  const stopLoading = setButtonLoading(button, document.documentElement.lang === 'en' ? 'Sending…' : '\u062c\u0627\u0631\u064d \u0627\u0644\u0625\u0631\u0633\u0627\u0644…');
  feedback.classList.add('hidden');
  try {
    await resendEmailCode(email);
    feedback.textContent = document.documentElement.lang === 'en' ? 'A new code was sent.' : '\u0627\u062a\u0628\u0639\u062a \u0631\u0645\u0632 \u062c\u062f\u064a\u062f.';
    feedback.classList.remove('hidden');
  } catch (error) {
    feedback.textContent = localizedApiError(error);
    feedback.classList.remove('hidden');
  } finally { stopLoading(); }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const isEnglish = document.documentElement.lang === 'en';
  if (!/^\d{6}$/.test(codeInput.value)) {
    error.textContent = isEnglish ? 'Enter the 6-digit code.' : '\u0627\u0643\u062a\u0628 \u0631\u0645\u0632 \u0627\u0644\u062a\u062d\u0642\u0642 \u0627\u0644\u0645\u0643\u0648\u0646 \u0645\u0646 6 \u0623\u0631\u0642\u0627\u0645.';
    error.classList.remove('hidden');
    codeInput.setAttribute('aria-invalid', 'true');
    codeInput.focus();
    return;
  }
  const button = form.querySelector('[type=submit]');
  const stopLoading = setButtonLoading(button, document.documentElement.lang === 'en' ? 'Verifying…' : '\u062c\u0627\u0631\u064d \u0627\u0644\u062a\u0623\u0643\u064a\u062f…');
  try {
    await verifyEmailCode({ email, code: codeInput.value });
    window.location.href = `/login.html?verified=1&return=${encodeURIComponent(returnTo)}`;
  } catch (error) {
    feedback.textContent = localizedApiError(error);
    feedback.classList.remove('hidden');
  } finally { stopLoading(); }
});
