const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || '';

export class ApiError extends Error {
  constructor(message, code, status) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

export async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError('NETWORK_ERROR', 'NETWORK_ERROR', 0);
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new ApiError('SERVER_ERROR', 'SERVER_ERROR', response.status);
  }

  if (!response.ok || result?.success === false) {
    throw new ApiError(result?.message || 'REQUEST_FAILED', result?.data?.code || 'REQUEST_FAILED', response.status);
  }
  return result?.data;
}

export function localizedApiError(error) {
  const isEnglish = document.documentElement.lang === 'en';
  const messages = {
    AUTH_REQUIRED: isEnglish ? 'Sign in to continue.' : '\u0633\u062c\u0644 \u0627\u0644\u062f\u062e\u0648\u0644 \u0639\u0634\u0627\u0646 \u062a\u0643\u0645\u0644.',
    NETWORK_ERROR: isEnglish ? 'Cannot connect to TECHORA. Check that the backend is running.' : '\u0645\u0634 \u0642\u0627\u062f\u0631\u064a\u0646 \u0646\u062a\u0635\u0644 \u0628\u0640 TECHORA. \u062a\u0623\u0643\u062f \u0625\u0646 \u0627\u0644\u0628\u0627\u0643 \u0625\u0646\u062f \u0634\u063a\u0627\u0644.',
    EMAIL_UNAVAILABLE: isEnglish ? 'We could not send the email. Check the backend email settings.' : '\u0645\u0627\u0642\u062f\u0631\u0646\u0627\u0634 \u0646\u0628\u0639\u062a \u0627\u0644\u0625\u064a\u0645\u064a\u0644. \u0631\u0627\u062c\u0639 \u0625\u0639\u062f\u0627\u062f\u0627\u062a \u0627\u0644\u0628\u0627\u0643 \u0625\u0646\u062f.',
    EMAIL_NOT_VERIFIED: isEnglish ? 'Verify your email before signing in.' : '\u0623\u0643\u062f \u0628\u0631\u064a\u062f\u0643 \u0642\u0628\u0644 \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644.',
    INVALID_CREDENTIALS: isEnglish ? 'Email or password is incorrect.' : '\u0627\u0644\u0628\u0631\u064a\u062f \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063a\u064a\u0631 \u0635\u062d\u064a\u062d\u0629.',
    EMAIL_EXISTS: isEnglish ? 'This email is already registered. Try signing in.' : '\u0627\u0644\u0628\u0631\u064a\u062f \u0645\u0633\u062c\u0644 \u0642\u0628\u0644 \u0643\u062f\u0647. \u062c\u0631\u0628 \u062a\u0633\u062c\u0644 \u0627\u0644\u062f\u062e\u0648\u0644.',
    OTP_INVALID: isEnglish ? 'The verification code is incorrect.' : '\u0631\u0645\u0632 \u0627\u0644\u062a\u062d\u0642\u0642 \u063a\u064a\u0631 \u0635\u062d\u064a\u062d.',
    VERIFICATION_PENDING: isEnglish ? 'A code is already pending. Try resending it.' : '\u0641\u064a \u0631\u0645\u0632 \u062a\u0623\u0643\u064a\u062f \u0645\u0633\u062a\u0646\u064a. \u062c\u0631\u0628 \u062a\u0639\u064a\u062f \u0625\u0631\u0633\u0627\u0644\u0647.',
    OTP_RESEND_COOLDOWN: isEnglish ? 'Please wait before requesting another code.' : '\u0627\u0633\u062a\u0646\u0649 \u0634\u0648\u064a\u0629 \u0642\u0628\u0644 \u0645\u0627 \u062a\u0637\u0644\u0628 \u0631\u0645\u0632 \u062a\u0627\u0646\u064a.',
    OTP_EXPIRED: isEnglish ? 'The code expired. Request a new one.' : '\u0627\u0644\u0631\u0645\u0632 \u0627\u0646\u062a\u0647\u0649. \u0627\u0637\u0644\u0628 \u0631\u0645\u0632 \u062c\u062f\u064a\u062f.',
    VERIFICATION_NOT_FOUND: isEnglish ? 'No pending verification was found. Register again.' : '\u0645\u0641\u064a\u0634 \u0637\u0644\u0628 \u062a\u0623\u0643\u064a\u062f \u0644\u0644\u0628\u0631\u064a\u062f \u062f\u0647. \u0627\u0628\u062f\u0623 \u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0645\u0646 \u062c\u062f\u064a\u062f.',
  };
  return messages[error?.code] || (isEnglish ? 'Something went wrong. Please try again.' : '\u062d\u0635\u0644\u062a \u0645\u0634\u0643\u0644\u0629. \u062c\u0631\u0628 \u062a\u0627\u0646\u064a.');
}
