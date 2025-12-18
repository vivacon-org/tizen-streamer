import { Movie } from '@/domain/entities';
import { movieRepository } from '@/infrastructure/api';
import { Play, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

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
          src={movieRepository.getImageUrl(movie.thumb_url || movie.poster_url)}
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
