// Remote navigation hook - uses platform abstraction
import { useEffect, useCallback, useRef } from 'react';
import { platformManager, StandardKeys } from '@/infrastructure/platform';

interface RemoteNavigationOptions {
  onNavigate?: (direction: 'up' | 'down' | 'left' | 'right') => void;
  onLongPress?: (direction: 'left' | 'right', isHolding: boolean) => void;
  onSelect?: () => void;
  onBack?: () => void;
  onPlay?: () => void;
  onPause?: () => void;
  onPlayPause?: () => void;
  onStop?: () => void;
  onRewind?: () => void;
  onFastForward?: () => void;
  onColorKey?: (color: 'red' | 'green' | 'yellow' | 'blue') => void;
}

export function useRemoteNavigation(options: RemoteNavigationOptions) {
  const holdingKeyRef = useRef<string | null>(null);
  const holdTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPressRef = useRef(false);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const startLongPress = useCallback((direction: 'left' | 'right') => {
    if (holdTimerRef.current) return;
    
    holdTimerRef.current = setTimeout(() => {
      isLongPressRef.current = true;
      optionsRef.current.onLongPress?.(direction, true);
    }, 300); // 300ms to trigger long press
  }, []);

  const stopLongPress = useCallback((direction: 'left' | 'right') => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (isLongPressRef.current) {
      optionsRef.current.onLongPress?.(direction, false);
      isLongPressRef.current = false;
    }
  }, []);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const platform = platformManager.currentPlatform;
    const keyCode = event.keyCode;
    const key = event.key;
    
    // Debug logging for Tizen
    if (platform.name === 'Tizen') {
      console.log(`[Remote] keyCode: ${keyCode}, key: ${key}`);
    }
    
    // Back button handling - Escape key or TV remote back button (not Backspace on web)
    // Backspace should only be used for text editing, not navigation
    if (key === 'Escape' || keyCode === platform.getKeyCode(StandardKeys.BACK)) {
      event.preventDefault();
      optionsRef.current.onBack?.();
      return;
    }

    // Navigation - check both key string and keyCode for cross-platform support
    const isUp = key === 'ArrowUp' || keyCode === 38 || keyCode === platform.getKeyCode(StandardKeys.UP);
    const isDown = key === 'ArrowDown' || keyCode === 40 || keyCode === platform.getKeyCode(StandardKeys.DOWN);
    const isLeft = key === 'ArrowLeft' || keyCode === 37 || keyCode === platform.getKeyCode(StandardKeys.LEFT);
    const isRight = key === 'ArrowRight' || keyCode === 39 || keyCode === platform.getKeyCode(StandardKeys.RIGHT);
    const isEnter = key === 'Enter' || keyCode === 13 || keyCode === platform.getKeyCode(StandardKeys.ENTER);

    if (isUp) {
      event.preventDefault();
      optionsRef.current.onNavigate?.('up');
    }
    if (isDown) {
      event.preventDefault();
      optionsRef.current.onNavigate?.('down');
    }
    
    // Left - with long press detection
    if (isLeft) {
      event.preventDefault();
      if (holdingKeyRef.current !== 'left') {
        holdingKeyRef.current = 'left';
        startLongPress('left');
        // Single press
        if (!isLongPressRef.current) {
          optionsRef.current.onNavigate?.('left');
        }
      } else if (isLongPressRef.current) {
        optionsRef.current.onLongPress?.('left', true);
      }
    }
    
    // Right - with long press detection  
    if (isRight) {
      event.preventDefault();
      if (holdingKeyRef.current !== 'right') {
        holdingKeyRef.current = 'right';
        startLongPress('right');
        // Single press
        if (!isLongPressRef.current) {
          optionsRef.current.onNavigate?.('right');
        }
      } else if (isLongPressRef.current) {
        optionsRef.current.onLongPress?.('right', true);
      }
    }

    // Select/Enter
    if (isEnter) {
      event.preventDefault();
      optionsRef.current.onSelect?.();
    }

    // Media keys
    if (keyCode === platform.getKeyCode(StandardKeys.PLAY)) {
      optionsRef.current.onPlay?.();
    }
    if (keyCode === platform.getKeyCode(StandardKeys.PAUSE)) {
      optionsRef.current.onPause?.();
    }
    if (keyCode === platform.getKeyCode(StandardKeys.PLAY_PAUSE) || key === ' ') {
      event.preventDefault();
      optionsRef.current.onPlayPause?.();
    }
    if (keyCode === platform.getKeyCode(StandardKeys.STOP)) {
      optionsRef.current.onStop?.();
    }
    if (keyCode === platform.getKeyCode(StandardKeys.REWIND)) {
      optionsRef.current.onRewind?.();
    }
    if (keyCode === platform.getKeyCode(StandardKeys.FAST_FORWARD)) {
      optionsRef.current.onFastForward?.();
    }

    // Color keys
    if (keyCode === platform.getKeyCode(StandardKeys.RED)) {
      optionsRef.current.onColorKey?.('red');
    }
    if (keyCode === platform.getKeyCode(StandardKeys.GREEN)) {
      optionsRef.current.onColorKey?.('green');
    }
    if (keyCode === platform.getKeyCode(StandardKeys.YELLOW)) {
      optionsRef.current.onColorKey?.('yellow');
    }
    if (keyCode === platform.getKeyCode(StandardKeys.BLUE)) {
      optionsRef.current.onColorKey?.('blue');
    }
  }, [startLongPress]);

  const handleKeyUp = useCallback((event: KeyboardEvent) => {
    const platform = platformManager.currentPlatform;
    const keyCode = event.keyCode;
    const key = event.key;

    const isLeft = key === 'ArrowLeft' || keyCode === 37 || keyCode === platform.getKeyCode(StandardKeys.LEFT);
    const isRight = key === 'ArrowRight' || keyCode === 39 || keyCode === platform.getKeyCode(StandardKeys.RIGHT);

    if (isLeft && holdingKeyRef.current === 'left') {
      stopLongPress('left');
      holdingKeyRef.current = null;
    }
    if (isRight && holdingKeyRef.current === 'right') {
      stopLongPress('right');
      holdingKeyRef.current = null;
    }
  }, [stopLongPress]);

  useEffect(() => {
    // Initialize platform
    platformManager.initialize();
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
      }
    };
  }, [handleKeyDown, handleKeyUp]);
}
