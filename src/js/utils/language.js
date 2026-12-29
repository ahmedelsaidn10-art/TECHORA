const STORAGE_KEY = 'techora-language';
import arabicTranslations from '../data/translations/ar.js';
import englishTranslations from '../data/translations/en.js';
import comparisonArabicTranslations from '../data/translations/comparison.ar.js';
import comparisonEnglishTranslations from '../data/translations/comparison.en.js';

const windows1252Bytes = new Map([[0x20ac, 0x80], [0x201a, 0x82], [0x192, 0x83], [0x201e, 0x84], [0x2026, 0x85], [0x2020, 0x86], [0x2021, 0x87], [0x2c6, 0x88], [0x2030, 0x89], [0x160, 0x8a], [0x2039, 0x8b], [0x152, 0x8c], [0x17d, 0x8e], [0x2018, 0x91], [0x2019, 0x92], [0x201c, 0x93], [0x201d, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97], [0x2dc, 0x98], [0x2122, 0x99], [0x161, 0x9a], [0x203a, 0x9b], [0x153, 0x9c], [0x17e, 0x9e], [0x178, 0x9f]]);

function repairMojibake(value) {
  if (!/[ÃÂØÙÐ]/.test(value)) return value;
  const bytes = [];
  for (const character of value) {
    const code = character.codePointAt(0);
    const byte = code <= 0xff ? code : windows1252Bytes.get(code);
    if (byte === undefined) return value;
    bytes.push(byte);
  }
  const repaired = new TextDecoder('utf-8').decode(new Uint8Array(bytes));
  return repaired.includes('\uFFFD') ? value : repaired;
}

const normalize = (value) => value.replace(/\s+/g, ' ').trim();
const translations = Object.fromEntries([...Object.entries(arabicTranslations), ...Object.entries(comparisonArabicTranslations)].map(([key, value]) => [normalize(key), value]));
const reverseTranslations = Object.fromEntries([...Object.entries(englishTranslations), ...Object.entries(comparisonEnglishTranslations)].map(([key, value]) => [normalize(key), value]));
const getLanguage = () => localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ar';

function translateValue(value, language) {
  const repaired = repairMojibake(value);
  const normalized = normalize(repaired);
  if (language !== 'en') return reverseTranslations[normalized] || repaired;
  if (translations[normalized]) return translations[normalized];

  const currencyLabel = Object.entries(translations).find(([key, english]) => english === 'EGP' && key.length < 10)?.[0];
  if (currencyLabel && normalized.endsWith(` ${currencyLabel}`)) {
    return `${normalized.slice(0, -currencyLabel.length).trim()} EGP`;
  }

  const countPatterns = [
    [/^(\d+) منتج محفوظ$/, '$1 saved product'],
    [/^(\d+) منتجات محفوظة$/, '$1 saved products'],
    [/^(\d+) في المقارنة$/, '$1 in comparison'],
    [/^(\d+) منتج$/, '$1 product'],
    [/^(\d+) منتجات$/, '$1 products'],
    [/^عرض (\d+)–(\d+) من (\d+) منتج$/, 'Showing $1–$2 of $3 products'],
    [/^صفحة (\d+) من (\d+)$/, 'Page $1 of $2'],
    [/^بحث: (.+)$/, 'Search: $1'],
    [/^(\d+) نجوم$/, '$1 stars'],
    [/^الصورة (\d+)$/, 'Photo $1'],
    [/^تفصيلة (\d+)$/, 'Detail $1'],
  ];
  for (const [pattern, replacement] of countPatterns) {
    if (pattern.test(normalized)) return normalized.replace(pattern, replacement);
  }

  let result = normalized;
  const phrases = Object.entries(translations).filter(([key]) => key.length >= 5).sort(([a], [b]) => b.length - a.length);
  phrases.forEach(([key, translated]) => {
    if (result.includes(key)) result = result.replaceAll(key, translated);
  });
  return result;
}

function translateTextNode(node, language) {
  if (!node.nodeValue.trim()) return;
  const result = translateValue(node.nodeValue, language);
  if (result !== node.nodeValue.trim()) {
    const leading = node.nodeValue.match(/^\s*/)?.[0] || '';
    const trailing = node.nodeValue.match(/\s*$/)?.[0] || '';
    node.nodeValue = `${leading}${result}${trailing}`;
  }
}

function translateElement(element, language) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) translateTextNode(walker.currentNode, language);

  element.querySelectorAll('[placeholder], [aria-label], [title], [alt], option').forEach((item) => {
    ['placeholder', 'aria-label', 'title', 'alt'].forEach((attribute) => {
      const value = item.getAttribute(attribute);
      if (!value) return;
      const translated = translateValue(value, language);
      if (translated !== value) item.setAttribute(attribute, translated);
    });
  });
}

export function initLanguage() {
  const buttons = document.querySelectorAll('.language-toggle');
  const language = getLanguage();
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[lang]').forEach((element) => {
    if (element !== document.documentElement) {
      element.lang = language;
      element.dir = language === 'ar' ? 'rtl' : 'ltr';
    }
  });
  document.body.dataset.language = language;
  translateElement(document.body, language);
  document.title = translateValue(document.title, language);

  buttons.forEach((button) => {
    const updateButton = () => {
      const currentLanguage = getLanguage();
      const currentLabel = button.querySelector('[data-language-current]');
      const nextLabel = button.querySelector('[data-language-next]');
      const currentName = currentLanguage === 'ar' ? 'Arabic' : 'English';
      const nextName = currentLanguage === 'ar' ? 'English' : 'Arabic';

      currentLabel.textContent = currentLanguage === 'ar' ? 'AR' : 'EN';
      nextLabel.textContent = currentLanguage === 'ar' ? 'EN' : 'AR';
      const description = currentLanguage === 'ar'
        ? '\u0627\u0644\u0644\u063a\u0629 \u0627\u0644\u062d\u0627\u0644\u064a\u0629: \u0627\u0644\u0639\u0631\u0628\u064a\u0629. \u0627\u0636\u063a\u0637 \u0644\u0644\u062a\u062d\u0648\u064a\u0644 \u0625\u0644\u0649 \u0627\u0644\u0625\u0646\u062c\u0644\u064a\u0632\u064a\u0629.'
        : 'Current language: English. Switch to Arabic.';
      button.setAttribute('aria-label', description);
      button.setAttribute('title', currentName + ' ? ' + nextName);
    };
    updateButton();
    button.addEventListener('click', () => {
      const nextLanguage = getLanguage() === 'ar' ? 'en' : 'ar';
      localStorage.setItem(STORAGE_KEY, nextLanguage);
      window.location.reload();
    });
  });

  const observer = new MutationObserver((changes) => {
    const currentLanguage = getLanguage();
    changes.forEach(({ addedNodes, target, type, attributeName }) => {
      if (type === 'attributes') {
        const value = target.getAttribute(attributeName);
        if (value) {
          const translated = translateValue(value, currentLanguage);
          if (translated !== value) target.setAttribute(attributeName, translated);
        }
        return;
      }
      addedNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) translateTextNode(node, currentLanguage);
        else if (node.nodeType === Node.ELEMENT_NODE) translateElement(node, currentLanguage);
      });
    });
  });
  const config = { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title', 'alt'] };
  observer.observe(document.body, config);
  observer.observe(document.head, config);
}
