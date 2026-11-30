export function showLoadingState(container, message) {
  const indicator = document.createElement('div');
  indicator.className = 'col-span-full flex min-h-28 items-center justify-center gap-3 rounded-2xl border border-cream-400 bg-cream-50 p-6 text-sm font-semibold text-olive-700 dark:border-charcoal-border dark:bg-charcoal-surface dark:text-cream-200';
  indicator.setAttribute('role', 'status');
  indicator.setAttribute('aria-live', 'polite');
  indicator.innerHTML = '<span class="h-5 w-5 animate-spin rounded-full border-2 border-olive-300 border-t-olive-700 dark:border-olive-700 dark:border-t-cream-100" aria-hidden="true"></span>';
  const label = document.createElement('span');
  label.textContent = message;
  indicator.append(label);
  container.prepend(indicator);

  return () => indicator.remove();
}

export function setButtonLoading(button, message) {
  const originalContent = button.innerHTML;
  const wasDisabled = button.disabled;
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  button.innerHTML = '<span class="inline-flex items-center justify-center gap-2"><span class="h-4 w-4 animate-spin rounded-full border-2 border-current/30 border-t-current" aria-hidden="true"></span><span></span></span>';
  button.querySelector('span span:last-child').textContent = message;

  return () => {
    button.innerHTML = originalContent;
    button.disabled = wasDisabled;
    button.removeAttribute('aria-busy');
  };
}
