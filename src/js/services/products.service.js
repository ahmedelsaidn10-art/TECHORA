import { apiRequest } from './api.service.js';

const PAGE_SIZE = 50;
export const PRODUCTS_PAGE_SIZE = 6;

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

export async function getProductsPage({
  page = 1,
  limit = PRODUCTS_PAGE_SIZE,
  search = '',
  category = '',
  brands = [],
  minPrice,
  maxPrice,
  sort = 'recommended',
  currency = 'EGP',
  includeFilters = false,
} = {}) {
  const params = new URLSearchParams({ page, limit, sort });
  if (search) params.set('q', search);
  if (category) params.set('category', category);
  brands.forEach((brand) => params.append('brand', brand));
  if (minPrice != null) params.set('min_price', minPrice);
  if (maxPrice != null) params.set('max_price', maxPrice);
  if (includeFilters) params.set('include_filters', '1');

  const data = await apiRequest(`/api/products?${params}`);
  return {
    ...data,
    products: (data?.products || []).map((product) => addDisplayPrice(product, currency)),
  };
}

export async function getProductById(productId, currency = 'EGP') {
  if (!/^\d+$/.test(String(productId || ''))) return null;

  const data = await apiRequest(`/api/products/${encodeURIComponent(productId)}`);
  const product = data?.product || data;
  return product?.id != null ? addDisplayPrice(product, currency) : null;
}
