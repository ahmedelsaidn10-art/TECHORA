import { readCollection, toggleCollectionId } from '../utils/storage.js';

export const MAX_COMPARISON_PRODUCTS = 3;

// Keep comparison state behind a service so persistence can move to an API later.
export async function getComparedProductIds() {
  const ids = readCollection('comparison');
  ids.slice(MAX_COMPARISON_PRODUCTS).forEach((id) => toggleCollectionId('comparison', id));
  return ids.slice(0, MAX_COMPARISON_PRODUCTS).map(String);
}

export async function isProductCompared(productId) {
  return (await getComparedProductIds()).includes(String(productId));
}

export async function toggleProductComparison(productId) {
  const id = String(productId);
  const storedIds = readCollection('comparison');
  storedIds.slice(MAX_COMPARISON_PRODUCTS).forEach((id) => toggleCollectionId('comparison', id));
  const currentIds = storedIds.slice(0, MAX_COMPARISON_PRODUCTS);
  if (!currentIds.includes(id) && currentIds.length >= MAX_COMPARISON_PRODUCTS) {
    return { active: false, count: currentIds.length, limitReached: true };
  }
  return toggleCollectionId('comparison', id);
}

// Products the catalog no longer has must not stay in the list: they cannot be
// rendered, they still inflate the navbar counter, and they use up one of the
// three comparison slots.
export async function pruneComparedProductIds(validProductIds) {
  const validIds = new Set((validProductIds || []).map(String));
  if (!validIds.size) return getComparedProductIds();
  readCollection('comparison')
    .map(String)
    .filter((id) => !validIds.has(id))
    .forEach((id) => toggleCollectionId('comparison', id));
  return getComparedProductIds();
}
