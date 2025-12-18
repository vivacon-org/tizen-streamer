import { memo } from 'react';
import { Movie } from '@/domain/entities';
import { movieRepository } from '@/infrastructure/api';
import { Play, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface HeroSectionProps {
  movie: Movie | null;
}

export const HeroSection = memo(function HeroSection({ movie }: HeroSectionProps) {
  const navigate = useNavigate();
  
  if (!movie) {
    return (
      <div className="hero-loading">
        <div className="hero-spinner" />
      </div>
    );
  }

  // Use thumb_url for hero - usually wider aspect ratio
  const imageUrl = movie.thumb_url || movie.poster_url;
  const optimizedUrl = movieRepository.getImageUrl(imageUrl);

  return (
    <div className="hero-container">
      {/* Background Image - no blur for performance */}
      <div className="hero-bg">
        <img
          src={optimizedUrl}
          alt=""
          className="hero-bg-image"
          loading="eager"
          decoding="async"
        />
        <div className="hero-gradient-overlay" />
        <div className="hero-bottom-overlay" />
      </div>

      {/* Content */}
      <div className="hero-content">
        <h1 className="hero-title">{movie.name}</h1>
        <p className="hero-subtitle">{movie.origin_name}</p>
        
        <div className="hero-meta">
          <span className="movie-quality">{movie.quality || 'HD'}</span>
          <span className="hero-year">{movie.year}</span>
          {movie.episode_current && (
            <span className="hero-episode">{movie.episode_current}</span>
          )}
          {movie.category?.slice(0, 3).map(cat => (
            <span key={cat.id} className="hero-category">{cat.name}</span>
          ))}
        </div>

        <div className="hero-actions">
          <button
            className="btn-hero-primary"
            onClick={() => navigate(`/watch/${movie.slug}`)}
          >
            <Play className="w-5 h-5" fill="currentColor" />
            Xem Phim
          </button>
          <button
            className="btn-hero-secondary"
            onClick={() => navigate(`/movie/${movie.slug}`)}
          >
            <Info className="w-5 h-5" />
            Chi Tiết
          </button>
        </div>
      </div>
    </div>
  );
});
