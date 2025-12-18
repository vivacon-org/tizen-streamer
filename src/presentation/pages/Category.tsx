import { useParams, useNavigate } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useMovieRepository } from "@/presentation/context/ProviderContext";
import { Movie } from "@/domain/entities";
import { ArrowLeft, Play, Star, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRemoteNavigation } from "@/presentation/hooks";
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
    queryFn: async ({ pageParam = 1 }): Promise<{ items: Movie[]; nextPage: number | null }> => {
      if (!categoryInfo) return { items: [], nextPage: null };
      
      if (categoryInfo.type === 'type') {
        const result = await repository.fetchMoviesByType(categoryInfo.apiSlug, pageParam);
        const items = Array.isArray(result) ? result : [];
        return { items, nextPage: items.length >= 10 ? pageParam + 1 : null };
      }
      
      const result = await repository.fetchMoviesByCategory(categoryInfo.apiSlug, pageParam);
      const items = Array.isArray(result?.items) ? result.items : [];
      const hasMore = result?.pagination?.currentPage < result?.pagination?.totalPages;
      return { items, nextPage: hasMore ? pageParam + 1 : null };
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
    onBack: () => navigate(-1),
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
            onClick={() => navigate(-1)}
            className="text-foreground hover:bg-muted"
          >
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <h1 className="text-3xl font-bold text-foreground">{categoryInfo.title}</h1>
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
                  {/* Rainbow border container */}
                  <div className="relative p-[2px] rounded-xl overflow-hidden mb-3 group-hover:animate-none group-focus:animate-none">
                    {/* Animated rainbow border */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-300 rounded-xl overflow-hidden">
                      <div 
                        className="absolute inset-[-100%] animate-[spin_3s_linear_infinite]"
                        style={{
                          background: 'conic-gradient(from 0deg, #ff0000, #ff8000, #ffff00, #00ff00, #00ffff, #0080ff, #8000ff, #ff0080, #ff0000)',
                        }}
                      />
                    </div>
                    
                    {/* Inner content */}
                    <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-muted">
                      <img
                        src={getImageUrl(movie)}
                        alt={movie.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                      />
                    
                      {/* Gradient overlay on hover */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-all duration-500" />
                      
                      {/* Play button */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-all duration-300">
                        <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 transform scale-50 group-hover:scale-100 transition-transform duration-500">
                          <Play className="w-8 h-8 text-white ml-1" fill="white" />
                        </div>
                      </div>

                      {/* Quality Badge */}
                      {movie.quality && (
                        <div className="absolute top-3 left-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow-lg">
                          {movie.quality}
                        </div>
                      )}

                      {/* Episode Badge */}
                      {movie.episode_current && (
                        <div className="absolute top-3 right-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow-lg">
                          {movie.episode_current}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <h3 className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-violet-400 group-focus:text-violet-400 transition-colors duration-300">
                    {movie.name}
                  </h3>
                  
                  <div className="flex items-center gap-2 mt-1.5">
                    {movie.year && (
                      <span className="text-xs text-muted-foreground">{movie.year}</span>
                    )}
                    {movie.tmdb?.vote_average && movie.tmdb.vote_average > 0 && (
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-amber-400" fill="currentColor" />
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
