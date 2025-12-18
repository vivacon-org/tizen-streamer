import { useEffect, useCallback, useRef } from 'react';
import { TIZEN_KEY_CODES, TIZEN_REGISTER_KEYS } from '@/types/tizen.d';

export type NavigationDirection = 'up' | 'down' | 'left' | 'right';
export type NavigationAction = 'enter' | 'back' | 'play' | 'pause' | 'stop';

interface UseRemoteNavigationOptions {
  onNavigate?: (direction: NavigationDirection) => void;
  onAction?: (action: NavigationAction) => void;
  onBack?: () => void;
  onColorKey?: (color: 'red' | 'green' | 'yellow' | 'blue') => void;
  enabled?: boolean;
}

export function useRemoteNavigation(options: UseRemoteNavigationOptions = {}) {
  const { onNavigate, onAction, onBack, onColorKey, enabled = true } = options;

  // Register Tizen keys on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && window.tizen?.tvinputdevice) {
      try {
        window.tizen.tvinputdevice.registerKeyBatch(TIZEN_REGISTER_KEYS);
        console.log('Tizen keys registered successfully');
      } catch (error) {
        console.warn('Failed to register Tizen keys:', error);
      }
    }

    return () => {
      if (typeof window !== 'undefined' && window.tizen?.tvinputdevice) {
        try {
          window.tizen.tvinputdevice.unregisterKeyBatch(TIZEN_REGISTER_KEYS);
        } catch (error) {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  // Handle key events
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    const keyCode = event.keyCode;

    switch (keyCode) {
      // Navigation
      case TIZEN_KEY_CODES.LEFT:
        event.preventDefault();
        onNavigate?.('left');
        break;
      case TIZEN_KEY_CODES.UP:
        event.preventDefault();
        onNavigate?.('up');
        break;
      case TIZEN_KEY_CODES.RIGHT:
        event.preventDefault();
        onNavigate?.('right');
        break;
      case TIZEN_KEY_CODES.DOWN:
        event.preventDefault();
        onNavigate?.('down');
        break;

      // Actions
      case TIZEN_KEY_CODES.ENTER:
        event.preventDefault();
        onAction?.('enter');
        break;
      case TIZEN_KEY_CODES.BACK:
        event.preventDefault();
        onAction?.('back');
        onBack?.();
        break;

      // Media Controls
      case TIZEN_KEY_CODES.PLAY:
        event.preventDefault();
        onAction?.('play');
        break;
      case TIZEN_KEY_CODES.PAUSE:
        event.preventDefault();
        onAction?.('pause');
        break;
      case TIZEN_KEY_CODES.PLAY_PAUSE:
        event.preventDefault();
        onAction?.('play'); // Toggle handled by component
        break;
      case TIZEN_KEY_CODES.STOP:
        event.preventDefault();
        onAction?.('stop');
        break;

      // Color Keys
      case TIZEN_KEY_CODES.RED:
        event.preventDefault();
        onColorKey?.('red');
        break;
      case TIZEN_KEY_CODES.GREEN:
        event.preventDefault();
        onColorKey?.('green');
        break;
      case TIZEN_KEY_CODES.YELLOW:
        event.preventDefault();
        onColorKey?.('yellow');
        break;
      case TIZEN_KEY_CODES.BLUE:
        event.preventDefault();
        onColorKey?.('blue');
        break;
    }
  }, [enabled, onNavigate, onAction, onBack, onColorKey]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

// Hook for spatial navigation (managing focus between elements)
interface FocusableElement {
  id: string;
  row: number;
  col: number;
  ref: React.RefObject<HTMLElement>;
}

interface UseSpatialNavigationOptions {
  elements: FocusableElement[];
  initialFocusId?: string;
  onFocusChange?: (id: string) => void;
  onSelect?: (id: string) => void;
  wrapHorizontal?: boolean;
  wrapVertical?: boolean;
}

export function useSpatialNavigation(options: UseSpatialNavigationOptions) {
  const {
    elements,
    initialFocusId,
    onFocusChange,
    onSelect,
    wrapHorizontal = true,
    wrapVertical = false,
  } = options;

  const focusedIdRef = useRef<string | null>(initialFocusId || elements[0]?.id || null);

  const findElement = useCallback((id: string) => {
    return elements.find(el => el.id === id);
  }, [elements]);

  const findAdjacentElement = useCallback((
    current: FocusableElement,
    direction: NavigationDirection
  ): FocusableElement | null => {
    const sameRowElements = elements.filter(el => el.row === current.row);
    const sameColElements = elements.filter(el => el.col === current.col);

    switch (direction) {
      case 'left': {
        const leftElements = sameRowElements.filter(el => el.col < current.col);
        if (leftElements.length > 0) {
          return leftElements.reduce((a, b) => a.col > b.col ? a : b);
        }
        if (wrapHorizontal) {
          const rightMost = sameRowElements.reduce((a, b) => a.col > b.col ? a : b, sameRowElements[0]);
          return rightMost !== current ? rightMost : null;
        }
        return null;
      }
      case 'right': {
        const rightElements = sameRowElements.filter(el => el.col > current.col);
        if (rightElements.length > 0) {
          return rightElements.reduce((a, b) => a.col < b.col ? a : b);
        }
        if (wrapHorizontal) {
          const leftMost = sameRowElements.reduce((a, b) => a.col < b.col ? a : b, sameRowElements[0]);
          return leftMost !== current ? leftMost : null;
        }
        return null;
      }
      case 'up': {
        const upElements = elements.filter(el => el.row < current.row);
        if (upElements.length > 0) {
          // Find closest row above
          const closestRow = Math.max(...upElements.map(el => el.row));
          const rowElements = upElements.filter(el => el.row === closestRow);
          // Find element with closest col
          return rowElements.reduce((a, b) => 
            Math.abs(a.col - current.col) < Math.abs(b.col - current.col) ? a : b
          );
        }
        if (wrapVertical) {
          const bottomRow = Math.max(...elements.map(el => el.row));
          const bottomElements = elements.filter(el => el.row === bottomRow);
          return bottomElements.reduce((a, b) => 
            Math.abs(a.col - current.col) < Math.abs(b.col - current.col) ? a : b
          );
        }
        return null;
      }
      case 'down': {
        const downElements = elements.filter(el => el.row > current.row);
        if (downElements.length > 0) {
          // Find closest row below
          const closestRow = Math.min(...downElements.map(el => el.row));
          const rowElements = downElements.filter(el => el.row === closestRow);
          // Find element with closest col
          return rowElements.reduce((a, b) => 
            Math.abs(a.col - current.col) < Math.abs(b.col - current.col) ? a : b
          );
        }
        if (wrapVertical) {
          const topRow = Math.min(...elements.map(el => el.row));
          const topElements = elements.filter(el => el.row === topRow);
          return topElements.reduce((a, b) => 
            Math.abs(a.col - current.col) < Math.abs(b.col - current.col) ? a : b
          );
        }
        return null;
      }
    }
  }, [elements, wrapHorizontal, wrapVertical]);

  const navigate = useCallback((direction: NavigationDirection) => {
    const currentId = focusedIdRef.current;
    if (!currentId) return;

    const current = findElement(currentId);
    if (!current) return;

    const next = findAdjacentElement(current, direction);
    if (next) {
      focusedIdRef.current = next.id;
      next.ref.current?.focus();
      onFocusChange?.(next.id);
    }
  }, [findElement, findAdjacentElement, onFocusChange]);

  const select = useCallback(() => {
    const currentId = focusedIdRef.current;
    if (currentId) {
      onSelect?.(currentId);
    }
  }, [onSelect]);

  const setFocus = useCallback((id: string) => {
    const element = findElement(id);
    if (element) {
      focusedIdRef.current = id;
      element.ref.current?.focus();
      onFocusChange?.(id);
    }
  }, [findElement, onFocusChange]);

  return {
    focusedId: focusedIdRef.current,
    navigate,
    select,
    setFocus,
  };
}

// Utility hook for exit confirmation
export function useTizenApp() {
  const exit = useCallback(() => {
    if (window.tizen?.application) {
      window.tizen.application.getCurrentApplication().exit();
    } else {
      // Fallback for browser testing
      window.close();
    }
  }, []);

  const hide = useCallback(() => {
    if (window.tizen?.application) {
      window.tizen.application.getCurrentApplication().hide();
    }
  }, []);

  return { exit, hide };
}
