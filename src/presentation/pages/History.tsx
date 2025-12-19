// Watch History page - displays user's watch history
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Clock, Trash2, Play } from 'lucide-react';
import { useWatchHistory, useRemoteNavigation, useGoBack } from '@/presentation/hooks';
import { movieRepository } from '@/infrastructure/api';
import { toast } from 'sonner';

export default function History() {
  const navigate = useNavigate();
  const goBack = useGoBack();
  const { t } = useTranslation();
  const { history, isLoading, removeFromHistory, clearHistory, count } = useWatchHistory();

  useRemoteNavigation({
    onBack: goBack,
  });

  const handleClearAll = async () => {
    await clearHistory();
    toast.success(t('history.cleared'));
  };

  const formatWatchedAt = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="px-tv-gutter py-tv-safe">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={goBack}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-tv-3xl font-bold flex items-center gap-3">
              <Clock className="w-8 h-8" />
              {t('history.title')}
              <span className="text-muted-foreground font-normal text-lg">
                ({count} {t('common.movies')})
              </span>
            </h1>
          </div>
          
          {count > 0 && (
            <button
              onClick={handleClearAll}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-destructive/20 
                         text-destructive hover:bg-destructive/30 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              {t('history.clear')}
            </button>
          )}
        </div>

        {/* Content */}
        {history.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {history.map((movie) => (
              <div
                key={movie._id}
                className="group relative rounded-xl overflow-hidden cursor-pointer bg-card
                           transition-all duration-200 hover:scale-105 hover:z-10
                           focus:outline-none focus:ring-2 focus:ring-primary"
                onClick={() => navigate(`/movie/${movie.slug}`)}
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/movie/${movie.slug}`)}
              >
                <div className="aspect-[2/3] relative">
                  <img
                    src={movieRepository.getImageUrl(movie.thumb_url || movie.poster_url)}
                    alt=""
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/placeholder.svg';
                    }}
                  />
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                  
                  {/* Progress bar */}
                  {movie.progress && movie.duration && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
                      <div 
                        className="h-full bg-primary"
                        style={{ width: `${Math.min((movie.progress / movie.duration) * 100, 100)}%` }}
                      />
                    </div>
                  )}

                  {/* Quality badge */}
                  {movie.quality && (
                    <span className="absolute top-2 left-2 px-2 py-1 text-xs font-bold rounded bg-primary text-primary-foreground">
                      {movie.quality}
                    </span>
                  )}

                  {/* Remove button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromHistory(movie.slug);
                      toast.success(t('favorites.removed'));
                    }}
                    className="absolute top-2 right-2 p-2 rounded-full bg-black/60 
                               opacity-0 group-hover:opacity-100 hover:bg-red-500/80 
                               transition-all z-10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  {/* Play overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center">
                      <Play className="w-7 h-7 ml-1" fill="currentColor" />
                    </div>
                  </div>

                  {/* Info */}
                  <div className="absolute bottom-1 left-0 right-0 p-3">
                    <h3 className="text-sm font-semibold text-white line-clamp-2 mb-1">
                      {movie.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-white/70">
                      {movie.episodeName && (
                        <span className="text-primary">{movie.episodeName}</span>
                      )}
                      <span>{formatWatchedAt(movie.watchedAt)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Clock className="w-20 h-20 mx-auto mb-6 text-muted-foreground/30" />
            <h2 className="text-tv-xl font-semibold mb-2">{t('history.empty')}</h2>
            <p className="text-muted-foreground">{t('history.emptyDesc')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
