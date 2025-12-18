import { memo, useCallback, useState } from 'react';
import { Movie } from '@/domain/entities';
import { movieRepository } from '@/infrastructure/api';
import { useNavigate } from 'react-router-dom';
import { useLocalizedMovie } from '@/presentation/hooks';

export interface MovieCardProps {
  movie: Movie;
  isFocused?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  onSelect?: () => void;
  onClick?: () => void;
  size?: 'normal' | 'large';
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
}: MovieCardProps) {
  const navigate = useNavigate();
  const { getMovieName } = useLocalizedMovie();
  const [internalFocused, setInternalFocused] = useState(false);
  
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

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleClick();
    }
  }, [handleClick]);

  // Use thumb_url for smaller images (better performance)
  const imageUrl = movie.thumb_url || movie.poster_url;
  const optimizedUrl = movieRepository.getImageUrl(imageUrl);

  const sizeClass = size === 'large' ? 'movie-card-large' : 'movie-card-optimized';

  return (
    <div
      className={`${sizeClass} ${isFocused ? 'focused' : ''}`}
      onClick={handleClick}
      onMouseEnter={handleFocus}
      onMouseLeave={handleBlur}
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
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison - only re-render if these change
  return (
    prevProps.movie._id === nextProps.movie._id &&
    prevProps.isFocused === nextProps.isFocused &&
    prevProps.size === nextProps.size
  );
});
