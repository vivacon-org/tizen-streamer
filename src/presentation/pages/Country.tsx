// Country movies page
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Globe } from 'lucide-react';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { useRemoteNavigation, useGoBack } from '@/presentation/hooks';
import { MovieCard } from '@/presentation/components/tv';
import { POPULAR_COUNTRIES } from '@/domain/repositories/IMovieRepository';

export default function Country() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const goBack = useGoBack();
  const repository = useMovieRepository();

  const { data, isLoading } = useQuery({
    queryKey: ['country', slug],
    queryFn: () => repository.fetchMoviesByCountry(slug!),
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
  });

  useRemoteNavigation({
    onBack: goBack,
  });

  const countryName = POPULAR_COUNTRIES.find(c => c.slug === slug)?.name || slug;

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
            onClick={goBack}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-tv-3xl font-bold flex items-center gap-3">
            <Globe className="w-8 h-8" />
            Phim {countryName}
            <span className="text-muted-foreground font-normal text-lg">
              ({data?.pagination?.totalItems?.toLocaleString() ?? data?.items?.length ?? 0} phim)
            </span>
          </h1>
        </div>

        {/* Movies Grid */}
        {data?.items && data.items.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {data.items.map((movie) => (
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
