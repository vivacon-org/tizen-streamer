// Enhanced Movie Detail Page with more information
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useState, useEffect, useRef } from 'react';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { 
  Play, ArrowLeft, Star, Clock, Calendar, Users, 
  Video, Globe, Tag, Film, Volume2, VolumeX 
} from 'lucide-react';
import { useRemoteNavigation } from '@/presentation/hooks';
import { config } from '@/config';

export default function MovieDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const repository = useMovieRepository();
  const [showTrailer, setShowTrailer] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['movie', slug],
    queryFn: () => repository.fetchMovieDetail(slug!),
    enabled: !!slug,
  });

  // Auto-play trailer after configured delay (default 10 sec)
  useEffect(() => {
    if (data?.movie?.trailer_url) {
      timerRef.current = setTimeout(() => {
        setShowTrailer(true);
      }, config.ui.autoPlayTrailerDelay);
      
      return () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
      };
    }
  }, [data?.movie?.trailer_url]);

  useRemoteNavigation({
    onBack: () => navigate(-1),
  });

  if (isLoading || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { movie, episodes } = data;

  // Parse content - remove HTML tags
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
      {/* Background - static image only */}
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
        {/* Back Button */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
            Quay lại
          </button>
          {showTrailer && (
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              {isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
            </button>
          )}
        </div>

        <div className="flex gap-12">
          {/* Poster / Trailer - plays in front */}
          <div className="flex-shrink-0">
            {showTrailer && embedUrl ? (
              <div className="w-[300px] h-[450px] rounded-xl overflow-hidden shadow-card bg-black">
                <iframe
                  src={embedUrl}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <img
                src={repository.getImageUrl(movie.poster_url)}
                alt={movie.name}
                className="w-[300px] h-[450px] object-cover rounded-xl shadow-card"
              />
            )}
            
            {/* Trailer button */}
            {movie.trailer_url && (
              <button
                onClick={() => setShowTrailer(!showTrailer)}
                className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-3 
                           rounded-lg bg-secondary hover:bg-secondary/80 transition-colors"
              >
                <Video className="w-5 h-5" />
                {showTrailer ? 'Ẩn Trailer' : 'Xem Trailer'}
              </button>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 max-w-4xl">
            <h1 className="text-tv-4xl font-bold mb-2">{movie.name}</h1>
            <p className="text-tv-xl text-muted-foreground mb-6">{movie.origin_name}</p>

            {/* Meta badges */}
            <div className="flex flex-wrap gap-3 mb-6">
              {movie.quality && (
                <span className="quality-badge text-base">{movie.quality}</span>
              )}
              {movie.lang && (
                <span className="category-badge">{movie.lang}</span>
              )}
              <span className="category-badge flex items-center gap-1">
                <Calendar className="w-4 h-4" /> {movie.year}
              </span>
              {movie.time && (
                <span className="category-badge flex items-center gap-1">
                  <Clock className="w-4 h-4" /> {movie.time}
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
                  {movie.status === 'completed' ? 'Hoàn thành' : movie.status}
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
                      {cat.name}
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
                      {c.name}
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
                  <span className="text-muted-foreground">Đạo diễn: </span>
                  <span>{movie.director.filter(Boolean).join(', ')}</span>
                </div>
              </div>
            )}

            {/* Actors */}
            {movie.actor && movie.actor.length > 0 && movie.actor[0] && (
              <div className="flex items-start gap-2 mb-6">
                <Users className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div>
                  <span className="text-muted-foreground">Diễn viên: </span>
                  <span className="line-clamp-2">{movie.actor.filter(Boolean).join(', ')}</span>
                </div>
              </div>
            )}

            {/* Description */}
            {cleanContent && (
              <div className="mb-8">
                <h3 className="text-tv-lg font-semibold mb-3">Nội dung phim</h3>
                <p className="text-tv-base text-muted-foreground leading-relaxed">
                  {cleanContent}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-4 mb-8">
              <button
                onClick={() => navigate(`/watch/${slug}`)}
                className="btn-tv-primary flex items-center gap-2"
              >
                <Play className="w-5 h-5" fill="currentColor" />
                Xem Phim
              </button>
            </div>

            {/* Episodes */}
            {episodes.length > 0 && (
              <div>
                <h3 className="text-tv-lg font-semibold mb-4">
                  Danh sách tập ({episodes[0].server_data.length} tập)
                </h3>
                {episodes.map((server, serverIdx) => (
                  <div key={serverIdx} className="mb-4">
                    {episodes.length > 1 && (
                      <p className="text-sm text-muted-foreground mb-2">
                        {server.server_name}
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
                          {ep.name}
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
