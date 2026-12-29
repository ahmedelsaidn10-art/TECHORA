export function formatEgyptianPrice(price, language = document.documentElement.lang) {
  const value = Number(price);
  const amount = new Intl.NumberFormat(language === 'en' ? 'en-EG' : 'ar-EG', {
    maximumFractionDigits: 0,
    numberingSystem: 'latn',
  }).format(Number.isFinite(value) ? value : 0);

  return language === 'en' ? `EGP ${amount}` : `${amount} ج.م`;
}
