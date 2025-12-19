// Favorites page - displays user's favorite movies
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Heart, Trash2 } from 'lucide-react';
import { useFavorites, useRemoteNavigation, useGoBack } from '@/presentation/hooks';
import { movieRepository } from '@/infrastructure/api';
import { toast } from 'sonner';

export default function Favorites() {
  const navigate = useNavigate();
  const goBack = useGoBack();
  const { t } = useTranslation();
  const { favorites, isLoading, removeFavorite, clearFavorites, count } = useFavorites();

  useRemoteNavigation({
    onBack: goBack,
  });

  const handleClearAll = async () => {
    await clearFavorites();
    toast.success(t('favorites.removed'));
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
              <Heart className="w-8 h-8 text-red-500" fill="currentColor" />
              {t('favorites.title')}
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
        {favorites.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {favorites.map((movie) => (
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
                      removeFavorite(movie.slug);
                      toast.success(t('favorites.removed'));
                    }}
                    className="absolute top-2 right-2 p-2 rounded-full bg-black/60 
                               opacity-0 group-hover:opacity-100 hover:bg-red-500/80 
                               transition-all z-10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  {/* Info */}
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <h3 className="text-sm font-semibold text-white line-clamp-2 mb-1">
                      {movie.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-white/70">
                      {movie.year && <span>{movie.year}</span>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Heart className="w-20 h-20 mx-auto mb-6 text-muted-foreground/30" />
            <h2 className="text-tv-xl font-semibold mb-2">{t('favorites.empty')}</h2>
            <p className="text-muted-foreground">{t('favorites.emptyDesc')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
