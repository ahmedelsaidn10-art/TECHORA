import { initLanguage } from '../utils/language.js';
import { initThemeToggle } from '../../components/js/theme-toggle.js';
import { renderNavbar, initNavbar } from '../../components/js/navbar.js';
import { renderFooter } from '../../components/js/footer.js';
import { renderAiChat, initAiChat } from '../../components/js/ai-chat.js';
import { updateNavigationCounts } from '../../components/js/product-card.js';
import { isValidEmail, isValidPassword } from '../utils/validation.js';
import { resendEmailCode, signIn } from '../services/auth.service.js';
import { localizedApiError } from '../services/api.service.js';
import { setButtonLoading } from '../utils/loading.js';

document.querySelector('#site-header').innerHTML = renderNavbar('login');
document.querySelector('#site-footer').innerHTML = renderFooter();
document.querySelector('#global-ai-chat').innerHTML = renderAiChat();
initNavbar();
initAiChat();
void updateNavigationCounts();

const form = document.querySelector('#login-form');
const emailInput = document.querySelector('#login-email');
const passwordInput = document.querySelector('#login-password');
const passwordToggle = document.querySelector('#toggle-password');
const feedback = document.querySelector('#login-feedback');
const emailError = document.querySelector('#email-error');
const passwordError = document.querySelector('#password-error');
const requestedReturn = new URLSearchParams(window.location.search).get('return');
const returnTo = requestedReturn?.startsWith('/') && !requestedReturn.startsWith('//') ? requestedReturn : '/';

const errorMessages = {
  ar: {
    emailRequired: 'اكتب بريدك الإلكتروني.',
    emailInvalid: 'صيغة البريد الإلكتروني غير صحيحة.',
    passwordRequired: 'اكتب كلمة المرور.',
    passwordTooShort: 'كلمة المرور لازم تكون 8 أحرف على الأقل.',
  },
  en: {
    emailRequired: 'Enter your email address.',
    emailInvalid: 'Enter a valid email address.',
    passwordRequired: 'Enter your password.',
    passwordTooShort: 'Password must be at least 8 characters.',
  },
};

function setFieldError(input, messageElement, message) {
  input.setAttribute('aria-invalid', String(Boolean(message)));
  messageElement.textContent = message;
  messageElement.classList.toggle('hidden', !message);
}

initLanguage();
initThemeToggle();
if (new URLSearchParams(window.location.search).get('verified') === '1') {
  feedback.textContent = document.documentElement.lang === 'en' ? 'Email verified. Sign in to continue.' : '\u062a\u0645 \u062a\u0623\u0643\u064a\u062f \u0627\u0644\u0628\u0631\u064a\u062f. \u0633\u062c\u0644 \u0627\u0644\u062f\u062e\u0648\u0644 \u0639\u0634\u0627\u0646 \u062a\u0643\u0645\u0644.';
  feedback.classList.remove('hidden');
}

document.querySelector('#login-panel').dir = document.documentElement.dir;
document.querySelector('#showcase-panel').dir = document.documentElement.dir;

if (document.documentElement.lang === 'en') {
  document.querySelector('meta[name="description"]').content = 'Sign in to TECHORA to explore devices and compare specifications.';
}

passwordToggle?.addEventListener('click', () => {
  const showPassword = passwordInput.type === 'password';
  passwordInput.type = showPassword ? 'text' : 'password';
  passwordToggle.setAttribute('aria-pressed', String(showPassword));
  passwordToggle.setAttribute('aria-label', showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور');
  passwordToggle.querySelector('span').textContent = showPassword ? 'visibility_off' : 'visibility';
});

emailInput?.addEventListener('input', () => {
  setFieldError(emailInput, emailError, '');
  feedback.classList.add('hidden');
});

document.querySelector('#send-login-otp')?.addEventListener('click', async (event) => {
  const button = event.currentTarget;
  const messages = errorMessages[document.documentElement.lang === 'en' ? 'en' : 'ar'];
  const email = emailInput.value.trim();
  emailInput.value = email;
  const message = !email ? messages.emailRequired : !isValidEmail(email) ? messages.emailInvalid : '';
  setFieldError(emailInput, emailError, message);
  if (message) { emailInput.focus(); return; }
  const stopLoading = setButtonLoading(button, document.documentElement.lang === 'en' ? 'Sending…' : '\u062c\u0627\u0631\u064d \u0627\u0644\u0625\u0631\u0633\u0627\u0644…');
  feedback.classList.add('hidden');
  try {
    await resendEmailCode(email);
    window.location.href = `/otp.html?flow=login&email=${encodeURIComponent(email)}&return=${encodeURIComponent(returnTo)}`;
  } catch (error) {
    feedback.textContent = localizedApiError(error);
    feedback.classList.remove('hidden');
  } finally { stopLoading(); }
});

passwordInput?.addEventListener('input', () => {
  setFieldError(passwordInput, passwordError, '');
  feedback.classList.add('hidden');
});

form?.addEventListener('submit', async (event) => {
  event.preventDefault();

  const messages = errorMessages[document.documentElement.lang === 'en' ? 'en' : 'ar'];
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  emailInput.value = email;

  const emailMessage = !email
    ? messages.emailRequired
    : !isValidEmail(email)
      ? messages.emailInvalid
      : '';
  const passwordMessage = !password
    ? messages.passwordRequired
    : !isValidPassword(password)
      ? messages.passwordTooShort
      : '';

  setFieldError(emailInput, emailError, emailMessage);
  setFieldError(passwordInput, passwordError, passwordMessage);

  if (emailMessage || passwordMessage) {
    feedback.classList.add('hidden');
    (emailMessage ? emailInput : passwordInput).focus();
    return;
  }

  const submitButton = form.querySelector('[type=submit]');
  const stopLoading = setButtonLoading(submitButton, document.documentElement.lang === 'en' ? 'Signing in…' : '\u062c\u0627\u0631\u064d \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644…');
  try {
    await signIn({ email, password });
    window.location.href = returnTo;
  } catch (error) {
    feedback.textContent = localizedApiError(error);
    feedback.classList.remove('hidden');
  } finally { stopLoading(); }
});
