import { readCollection, toggleCollectionId } from '../utils/storage.js';
import { apiRequest } from './api.service.js';

async function getSignedInFavorites() {
  await apiRequest('/api/auth/me');
  const data = await apiRequest('/api/favorites?page=1&limit=50&sort=newest');
  return Array.isArray(data?.favorites) ? data.favorites.map((product) => product.id) : null;
}

export async function getFavoriteIds() {
  try {
    const ids = await getSignedInFavorites();
    if (ids) return ids;
  } catch {
    // Keep the local favorites list available when no backend session exists.
  }
  return readCollection('favorites');
}

export async function isFavorite(productId) {
  return (await getFavoriteIds()).includes(productId);
}

export async function toggleFavorite(productId) {
  if (/^\d+$/.test(String(productId))) {
    try {
      const ids = await getSignedInFavorites();
      if (ids) {
        const active = !ids.includes(Number(productId));
        await apiRequest(`/api/favorites/${encodeURIComponent(productId)}`, {
          method: active ? 'POST' : 'DELETE',
        });
        return { active, count: active ? ids.length + 1 : ids.length - 1 };
      }
    } catch (error) {
      if (error?.code !== 'AUTH_REQUIRED' && error?.code !== 'NETWORK_ERROR') throw error;
    }
  }
  return toggleCollectionId('favorites', productId);
}
