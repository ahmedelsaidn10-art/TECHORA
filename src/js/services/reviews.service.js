import { apiRequest } from './api.service.js';

export async function getProductReviews(productId, page = 1, limit = 10) {
  return apiRequest(`/api/products/${encodeURIComponent(productId)}/reviews?page=${page}&limit=${limit}`);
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
