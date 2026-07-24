import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/** Programmatic navigation (same API as useNavigate). */
export function useAppNavigate() {
  const navigate = useNavigate();
  return useCallback((to, options) => navigate(to, options), [navigate]);
}
