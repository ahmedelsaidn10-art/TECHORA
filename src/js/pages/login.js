import { initLanguage } from '../utils/language.js';
import { initThemeToggle } from '../../components/js/theme-toggle.js';
import { renderNavbar, initNavbar } from '../../components/js/navbar.js';
import { renderFooter } from '../../components/js/footer.js';
import { renderAiChat, initAiChat } from '../../components/js/ai-chat.js';
import { updateNavigationCounts } from '../../components/js/product-card.js';
import { isValidEmail, isValidPassword } from '../utils/validation.js';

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

passwordInput?.addEventListener('input', () => {
  setFieldError(passwordInput, passwordError, '');
  feedback.classList.add('hidden');
});

form?.addEventListener('submit', (event) => {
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

  feedback.textContent = document.documentElement.lang === 'en'
    ? 'Account sign-in will be available after a secure authentication system is connected.'
    : 'تسجيل الدخول الحقيقي هيتاح بعد ربط نظام الحسابات الآمن.';
  feedback.classList.remove('hidden');
});
