import { useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { useLang } from '@/contexts/LangContext';

function getPathRank(pathname) {
  return pathname.split('/').filter(Boolean).length;
}

export function useNavigationDirection() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const { dir } = useLang();
  const prevPathRef = useRef(location.pathname);
  const directionRef = useRef(1);

  if (location.pathname !== prevPathRef.current) {
    let nextDirection = 1;

    if (navigationType === 'POP') {
      nextDirection = -1;
    } else if (getPathRank(location.pathname) > getPathRank(prevPathRef.current)) {
      nextDirection = 1;
    } else if (getPathRank(location.pathname) < getPathRank(prevPathRef.current)) {
      nextDirection = -1;
    }

    if (dir === 'rtl') nextDirection *= -1;
    directionRef.current = nextDirection;
    prevPathRef.current = location.pathname;
  }

  return directionRef.current;
}
