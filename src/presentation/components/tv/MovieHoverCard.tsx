import { memo } from 'react';
import { Movie } from '@/domain/entities';
import { useNavigate } from 'react-router-dom';
import { useLocalizedMovie } from '@/presentation/hooks';
import { Play, Info, Heart, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { movieRepository } from '@/infrastructure/api';

interface MovieHoverCardProps {
  movie: Movie;
  isVisible: boolean;
  position?: 'left' | 'center' | 'right';
}

export const MovieHoverCard = memo(function MovieHoverCard({
  movie,
  isVisible,
  position = 'center',
}: MovieHoverCardProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { getMovieName, getSecondaryName } = useLocalizedMovie();

  if (!isVisible) return null;

  // Use thumb_url (horizontal poster) for the expanded view
  const horizontalPoster = movie.thumb_url || movie.poster_url;
  const posterUrl = movieRepository.getImageUrl(horizontalPoster);
  const rating = movie.tmdb?.vote_average;

  // Determine position class for alignment
  const positionClass = {
    left: 'left-0',
    center: 'left-1/2 -translate-x-1/2',
    right: 'right-0',
  }[position];

  return (
    <div
      className={`absolute top-full mt-2 z-50 ${positionClass} animate-fade-in`}
      style={{ width: '380px' }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-card rounded-xl overflow-hidden shadow-2xl border border-border/50">
        {/* Horizontal Poster Image */}
        <div className="relative aspect-video w-full">
          <img
            src={posterUrl}
            alt=""
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
          
          {/* Title overlay on image */}
          <div className="absolute bottom-3 left-4 right-4">
            <h3 className="text-lg font-bold text-white line-clamp-1 drop-shadow-lg">
              {getMovieName(movie)}
            </h3>
            <p className="text-sm text-white/70 line-clamp-1">
              {getSecondaryName(movie)}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/movie/${movie.slug}`)}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 
                         bg-primary text-primary-foreground rounded-lg font-medium
                         hover:bg-primary/90 transition-colors"
            >
              <Play className="w-4 h-4" fill="currentColor" />
              {t('detail.watchNow', 'Xem ngay')}
            </button>
            <button
              className="p-2.5 rounded-lg bg-secondary text-secondary-foreground
                         hover:bg-secondary/80 transition-colors"
              title={t('favorites.add', 'Thêm vào yêu thích')}
            >
              <Heart className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigate(`/movie/${movie.slug}`)}
              className="p-2.5 rounded-lg bg-secondary text-secondary-foreground
                         hover:bg-secondary/80 transition-colors"
              title={t('detail.info', 'Chi tiết')}
            >
              <Info className="w-5 h-5" />
            </button>
          </div>

          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {rating && rating > 0 && (
              <span className="flex items-center gap-1 px-2 py-1 rounded bg-yellow-500/20 text-yellow-400 font-medium">
                <Star className="w-3.5 h-3.5" fill="currentColor" />
                {rating.toFixed(1)}
              </span>
            )}
            {movie.quality && (
              <span className="px-2 py-1 rounded bg-accent text-accent-foreground text-xs font-bold">
                {movie.quality}
              </span>
            )}
            {movie.year && (
              <span className="text-muted-foreground">{movie.year}</span>
            )}
            {movie.episode_current && (
              <span className="text-primary font-medium">{movie.episode_current}</span>
            )}
            {movie.lang && (
              <span className="text-muted-foreground">{movie.lang}</span>
            )}
          </div>

          {/* Categories */}
          {movie.category && movie.category.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {movie.category.slice(0, 4).map((cat) => (
                <span
                  key={cat.id || cat.slug}
                  className="px-2 py-0.5 text-xs rounded-full bg-secondary text-muted-foreground"
                >
                  {cat.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
