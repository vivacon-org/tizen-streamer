// Continue Watching Row - shows movies with watch progress
import { memo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Play, X, Clock } from 'lucide-react';
import { WatchHistoryItem } from '@/domain/entities/UserData';
import { movieRepository } from '@/infrastructure/api';
import { useLocalizedMovie } from '@/presentation/hooks';

interface ContinueWatchingRowProps {
  items: WatchHistoryItem[];
  onRemove?: (slug: string) => void;
}

const ContinueWatchingCard = memo(function ContinueWatchingCard({
  item,
  onRemove,
}: {
  item: WatchHistoryItem;
  onRemove?: (slug: string) => void;
}) {
  const navigate = useNavigate();
  const { getMovieName } = useLocalizedMovie();
  const progressPercent = item.progress && item.duration 
    ? Math.min(100, (item.progress / item.duration) * 100)
    : 0;

  const handleContinue = useCallback(() => {
    // Navigate to watch with episode info
    const params = new URLSearchParams();
    if (item.episodeSlug) {
      // Find episode index - for now just go to movie
    }
    if (typeof item.serverIndex === 'number') {
      params.set('server', item.serverIndex.toString());
    }
    navigate(`/watch/${item.slug}${params.toString() ? '?' + params.toString() : ''}`);
  }, [item, navigate]);

  const handleRemove = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onRemove?.(item.slug);
  }, [item.slug, onRemove]);

  const formatRemaining = () => {
    if (!item.progress || !item.duration) return '';
    const remaining = item.duration - item.progress;
    const mins = Math.floor(remaining / 60);
    if (mins < 1) return 'Còn < 1 phút';
    if (mins < 60) return `Còn ${mins} phút`;
    const hours = Math.floor(mins / 60);
    return `Còn ${hours}h ${mins % 60}p`;
  };

  // Use thumb_url (horizontal) for continue watching
  const imageUrl = item.thumb_url || item.poster_url;

  return (
    <div
      className="continue-card group"
      onClick={handleContinue}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => e.key === 'Enter' && handleContinue()}
    >
      {/* Thumbnail */}
      <div className="continue-card-image">
        <img
          src={movieRepository.getImageUrl(imageUrl)}
          alt=""
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {/* Play overlay */}
        <div className="continue-card-play">
          <Play className="w-10 h-10 text-white" fill="currentColor" />
        </div>
        {/* Remove button */}
        <button
          onClick={handleRemove}
          className="continue-card-remove"
          aria-label="Remove from continue watching"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      
      {/* Progress bar */}
      <div className="continue-progress-bar">
        <div 
          className="continue-progress-fill"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      
      {/* Info */}
      <div className="continue-card-info">
        <h4 className="continue-card-title">{getMovieName(item as any)}</h4>
        <div className="continue-card-meta">
          {item.episodeName && (
            <span className="text-primary">{item.episodeName}</span>
          )}
          <span className="flex items-center gap-1 text-muted-foreground">
            <Clock className="w-3 h-3" />
            {formatRemaining()}
          </span>
        </div>
      </div>
    </div>
  );
});

export const ContinueWatchingRow = memo(function ContinueWatchingRow({
  items,
  onRemove,
}: ContinueWatchingRowProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  if (!items.length) return null;

  return (
    <div className="continue-row-container">
      <button 
        onClick={() => navigate('/history')}
        className="content-row-title hover:text-primary transition-colors cursor-pointer flex items-center gap-2 group"
      >
        {t('home.continueWatching', 'Tiếp tục xem')}
        <span className="text-sm text-muted-foreground group-hover:text-primary">→</span>
      </button>
      
      <div className="continue-row-scroll">
        {items.slice(0, 10).map((item) => (
          <ContinueWatchingCard
            key={item.slug}
            item={item}
            onRemove={onRemove}
          />
        ))}
      </div>
    </div>
  );
});
