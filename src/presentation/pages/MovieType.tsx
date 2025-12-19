// Movie Type page (Phim Lẻ, Phim Bộ, etc.) with infinite scroll
import { useParams, useNavigate } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useEffect, useRef, useCallback } from 'react';
import { ArrowLeft, Film, Tv, Mic, MessageSquare } from 'lucide-react';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { useRemoteNavigation, useGoBack } from '@/presentation/hooks';
import { MovieCard } from '@/presentation/components/tv';
import { useTranslation } from 'react-i18next';

import { Sparkles } from 'lucide-react';

const TYPE_INFO: Record<string, { name: string; nameEn: string; icon: React.ElementType }> = {
  'phim-le': { name: 'Phim Lẻ', nameEn: 'Movies', icon: Film },
  'phim-bo': { name: 'Phim Bộ', nameEn: 'TV Series', icon: Tv },
  'hoathinh': { name: 'Hoạt Hình', nameEn: 'Animation', icon: Film },
  'tv-shows': { name: 'TV Shows', nameEn: 'TV Shows', icon: Tv },
  'phim-long-tieng': { name: 'Phim Lồng Tiếng', nameEn: 'Dubbed (Lồng Tiếng)', icon: Mic },
  'phim-thuyet-minh': { name: 'Phim Thuyết Minh', nameEn: 'Narrated (Thuyết Minh)', icon: MessageSquare },
  'phim-moi-cap-nhat': { name: 'Phim Mới Cập Nhật', nameEn: 'New Movies', icon: Sparkles },
};

export default function MovieType() {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const goBack = useGoBack();
  const repository = useMovieRepository();
  const { i18n } = useTranslation();
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Determine fetch function based on type
  const fetchMovies = useCallback(async ({ pageParam = 1 }) => {
    if (type === 'phim-moi-cap-nhat') {
      return repository.fetchNewMovies(pageParam);
    } else if (type === 'phim-long-tieng') {
      return repository.fetchDubbedMovies(pageParam);
    } else if (type === 'phim-thuyet-minh') {
      return repository.fetchNarratedMovies(pageParam);
    } else {
      // For other types, use the existing method (returns array, not paginated)
      const items = await repository.fetchMoviesByType(type!, pageParam);
      return { 
        items, 
        pagination: { 
          currentPage: pageParam, 
          totalPages: pageParam + 1, // Assume more pages exist
          totalItems: items.length,
          totalItemsPerPage: items.length
        } 
      };
    }
  }, [repository, type]);

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['movieType', type],
    queryFn: fetchMovies,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.pagination.currentPage < lastPage.pagination.totalPages) {
        return lastPage.pagination.currentPage + 1;
      }
      return undefined;
    },
    enabled: !!type,
    staleTime: 5 * 60 * 1000,
  });

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  useRemoteNavigation({
    onBack: goBack,
  });

  const typeInfo = TYPE_INFO[type || ''] || { name: type, nameEn: type, icon: Film };
  const Icon = typeInfo.icon;
  const isEnglish = i18n.language.startsWith('en');
  const displayName = isEnglish ? typeInfo.nameEn : typeInfo.name;

  // Flatten all pages into a single array
  const movies = data?.pages.flatMap(page => page.items) || [];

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
            <Icon className="w-8 h-8" />
            {displayName}
          </h1>
        </div>

        {/* Movies Grid */}
        {movies.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {movies.map((movie) => (
                <MovieCard
                  key={movie._id}
                  movie={movie}
                  onClick={() => navigate(`/movie/${movie.slug}`)}
                />
              ))}
            </div>
            
            {/* Load More Trigger */}
            <div ref={loadMoreRef} className="py-8 flex justify-center">
              {isFetchingNextPage && (
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              )}
              {!hasNextPage && movies.length > 0 && (
                <p className="text-muted-foreground">Đã hiển thị tất cả phim</p>
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-tv-lg">Không tìm thấy phim</p>
          </div>
        )}
      </div>
    </div>
  );
}
