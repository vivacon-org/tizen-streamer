// Enhanced Movie Detail Page with engaging poster/trailer area
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useState, useEffect, useRef, useCallback, memo } from 'react';
import { useTranslation } from 'react-i18next';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { 
  Play, ArrowLeft, Star, Clock, Calendar, Users, 
  Video, Globe, Tag, Film, Volume2, VolumeX, X
} from 'lucide-react';
import { useRemoteNavigation, useLocalizedMovie } from '@/presentation/hooks';
import { config } from '@/config';

// Engaging Poster Component with countdown and hover effects
const PosterSection = memo(function PosterSection({
  posterUrl,
  movieName,
  trailerUrl,
  showTrailer,
  onPlayTrailer,
  onStopTrailer,
  embedUrl,
  countdown,
  t,
}: {
  posterUrl: string;
  movieName: string;
  trailerUrl?: string;
  showTrailer: boolean;
  onPlayTrailer: () => void;
  onStopTrailer: () => void;
  embedUrl: string | null;
  countdown: number;
  t: (key: string, options?: Record<string, unknown>) => string;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const hasTrailer = !!trailerUrl;
  const showCountdown = hasTrailer && countdown > 0 && countdown < config.ui.autoPlayTrailerDelay;
  const progress = showCountdown ? ((config.ui.autoPlayTrailerDelay - countdown) / config.ui.autoPlayTrailerDelay) * 100 : 0;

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
                <div className="relative">
                  {/* Pulsing ring */}
                  <div className="absolute inset-0 rounded-full bg-primary/30 animate-ping" 
                       style={{ animationDuration: '1.5s' }} />
                  {/* Play button */}
                  <div className="relative w-20 h-20 rounded-full bg-primary/90 flex items-center justify-center
                                  transform hover:scale-110 transition-transform shadow-2xl">
                    <Play className="w-10 h-10 text-white ml-1" fill="currentColor" />
                  </div>
                </div>
              </div>
            )}

            {/* Countdown Timer Ring */}
            {showCountdown && !isHovered && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-24 h-24">
                  {/* Background ring */}
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="48"
                      cy="48"
                      r="44"
                      fill="none"
                      stroke="rgba(255,255,255,0.2)"
                      strokeWidth="4"
                    />
                    {/* Progress ring */}
                    <circle
                      cx="48"
                      cy="48"
                      r="44"
                      fill="none"
                      stroke="hsl(0 85% 50%)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 44}`}
                      strokeDashoffset={`${2 * Math.PI * 44 * (1 - progress / 100)}`}
                      className="transition-all duration-100"
                    />
                  </svg>
                  {/* Center content */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Play className="w-6 h-6 text-white mb-1" fill="currentColor" />
                    <span className="text-xs text-white/80">Trailer</span>
                  </div>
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
                  {showCountdown 
                    ? t('detail.trailerIn', { seconds: Math.ceil(countdown / 1000) })
                    : t('detail.watchTrailer')
                  }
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

export default function MovieDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { getMovieName, getSecondaryName, getCategoryName, getEpisodeName, getLangLabel, getTimeLabel, getStatusLabel } = useLocalizedMovie();
  const repository = useMovieRepository();
  const [showTrailer, setShowTrailer] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [countdown, setCountdown] = useState(config.ui.autoPlayTrailerDelay);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['movie', slug],
    queryFn: () => repository.fetchMovieDetail(slug!),
    enabled: !!slug,
  });

  // Countdown timer for trailer auto-play
  useEffect(() => {
    if (data?.movie?.trailer_url && !showTrailer) {
      setCountdown(config.ui.autoPlayTrailerDelay);
      
      // Update countdown every 100ms
      countdownRef.current = setInterval(() => {
        setCountdown(prev => Math.max(0, prev - 100));
      }, 100);
      
      // Auto-play after delay
      timerRef.current = setTimeout(() => {
        setShowTrailer(true);
      }, config.ui.autoPlayTrailerDelay);
      
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        if (countdownRef.current) clearInterval(countdownRef.current);
      };
    }
  }, [data?.movie?.trailer_url, data?.movie?._id]);

  // Stop countdown when trailer plays
  useEffect(() => {
    if (showTrailer && countdownRef.current) {
      clearInterval(countdownRef.current);
    }
  }, [showTrailer]);

  useRemoteNavigation({
    onBack: () => navigate('/'),
  });

  const handlePlayTrailer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
    setShowTrailer(true);
  }, []);

  const handleStopTrailer = useCallback(() => {
    setShowTrailer(false);
    setCountdown(config.ui.autoPlayTrailerDelay);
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
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
            {t('detail.back')}
          </button>
          {showTrailer && (
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              {isMuted ? t('detail.unmute') : t('detail.mute')}
            </button>
          )}
        </div>

        <div className="flex gap-12">
          {/* Engaging Poster Section */}
          <PosterSection
            posterUrl={repository.getImageUrl(movie.poster_url)}
            movieName={movie.name}
            trailerUrl={movie.trailer_url}
            showTrailer={showTrailer}
            onPlayTrailer={handlePlayTrailer}
            onStopTrailer={handleStopTrailer}
            embedUrl={embedUrl}
            countdown={countdown}
            t={t}
          />

          {/* Info */}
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
              <span className="category-badge flex items-center gap-1">
                <Calendar className="w-4 h-4" /> {movie.year}
              </span>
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
                <div>
                  <span className="text-muted-foreground">{t('detail.director')}: </span>
                  <span>{movie.director.filter(Boolean).join(', ')}</span>
                </div>
              </div>
            )}

            {/* Actors */}
            {movie.actor && movie.actor.length > 0 && movie.actor[0] && (
              <div className="flex items-start gap-2 mb-6">
                <Users className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div>
                  <span className="text-muted-foreground">{t('detail.actors')}: </span>
                  <span className="line-clamp-2">{movie.actor.filter(Boolean).join(', ')}</span>
                </div>
              </div>
            )}

            {/* Description */}
            {cleanContent && (
              <div className="mb-8">
                <h3 className="text-tv-lg font-semibold mb-3">{t('detail.content')}</h3>
                <p className="text-tv-base text-muted-foreground leading-relaxed">
                  {cleanContent}
                </p>
              </div>
            )}

            {/* Watch Button - More prominent */}
            <div className="flex gap-4 mb-8">
              <button
                onClick={() => navigate(`/watch/${slug}`)}
                className="btn-tv-primary flex items-center gap-3 text-xl px-10 py-5"
              >
                <Play className="w-7 h-7" fill="currentColor" />
                {t('detail.watchNow')}
              </button>
            </div>

            {/* Episodes */}
            {episodes.length > 0 && (
              <div>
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
                          className="px-4 py-2 rounded-lg bg-secondary hover:bg-primary 
                                     hover:text-primary-foreground transition-colors
                                     focus:outline-none focus:ring-2 focus:ring-primary"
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
