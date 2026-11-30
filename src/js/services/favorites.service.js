import { apiRequest } from './api.service.js';

const PAGE_SIZE = 50;

function addDisplayPrice(product, currency = 'EGP') {
  return {
    ...product,
    price: currency === 'USD' ? product.price : (product.priceEgp ?? product.price),
    currency,
  };
}

export function clearOldLocalFavorites() {
  try {
    localStorage.removeItem('techora:v1:favorites');
    localStorage.removeItem('techora-favorites');
  } catch {
    // Favorites are read from the API even when browser storage is unavailable.
  }
}

export async function getFavoritesPage({ page = 1, limit = PAGE_SIZE, sort = 'newest' } = {}) {
  return apiRequest(`/api/favorites?page=${page}&limit=${limit}&sort=${encodeURIComponent(sort)}`);
}

export async function getAllFavorites(sort = 'newest', currency = 'EGP') {
  const products = [];
  let page = 1;
  let totalPages = 1;

  do {
    const data = await getFavoritesPage({ page, limit: PAGE_SIZE, sort });
    products.push(...(Array.isArray(data?.favorites) ? data.favorites : []));
    totalPages = Number(data?.pagination?.pages) || 1;
    page += 1;
  } while (page <= totalPages);

  return products.map((product) => addDisplayPrice(product, currency));
}

export async function getFavoriteIds() {
  const favorites = await getAllFavorites();
  return favorites.map((product) => String(product.id));
}

export async function getFavoriteCount() {
  const data = await getFavoritesPage({ page: 1, limit: 1 });
  return Number(data?.pagination?.total) || 0;
}

export async function toggleFavorite(productId) {
  const ids = await getFavoriteIds();
  const active = !ids.includes(String(productId));
  await apiRequest(`/api/favorites/${encodeURIComponent(productId)}`, {
    method: active ? 'POST' : 'DELETE',
  });
  return { active, count: active ? ids.length + 1 : ids.length - 1 };
}

export function removeFavorite(productId) {
  return apiRequest(`/api/favorites/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  });
}
