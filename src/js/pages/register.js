import { initLanguage } from '../utils/language.js';
import { initThemeToggle } from '../../components/js/theme-toggle.js';
import { renderNavbar, initNavbar } from '../../components/js/navbar.js';
import { renderFooter } from '../../components/js/footer.js';
import { renderAiChat, initAiChat } from '../../components/js/ai-chat.js';
import { updateNavigationCounts } from '../../components/js/product-card.js';
import { isValidEmail, isValidName, isValidPassword, passwordsMatch } from '../utils/validation.js';
import { registerAccount } from '../services/auth.service.js';
import { localizedApiError } from '../services/api.service.js';
import { setButtonLoading } from '../utils/loading.js';

document.querySelector('#site-header').innerHTML = renderNavbar();
document.querySelector('#site-footer').innerHTML = renderFooter();
document.querySelector('#global-ai-chat').innerHTML = renderAiChat();
initNavbar();
initAiChat();
void updateNavigationCounts();

const form = document.querySelector('#register-form');
const nameInput = document.querySelector('#register-name');
const emailInput = document.querySelector('#register-email');
const passwordInput = document.querySelector('#register-password');
const confirmPasswordInput = document.querySelector('#register-confirm-password');
const feedback = document.querySelector('#register-feedback');

const errors = {
  ar: {
    nameRequired: 'اكتب اسمك الكامل.',
    nameTooShort: 'الاسم لازم يكون 3 أحرف على الأقل.',
    emailRequired: 'اكتب بريدك الإلكتروني.',
    emailInvalid: 'صيغة البريد الإلكتروني غير صحيحة.',
    passwordRequired: 'اكتب كلمة المرور.',
    passwordTooShort: 'كلمة المرور لازم تكون 8 أحرف على الأقل.',
    confirmationRequired: 'أعد كتابة كلمة المرور.',
    passwordMismatch: 'كلمتا المرور مش متطابقتين.',
  },
  en: {
    nameRequired: 'Enter your full name.',
    nameTooShort: 'Name must be at least 3 characters.',
    emailRequired: 'Enter your email address.',
    emailInvalid: 'Enter a valid email address.',
    passwordRequired: 'Enter your password.',
    passwordTooShort: 'Password must be at least 8 characters.',
    confirmationRequired: 'Enter your password again.',
    passwordMismatch: 'Passwords do not match.',
  },
};

function setFieldError(input, errorElement, message) {
  input.setAttribute('aria-invalid', String(Boolean(message)));
  errorElement.textContent = message;
  errorElement.classList.toggle('hidden', !message);
}

const fields = [
  [nameInput, document.querySelector('#register-name-error')],
  [emailInput, document.querySelector('#register-email-error')],
  [passwordInput, document.querySelector('#register-password-error')],
  [confirmPasswordInput, document.querySelector('#register-confirm-password-error')],
];

fields.forEach(([input, errorElement]) => {
  input.addEventListener('input', () => {
    setFieldError(input, errorElement, '');
    feedback.classList.add('hidden');
  });
});

document.querySelectorAll('[data-toggle-password]').forEach((button) => {
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.togglePassword);
    const showPassword = input.type === 'password';
    const isEnglish = document.documentElement.lang === 'en';

    input.type = showPassword ? 'text' : 'password';
    button.setAttribute('aria-pressed', String(showPassword));
    button.setAttribute('aria-label', showPassword
      ? (isEnglish ? 'Hide password' : 'إخفاء كلمة المرور')
      : (isEnglish ? 'Show password' : 'إظهار كلمة المرور'));
    button.querySelector('span').textContent = showPassword ? 'visibility_off' : 'visibility';
  });
});

initLanguage();
initThemeToggle();

document.querySelector('#register-panel').dir = document.documentElement.dir;
document.querySelector('#register-showcase').dir = document.documentElement.dir;

if (document.documentElement.lang === 'en') {
  document.querySelector('meta[name="description"]').content = 'Create a TECHORA account to explore devices and compare specifications.';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const messages = errors[document.documentElement.lang === 'en' ? 'en' : 'ar'];
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmation = confirmPasswordInput.value;
  nameInput.value = name;
  emailInput.value = email;

  const nameMessage = !name
    ? messages.nameRequired
    : !isValidName(name)
      ? messages.nameTooShort
      : '';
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
  const confirmationMessage = !confirmation
    ? messages.confirmationRequired
    : !passwordsMatch(password, confirmation)
      ? messages.passwordMismatch
      : '';
  const validationMessages = [nameMessage, emailMessage, passwordMessage, confirmationMessage];

  fields.forEach(([input, errorElement], index) => {
    setFieldError(input, errorElement, validationMessages[index]);
  });

  if (validationMessages.some(Boolean)) {
    feedback.classList.add('hidden');
    fields[validationMessages.findIndex(Boolean)][0].focus();
    return;
  }

  const submitButton = form.querySelector('[type=submit]');
  const stopLoading = setButtonLoading(submitButton, document.documentElement.lang === 'en' ? 'Creating account…' : '\u062c\u0627\u0631\u064d \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062d\u0633\u0627\u0628…');
  feedback.classList.add('hidden');
  try {
    await registerAccount({ name, email, password });
    window.location.href = `/otp.html?flow=register&email=${encodeURIComponent(email)}`;
  } catch (error) {
    feedback.textContent = localizedApiError(error);
    feedback.classList.remove('hidden');
  } finally { stopLoading(); }
});
