/** Layout zone keys for top-level route transitions (login / selector / academy). */
export function getLayoutTransitionKey(pathname) {
  if (pathname === '/login') return 'layout-login';
  if (pathname === '/app-selector') return 'layout-selector';
  if (pathname.startsWith('/academy')) return 'layout-academy';
  return `layout-${pathname}`;
}
