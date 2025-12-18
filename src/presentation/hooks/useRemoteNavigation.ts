// Remote navigation hook - uses platform abstraction
import { useEffect, useCallback } from 'react';
import { platformManager, StandardKeys } from '@/infrastructure/platform';

interface RemoteNavigationOptions {
  onNavigate?: (direction: 'up' | 'down' | 'left' | 'right') => void;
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
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const platform = platformManager.currentPlatform;
    const keyCode = event.keyCode;
    
    // Back button handling
    if (keyCode === platform.getKeyCode(StandardKeys.BACK) || event.key === 'Backspace' || event.key === 'Escape') {
      event.preventDefault();
      options.onBack?.();
      return;
    }

    // Navigation
    if (keyCode === platform.getKeyCode(StandardKeys.UP) || event.key === 'ArrowUp') {
      options.onNavigate?.('up');
    }
    if (keyCode === platform.getKeyCode(StandardKeys.DOWN) || event.key === 'ArrowDown') {
      options.onNavigate?.('down');
    }
    if (keyCode === platform.getKeyCode(StandardKeys.LEFT) || event.key === 'ArrowLeft') {
      options.onNavigate?.('left');
    }
    if (keyCode === platform.getKeyCode(StandardKeys.RIGHT) || event.key === 'ArrowRight') {
      options.onNavigate?.('right');
    }

    // Select/Enter
    if (keyCode === platform.getKeyCode(StandardKeys.ENTER) || event.key === 'Enter') {
      options.onSelect?.();
    }

    // Media keys
    if (keyCode === platform.getKeyCode(StandardKeys.PLAY)) {
      options.onPlay?.();
    }
    if (keyCode === platform.getKeyCode(StandardKeys.PAUSE)) {
      options.onPause?.();
    }
    if (keyCode === platform.getKeyCode(StandardKeys.PLAY_PAUSE) || event.key === ' ') {
      event.preventDefault();
      options.onPlayPause?.();
    }
    if (keyCode === platform.getKeyCode(StandardKeys.STOP)) {
      options.onStop?.();
    }
    if (keyCode === platform.getKeyCode(StandardKeys.REWIND)) {
      options.onRewind?.();
    }
    if (keyCode === platform.getKeyCode(StandardKeys.FAST_FORWARD)) {
      options.onFastForward?.();
    }

    // Color keys
    if (keyCode === platform.getKeyCode(StandardKeys.RED)) {
      options.onColorKey?.('red');
    }
    if (keyCode === platform.getKeyCode(StandardKeys.GREEN)) {
      options.onColorKey?.('green');
    }
    if (keyCode === platform.getKeyCode(StandardKeys.YELLOW)) {
      options.onColorKey?.('yellow');
    }
    if (keyCode === platform.getKeyCode(StandardKeys.BLUE)) {
      options.onColorKey?.('blue');
    }
  }, [options]);

  useEffect(() => {
    // Initialize platform
    platformManager.initialize();
    
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}
