// Advanced Search Page with full API filter capabilities
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Search, X, Filter, SortAsc, SortDesc, Loader2 } from 'lucide-react';
import { VoiceSearchButton } from '@/presentation/components/VoiceSearchButton';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { useRemoteNavigation, useGoBack } from '@/presentation/hooks';
import { MovieCard } from '@/presentation/components/tv';
import { POPULAR_CATEGORIES, POPULAR_COUNTRIES, AdvancedSearchFilters } from '@/domain/repositories/IMovieRepository';

interface SearchFilters {
  keyword: string;
  category: string;
  country: string;
  year: string;
  type: string;
  sortField: string;
  sortType: string;
  sortLang: string;
}

const YEARS = Array.from({ length: 55 }, (_, i) => (new Date().getFullYear() - i).toString());

const MOVIE_TYPES = [
  { id: '', name: 'Tất cả', nameEn: 'All' },
  { id: 'phim-le', name: 'Phim Lẻ', nameEn: 'Movies' },
  { id: 'phim-bo', name: 'Phim Bộ', nameEn: 'TV Series' },
  { id: 'hoat-hinh', name: 'Hoạt Hình', nameEn: 'Animation' },
  { id: 'tv-shows', name: 'TV Shows', nameEn: 'TV Shows' },
];

const SORT_FIELDS = [
  { id: '', name: 'Mặc định', nameEn: 'Default' },
  { id: 'modified.time', name: 'Mới cập nhật', nameEn: 'Recently Updated' },
  { id: 'year', name: 'Năm phát hành', nameEn: 'Release Year' },
  { id: '_id', name: 'Mới nhất', nameEn: 'Newest' },
];

const SORT_LANGS = [
  { id: '', name: 'Tất cả', nameEn: 'All' },
  { id: 'vietsub', name: 'Vietsub', nameEn: 'Vietsub' },
  { id: 'thuyet-minh', name: 'Thuyết Minh', nameEn: 'Dubbed' },
  { id: 'long-tieng', name: 'Lồng Tiếng', nameEn: 'Voice-over' },
];

const FilterSelect = memo(({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { id: string; name: string }[];
  onChange: (value: string) => void;
}) => (
  <div className="flex flex-col gap-2">
    <label className="text-sm text-muted-foreground">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-4 py-3 rounded-lg bg-card border border-border text-foreground
                 focus:outline-none focus:ring-2 focus:ring-primary"
    >
      <option value="">Tất cả</option>
      {options.map((opt) => (
        <option key={opt.id} value={opt.id || opt.name}>
          {opt.name}
        </option>
      ))}
    </select>
  </div>
));

FilterSelect.displayName = 'FilterSelect';

export default function AdvancedSearch() {
  const navigate = useNavigate();
  const goBack = useGoBack();
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();
  const repository = useMovieRepository();
  const isEnglish = i18n.language.startsWith('en');
  const [page, setPage] = useState(1);
  
  // Initialize filters from URL params
  const initialFilters: SearchFilters = {
    keyword: searchParams.get('keyword') || '',
    category: searchParams.get('category') || '',
    country: searchParams.get('country') || '',
    year: searchParams.get('year') || '',
    type: searchParams.get('type') || '',
    sortField: searchParams.get('sortField') || '',
    sortType: searchParams.get('sortType') || 'desc',
    sortLang: searchParams.get('sortLang') || '',
  };
  
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [activeSearch, setActiveSearch] = useState<SearchFilters | null>(null);
  
  // Auto-search if URL has params
  useEffect(() => {
    const hasParams = Object.entries(initialFilters).some(([key, v]) => v !== '' && key !== 'sortType');
    if (hasParams) {
      setActiveSearch(initialFilters);
    }
  }, []);

  useRemoteNavigation({
    onBack: goBack,
  });

  // Fetch categories and countries from API
  const { data: apiCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => repository.fetchCategories(),
    staleTime: 10 * 60 * 1000,
  });

  const { data: apiCountries } = useQuery({
    queryKey: ['countries'],
    queryFn: () => repository.fetchCountries(),
    staleTime: 10 * 60 * 1000,
  });

  const categories = useMemo(() => {
    const cats = apiCategories || POPULAR_CATEGORIES;
    return cats.map(c => ({ id: c.slug, name: c.name }));
  }, [apiCategories]);

  const countries = useMemo(() => {
    const ctrs = apiCountries || POPULAR_COUNTRIES;
    return ctrs.map(c => ({ id: c.slug, name: c.name }));
  }, [apiCountries]);

  const years = useMemo(() => 
    YEARS.map(y => ({ id: y, name: y })),
  []);

  const movieTypes = useMemo(() => 
    MOVIE_TYPES.map(t => ({ id: t.id, name: isEnglish ? t.nameEn : t.name })),
  [isEnglish]);

  const sortFields = useMemo(() => 
    SORT_FIELDS.map(s => ({ id: s.id, name: isEnglish ? s.nameEn : s.name })),
  [isEnglish]);

  const sortLangs = useMemo(() => 
    SORT_LANGS.map(s => ({ id: s.id, name: isEnglish ? s.nameEn : s.name })),
  [isEnglish]);

  // Build API filter object
  const buildApiFilters = useCallback((search: SearchFilters, pageNum: number): AdvancedSearchFilters => {
    return {
      keyword: search.keyword || undefined,
      type: search.type || undefined,
      category: search.category || undefined,
      country: search.country || undefined,
      year: search.year || undefined,
      sortField: (search.sortField as 'modified.time' | '_id' | 'year') || undefined,
      sortType: (search.sortType as 'asc' | 'desc') || 'desc',
      sortLang: (search.sortLang as 'vietsub' | 'thuyet-minh' | 'long-tieng') || undefined,
      limit: 24,
      page: pageNum,
    };
  }, []);

  // Search query using the new advancedSearch API
  const { data: searchResults, isLoading, isFetching } = useQuery({
    queryKey: ['advancedSearch', activeSearch, page],
    queryFn: async () => {
      if (!activeSearch) return null;
      const apiFilters = buildApiFilters(activeSearch, page);
      return repository.advancedSearch(apiFilters);
    },
    enabled: !!activeSearch,
    staleTime: 5 * 60 * 1000,
  });

  const updateFilter = useCallback((key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleSearch = useCallback(() => {
    setPage(1);
    setActiveSearch({ ...filters });
  }, [filters]);

  const handleClear = useCallback(() => {
    setFilters({
      keyword: '',
      category: '',
      country: '',
      year: '',
      type: '',
      sortField: '',
      sortType: 'desc',
      sortLang: '',
    });
    setActiveSearch(null);
    setPage(1);
  }, []);

  const toggleSortType = useCallback(() => {
    setFilters(prev => ({ ...prev, sortType: prev.sortType === 'desc' ? 'asc' : 'desc' }));
  }, []);

  const hasActiveFilters = Object.entries(filters).some(([key, v]) => v !== '' && key !== 'sortType');
  const totalPages = searchResults?.pagination?.totalPages || 1;
  const totalItems = searchResults?.pagination?.totalItems || 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="px-tv-gutter py-tv-safe">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={goBack}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-tv-3xl font-bold flex items-center gap-3">
            <Filter className="w-8 h-8" />
            {t('search.advancedTitle', { defaultValue: 'Tìm Kiếm Nâng Cao' })}
          </h1>
        </div>

        {/* Search Filters */}
        <div className="bg-card/50 rounded-xl p-6 mb-8">
          {/* Keyword Search */}
          <div className="mb-6">
            <label className="text-sm text-muted-foreground mb-2 block">
              {t('search.keyword', { defaultValue: 'Từ khóa (tên phim, diễn viên, đạo diễn...)' })}
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  value={filters.keyword}
                  onChange={(e) => updateFilter('keyword', e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder={t('search.placeholder', { defaultValue: 'Nhập tên phim, diễn viên, đạo diễn...' })}
                  className="w-full pl-12 pr-4 py-3 rounded-lg bg-background border border-border
                             text-foreground placeholder:text-muted-foreground
                             focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <VoiceSearchButton 
                onResult={(text) => {
                  updateFilter('keyword', text);
                  setTimeout(() => handleSearch(), 100);
                }} 
              />
            </div>
          </div>

          {/* Main Filter Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <FilterSelect
              label={t('search.genre', { defaultValue: 'Thể loại' })}
              value={filters.category}
              options={categories}
              onChange={(v) => updateFilter('category', v)}
            />
            <FilterSelect
              label={t('search.country', { defaultValue: 'Quốc gia' })}
              value={filters.country}
              options={countries}
              onChange={(v) => updateFilter('country', v)}
            />
            <FilterSelect
              label={t('search.year', { defaultValue: 'Năm' })}
              value={filters.year}
              options={years}
              onChange={(v) => updateFilter('year', v)}
            />
            <FilterSelect
              label={t('search.movieType', { defaultValue: 'Loại phim' })}
              value={filters.type}
              options={movieTypes}
              onChange={(v) => updateFilter('type', v)}
            />
          </div>

          {/* Advanced Sort Options */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            <FilterSelect
              label={t('search.sortBy', { defaultValue: 'Sắp xếp theo' })}
              value={filters.sortField}
              options={sortFields}
              onChange={(v) => updateFilter('sortField', v)}
            />
            <FilterSelect
              label={t('search.language', { defaultValue: 'Ngôn ngữ' })}
              value={filters.sortLang}
              options={sortLangs}
              onChange={(v) => updateFilter('sortLang', v)}
            />
            <div className="flex flex-col gap-2">
              <label className="text-sm text-muted-foreground">{t('search.order', { defaultValue: 'Thứ tự' })}</label>
              <button
                onClick={toggleSortType}
                className="px-4 py-3 rounded-lg bg-card border border-border text-foreground
                           hover:bg-secondary transition-colors flex items-center gap-2 justify-center"
              >
                {filters.sortType === 'desc' ? (
                  <>
                    <SortDesc className="w-5 h-5" />
                    {t('search.descending', { defaultValue: 'Giảm dần' })}
                  </>
                ) : (
                  <>
                    <SortAsc className="w-5 h-5" />
                    {t('search.ascending', { defaultValue: 'Tăng dần' })}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleSearch}
              disabled={isLoading}
              className="btn-tv-primary flex items-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Search className="w-5 h-5" />
              )}
              {t('search.search', { defaultValue: 'Tìm Kiếm' })}
            </button>
            {hasActiveFilters && (
              <button
                onClick={handleClear}
                className="px-6 py-3 rounded-lg bg-secondary text-secondary-foreground
                           hover:bg-secondary/80 transition-colors flex items-center gap-2"
              >
                <X className="w-5 h-5" />
                {t('search.clear', { defaultValue: 'Xóa Bộ Lọc' })}
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {activeSearch && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-tv-xl font-semibold">
                {t('search.results', { defaultValue: 'Kết quả' })} 
                {totalItems > 0 && ` (${totalItems} ${t('search.movies', { defaultValue: 'phim' })})`}
              </h2>
              {(isLoading || isFetching) && (
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              )}
            </div>

            {searchResults?.items && searchResults.items.length > 0 ? (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {searchResults.items.map((movie) => (
                    <MovieCard
                      key={movie._id}
                      movie={movie}
                      onClick={() => navigate(`/movie/${movie.slug}`)}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 
                                 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {t('pagination.prev', { defaultValue: 'Trước' })}
                    </button>
                    <span className="px-4 py-2 text-muted-foreground">
                      {page} / {totalPages}
                    </span>
                    <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 
                                 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {t('pagination.next', { defaultValue: 'Sau' })}
                    </button>
                  </div>
                )}
              </>
            ) : !isLoading && (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-tv-lg">{t('search.noResults', { defaultValue: 'Không tìm thấy phim phù hợp' })}</p>
                <p className="mt-2">{t('search.tryDifferent', { defaultValue: 'Hãy thử thay đổi bộ lọc' })}</p>
              </div>
            )}
          </div>
        )}

        {/* Empty State - No search yet */}
        {!activeSearch && (
          <div className="text-center py-12 text-muted-foreground">
            <Filter className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-tv-lg">{t('search.selectFilters', { defaultValue: 'Chọn bộ lọc và nhấn "Tìm Kiếm"' })}</p>
          </div>
        )}
      </div>
    </div>
  );
}
