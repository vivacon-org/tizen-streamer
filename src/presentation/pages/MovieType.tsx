// Movie Type page (Phim Lẻ, Phim Bộ, etc.)
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Film, Tv } from 'lucide-react';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { useRemoteNavigation } from '@/presentation/hooks';
import { MovieCard } from '@/presentation/components/tv';

const TYPE_INFO: Record<string, { name: string; icon: React.ElementType }> = {
  'phim-le': { name: 'Phim Lẻ', icon: Film },
  'phim-bo': { name: 'Phim Bộ', icon: Tv },
  'hoathinh': { name: 'Hoạt Hình', icon: Film },
  'tv-shows': { name: 'TV Shows', icon: Tv },
};

export default function MovieType() {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const repository = useMovieRepository();

  const { data, isLoading } = useQuery({
    queryKey: ['movieType', type],
    queryFn: () => repository.fetchMoviesByType(type!),
    enabled: !!type,
    staleTime: 5 * 60 * 1000,
  });

  useRemoteNavigation({
    onBack: () => navigate(-1),
  });

  const typeInfo = TYPE_INFO[type || ''] || { name: type, icon: Film };
  const Icon = typeInfo.icon;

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
        <div className="flex items-center gap-4 mb-10">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-tv-3xl font-bold flex items-center gap-3">
            <Icon className="w-8 h-8" />
            {typeInfo.name}
          </h1>
        </div>

        {/* Movies Grid */}
        {data && data.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {data.map((movie) => (
              <MovieCard
                key={movie._id}
                movie={movie}
                onClick={() => navigate(`/movie/${movie.slug}`)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-tv-lg">Không tìm thấy phim</p>
          </div>
        )}
      </div>
    </div>
  );
}
