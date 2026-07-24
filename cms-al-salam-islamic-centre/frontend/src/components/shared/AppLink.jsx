import React, { forwardRef } from 'react';
import { Link, NavLink } from 'react-router-dom';

/** Internal app link — use instead of Link for consistency (same API). */
export const AppLink = forwardRef(function AppLink(props, ref) {
  return <Link {...props} ref={ref} />;
});

/** Nav link with active state. */
export const AppNavLink = forwardRef(function AppNavLink(props, ref) {
  return <NavLink {...props} ref={ref} />;
});
