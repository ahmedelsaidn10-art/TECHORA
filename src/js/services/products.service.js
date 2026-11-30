import { products as localProducts } from '../data/products.data.js';
import { apiRequest } from './api.service.js';

// Keep the original frontend catalog as a usable fallback and local reference.
function addDisplayPrice(product, currency) {
  return {
    ...product,
    price: currency === 'USD' ? product.price : (product.priceEgp ?? product.price),
    currency,
  };
}

function getProductList(data) {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.products) ? data.products : [];
}

export async function getProducts(currency = 'EGP') {
  try {
    const data = await apiRequest('/api/products?page=1&limit=50');
    const backendProducts = getProductList(data);
    if (backendProducts.length) return backendProducts.map((product) => addDisplayPrice(product, currency));
  } catch {
    // Keep the saved frontend catalog available when the backend is offline.
  }
  return localProducts.map((product) => addDisplayPrice(product, currency));
}

export async function getProductById(productId, currency = 'EGP') {
  if (/^\d+$/.test(String(productId))) {
    try {
      const data = await apiRequest(`/api/products/${encodeURIComponent(productId)}`);
      const product = data?.product || data;
      if (product?.id != null) return addDisplayPrice(product, currency);
    } catch {
      // Fall through to the retained frontend catalog.
    }
  }

  const product = localProducts.find((item) => String(item.id) === String(productId));
  return product ? addDisplayPrice(product, currency) : null;
}
