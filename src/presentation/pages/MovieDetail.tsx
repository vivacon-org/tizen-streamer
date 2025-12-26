// Enhanced Movie Detail Page with engaging poster/trailer area
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useState, useCallback, memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { 
  Play, ArrowLeft, Star, Clock, Calendar, Users, 
  Video, Globe, Tag, Film, Volume2, VolumeX, X, Heart, ChevronDown, ChevronUp
} from 'lucide-react';
import { useRemoteNavigation, useLocalizedMovie, useFavorites, useWatchHistory } from '@/presentation/hooks';
import { RotateCcw } from 'lucide-react';
import { config } from '@/config';
import { toast } from 'sonner';

// Engaging Poster Component with countdown and hover effects
const PosterSection = memo(function PosterSection({
  posterUrl,
  movieName,
  trailerUrl,
  showTrailer,
  onPlayTrailer,
  onStopTrailer,
  embedUrl,
  t,
}: {
  posterUrl: string;
  movieName: string;
  trailerUrl?: string;
  showTrailer: boolean;
  onPlayTrailer: () => void;
  onStopTrailer: () => void;
  embedUrl: string | null;
  t: (key: string, options?: Record<string, unknown>) => string;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const hasTrailer = !!trailerUrl;

  return (
    <div className="flex-shrink-0 relative">
      {/* Main Poster/Trailer Container */}
      <div 
        className="relative w-[320px] h-[480px] rounded-2xl overflow-hidden group cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => hasTrailer && (showTrailer ? onStopTrailer() : onPlayTrailer())}
        style={{
          boxShadow: showTrailer 
            ? '0 0 60px rgba(239, 68, 68, 0.4), 0 20px 60px rgba(0,0,0,0.6)'
            : '0 20px 60px rgba(0,0,0,0.5)',
        }}
      >
        {/* Trailer Playing */}
        {showTrailer && embedUrl ? (
          <>
            <iframe
              src={embedUrl}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            {/* Close button overlay */}
            <button
              onClick={(e) => { e.stopPropagation(); onStopTrailer(); }}
              className="absolute top-3 right-3 p-2 rounded-full bg-black/60 hover:bg-black/80 
                         transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>
          </>
        ) : (
          <>
            {/* Poster Image */}
            <img
              src={posterUrl}
              alt={movieName}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 
                            opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
            
            {/* Play Overlay */}
            {hasTrailer && (
              <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300
                              ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
                <div className="relative w-20 h-20 rounded-full bg-primary/90 flex items-center justify-center
                                transform hover:scale-110 transition-transform shadow-2xl">
                  <Play className="w-10 h-10 text-white ml-1" fill="currentColor" />
                </div>
              </div>
            )}

            {/* Bottom Label */}
            <div className="absolute bottom-0 inset-x-0 p-4">
              <div className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl
                              bg-white/10 backdrop-blur-sm border border-white/10
                              transform transition-all duration-300
                              ${isHovered ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-70'}`}>
                <Video className="w-5 h-5 text-primary" />
                <span className="font-medium">
                  {t('detail.watchTrailer')}
                </span>
              </div>
            </div>
          </>
        )}

        {/* Glowing border when playing */}
        {showTrailer && (
          <div className="absolute inset-0 rounded-2xl border-2 border-primary/50 pointer-events-none"
               style={{ boxShadow: 'inset 0 0 30px rgba(239, 68, 68, 0.2)' }} />
        )}
      </div>

      {/* "Now Playing" indicator */}
      {showTrailer && (
        <div className="mt-4 flex items-center justify-center gap-2 text-primary">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
          </span>
          <span className="text-sm font-medium">{t('detail.playingTrailer')}</span>
        </div>
      )}
    </div>
  );
});

// Expandable Description Component
const ExpandableDescription = memo(function ExpandableDescription({
  content,
  title,
  t,
}: {
  content: string;
  title: string;
  t: (key: string, options?: Record<string, unknown>) => string;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const MAX_LENGTH = 200;
  const shouldTruncate = content.length > MAX_LENGTH;
  
  const displayContent = shouldTruncate && !isExpanded 
    ? content.slice(0, MAX_LENGTH) + '...' 
    : content;

  return (
    <div className="mb-8">
      <h3 className="text-tv-lg font-semibold mb-3">{title}</h3>
      <p className="text-tv-base text-muted-foreground leading-relaxed">
        {displayContent}
      </p>
      {shouldTruncate && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="mt-2 flex items-center gap-1 text-primary hover:text-primary/80 transition-colors text-sm font-medium"
        >
          {isExpanded ? (
            <>
              {t('detail.showLess', { defaultValue: 'Thu gọn' })}
              <ChevronUp className="w-4 h-4" />
            </>
          ) : (
            <>
              {t('detail.showMore', { defaultValue: 'Xem thêm' })}
              <ChevronDown className="w-4 h-4" />
            </>
          )}
        </button>
      )}
    </div>
  );
});

export default function MovieDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { getMovieName, getSecondaryName, getCategoryName, getEpisodeName, getLangLabel, getTimeLabel, getStatusLabel } = useLocalizedMovie();
  const repository = useMovieRepository();
  const [showTrailer, setShowTrailer] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  
  // Favorites and History
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToHistory, getHistoryItem, shouldContinue, getProgressPercent } = useWatchHistory();
  
  // Check if we have watch history for this movie
  const historyItem = slug ? getHistoryItem(slug) : undefined;
  const canContinue = slug ? shouldContinue(slug) : false;
  const progressPercent = slug ? getProgressPercent(slug) : 0;

  const { data, isLoading } = useQuery({
    queryKey: ['movie', slug],
    queryFn: () => repository.fetchMovieDetail(slug!),
    enabled: !!slug,
  });

  // TV Navigation state
  type FocusArea = 'back' | 'actions' | 'episodes';
  const [focusArea, setFocusArea] = useState<FocusArea>('actions');
  const [actionIndex, setActionIndex] = useState(0);
  const [episodeIndex, setEpisodeIndex] = useState(0);

  // Calculate action buttons available
  const actionButtons = useMemo(() => {
    const buttons: { id: string; action: () => void }[] = [];
    if (canContinue && historyItem) {
      buttons.push({ 
        id: 'continue', 
        action: () => {
          const serverIdx = historyItem.serverIndex ?? 0;
          const epIdx = data?.episodes[serverIdx]?.server_data.findIndex(e => e.slug === historyItem.episodeSlug) ?? 0;
          const resumeTime = historyItem.progress ? Math.floor(historyItem.progress) : 0;
          navigate(`/watch/${slug}?ep=${Math.max(0, epIdx)}&server=${serverIdx}&t=${resumeTime}`);
        }
      });
    }
    buttons.push({ 
      id: 'watch', 
      action: () => {
        if (data?.movie) addToHistory(data.movie);
        navigate(`/watch/${slug}`);
      }
    });
    buttons.push({ 
      id: 'favorite', 
      action: async () => {
        if (!data?.movie) return;
        const added = await toggleFavorite({
          _id: data.movie._id,
          slug: data.movie.slug,
          name: data.movie.name,
          origin_name: data.movie.origin_name,
          poster_url: data.movie.poster_url,
          thumb_url: data.movie.thumb_url,
          year: data.movie.year,
          quality: data.movie.quality,
          episode_current: data.movie.episode_current,
        });
        toast.success(added ? t('favorites.added') : t('favorites.removed'));
      }
    });
    return buttons;
  }, [canContinue, historyItem, data, slug, navigate, addToHistory, toggleFavorite, t]);

  // Episode count for navigation
  const episodeCount = data?.episodes?.[0]?.server_data?.length ?? 0;

  useRemoteNavigation({
    onBack: () => navigate('/'),
    onNavigate: (dir) => {
      if (dir === 'up') {
        if (focusArea === 'actions') setFocusArea('back');
        else if (focusArea === 'episodes') setFocusArea('actions');
      }
      if (dir === 'down') {
        if (focusArea === 'back') setFocusArea('actions');
        else if (focusArea === 'actions' && episodeCount > 0) setFocusArea('episodes');
      }
      if (dir === 'left') {
        if (focusArea === 'actions') setActionIndex(Math.max(0, actionIndex - 1));
        if (focusArea === 'episodes') setEpisodeIndex(Math.max(0, episodeIndex - 1));
      }
      if (dir === 'right') {
        if (focusArea === 'actions') setActionIndex(Math.min(actionButtons.length - 1, actionIndex + 1));
        if (focusArea === 'episodes') setEpisodeIndex(Math.min(episodeCount - 1, episodeIndex + 1));
      }
    },
    onSelect: () => {
      if (focusArea === 'back') {
        navigate('/');
      } else if (focusArea === 'actions') {
        actionButtons[actionIndex]?.action();
      } else if (focusArea === 'episodes' && data?.episodes?.[0]) {
        navigate(`/watch/${slug}?ep=${episodeIndex}&server=0`);
      }
    },
  });

  const handlePlayTrailer = useCallback(() => {
    setShowTrailer(true);
  }, []);

  const handleStopTrailer = useCallback(() => {
    setShowTrailer(false);
  }, []);

  if (isLoading || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { movie, episodes } = data;
  const cleanContent = movie.content?.replace(/<[^>]*>/g, '') || '';

  // Convert YouTube URL to embed URL
  const getEmbedUrl = (url: string) => {
    if (!url) return null;
    const videoId = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)?.[1];
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&loop=1&playlist=${videoId}`;
    }
    return url;
  };

  const embedUrl = movie.trailer_url ? getEmbedUrl(movie.trailer_url) : null;

  return (
    <div className="min-h-screen bg-background">
      {/* Background */}
      <div className="fixed inset-0 z-0">
        <img
          src={repository.getImageUrl(movie.thumb_url)}
          alt=""
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/95 to-background/80" />
      </div>

      {/* Content */}
      <div className="relative z-10 px-tv-gutter py-tv-safe">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate('/')}
            className={`detail-back-btn ${focusArea === 'back' ? 'focused' : ''}`}
          >
            <ArrowLeft className="w-6 h-6" />
            {t('detail.back')}
          </button>
          {showTrailer && (
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              {isMuted ? t('detail.unmute') : t('detail.mute')}
            </button>
          )}
        </div>

        <div className="detail-content-grid">
          {/* Engaging Poster Section */}
          <div className="detail-poster-section">
            <PosterSection
              posterUrl={repository.getImageUrl(movie.poster_url)}
              movieName={movie.name}
              trailerUrl={movie.trailer_url}
              showTrailer={showTrailer}
              onPlayTrailer={handlePlayTrailer}
              onStopTrailer={handleStopTrailer}
              embedUrl={embedUrl}
              t={t}
            />
          </div>
          <div className="flex-1 max-w-4xl">
            <h1 className="text-tv-4xl font-bold mb-2">{getMovieName(movie)}</h1>
            <p className="text-tv-xl text-muted-foreground mb-6">{getSecondaryName(movie)}</p>

            {/* Meta badges */}
            <div className="flex flex-wrap gap-3 mb-6">
              {movie.quality && (
                <span className="quality-badge text-base">{movie.quality}</span>
              )}
              {movie.lang && (
                <span className="category-badge">{getLangLabel(movie.lang)}</span>
              )}
              <button 
                onClick={() => navigate(`/search?year=${movie.year}`)}
                className="category-badge flex items-center gap-1 hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer"
              >
                <Calendar className="w-4 h-4" /> {movie.year}
              </button>
              {movie.time && (
                <span className="category-badge flex items-center gap-1">
                  <Clock className="w-4 h-4" /> {getTimeLabel(movie.time)}
                </span>
              )}
              {movie.tmdb?.vote_average && movie.tmdb.vote_average > 0 && (
                <span className="category-badge flex items-center gap-1 bg-yellow-500/20 text-yellow-400">
                  <Star className="w-4 h-4" /> {movie.tmdb.vote_average.toFixed(1)}/10
                </span>
              )}
              {movie.episode_current && (
                <span className="category-badge flex items-center gap-1">
                  <Film className="w-4 h-4" /> {movie.episode_current}
                  {movie.episode_total && ` / ${movie.episode_total}`}
                </span>
              )}
              {movie.status && (
                <span className={`category-badge ${movie.status === 'completed' ? 'bg-green-500/20 text-green-400' : ''}`}>
                  {getStatusLabel(movie.status)}
                </span>
              )}
            </div>

            {/* Categories */}
            {movie.category && movie.category.length > 0 && (
              <div className="flex items-start gap-2 mb-4">
                <Tag className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div className="flex flex-wrap gap-2">
                  {movie.category.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => navigate(`/category/${cat.slug}`)}
                      className="category-badge hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      {getCategoryName(cat)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Countries */}
            {movie.country && movie.country.length > 0 && (
              <div className="flex items-start gap-2 mb-4">
                <Globe className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div className="flex flex-wrap gap-2">
                  {movie.country.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => navigate(`/country/${c.slug}`)}
                      className="category-badge hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      {getCategoryName(c)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Directors */}
            {movie.director && movie.director.length > 0 && movie.director[0] && (
              <div className="flex items-start gap-2 mb-4">
                <Video className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div className="flex flex-wrap gap-1">
                  <span className="text-muted-foreground">{t('detail.director')}: </span>
                  <span>{movie.director.filter(Boolean).join(', ')}</span>
                </div>
              </div>
            )}

            {/* Actors */}
            {movie.actor && movie.actor.length > 0 && movie.actor[0] && (
              <div className="flex items-start gap-2 mb-6">
                <Users className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div className="flex flex-wrap gap-1">
                  <span className="text-muted-foreground">{t('detail.actors')}: </span>
                  <span>
                    {movie.actor.filter(Boolean).slice(0, 10).join(', ')}
                    {movie.actor.filter(Boolean).length > 10 && '...'}
                  </span>
                </div>
              </div>
            )}

            {/* Description - Collapsible */}
            {cleanContent && (
              <ExpandableDescription content={cleanContent} title={t('detail.content')} t={t} />
            )}

            {/* Watch & Favorite Buttons */}
            <div className="flex flex-wrap gap-4 mb-8">
              {/* Continue Watching Button - only shows if we have progress */}
              {canContinue && historyItem && (
                <button
                  onClick={() => actionButtons.find(b => b.id === 'continue')?.action()}
                  className={`btn-tv-primary flex items-center gap-3 text-xl px-10 py-5 relative overflow-hidden
                             ${focusArea === 'actions' && actionIndex === 0 ? 'ring-4 ring-primary scale-105' : ''}`}
                >
                  {/* Progress bar background */}
                  <div 
                    className="absolute inset-0 bg-foreground/20" 
                    style={{ width: `${progressPercent}%` }}
                  />
                  <div className="relative flex items-center gap-3">
                    <RotateCcw className="w-7 h-7" />
                    <div className="flex flex-col items-start">
                      <span>{t('detail.continue')}</span>
                      <span className="text-sm opacity-80">
                        {historyItem.episodeName && `${historyItem.episodeName} • `}
                        {Math.round(progressPercent)}%
                      </span>
                    </div>
                  </div>
                </button>
              )}
              
              {/* Watch from start button */}
              <button
                onClick={() => actionButtons.find(b => b.id === 'watch')?.action()}
                className={`flex items-center gap-3 text-xl px-10 py-5 rounded-xl transition-all
                           ${canContinue 
                             ? 'bg-secondary hover:bg-secondary/80' 
                             : 'btn-tv-primary'}
                           ${focusArea === 'actions' && actionIndex === (canContinue ? 1 : 0) ? 'ring-4 ring-primary scale-105' : ''}`}
              >
                <Play className="w-7 h-7" fill="currentColor" />
                {canContinue ? t('detail.watchFromStart') : t('detail.watchNow')}
              </button>
              
              {/* Favorite button */}
              <button
                onClick={() => actionButtons.find(b => b.id === 'favorite')?.action()}
                className={`flex items-center gap-3 text-xl px-6 py-5 rounded-xl border-2 transition-all
                           ${isFavorite(movie.slug) 
                             ? 'bg-destructive/20 border-destructive text-destructive hover:bg-destructive/30' 
                             : 'bg-secondary border-transparent hover:border-primary hover:text-primary'}
                           ${focusArea === 'actions' && actionIndex === (canContinue ? 2 : 1) ? 'ring-4 ring-primary scale-105' : ''}`}
              >
                <Heart 
                  className="w-7 h-7" 
                  fill={isFavorite(movie.slug) ? 'currentColor' : 'none'} 
                />
                {isFavorite(movie.slug) ? t('favorites.inList') : t('favorites.add')}
              </button>
            </div>

            {/* Episodes */}
            {episodes.length > 0 && (
              <div className={focusArea === 'episodes' ? 'ring-2 ring-primary/30 rounded-lg p-2 -m-2' : ''}>
                <h3 className="text-tv-lg font-semibold mb-4">
                  {t('detail.episodeList')} ({episodes[0].server_data.length} {t('detail.episodes')})
                </h3>
                {episodes.map((server, serverIdx) => (
                  <div key={serverIdx} className="mb-4">
                    {episodes.length > 1 && (
                      <p className="text-sm text-muted-foreground mb-2">
                        {getLangLabel(server.server_name)}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {server.server_data.map((ep, idx) => (
                        <button
                          key={ep.slug}
                          onClick={() => navigate(`/watch/${slug}?ep=${idx}&server=${serverIdx}`)}
                          className={`px-4 py-2 rounded-lg transition-colors
                                     focus:outline-none focus:ring-2 focus:ring-primary
                                     ${focusArea === 'episodes' && serverIdx === 0 && idx === episodeIndex 
                                       ? 'bg-primary text-primary-foreground ring-2 ring-primary scale-110' 
                                       : 'bg-secondary hover:bg-primary hover:text-primary-foreground'}`}
                        >
                          {getEpisodeName(ep.name)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
