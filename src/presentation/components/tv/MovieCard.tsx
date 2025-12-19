import { memo, useCallback, useState, useRef } from 'react';
import { Movie } from '@/domain/entities';
import { movieRepository } from '@/infrastructure/api';
import { useNavigate } from 'react-router-dom';
import { useLocalizedMovie } from '@/presentation/hooks';
import { MovieHoverCard } from './MovieHoverCard';

export interface MovieCardProps {
  movie: Movie;
  isFocused?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  onSelect?: () => void;
  onClick?: () => void;
  size?: 'normal' | 'large';
  showHoverCard?: boolean;
  hoverCardPosition?: 'left' | 'center' | 'right';
}

// Memoized movie card - only re-renders when props change
export const MovieCard = memo(function MovieCard({ 
  movie, 
  isFocused: externalFocused, 
  onFocus: externalOnFocus, 
  onBlur: externalOnBlur, 
  onSelect,
  onClick,
  size = 'normal',
  showHoverCard = true,
  hoverCardPosition = 'center',
}: MovieCardProps) {
  const navigate = useNavigate();
  const { getMovieName } = useLocalizedMovie();
  const [internalFocused, setInternalFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const isFocused = externalFocused ?? internalFocused;
  
  const handleClick = useCallback(() => {
    onSelect?.();
    if (onClick) {
      onClick();
    } else {
      navigate(`/movie/${movie.slug}`);
    }
  }, [movie.slug, navigate, onSelect, onClick]);

  const handleFocus = useCallback(() => {
    setInternalFocused(true);
    externalOnFocus?.();
  }, [externalOnFocus]);

  const handleBlur = useCallback(() => {
    setInternalFocused(false);
    externalOnBlur?.();
  }, [externalOnBlur]);

  const handleMouseEnter = useCallback(() => {
    handleFocus();
    // Delay showing hover card to prevent flicker
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(true);
    }, 400);
  }, [handleFocus]);

  const handleMouseLeave = useCallback(() => {
    handleBlur();
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    setIsHovered(false);
  }, [handleBlur]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleClick();
    }
  }, [handleClick]);

  // Use poster_url for card display
  const imageUrl = movie.poster_url || movie.thumb_url;
  const optimizedUrl = movieRepository.getImageUrl(imageUrl);

  const sizeClass = size === 'large' ? 'movie-card-large' : 'movie-card-optimized';

  return (
    <div
      className={`${sizeClass} ${isFocused ? 'focused' : ''} relative`}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={getMovieName(movie)}
    >
      <img
        src={optimizedUrl}
        alt=""
        className="movie-card-img"
        loading="lazy"
        decoding="async"
        onError={(e) => {
          (e.target as HTMLImageElement).src = '/placeholder.svg';
        }}
      />
      
      {/* Simplified overlay - no blur, minimal DOM */}
      <div className="movie-card-info">
        <span className="movie-quality">{movie.quality || 'HD'}</span>
        <h3 className="movie-title">{getMovieName(movie)}</h3>
        <span className="movie-year">{movie.year}</span>
        {movie.episode_current && (
          <span className="movie-episode">{movie.episode_current}</span>
        )}
      </div>

      {/* Hover Card */}
      {showHoverCard && (
        <MovieHoverCard 
          movie={movie} 
          isVisible={isHovered} 
          position={hoverCardPosition}
        />
      )}
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison - only re-render if these change
  return (
    prevProps.movie._id === nextProps.movie._id &&
    prevProps.isFocused === nextProps.isFocused &&
    prevProps.size === nextProps.size &&
    prevProps.showHoverCard === nextProps.showHoverCard
  );
});
