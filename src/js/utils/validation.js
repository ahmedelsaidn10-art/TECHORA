export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidName(name) {
  return Array.from(name.trim()).length >= 3;
}

export function isValidPassword(password) {
  return password.length >= 8;
}

export function passwordsMatch(password, confirmation) {
  return password === confirmation;
}
