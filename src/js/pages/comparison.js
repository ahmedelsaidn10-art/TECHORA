import { initComparisonComponent } from '../../components/js/comparison.js';

export async function initComparisonPage() {
  await initComparisonComponent(document.querySelector('#page-content'));
}
