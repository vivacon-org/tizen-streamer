import { memo, useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Movie } from '@/domain/entities';
import { movieRepository } from '@/infrastructure/api';
import { Play, Info, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { config } from '@/config';
import { useLocalizedMovie, useWatchHistory } from '@/presentation/hooks';

export interface HeroSectionProps {
  movie: Movie | null;
  trailerUrl?: string;
  autoPlayTrailer?: boolean;
  muted?: boolean;
}

export const HeroSection = memo(function HeroSection({ 
  movie, 
  trailerUrl,
  autoPlayTrailer = false,
  muted = true,
}: HeroSectionProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { getMovieName, getSecondaryName, getCategoryName } = useLocalizedMovie();
  const { getHistoryItem, shouldContinue, getProgressPercent } = useWatchHistory();
  const [showTrailer, setShowTrailer] = useState(false);
  const [isMuted, setIsMuted] = useState(muted);
  const focusTimerRef = useRef<NodeJS.Timeout | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  // Check watch history for this movie
  const historyItem = movie?.slug ? getHistoryItem(movie.slug) : undefined;
  const canContinue = movie?.slug ? shouldContinue(movie.slug) : false;
  const progressPercent = movie?.slug ? getProgressPercent(movie.slug) : 0;
  
  // Auto-play trailer after delay when focused
  useEffect(() => {
    if (autoPlayTrailer && trailerUrl && movie) {
      // Clear any existing timer
      if (focusTimerRef.current) {
        clearTimeout(focusTimerRef.current);
      }
      
      focusTimerRef.current = setTimeout(() => {
        setShowTrailer(true);
      }, config.ui.autoPlayTrailerDelay);
      
      return () => {
        if (focusTimerRef.current) {
          clearTimeout(focusTimerRef.current);
        }
      };
    } else {
      setShowTrailer(false);
    }
  }, [autoPlayTrailer, trailerUrl, movie?._id]);

  // Reset trailer when movie changes
  useEffect(() => {
    setShowTrailer(false);
  }, [movie?._id]);
  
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

  // Convert YouTube URL to embed URL
  const getEmbedUrl = (url: string) => {
    if (!url) return null;
    const videoId = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)?.[1];
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&loop=1&playlist=${videoId}`;
    }
    return url;
  };

  const embedUrl = trailerUrl ? getEmbedUrl(trailerUrl) : null;

  // Handle continue watching - navigate with resume timestamp
  const handleContinue = () => {
    if (!historyItem) return;
    const epIdx = historyItem.serverIndex !== undefined ? historyItem.serverIndex : 0;
    // Pass resume time as query param
    const resumeTime = historyItem.progress ? Math.floor(historyItem.progress) : 0;
    navigate(`/watch/${movie.slug}?ep=0&server=${epIdx}&t=${resumeTime}`);
  };

  return (
    <div className="hero-container">
      {/* Background - Image or Trailer */}
      <div className="hero-bg">
        {showTrailer && embedUrl ? (
          <iframe
            ref={iframeRef}
            src={embedUrl}
            className="hero-trailer"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <img
            src={optimizedUrl}
            alt=""
            className="hero-bg-image"
            loading="eager"
            decoding="async"
          />
        )}
        <div className="hero-gradient-overlay" />
        <div className="hero-bottom-overlay" />
      </div>

      {/* Content */}
      <div className="hero-content">
        <h1 className="hero-title">{getMovieName(movie)}</h1>
        <p className="hero-subtitle">{getSecondaryName(movie)}</p>
        
        <div className="hero-meta">
          <span className="movie-quality">{movie.quality || 'HD'}</span>
          <span className="hero-year">{movie.year}</span>
          {movie.episode_current && (
            <span className="hero-episode">{movie.episode_current}</span>
          )}
          {movie.category?.slice(0, 3).map(cat => (
            <span key={cat.id} className="hero-category">{getCategoryName(cat)}</span>
          ))}
        </div>

        <div className="hero-actions">
          {/* Continue Watching Button - shows if movie has progress */}
          {canContinue && historyItem && (
            <button
              className="btn-hero-primary relative overflow-hidden"
              onClick={handleContinue}
            >
              {/* Progress bar background */}
              <div 
                className="absolute inset-0 bg-white/20" 
                style={{ width: `${progressPercent}%` }}
              />
              <div className="relative flex items-center gap-2">
                <RotateCcw className="w-6 h-6" />
                <div className="flex flex-col items-start leading-tight">
                  <span>{t('detail.continue')}</span>
                  <span className="text-xs opacity-80">
                    {historyItem.episodeName && `${historyItem.episodeName} • `}
                    {Math.round(progressPercent)}%
                  </span>
                </div>
              </div>
            </button>
          )}
          
          <button
            className={canContinue ? "btn-hero-secondary" : "btn-hero-primary"}
            onClick={() => navigate(`/watch/${movie.slug}`)}
          >
            <Play className="w-6 h-6" fill="currentColor" />
            {canContinue ? t('detail.watchFromStart') : t('detail.watchNow')}
          </button>
          <button
            className="btn-hero-secondary"
            onClick={() => navigate(`/movie/${movie.slug}`)}
          >
            <Info className="w-6 h-6" />
            {t('nav.explore')}
          </button>
          {showTrailer && (
            <button
              className="btn-hero-secondary"
              onClick={() => setIsMuted(!isMuted)}
            >
              {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
});
