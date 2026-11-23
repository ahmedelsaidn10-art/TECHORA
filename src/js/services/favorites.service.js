import { readCollection, toggleCollectionId } from '../utils/storage.js';

// Keep favorites behind a service so the UI can switch from localStorage to an API later.
export async function getFavoriteIds() {
  return readCollection('favorites');
}

export async function isFavorite(productId) {
  return (await getFavoriteIds()).includes(productId);
}

export async function toggleFavorite(productId) {
  return toggleCollectionId('favorites', productId);
}
