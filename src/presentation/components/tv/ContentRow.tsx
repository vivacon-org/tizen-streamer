import { useRef, useState, useCallback, useEffect, memo, forwardRef, useImperativeHandle } from 'react';
import { Movie } from '@/domain/entities';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MovieCard } from './MovieCard';
import { config } from '@/config';

interface ContentRowProps {
  title: string;
  movies: Movie[];
  onMovieSelect?: (movie: Movie) => void;
  onTrailerPlay?: (movie: Movie) => void;
  onTitleClick?: () => void;
  isFocused?: boolean;
  focusedIndex?: number;
  onFocusChange?: (index: number) => void;
}

export interface ContentRowHandle {
  scrollToIndex: (index: number) => void;
  getMaxIndex: () => number;
}

// Throttle function for scroll events
function throttle<T extends (...args: any[]) => void>(fn: T, wait: number): T {
  let lastTime = 0;
  return ((...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastTime >= wait) {
      lastTime = now;
      fn(...args);
    }
  }) as T;
}

export const ContentRow = memo(forwardRef<ContentRowHandle, ContentRowProps>(function ContentRow({ 
  title, 
  movies, 
  onMovieSelect,
  onTrailerPlay,
  onTitleClick,
  isFocused = false,
  focusedIndex = 0,
  onFocusChange,
}, ref) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [internalFocusIndex, setInternalFocusIndex] = useState(0);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 8 });
  const focusTimerRef = useRef<NodeJS.Timeout | null>(null);

  const currentFocusIndex = isFocused ? focusedIndex : internalFocusIndex;

  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    scrollToIndex: (index: number) => {
      if (!rowRef.current) return;
      const cardWidth = 280;
      const scrollPosition = index * cardWidth - rowRef.current.clientWidth / 2 + cardWidth / 2;
      rowRef.current.scrollTo({ left: Math.max(0, scrollPosition), behavior: 'smooth' });
    },
    getMaxIndex: () => movies.length - 1,
  }), [movies.length]);

  // Throttled scroll check
  const checkScroll = useCallback(
    throttle(() => {
      if (!rowRef.current) return;
      const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
      
      const cardWidth = 280;
      const startIndex = Math.max(0, Math.floor(scrollLeft / cardWidth) - 2);
      const endIndex = Math.min(movies.length, Math.ceil((scrollLeft + clientWidth) / cardWidth) + 2);
      setVisibleRange({ start: startIndex, end: endIndex });
    }, 100),
    [movies.length]
  );

  useEffect(() => {
    checkScroll();
    const row = rowRef.current;
    if (row) {
      row.addEventListener('scroll', checkScroll, { passive: true });
      return () => row.removeEventListener('scroll', checkScroll);
    }
  }, [checkScroll]);

  // Auto-scroll to focused item only on TV (when using remote navigation)
  useEffect(() => {
    // Only auto-scroll on TV platform, not on web with mouse
    const isTVPlatform = typeof window !== 'undefined' && 
      (window.matchMedia('(pointer: coarse)').matches || 
       navigator.userAgent.includes('Tizen') ||
       navigator.userAgent.includes('WebOS'));
    
    if (isFocused && isTVPlatform && rowRef.current) {
      const cardWidth = 280;
      const scrollPosition = focusedIndex * cardWidth - rowRef.current.clientWidth / 2 + cardWidth / 2;
      rowRef.current.scrollTo({ left: Math.max(0, scrollPosition), behavior: 'smooth' });
    }
  }, [isFocused, focusedIndex]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (focusTimerRef.current) {
        clearTimeout(focusTimerRef.current);
      }
    };
  }, []);

  const scroll = useCallback((direction: 'left' | 'right') => {
    if (!rowRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
    const scrollAmount = clientWidth * 0.75;
    
    if (direction === 'right' && scrollLeft + clientWidth >= scrollWidth - 50) {
      rowRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (direction === 'left' && scrollLeft <= 50) {
      rowRef.current.scrollTo({ left: scrollWidth, behavior: 'smooth' });
    } else {
      rowRef.current.scrollBy({ 
        left: direction === 'left' ? -scrollAmount : scrollAmount, 
        behavior: 'smooth' 
      });
    }
  }, []);

  const handleFocus = useCallback((index: number, movie: Movie) => {
    setInternalFocusIndex(index);
    onFocusChange?.(index);
    onMovieSelect?.(movie);
    
    if (focusTimerRef.current) {
      clearTimeout(focusTimerRef.current);
    }
    
    focusTimerRef.current = setTimeout(() => {
      onTrailerPlay?.(movie);
    }, config.ui.carouselAutoRotateDelay);
  }, [onMovieSelect, onTrailerPlay, onFocusChange]);

  const handleBlur = useCallback(() => {
    if (focusTimerRef.current) {
      clearTimeout(focusTimerRef.current);
      focusTimerRef.current = null;
    }
  }, []);

  if (!movies?.length) return null;

  return (
    <div className={`content-row-container ${isFocused ? 'ring-2 ring-primary/50 rounded-lg' : ''}`}>
      {onTitleClick ? (
        <button 
          onClick={onTitleClick}
          className="content-row-title hover:text-primary transition-colors cursor-pointer flex items-center gap-2 group"
        >
          {title}
          <span className="text-sm text-muted-foreground group-hover:text-primary transition-colors">→</span>
        </button>
      ) : (
        <h2 className="content-row-title">{title}</h2>
      )}
      
      {canScrollLeft && (
        <button
          onClick={() => scroll('left')}
          className="scroll-btn scroll-btn-left"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>
      )}
      {canScrollRight && (
        <button
          onClick={() => scroll('right')}
          className="scroll-btn scroll-btn-right"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      )}

      <div ref={rowRef} className="content-row-scroll">
        {movies.map((movie, index) => {
          const isInViewport = index >= visibleRange.start && index <= visibleRange.end;
          
          if (!isInViewport) {
            return <div key={movie._id} className="movie-card-placeholder" />;
          }
          
          return (
            <MovieCard
              key={movie._id}
              movie={movie}
              isFocused={isFocused && currentFocusIndex === index}
              onFocus={() => handleFocus(index, movie)}
              onBlur={handleBlur}
              onSelect={() => onMovieSelect?.(movie)}
              size="large"
            />
          );
        })}
      </div>
    </div>
  );
}));
