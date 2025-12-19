// Shared hook for reliable back navigation
import { useNavigate } from 'react-router-dom';
import { useCallback } from 'react';

export function useGoBack(fallbackPath = '/') {
  const navigate = useNavigate();

  const goBack = useCallback(() => {
    // Check if we have navigation history (> 2 because initial load counts)
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      // No history, go to fallback
      navigate(fallbackPath, { replace: true });
    }
  }, [navigate, fallbackPath]);

  return goBack;
}
