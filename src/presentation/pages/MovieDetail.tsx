import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { movieRepository } from '@/infrastructure/api';
import { Play, ArrowLeft, Star, Clock, Calendar } from 'lucide-react';
import { useRemoteNavigation } from '@/presentation/hooks';

export default function MovieDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['movie', slug],
    queryFn: () => movieRepository.fetchMovieDetail(slug!),
    enabled: !!slug,
  });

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

  return (
    <div className="min-h-screen bg-background">
      {/* Background */}
      <div className="fixed inset-0 z-0">
        <img
          src={movieRepository.getImageUrl(movie.thumb_url)}
          alt={movie.name}
          className="w-full h-full object-cover opacity-30 blur-xl"
        />
        <div className="absolute inset-0 bg-background/80" />
      </div>

      {/* Content */}
      <div className="relative z-10 px-tv-gutter py-tv-safe">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Quay lại
        </button>

        <div className="flex gap-12">
          {/* Poster */}
          <div className="flex-shrink-0">
            <img
              src={movieRepository.getImageUrl(movie.poster_url)}
              alt={movie.name}
              className="w-[300px] h-[450px] object-cover rounded-xl shadow-card"
            />
          </div>

          {/* Info */}
          <div className="flex-1 max-w-3xl">
            <h1 className="text-tv-4xl font-bold mb-2">{movie.name}</h1>
            <p className="text-tv-xl text-muted-foreground mb-6">{movie.origin_name}</p>

            {/* Meta */}
            <div className="flex flex-wrap gap-4 mb-6">
              <span className="quality-badge text-base">{movie.quality}</span>
              <span className="category-badge flex items-center gap-1">
                <Calendar className="w-4 h-4" /> {movie.year}
              </span>
              {movie.time && (
                <span className="category-badge flex items-center gap-1">
                  <Clock className="w-4 h-4" /> {movie.time}
                </span>
              )}
              {movie.tmdb?.vote_average && movie.tmdb.vote_average > 0 && (
                <span className="category-badge flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500" /> {movie.tmdb.vote_average.toFixed(1)}
                </span>
              )}
            </div>

            {/* Categories */}
            <div className="flex flex-wrap gap-2 mb-6">
              {movie.category?.map((cat) => (
                <span key={cat.id} className="category-badge">{cat.name}</span>
              ))}
            </div>

            {/* Description */}
            <p className="text-tv-base text-muted-foreground mb-8 line-clamp-4">
              {movie.content}
            </p>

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
            {episodes.length > 0 && episodes[0].server_data.length > 1 && (
              <div>
                <h3 className="text-tv-lg font-semibold mb-4">Danh sách tập</h3>
                <div className="flex flex-wrap gap-2">
                  {episodes[0].server_data.map((ep, idx) => (
                    <button
                      key={ep.slug}
                      onClick={() => navigate(`/watch/${slug}?ep=${idx}`)}
                      className="px-4 py-2 rounded-lg bg-secondary hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      {ep.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
