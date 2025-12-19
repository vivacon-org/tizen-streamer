import { useParams, useNavigate } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useMovieRepository } from "@/presentation/context/ProviderContext";
import { Movie } from "@/domain/entities";
import { ArrowLeft, Play, Star, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRemoteNavigation, useGoBack } from "@/presentation/hooks";
import { useEffect, useRef, useCallback } from "react";

const categoryMap: Record<string, { title: string; type: 'type' | 'category'; apiSlug: string }> = {
  'phim-le': { title: 'Phim Lẻ', type: 'type', apiSlug: 'phim-le' },
  'phim-bo': { title: 'Phim Bộ', type: 'type', apiSlug: 'phim-bo' },
  'hoat-hinh': { title: 'Hoạt Hình', type: 'type', apiSlug: 'hoat-hinh' },
  'tv-shows': { title: 'TV Shows', type: 'type', apiSlug: 'tv-shows' },
  'hanh-dong': { title: 'Hành Động', type: 'category', apiSlug: 'hanh-dong' },
  'kinh-di': { title: 'Kinh Dị', type: 'category', apiSlug: 'kinh-di' },
  'tinh-cam': { title: 'Tình Cảm', type: 'category', apiSlug: 'tinh-cam' },
  'hai-huoc': { title: 'Hài Hước', type: 'category', apiSlug: 'hai-huoc' },
  'khoa-hoc': { title: 'Khoa Học', type: 'category', apiSlug: 'khoa-hoc' },
  'vien-tuong': { title: 'Viễn Tưởng', type: 'category', apiSlug: 'vien-tuong' },
  'tam-ly': { title: 'Tâm Lý', type: 'category', apiSlug: 'tam-ly' },
  'co-trang': { title: 'Cổ Trang', type: 'category', apiSlug: 'co-trang' },
  'chien-tranh': { title: 'Chiến Tranh', type: 'category', apiSlug: 'chien-tranh' },
  'phieu-luu': { title: 'Phiêu Lưu', type: 'category', apiSlug: 'phieu-luu' },
  'am-nhac': { title: 'Âm Nhạc', type: 'category', apiSlug: 'am-nhac' },
  'gia-dinh': { title: 'Gia Đình', type: 'category', apiSlug: 'gia-dinh' },
  'the-thao': { title: 'Thể Thao', type: 'category', apiSlug: 'the-thao' },
  'vo-thuat': { title: 'Võ Thuật', type: 'category', apiSlug: 'vo-thuat' },
  'bi-an': { title: 'Bí Ẩn', type: 'category', apiSlug: 'bi-an' },
  'hinh-su': { title: 'Hình Sự', type: 'category', apiSlug: 'hinh-su' },
  'than-thoai': { title: 'Thần Thoại', type: 'category', apiSlug: 'than-thoai' },
  'chinh-kich': { title: 'Chính Kịch', type: 'category', apiSlug: 'chinh-kich' },
  'kinh-dien': { title: 'Kinh Điển', type: 'category', apiSlug: 'kinh-dien' },
};

const Category = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const goBack = useGoBack();
  const repository = useMovieRepository();
  const loadMoreRef = useRef<HTMLDivElement>(null);
  
  const categoryInfo = slug ? categoryMap[slug] : null;
  
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['category', slug],
    queryFn: async ({ pageParam = 1 }): Promise<{ items: Movie[]; nextPage: number | null; totalItems?: number }> => {
      if (!categoryInfo) return { items: [], nextPage: null };
      
      if (categoryInfo.type === 'type') {
        const result = await repository.fetchMoviesByType(categoryInfo.apiSlug, pageParam);
        const items = Array.isArray(result) ? result : [];
        return { items, nextPage: items.length >= 10 ? pageParam + 1 : null };
      }
      
      const result = await repository.fetchMoviesByCategory(categoryInfo.apiSlug, pageParam);
      const items = Array.isArray(result?.items) ? result.items : [];
      const pagination = result?.pagination;
      const hasMore = pagination && pagination.currentPage < pagination.totalPages;
      return { items, nextPage: hasMore ? pageParam + 1 : null, totalItems: pagination?.totalItems };
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 1,
    enabled: !!categoryInfo,
  });

  const movies = data?.pages.flatMap(page => page.items) ?? [];

  // Infinite scroll observer
  const handleObserver = useCallback((entries: IntersectionObserverEntry[]) => {
    const [target] = entries;
    if (target.isIntersecting && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  useEffect(() => {
    const element = loadMoreRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(handleObserver, {
      threshold: 0.1,
      rootMargin: '100px',
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [handleObserver]);

  useRemoteNavigation({
    onBack: goBack,
  });

  const getImageUrl = (movie: Movie) => {
    return repository.getImageUrl(movie.poster_url) || repository.getImageUrl(movie.thumb_url);
  };

  if (!categoryInfo) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Danh mục không tồn tại</h1>
          <Button onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Về trang chủ
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-background via-background/80 to-transparent">
        <div className="flex items-center gap-6 px-8 py-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={goBack}
            className="text-foreground hover:bg-muted"
          >
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <h1 className="text-3xl font-bold text-foreground">{categoryInfo.title}</h1>
          <span className="text-muted-foreground ml-2">
            ({data?.pages[0]?.totalItems?.toLocaleString() ?? movies.length} phim)
          </span>
        </div>
      </header>

      {/* Content */}
      <main className="pt-24 px-8 pb-12">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Không thể tải phim. Vui lòng thử lại.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {movies.map((movie) => (
                <div
                  key={movie._id}
                  className="group cursor-pointer focus:outline-none"
                  tabIndex={0}
                  onClick={() => navigate(`/movie/${movie.slug}`)}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/movie/${movie.slug}`)}
                >
                  <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-muted mb-2 ring-2 ring-transparent group-hover:ring-violet-500 group-focus:ring-violet-500 transition-all duration-200 group-hover:scale-105 group-focus:scale-105">
                    <img
                      src={getImageUrl(movie)}
                      alt={movie.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    
                    {/* Simple overlay */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                      <Play className="w-12 h-12 text-white" fill="white" />
                    </div>

                    {/* Quality Badge */}
                    {movie.quality && (
                      <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded">
                        {movie.quality}
                      </div>
                    )}

                    {/* Episode Badge */}
                    {movie.episode_current && (
                      <div className="absolute top-2 right-2 bg-accent text-accent-foreground text-xs font-bold px-2 py-0.5 rounded">
                        {movie.episode_current}
                      </div>
                    )}
                  </div>
                  
                  <h3 className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary group-focus:text-primary transition-colors">
                    {movie.name}
                  </h3>
                  
                  <div className="flex items-center gap-2 mt-1">
                    {movie.year && (
                      <span className="text-xs text-muted-foreground">{movie.year}</span>
                    )}
                    {movie.tmdb?.vote_average && movie.tmdb.vote_average > 0 && (
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-500" fill="currentColor" />
                        <span className="text-xs text-muted-foreground">
                          {movie.tmdb.vote_average.toFixed(1)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Load more trigger */}
            <div ref={loadMoreRef} className="flex justify-center py-8">
              {isFetchingNextPage && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Đang tải thêm...</span>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Category;
