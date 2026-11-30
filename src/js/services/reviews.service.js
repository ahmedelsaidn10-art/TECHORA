import { apiRequest } from './api.service.js';

export async function getProductReviews(productId, page = 1, limit = 10) {
  return apiRequest(`/api/products/${encodeURIComponent(productId)}/reviews?page=${page}&limit=${limit}`);
}

export async function getAllProductReviews(productId) {
  const reviews = [];
  let page = 1;
  let response;
  let totalPages = 1;

  do {
    response = await getProductReviews(productId, page, 50);
    reviews.push(...(Array.isArray(response?.reviews) ? response.reviews : []));
    totalPages = Number(response?.pagination?.pages) || 1;
    page += 1;
  } while (page <= totalPages);

  return { ...response, reviews };
}

export function addProductReview(productId, review) {
  return apiRequest(`/api/products/${encodeURIComponent(productId)}/reviews`, {
    method: 'POST',
    body: JSON.stringify(review),
  });
}

export function updateProductReview(productId, reviewId, review) {
  return apiRequest(`/api/products/${encodeURIComponent(productId)}/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'PUT',
    body: JSON.stringify(review),
  });
}

export function deleteProductReview(productId, reviewId) {
  return apiRequest(`/api/products/${encodeURIComponent(productId)}/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'DELETE',
  });
}
