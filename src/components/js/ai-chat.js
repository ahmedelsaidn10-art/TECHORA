import aiChatTemplate from '../html/ai-chat.html?raw';
import { products } from '../../js/data/products.data.js';

export function renderAiChat() {
  return aiChatTemplate;
}

export function initAiChat() {
  const trigger = document.querySelector('#ai-chat-trigger');
  const panel = document.querySelector('#ai-chat-panel');
  const closeButton = document.querySelector('[data-close-chat]');
  const form = document.querySelector('#ai-chat-form');
  const input = document.querySelector('#ai-chat-input');
  const messages = document.querySelector('#ai-chat-messages');
  const status = document.querySelector('#ai-chat-status');

  if (!trigger || !panel || !form || !input || !messages) return;

  const isEnglish = () => document.documentElement.lang === 'en';
  const chatStateKey = 'techora:ai-chat-state:v1';
  const clearSavedChatState = () => {
    try {
      sessionStorage.removeItem(chatStateKey);
    } catch {
      // Ignore storage errors and keep the chat usable.
    }
  };
  const title = panel.querySelector('[data-chat-title]');
  const subtitle = panel.querySelector('[data-chat-subtitle]');
  const greetingMessage = messages.querySelector('[data-chat-greeting]');

  if (title) title.textContent = isEnglish() ? 'TECHORA assistant' : 'مساعد TECHORA';
  if (subtitle) subtitle.textContent = isEnglish() ? 'Ask about TECHORA products' : 'اسأل عن منتجات TECHORA';
  if (greetingMessage) {
    greetingMessage.textContent = isEnglish()
      ? 'Hello! I can help you explore products listed on TECHORA.'
      : 'أهلًا! أقدر أساعدك تعرف أكتر عن المنتجات الموجودة على TECHORA.';
  }

  const greeting = messages.innerHTML;

  const saveChatState = () => {
    if (panel.classList.contains('hidden')) return;
    const savedMessages = [...messages.querySelectorAll('.chat-message-user, .chat-message-assistant')]
      .map((bubble) => ({
        role: bubble.classList.contains('chat-message-user') ? 'user' : 'assistant',
        content: bubble.dataset.chatContent ?? bubble.textContent,
      }))
      .slice(-20);

    try {
      sessionStorage.setItem(chatStateKey, JSON.stringify({
        open: true,
        language: document.documentElement.lang,
        messages: savedMessages,
      }));
    } catch {
      // Keep the chat usable if session storage is unavailable.
    }
  };

  const getSavedChatState = () => {
    try {
      const savedState = JSON.parse(sessionStorage.getItem(chatStateKey) || 'null');
      if (!savedState?.open || savedState.language !== document.documentElement.lang || !Array.isArray(savedState.messages)) {
        clearSavedChatState();
        return null;
      }

      return {
        messages: savedState.messages
          .filter((item) => ['user', 'assistant'].includes(item?.role) && typeof item.content === 'string')
          .slice(-20),
      };
    } catch {
      clearSavedChatState();
      return null;
    }
  };

  const findMentionedProducts = (content) => products
    .map((product) => ({ product, position: content.toLowerCase().indexOf(product.name.toLowerCase()) }))
    .filter((item) => item.position >= 0)
    .sort((first, second) => first.position - second.position)
    .slice(0, 3)
    .map((item) => item.product);

  const createProductCard = (product) => {
    const card = document.createElement('a');
    card.href = `/product-details.html?id=${encodeURIComponent(product.id)}`;
    card.className = 'group block w-full max-w-xs overflow-hidden rounded-xl border border-cream-400 bg-white text-olive-900 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-600 dark:border-charcoal-border dark:bg-charcoal-bg dark:text-cream-50';
    card.setAttribute('aria-label', `${isEnglish() ? 'View details for' : 'عرض تفاصيل'} ${product.name}`);

    const image = document.createElement('img');
    image.src = product.image;
    image.alt = product.name;
    image.loading = 'lazy';
    image.className = 'aspect-[16/9] w-full object-cover';
    card.append(image);

    const content = document.createElement('div');
    content.className = 'p-3';
    const brand = document.createElement('p');
    brand.className = 'text-[10px] font-bold uppercase tracking-wide text-olive-600 dark:text-olive-300';
    brand.textContent = product.brand;
    const name = document.createElement('h3');
    name.className = 'mt-1 text-sm font-extrabold';
    name.textContent = product.name;
    const details = document.createElement('div');
    details.className = 'mt-2 flex items-center justify-between gap-2 text-xs';
    const price = document.createElement('span');
    price.className = 'font-bold';
    price.textContent = new Intl.NumberFormat(isEnglish() ? 'en-EG' : 'ar-EG', {
      style: 'currency', currency: 'EGP', maximumFractionDigits: 0,
    }).format(product.priceEgp);
    const rating = document.createElement('span');
    rating.className = 'shrink-0 text-olive-700 dark:text-cream-200';
    rating.textContent = `★ ${product.rating}`;
    details.append(price, rating);

    const specs = document.createElement('p');
    specs.className = 'mt-2 text-[11px] leading-5 text-olive-700 dark:text-cream-300';
    specs.textContent = product.specs;
    const action = document.createElement('span');
    action.className = 'mt-3 flex items-center gap-1 text-xs font-bold text-olive-700 group-hover:underline dark:text-olive-300';
    action.textContent = isEnglish() ? 'View product details →' : 'عرض تفاصيل المنتج ←';
    content.append(brand, name, details, specs, action);
    card.append(content);
    return card;
  };

  const addMessage = (role, content, shouldSave = true) => {
    const bubble = document.createElement('div');
    bubble.className = `chat-message chat-message-${role}`;
    bubble.dataset.chatContent = content;
    if (role === 'assistant') {
      const text = document.createElement('p');
      text.textContent = content;
      bubble.append(text);
      findMentionedProducts(content).forEach((product) => bubble.append(createProductCard(product)));
    } else {
      bubble.textContent = content;
    }
    messages.append(bubble);
    messages.scrollTop = messages.scrollHeight;
    if (shouldSave) saveChatState();
  };

  const resetChat = () => {
    messages.innerHTML = greeting;
    input.value = '';
    if (status) status.textContent = '';
    clearSavedChatState();
  };

  const sendMessage = async (message) => {
    addMessage('user', message);
    input.value = '';
    input.disabled = true;
    form.querySelector('button[type="submit"]').disabled = true;
    if (status) status.textContent = isEnglish() ? 'TECHORA is thinking…' : 'مساعد TECHORA بيفكر…';

    const history = [...messages.querySelectorAll('.chat-message-user, .chat-message-assistant')]
      .slice(-11)
      .map((bubble) => ({
        role: bubble.classList.contains('chat-message-user') ? 'user' : 'assistant',
        content: bubble.dataset.chatContent ?? bubble.textContent,
      }));

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, language: isEnglish() ? 'en' : 'ar' }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'CHAT_ERROR');
      addMessage('assistant', result.reply);
    } catch (error) {
      const messagesByError = {
        CHAT_NOT_CONFIGURED: isEnglish()
          ? 'The assistant needs a Groq API key. Add GROQ_API_KEY to the project .env file, then restart the app.'
          : 'المساعد محتاج مفتاح Groq. ضيف GROQ_API_KEY في ملف .env وبعدها أعد تشغيل المشروع.',
        CHAT_RATE_LIMITED: isEnglish()
          ? 'Too many messages in a short time. Please wait a moment and try again.'
          : 'بعت رسائل كتير بسرعة. استنى شوية وجرب تاني.',
        CHAT_INVALID_KEY: isEnglish()
          ? 'The Groq API key was rejected. Check the key in .env and restart the app.'
          : 'مفتاح Groq مرفوض. راجع المفتاح في ملف .env وأعد تشغيل المشروع.',
        CHAT_NO_ACCESS: isEnglish()
          ? 'This Groq key does not have access to the selected model. Check model access in your Groq console.'
          : 'المفتاح مش عنده صلاحية للموديل المحدد. راجع صلاحيات الموديل في حساب Groq.',
        CHAT_MODEL_UNAVAILABLE: isEnglish()
          ? 'The selected Groq model is unavailable for this key. Check the model ID in .env.'
          : 'موديل Groq المحدد مش متاح للمفتاح ده. راجع اسم الموديل في ملف .env.',
        CHAT_REQUEST_REJECTED: isEnglish()
          ? 'Groq rejected the request settings. Check the model and API settings, then try again.'
          : 'Groq رفض إعدادات الطلب. راجع إعدادات المفتاح والموديل وجرب تاني.',
        CHAT_NETWORK_ERROR: isEnglish()
          ? 'The backend cannot reach Groq. Check your internet connection or firewall, then restart the app.'
          : 'الباك إند مش قادر يوصل لـGroq. راجع اتصال الإنترنت أو إعدادات الجدار الناري، وبعدها أعد تشغيل المشروع.',
        CHAT_UNAVAILABLE: isEnglish()
          ? 'The assistant service is temporarily unavailable. Please try again shortly.'
          : 'خدمة المساعد مش متاحة مؤقتًا. جرّب تاني بعد شوية.',
      };
      addMessage('assistant', messagesByError[error.message] || (isEnglish()
        ? 'I could not connect to the assistant. Check that the app is running and try again.'
        : 'محصلش اتصال بالمساعد. اتأكد إن المشروع شغال وجرب تاني.'));
    } finally {
      input.disabled = false;
      form.querySelector('button[type="submit"]').disabled = false;
      if (status) status.textContent = '';
      input.focus();
    }
  };

  const setOpen = (isOpen) => {
    panel.classList.toggle('hidden', !isOpen);
    panel.setAttribute('aria-hidden', String(!isOpen));
    trigger.setAttribute('aria-expanded', String(isOpen));

    if (isOpen) {
      saveChatState();
      input.focus();
    }
    else {
      resetChat();
      trigger.focus();
    }
  };

  trigger.addEventListener('click', () => setOpen(panel.classList.contains('hidden')));
  closeButton?.addEventListener('click', () => setOpen(false));
  document.querySelectorAll('[data-open-ai]').forEach((button) => {
    button.addEventListener('click', () => setOpen(true));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || input.disabled) return;
    void sendMessage(message);
  });

  const savedChatState = getSavedChatState();
  if (savedChatState) {
    messages.replaceChildren();
    savedChatState.messages.forEach(({ role, content }) => addMessage(role, content, false));
    setOpen(true);
  }
}
