import { products } from '../data/products.data.js';

// The page can switch to an API here when the backend is ready.
function addDisplayPrice(product, currency) {
  return {
    ...product,
    price: currency === 'USD' ? product.price : product.priceEgp,
    currency,
  };
}

export async function getProducts(currency = 'EGP') {
  return products.map((product) => addDisplayPrice(product, currency));
}

export async function getProductById(productId, currency = 'EGP') {
  const product = products.find((item) => item.id === productId);
  return product ? addDisplayPrice(product, currency) : null;
}
