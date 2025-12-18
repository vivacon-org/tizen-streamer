import { useRef, useState, useCallback, useEffect, memo } from 'react';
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

export const ContentRow = memo(function ContentRow({ 
  title, 
  movies, 
  onMovieSelect,
  onTrailerPlay,
  onTitleClick,
}: ContentRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 8 });
  const focusTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Throttled scroll check - runs max every 100ms
  const checkScroll = useCallback(
    throttle(() => {
      if (!rowRef.current) return;
      const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
      
      // Calculate visible range for virtualization
      const cardWidth = 280; // Larger card width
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
      // At end, loop to start
      rowRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (direction === 'left' && scrollLeft <= 50) {
      // At start, loop to end
      rowRef.current.scrollTo({ left: scrollWidth, behavior: 'smooth' });
    } else {
      rowRef.current.scrollBy({ 
        left: direction === 'left' ? -scrollAmount : scrollAmount, 
        behavior: 'smooth' 
      });
    }
  }, []);

  const handleFocus = useCallback((index: number, movie: Movie) => {
    setFocusedIndex(index);
    onMovieSelect?.(movie);
    
    // Clear previous timer
    if (focusTimerRef.current) {
      clearTimeout(focusTimerRef.current);
    }
    
    // Auto-play trailer after carousel delay (configurable, default 5 sec)
    focusTimerRef.current = setTimeout(() => {
      onTrailerPlay?.(movie);
    }, config.ui.carouselAutoRotateDelay);
  }, [onMovieSelect, onTrailerPlay]);

  const handleBlur = useCallback(() => {
    setFocusedIndex(-1);
    // Clear timer when focus lost
    if (focusTimerRef.current) {
      clearTimeout(focusTimerRef.current);
      focusTimerRef.current = null;
    }
  }, []);

  // Don't render empty rows
  if (!movies?.length) return null;

  return (
    <div className="content-row-container">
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
      
      {/* Scroll Buttons - simplified */}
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

      {/* Movies Row - virtualized rendering */}
      <div ref={rowRef} className="content-row-scroll">
        {movies.map((movie, index) => {
          // Only render cards in/near viewport
          const isInViewport = index >= visibleRange.start && index <= visibleRange.end;
          
          if (!isInViewport) {
            // Placeholder for out-of-viewport items
            return <div key={movie._id} className="movie-card-placeholder" />;
          }
          
          return (
            <MovieCard
              key={movie._id}
              movie={movie}
              isFocused={focusedIndex === index}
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
});
