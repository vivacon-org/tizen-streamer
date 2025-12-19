// Movie Type page (Phim Lẻ, Phim Bộ, etc.) with infinite scroll, sorting & search
import { useParams, useNavigate } from 'react-router-dom';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import { ArrowLeft, Film, Tv, Mic, MessageSquare, Sparkles, Search, SortAsc, Star, Clock, X, Loader2, Play, Info, Heart } from 'lucide-react';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { useRemoteNavigation, useGoBack, useLocalizedMovie } from '@/presentation/hooks';
import { useTranslation } from 'react-i18next';
import { Movie } from '@/domain/entities';
import { movieRepository } from '@/infrastructure/api';
import { VoiceSearchButton } from '@/presentation/components/VoiceSearchButton';

const TYPE_INFO: Record<string, { name: string; nameEn: string; icon: React.ElementType }> = {
  'phim-le': { name: 'Phim Lẻ', nameEn: 'Movies', icon: Film },
  'phim-bo': { name: 'Phim Bộ', nameEn: 'TV Series', icon: Tv },
  'hoathinh': { name: 'Hoạt Hình', nameEn: 'Animation', icon: Film },
  'tv-shows': { name: 'TV Shows', nameEn: 'TV Shows', icon: Tv },
  'phim-long-tieng': { name: 'Phim Lồng Tiếng', nameEn: 'Dubbed (Lồng Tiếng)', icon: Mic },
  'phim-thuyet-minh': { name: 'Phim Thuyết Minh', nameEn: 'Narrated (Thuyết Minh)', icon: MessageSquare },
  'phim-moi-cap-nhat': { name: 'Phim Mới Cập Nhật', nameEn: 'New Movies', icon: Sparkles },
};

type SortOption = 'default' | 'year-desc' | 'year-asc' | 'rating-desc' | 'name-asc';

// Enhanced Movie Card with hover popup like rophim.li
function CategoryMovieCard({ movie, onClick }: { movie: Movie; onClick: () => void }) {
  const { getMovieName, getSecondaryName } = useLocalizedMovie();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const posterUrl = movie.poster_url || movie.thumb_url;
  const optimizedPosterUrl = movieRepository.getImageUrl(posterUrl);
  
  // Use thumb_url as horizontal poster for hover card
  const horizontalPoster = movie.thumb_url || movie.poster_url;
  const horizontalPosterUrl = movieRepository.getImageUrl(horizontalPoster);
  
  const rating = movie.tmdb?.vote_average;

  const handleMouseEnter = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(true);
    }, 400);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    setIsHovered(false);
  };

  return (
    <div
      className="group relative rounded-xl overflow-visible cursor-pointer
                 transition-all duration-200 hover:scale-105 hover:z-20
                 focus:outline-none focus:ring-2 focus:ring-primary"
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      role="button"
      aria-label={getMovieName(movie)}
    >
      {/* Card Image */}
      <div className="aspect-[2/3] relative rounded-xl overflow-hidden bg-card shadow-lg">
        <img
          src={optimizedPosterUrl}
          alt=""
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/placeholder.svg';
          }}
        />
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
        
        {/* Quality & Episode badges */}
        <div className="absolute top-2 left-2 right-2 flex justify-between items-start">
          {movie.quality && (
            <span className="px-2 py-1 text-xs font-bold rounded bg-primary text-primary-foreground">
              {movie.quality}
            </span>
          )}
          {movie.episode_current && (
            <span className="px-2 py-1 text-xs font-bold rounded bg-accent text-accent-foreground">
              {movie.episode_current}
            </span>
          )}
        </div>

        {/* Movie Info - always visible at bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="text-sm font-semibold text-white line-clamp-2 mb-1">
            {getMovieName(movie)}
          </h3>
          <div className="flex items-center gap-2 text-xs text-white/70">
            {movie.year && <span>{movie.year}</span>}
            {rating && rating > 0 && (
              <span className="flex items-center gap-1 text-yellow-400">
                <Star className="w-3 h-3" fill="currentColor" />
                {rating.toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Hover Popup Card */}
      {isHovered && (
        <div 
          className="absolute left-1/2 -translate-x-1/2 top-full mt-2 z-50 animate-fade-in"
          style={{ width: '340px' }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-card rounded-xl overflow-hidden shadow-2xl border border-border/50">
            {/* Horizontal Poster */}
            <div className="relative aspect-video w-full">
              <img
                src={horizontalPosterUrl}
                alt=""
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
              
              {/* Title on image */}
              <div className="absolute bottom-3 left-4 right-4">
                <h3 className="text-base font-bold text-white line-clamp-1 drop-shadow-lg">
                  {getMovieName(movie)}
                </h3>
                <p className="text-sm text-white/70 line-clamp-1">
                  {getSecondaryName(movie)}
                </p>
              </div>
            </div>

            {/* Content */}
            <div className="p-3 space-y-2.5">
              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/movie/${movie.slug}`);
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 
                             bg-primary text-primary-foreground rounded-lg font-medium text-sm
                             hover:bg-primary/90 transition-colors"
                >
                  <Play className="w-4 h-4" fill="currentColor" />
                  {t('detail.watchNow', 'Xem ngay')}
                </button>
                <button
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 rounded-lg bg-secondary text-secondary-foreground
                             hover:bg-secondary/80 transition-colors"
                  title={t('favorites.add', 'Thích')}
                >
                  <Heart className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/movie/${movie.slug}`);
                  }}
                  className="p-2 rounded-lg bg-secondary text-secondary-foreground
                             hover:bg-secondary/80 transition-colors"
                  title={t('detail.info', 'Chi tiết')}
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>

              {/* Metadata */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {rating && rating > 0 && (
                  <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-400 font-medium">
                    <Star className="w-3 h-3" fill="currentColor" />
                    {rating.toFixed(1)}
                  </span>
                )}
                {movie.quality && (
                  <span className="px-1.5 py-0.5 rounded bg-accent text-accent-foreground font-bold">
                    {movie.quality}
                  </span>
                )}
                {movie.year && (
                  <span className="text-muted-foreground">{movie.year}</span>
                )}
                {movie.episode_current && (
                  <span className="text-primary font-medium">{movie.episode_current}</span>
                )}
              </div>

              {/* Categories */}
              {movie.category && movie.category.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {movie.category.slice(0, 4).map((cat) => (
                    <span
                      key={cat.id || cat.slug}
                      className="px-1.5 py-0.5 text-xs rounded-full bg-secondary text-muted-foreground"
                    >
                      {cat.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MovieType() {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const goBack = useGoBack();
  const repository = useMovieRepository();
  const { t, i18n } = useTranslation();
  const loadMoreRef = useRef<HTMLDivElement>(null);
  
  // Search and sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [showFilters, setShowFilters] = useState(false);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Determine fetch function based on type
  const fetchMovies = useCallback(async ({ pageParam = 1 }) => {
    if (type === 'phim-moi-cap-nhat') {
      return repository.fetchNewMovies(pageParam);
    } else if (type === 'phim-long-tieng') {
      return repository.fetchDubbedMovies(pageParam);
    } else if (type === 'phim-thuyet-minh') {
      return repository.fetchNarratedMovies(pageParam);
    } else {
      const items = await repository.fetchMoviesByType(type!, pageParam);
      return { 
        items, 
        pagination: { 
          currentPage: pageParam, 
          totalPages: pageParam + 1,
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

  // Flatten all pages into a single array
  const allMovies = data?.pages.flatMap(page => page.items) || [];

  // API Search query - only runs when there's a search term
  const { 
    data: searchData, 
    isLoading: isSearching,
    isFetching: isSearchFetching 
  } = useQuery({
    queryKey: ['searchInCategory', debouncedSearch],
    queryFn: () => repository.searchMovies(debouncedSearch),
    enabled: debouncedSearch.length >= 2,
    staleTime: 5 * 60 * 1000,
  });

  const searchResults = searchData?.items;
  const searchTotalItems = searchData?.pagination?.totalItems;

  // Use search results when searching, otherwise use category movies
  const moviesToDisplay = useMemo(() => {
    let result = debouncedSearch.length >= 2 && searchResults 
      ? searchResults 
      : allMovies;
    
    // Sort movies (works on both search results and category movies)
    switch (sortBy) {
      case 'year-desc':
        result = [...result].sort((a, b) => (b.year || 0) - (a.year || 0));
        break;
      case 'year-asc':
        result = [...result].sort((a, b) => (a.year || 0) - (b.year || 0));
        break;
      case 'rating-desc':
        result = [...result].sort((a, b) => (b.tmdb?.vote_average || 0) - (a.tmdb?.vote_average || 0));
        break;
      case 'name-asc':
        result = [...result].sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }
    
    return result;
  }, [allMovies, searchResults, debouncedSearch, sortBy]);

  const isSearchMode = debouncedSearch.length >= 2;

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

  const sortOptions: { value: SortOption; label: string; icon: React.ElementType }[] = [
    { value: 'default', label: t('sort.default', 'Mặc định'), icon: SortAsc },
    { value: 'year-desc', label: t('sort.yearDesc', 'Năm mới nhất'), icon: Clock },
    { value: 'year-asc', label: t('sort.yearAsc', 'Năm cũ nhất'), icon: Clock },
    { value: 'rating-desc', label: t('sort.ratingDesc', 'Đánh giá cao'), icon: Star },
    { value: 'name-asc', label: t('sort.nameAsc', 'Tên A-Z'), icon: SortAsc },
  ];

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
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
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
          
          {/* Filter toggle for mobile */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden p-2 rounded-lg bg-secondary text-secondary-foreground"
          >
            <SortAsc className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Sort Bar */}
        <div className={`mb-8 space-y-4 ${showFilters ? 'block' : 'hidden lg:block'}`}>
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('search.placeholder', 'Tìm kiếm phim...')}
                  className="w-full pl-12 pr-10 py-3 rounded-xl bg-card border border-border
                             text-foreground placeholder:text-muted-foreground
                             focus:outline-none focus:ring-2 focus:ring-primary"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full 
                               hover:bg-muted transition-colors"
                  >
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                )}
              </div>
              <VoiceSearchButton 
                onResult={(text) => setSearchQuery(text)} 
                className="flex-shrink-0"
              />
            </div>

            {/* Sort Options */}
            <div className="flex flex-wrap gap-2">
              {sortOptions.map((option) => {
                const OptionIcon = option.icon;
                return (
                  <button
                    key={option.value}
                    onClick={() => setSortBy(option.value)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors
                              ${sortBy === option.value 
                                ? 'bg-primary text-primary-foreground' 
                                : 'bg-card text-foreground hover:bg-secondary'}`}
                  >
                    <OptionIcon className="w-4 h-4" />
                    <span className="text-sm font-medium">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results count */}
          <div className="text-sm text-muted-foreground flex items-center gap-2">
            {isSearchMode ? (
              <>
                {(isSearching || isSearchFetching) && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                <span>
                  {t('search.results', 'Tìm thấy {{count}} phim', { 
                    count: searchTotalItems ?? moviesToDisplay.length 
                  })}
                  {` "${debouncedSearch}"`}
                </span>
              </>
            ) : (
              <span>
                {data?.pages[0]?.pagination.totalItems?.toLocaleString() ?? allMovies.length} {t('common.movies', 'phim')}
              </span>
            )}
          </div>
        </div>

        {/* Movies Grid */}
        {moviesToDisplay.length > 0 ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {moviesToDisplay.map((movie) => (
                <CategoryMovieCard
                  key={movie._id}
                  movie={movie}
                  onClick={() => navigate(`/movie/${movie.slug}`)}
                />
              ))}
            </div>
            
            {/* Load More Trigger - only show when not searching */}
            {!isSearchMode && (
              <div ref={loadMoreRef} className="py-8 flex justify-center">
                {isFetchingNextPage && (
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                )}
                {!hasNextPage && allMovies.length > 0 && (
                  <p className="text-muted-foreground">{t('common.endOfList', 'Đã hiển thị tất cả phim')}</p>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            {(isSearching || isSearchFetching) ? (
              <Loader2 className="w-16 h-16 mx-auto mb-4 animate-spin" />
            ) : (
              <>
                <Search className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-tv-lg">{t('search.noResults', 'Không tìm thấy phim')}</p>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="mt-4 px-6 py-2 rounded-lg bg-primary text-primary-foreground"
                  >
                    {t('search.clearSearch', 'Xóa tìm kiếm')}
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
