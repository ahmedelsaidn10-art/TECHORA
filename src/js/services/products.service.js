import { apiRequest } from './api.service.js';

const PAGE_SIZE = 50;

function addDisplayPrice(product, currency) {
  return {
    ...product,
    price: currency === 'USD' ? product.price : (product.priceEgp ?? product.price),
    currency,
  };
}

export async function getProducts(currency = 'EGP') {
  const products = [];
  let page = 1;
  let totalPages = 1;

  do {
    const data = await apiRequest(`/api/products?page=${page}&limit=${PAGE_SIZE}`);
    products.push(...(Array.isArray(data?.products) ? data.products : []));
    totalPages = Number(data?.pagination?.pages) || 1;
    page += 1;
  } while (page <= totalPages);

  return products.map((product) => addDisplayPrice(product, currency));
}

export async function getProductById(productId, currency = 'EGP') {
  if (!/^\d+$/.test(String(productId || ''))) return null;

  const data = await apiRequest(`/api/products/${encodeURIComponent(productId)}`);
  const product = data?.product || data;
  return product?.id != null ? addDisplayPrice(product, currency) : null;
}
