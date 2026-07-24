/** Whether the browser supports the View Transitions API. */
export function supportsViewTransition() {
  return typeof document !== 'undefined' && typeof document.startViewTransition === 'function';
}
