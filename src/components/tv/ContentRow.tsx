import { useRef, useState, useCallback, useEffect } from 'react';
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
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  const checkScroll = useCallback(() => {
    if (!rowRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  }, []);

  useEffect(() => {
    checkScroll();
    const row = rowRef.current;
    if (row) {
      row.addEventListener('scroll', checkScroll);
      return () => row.removeEventListener('scroll', checkScroll);
    }
  }, [checkScroll]);

  const scroll = useCallback((direction: 'left' | 'right') => {
    if (!rowRef.current) return;
    const scrollAmount = rowRef.current.clientWidth * 0.8;
    rowRef.current.scrollBy({ 
      left: direction === 'left' ? -scrollAmount : scrollAmount, 
      behavior: 'smooth' 
    });
  }, []);

  const handleMovieClick = (movie: Movie) => {
    onMovieSelect?.(movie);
    navigate(`/movie/${movie.slug}`);
  };

  return (
    <div className="relative py-4 group">
      <h2 className="text-tv-xl font-semibold mb-4 px-tv-gutter">{title}</h2>
      
      {/* Scroll Buttons */}
      {canScrollLeft && (
        <button
          onClick={() => scroll('left')}
          className="absolute left-4 top-1/2 mt-4 z-20 p-3 rounded-full bg-background/90 shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110 hover:bg-primary"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}
      {canScrollRight && (
        <button
          onClick={() => scroll('right')}
          className="absolute right-4 top-1/2 mt-4 z-20 p-3 rounded-full bg-background/90 shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110 hover:bg-primary"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Movies Row */}
      <div
        ref={rowRef}
        className="flex gap-3 overflow-x-auto px-tv-gutter scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {movies.map((movie, index) => (
          <div
            key={movie._id}
            className={`movie-card flex-shrink-0 w-[180px] h-[270px] cursor-pointer ${focusedIndex === index ? 'focused' : ''}`}
            onClick={() => handleMovieClick(movie)}
            onMouseEnter={() => {
              setFocusedIndex(index);
              onMovieSelect?.(movie);
            }}
            onMouseLeave={() => setFocusedIndex(-1)}
            onFocus={() => {
              setFocusedIndex(index);
              onMovieSelect?.(movie);
            }}
            onBlur={() => setFocusedIndex(-1)}
            tabIndex={0}
          >
            <img
              src={getImageUrl(movie.poster_url)}
              alt={movie.name}
              className="movie-card-image"
              loading="lazy"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/placeholder.svg';
              }}
            />
            <div className="movie-card-overlay flex flex-col justify-end p-3">
              <span className="quality-badge w-fit mb-2 text-xs">{movie.quality || 'HD'}</span>
              <h3 className="text-sm font-semibold line-clamp-2 mb-1">{movie.name}</h3>
              <p className="text-xs text-muted-foreground">{movie.year}</p>
              {movie.episode_current && (
                <p className="text-xs text-primary mt-1">{movie.episode_current}</p>
              )}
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
      <div className="relative h-[75vh] bg-muted">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[75vh] overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={getImageUrl(movie.thumb_url || movie.poster_url)}
          alt={movie.name}
          className="w-full h-full object-cover"
        />
        <div className="hero-gradient absolute inset-0" />
        <div className="hero-bottom-gradient absolute inset-x-0 bottom-0 h-1/2" />
      </div>

      {/* Content */}
      <div className="absolute inset-0 flex items-end pb-24 px-tv-gutter">
        <div className="max-w-2xl animate-slide-up">
          <h1 className="text-tv-5xl font-bold mb-2 drop-shadow-lg">{movie.name}</h1>
          <p className="text-tv-lg text-muted-foreground mb-3">{movie.origin_name}</p>
          
          <div className="flex items-center gap-3 mb-6">
            <span className="quality-badge">{movie.quality || 'HD'}</span>
            <span className="text-muted-foreground">{movie.year}</span>
            {movie.episode_current && (
              <span className="text-primary font-medium">{movie.episode_current}</span>
            )}
            {movie.category?.slice(0, 3).map(cat => (
              <span key={cat.id} className="category-badge">{cat.name}</span>
            ))}
          </div>

          <div className="flex gap-4">
            <button
              className="btn-tv-primary flex items-center gap-2 group"
              onClick={() => navigate(`/watch/${movie.slug}`)}
            >
              <Play className="w-5 h-5 group-hover:scale-110 transition-transform" fill="currentColor" />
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
