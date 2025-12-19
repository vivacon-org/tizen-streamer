// Shared hook for reliable back navigation
import { useNavigate, useLocation } from 'react-router-dom';
import { useCallback, useRef, useEffect } from 'react';

export function useGoBack(fallbackPath = '/') {
  const navigate = useNavigate();
  const location = useLocation();
  const hasNavigatedRef = useRef(false);

  // Track if user has navigated within the app
  useEffect(() => {
    hasNavigatedRef.current = true;
  }, [location.pathname]);

  const goBack = useCallback(() => {
    // Check if we have actual navigation history within the app
    // history.length > 2 because initial load counts as 1 entry
    if (window.history.length > 2 && hasNavigatedRef.current) {
      navigate(-1);
    } else {
      // No history or first page, go to fallback
      navigate(fallbackPath, { replace: true });
    }
  }, [navigate, fallbackPath]);

  return goBack;
}
