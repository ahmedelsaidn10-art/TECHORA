import { apiRequest } from './api.service.js';

const send = (path, data) => apiRequest(path, { method: 'POST', body: JSON.stringify(data) });

export const registerAccount = (data) => send('/api/auth/register', data);
export const verifyEmailCode = (data) => send('/api/auth/verify-email', data);
export const resendEmailCode = (email) => send('/api/auth/resend-otp', { email });
export const signIn = (data) => send('/api/auth/login', data);
export const signOut = () => send('/api/auth/logout', {});
export const getCurrentUser = () => apiRequest('/api/auth/me');

export function redirectToLogin(error, returnTo = `${window.location.pathname}${window.location.search}`) {
  if (!['AUTH_REQUIRED', 'EMAIL_NOT_VERIFIED'].includes(error?.code)) return false;

  window.location.href = `/login.html?return=${encodeURIComponent(returnTo)}`;
  return true;
}
