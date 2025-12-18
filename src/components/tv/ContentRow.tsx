import { useRef, useState, useCallback } from 'react';
import { Movie, getImageUrl } from '@/services/movieApi';
import { Play, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ContentRowProps {
  title: string;
  movies: Movie[];
  onMovieSelect?: (movie: Movie) => void;
}

export function ContentRow({ title, movies, onMovieSelect }: ContentRowProps) {
  const navigate = useNavigate();
  const rowRef = useRef<HTMLDivElement>(null);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  const scroll = useCallback((direction: 'left' | 'right') => {
    if (!rowRef.current) return;
    const scrollAmount = 400;
    const newPosition = direction === 'left' 
      ? Math.max(0, scrollPosition - scrollAmount)
      : scrollPosition + scrollAmount;
    rowRef.current.scrollTo({ left: newPosition, behavior: 'smooth' });
    setScrollPosition(newPosition);
  }, [scrollPosition]);

  const handleMovieClick = (movie: Movie) => {
    onMovieSelect?.(movie);
    navigate(`/movie/${movie.slug}`);
  };

  return (
    <div className="relative py-4 group">
      <h2 className="text-tv-xl font-semibold mb-4 px-tv-gutter">{title}</h2>
      
      {/* Scroll Buttons */}
      <button
        onClick={() => scroll('left')}
        className="absolute left-2 top-1/2 z-20 p-2 rounded-full bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={() => scroll('right')}
        className="absolute right-2 top-1/2 z-20 p-2 rounded-full bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Movies Row */}
      <div
        ref={rowRef}
        className="flex gap-3 overflow-x-auto px-tv-gutter scrollbar-hide"
        style={{ scrollbarWidth: 'none' }}
      >
        {movies.map((movie, index) => (
          <div
            key={movie._id}
            className={`movie-card flex-shrink-0 w-[200px] h-[300px] cursor-pointer ${focusedIndex === index ? 'focused' : ''}`}
            onClick={() => handleMovieClick(movie)}
            onFocus={() => setFocusedIndex(index)}
            onBlur={() => setFocusedIndex(-1)}
            tabIndex={0}
          >
            <img
              src={getImageUrl(movie.poster_url)}
              alt={movie.name}
              className="movie-card-image"
              loading="lazy"
            />
            <div className="movie-card-overlay flex flex-col justify-end p-3">
              <span className="quality-badge w-fit mb-2">{movie.quality || 'HD'}</span>
              <h3 className="text-sm font-semibold line-clamp-2">{movie.name}</h3>
              <p className="text-xs text-muted-foreground">{movie.year}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface HeroSectionProps {
  movie: Movie | null;
  onPlay?: () => void;
  onInfo?: () => void;
}

export function HeroSection({ movie, onPlay, onInfo }: HeroSectionProps) {
  const navigate = useNavigate();
  
  if (!movie) {
    return (
      <div className="relative h-[70vh] bg-muted animate-pulse" />
    );
  }

  return (
    <div className="relative h-[70vh] overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={getImageUrl(movie.thumb_url || movie.poster_url)}
          alt={movie.name}
          className="w-full h-full object-cover"
        />
        <div className="hero-gradient absolute inset-0" />
        <div className="hero-bottom-gradient absolute inset-x-0 bottom-0 h-1/3" />
      </div>

      {/* Content */}
      <div className="absolute inset-0 flex items-end pb-20 px-tv-gutter">
        <div className="max-w-2xl animate-slide-up">
          <h1 className="text-tv-5xl font-bold mb-2">{movie.name}</h1>
          <p className="text-tv-lg text-muted-foreground mb-2">{movie.origin_name}</p>
          
          <div className="flex items-center gap-3 mb-4">
            <span className="quality-badge">{movie.quality || 'HD'}</span>
            <span className="text-muted-foreground">{movie.year}</span>
            {movie.episode_current && (
              <span className="text-muted-foreground">{movie.episode_current}</span>
            )}
          </div>

          <div className="flex gap-4">
            <button
              className="btn-tv-primary flex items-center gap-2"
              onClick={() => navigate(`/watch/${movie.slug}`)}
            >
              <Play className="w-5 h-5" fill="currentColor" />
              Xem Phim
            </button>
            <button
              className="btn-tv-secondary flex items-center gap-2"
              onClick={() => navigate(`/movie/${movie.slug}`)}
            >
              <Info className="w-5 h-5" />
              Chi Tiết
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
