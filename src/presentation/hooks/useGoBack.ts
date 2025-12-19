// Shared hook for reliable back navigation
import { useNavigate } from 'react-router-dom';
import { useCallback } from 'react';

export function useGoBack(fallbackPath = '/') {
  const navigate = useNavigate();

  const goBack = useCallback(() => {
    // Check if there's history to go back to
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallbackPath);
    }
  }, [navigate, fallbackPath]);

  return goBack;
}
