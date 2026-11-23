import footerTemplate from '../html/footer.html?raw';

export function renderFooter() {
  return footerTemplate.replace('{{year}}', new Date().getFullYear());
}
