import { useRef, useState, useCallback, useEffect, memo } from 'react';
import { Movie } from '@/domain/entities';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MovieCard } from './MovieCard';

interface ContentRowProps {
  title: string;
  movies: Movie[];
  onMovieSelect?: (movie: Movie) => void;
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
  onMovieSelect 
}: ContentRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  // Throttled scroll check - runs max every 100ms
  const checkScroll = useCallback(
    throttle(() => {
      if (!rowRef.current) return;
      const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    }, 100),
    []
  );

  useEffect(() => {
    checkScroll();
    const row = rowRef.current;
    if (row) {
      row.addEventListener('scroll', checkScroll, { passive: true });
      return () => row.removeEventListener('scroll', checkScroll);
    }
  }, [checkScroll]);

  const scroll = useCallback((direction: 'left' | 'right') => {
    if (!rowRef.current) return;
    const scrollAmount = rowRef.current.clientWidth * 0.75;
    rowRef.current.scrollBy({ 
      left: direction === 'left' ? -scrollAmount : scrollAmount, 
      behavior: 'smooth' 
    });
  }, []);

  const handleFocus = useCallback((index: number, movie: Movie) => {
    setFocusedIndex(index);
    onMovieSelect?.(movie);
  }, [onMovieSelect]);

  const handleBlur = useCallback(() => {
    setFocusedIndex(-1);
  }, []);

  // Don't render empty rows
  if (!movies?.length) return null;

  return (
    <div className="content-row-container">
      <h2 className="content-row-title">{title}</h2>
      
      {/* Scroll Buttons - simplified */}
      {canScrollLeft && (
        <button
          onClick={() => scroll('left')}
          className="scroll-btn scroll-btn-left"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}
      {canScrollRight && (
        <button
          onClick={() => scroll('right')}
          className="scroll-btn scroll-btn-right"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Movies Row - CSS containment for performance */}
      <div ref={rowRef} className="content-row-scroll">
        {movies.map((movie, index) => (
          <MovieCard
            key={movie._id}
            movie={movie}
            isFocused={focusedIndex === index}
            onFocus={() => handleFocus(index, movie)}
            onBlur={handleBlur}
            onSelect={() => onMovieSelect?.(movie)}
          />
        ))}
      </div>
    </div>
  );
});
