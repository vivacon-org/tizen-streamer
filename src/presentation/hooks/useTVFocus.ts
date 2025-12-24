// TV Focus Management Hook - Handles spatial navigation for TV remote
import { useEffect, useCallback, useRef, useState } from 'react';
import { useRemoteNavigation } from './useRemoteNavigation';

interface FocusableElement {
  element: HTMLElement;
  row: number;
  col: number;
}

interface UseTVFocusOptions {
  onBack?: () => void;
  onSelect?: (element: HTMLElement | null) => void;
  enabled?: boolean;
  initialFocus?: { row: number; col: number };
}

export function useTVFocus(options: UseTVFocusOptions = {}) {
  const { onBack, onSelect, enabled = true, initialFocus } = options;
  const [currentRow, setCurrentRow] = useState(initialFocus?.row ?? 0);
  const [currentCol, setCurrentCol] = useState(initialFocus?.col ?? 0);
  const containerRef = useRef<HTMLDivElement>(null);
  const focusableMapRef = useRef<Map<string, FocusableElement>>(new Map());

  // Scan for focusable elements and build a 2D map
  const scanFocusables = useCallback(() => {
    if (!containerRef.current) return;

    const focusables = containerRef.current.querySelectorAll<HTMLElement>('[data-tv-focusable]');
    focusableMapRef.current.clear();

    focusables.forEach((el) => {
      const row = parseInt(el.dataset.tvRow || '0', 10);
      const col = parseInt(el.dataset.tvCol || '0', 10);
      const key = `${row}-${col}`;
      focusableMapRef.current.set(key, { element: el, row, col });
    });
  }, []);

  // Get element at position
  const getElementAt = useCallback((row: number, col: number): HTMLElement | null => {
    const key = `${row}-${col}`;
    return focusableMapRef.current.get(key)?.element || null;
  }, []);

  // Get all elements in a row
  const getRowElements = useCallback((row: number): FocusableElement[] => {
    const elements: FocusableElement[] = [];
    focusableMapRef.current.forEach((item) => {
      if (item.row === row) elements.push(item);
    });
    return elements.sort((a, b) => a.col - b.col);
  }, []);

  // Get max row and col
  const getMaxRow = useCallback((): number => {
    let max = 0;
    focusableMapRef.current.forEach((item) => {
      if (item.row > max) max = item.row;
    });
    return max;
  }, []);

  const getMaxColInRow = useCallback((row: number): number => {
    const rowElements = getRowElements(row);
    return rowElements.length > 0 ? Math.max(...rowElements.map(e => e.col)) : 0;
  }, [getRowElements]);

  // Focus an element
  const focusElement = useCallback((row: number, col: number) => {
    const element = getElementAt(row, col);
    if (element) {
      element.focus();
      element.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      setCurrentRow(row);
      setCurrentCol(col);
      return true;
    }
    return false;
  }, [getElementAt]);

  // Navigate in direction
  const navigate = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    scanFocusables();
    
    let newRow = currentRow;
    let newCol = currentCol;

    switch (direction) {
      case 'up':
        newRow = Math.max(0, currentRow - 1);
        break;
      case 'down':
        newRow = Math.min(getMaxRow(), currentRow + 1);
        break;
      case 'left':
        newCol = Math.max(0, currentCol - 1);
        break;
      case 'right':
        newCol = Math.min(getMaxColInRow(currentRow), currentCol + 1);
        break;
    }

    // Try to focus the new position
    if (!focusElement(newRow, newCol)) {
      // If exact position doesn't exist, try to find closest in the row
      if (direction === 'up' || direction === 'down') {
        const rowElements = getRowElements(newRow);
        if (rowElements.length > 0) {
          // Find closest column
          const closest = rowElements.reduce((prev, curr) => 
            Math.abs(curr.col - currentCol) < Math.abs(prev.col - currentCol) ? curr : prev
          );
          focusElement(newRow, closest.col);
        }
      }
    }
  }, [currentRow, currentCol, scanFocusables, focusElement, getMaxRow, getMaxColInRow, getRowElements]);

  // Handle select action
  const handleSelect = useCallback(() => {
    const element = getElementAt(currentRow, currentCol);
    if (element) {
      element.click();
      onSelect?.(element);
    }
  }, [currentRow, currentCol, getElementAt, onSelect]);

  // Use remote navigation
  useRemoteNavigation({
    onNavigate: enabled ? navigate : undefined,
    onSelect: enabled ? handleSelect : undefined,
    onBack,
  });

  // Initial focus
  useEffect(() => {
    if (!enabled) return;
    
    const timer = setTimeout(() => {
      scanFocusables();
      focusElement(initialFocus?.row ?? 0, initialFocus?.col ?? 0);
    }, 100);

    return () => clearTimeout(timer);
  }, [enabled, scanFocusables, focusElement, initialFocus]);

  // Re-scan when DOM changes
  useEffect(() => {
    if (!containerRef.current || !enabled) return;

    const observer = new MutationObserver(() => {
      scanFocusables();
    });

    observer.observe(containerRef.current, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [enabled, scanFocusables]);

  return {
    containerRef,
    currentRow,
    currentCol,
    navigate,
    focusElement,
    scanFocusables,
  };
}
