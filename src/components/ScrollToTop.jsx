import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// SPAs keep the scroll position between pages. This jumps back to the top on every route change.
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default ScrollToTop;
