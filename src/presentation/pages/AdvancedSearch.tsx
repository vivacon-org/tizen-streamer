// Advanced Search Page with multiple filters
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Search, X, Filter } from 'lucide-react';
import { VoiceSearchButton } from '@/presentation/components/VoiceSearchButton';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { useRemoteNavigation, useGoBack } from '@/presentation/hooks';
import { MovieCard } from '@/presentation/components/tv';
import { POPULAR_CATEGORIES, POPULAR_COUNTRIES } from '@/domain/repositories/IMovieRepository';

interface SearchFilters {
  keyword: string;
  category: string;
  country: string;
  year: string;
  type: string;
}

const YEARS = Array.from({ length: 30 }, (_, i) => (new Date().getFullYear() - i).toString());

const MOVIE_TYPES = [
  { id: '', name: 'Tất cả' },
  { id: 'phim-le', name: 'Phim Lẻ' },
  { id: 'phim-bo', name: 'Phim Bộ' },
  { id: 'hoathinh', name: 'Hoạt Hình' },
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
  const [searchParams] = useSearchParams();
  const repository = useMovieRepository();
  
  // Initialize filters from URL params
  const initialFilters: SearchFilters = {
    keyword: searchParams.get('keyword') || '',
    category: searchParams.get('category') || '',
    country: searchParams.get('country') || '',
    year: searchParams.get('year') || '',
    type: searchParams.get('type') || '',
  };
  
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [activeSearch, setActiveSearch] = useState<SearchFilters | null>(null);
  
  // Auto-search if URL has params
  useEffect(() => {
    const hasParams = Object.values(initialFilters).some(v => v !== '');
    if (hasParams) {
      setActiveSearch(initialFilters);
    }
  }, []);

  useRemoteNavigation({
    onBack: goBack,
  });

  // Fetch categories from API
  const { data: apiCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => repository.fetchCategories(),
    staleTime: 10 * 60 * 1000,
  });

  const categories = useMemo(() => {
    const cats = apiCategories || POPULAR_CATEGORIES;
    return cats.map(c => ({ id: c.slug, name: c.name }));
  }, [apiCategories]);

  const countries = useMemo(() => 
    POPULAR_COUNTRIES.map(c => ({ id: c.slug, name: c.name })),
  []);

  const years = useMemo(() => 
    YEARS.map(y => ({ id: y, name: y })),
  []);

  // Search query - only runs when activeSearch is set
  const { data: searchResults, isLoading, isFetching } = useQuery({
    queryKey: ['advancedSearch', activeSearch],
    queryFn: async () => {
      if (!activeSearch) return null;
      
      // Determine search strategy based on filters
      if (activeSearch.keyword) {
        const result = await repository.searchMovies(activeSearch.keyword);
        return result.items;
      }
      
      if (activeSearch.category) {
        const result = await repository.fetchMoviesByCategory(activeSearch.category);
        return result.items;
      }
      
      if (activeSearch.country) {
        const result = await repository.fetchMoviesByCountry(activeSearch.country);
        return result.items;
      }
      
      if (activeSearch.type) {
        return repository.fetchMoviesByType(activeSearch.type);
      }
      
      // Default: fetch new movies
      const result = await repository.fetchNewMovies();
      return result.items;
    },
    enabled: !!activeSearch,
    staleTime: 5 * 60 * 1000,
  });

  // Client-side filtering for year (API doesn't support year filter)
  const filteredResults = useMemo(() => {
    if (!searchResults) return [];
    if (!activeSearch?.year) return searchResults;
    
    return searchResults.filter(movie => 
      movie.year?.toString() === activeSearch.year
    );
  }, [searchResults, activeSearch?.year]);

  const updateFilter = useCallback((key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleSearch = useCallback(() => {
    setActiveSearch({ ...filters });
  }, [filters]);

  const handleClear = useCallback(() => {
    setFilters({
      keyword: '',
      category: '',
      country: '',
      year: '',
      type: '',
    });
    setActiveSearch(null);
  }, []);

  const hasActiveFilters = Object.values(filters).some(v => v !== '');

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
            Tìm Kiếm Nâng Cao
          </h1>
        </div>

        {/* Search Filters */}
        <div className="bg-card/50 rounded-xl p-6 mb-8">
          {/* Keyword Search */}
          <div className="mb-6">
            <label className="text-sm text-muted-foreground mb-2 block">Từ khóa</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  value={filters.keyword}
                  onChange={(e) => updateFilter('keyword', e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Nhập tên phim, diễn viên..."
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

          {/* Filter Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <FilterSelect
              label="Thể loại"
              value={filters.category}
              options={categories}
              onChange={(v) => updateFilter('category', v)}
            />
            <FilterSelect
              label="Quốc gia"
              value={filters.country}
              options={countries}
              onChange={(v) => updateFilter('country', v)}
            />
            <FilterSelect
              label="Năm"
              value={filters.year}
              options={years}
              onChange={(v) => updateFilter('year', v)}
            />
            <FilterSelect
              label="Loại phim"
              value={filters.type}
              options={MOVIE_TYPES}
              onChange={(v) => updateFilter('type', v)}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleSearch}
              className="btn-tv-primary flex items-center gap-2"
            >
              <Search className="w-5 h-5" />
              Tìm Kiếm
            </button>
            {hasActiveFilters && (
              <button
                onClick={handleClear}
                className="px-6 py-3 rounded-lg bg-secondary text-secondary-foreground
                           hover:bg-secondary/80 transition-colors flex items-center gap-2"
              >
                <X className="w-5 h-5" />
                Xóa Bộ Lọc
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {activeSearch && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-tv-xl font-semibold">
                Kết quả ({filteredResults.length} phim)
              </h2>
              {(isLoading || isFetching) && (
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              )}
            </div>

            {filteredResults.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {filteredResults.map((movie) => (
                  <MovieCard
                    key={movie._id}
                    movie={movie}
                    onClick={() => navigate(`/movie/${movie.slug}`)}
                  />
                ))}
              </div>
            ) : !isLoading && (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-tv-lg">Không tìm thấy phim phù hợp</p>
                <p className="mt-2">Hãy thử thay đổi bộ lọc</p>
              </div>
            )}
          </div>
        )}

        {/* Empty State - No search yet */}
        {!activeSearch && (
          <div className="text-center py-12 text-muted-foreground">
            <Filter className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-tv-lg">Chọn bộ lọc và nhấn "Tìm Kiếm"</p>
          </div>
        )}
      </div>
    </div>
  );
}
