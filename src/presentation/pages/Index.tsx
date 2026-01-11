import { useState, useEffect, lazy, Suspense, memo, useCallback, useRef, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { HeroSection, ContentRow, ExitConfirmDialog } from '@/presentation/components/tv';
import { ContinueWatchingRow } from '@/presentation/components/tv/ContinueWatchingRow';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { useSettings } from '@/presentation/context/SettingsContext';
import { Movie, MovieDetail } from '@/domain';
import { useRemoteNavigation, useWatchHistory } from '@/presentation/hooks';
import { Search, Film, Grid3X3, Filter, Settings, Heart, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { config, HomeCategoryConfig } from '@/config';
import { getPlatform } from '@/infrastructure/platform';

// Lazy load search modal - not needed initially
const SearchModal = lazy(() => 
  import('@/presentation/components/tv/SearchModal').then(m => ({ default: m.SearchModal }))
);

// Memoized header with focus support
const Header = memo(function Header({ 
  onSearch, 
  onNavigate,
  isFocused,
  focusedIndex,
}: { 
  onSearch: () => void; 
  onNavigate: (path: string) => void;
  isFocused?: boolean;
  focusedIndex?: number;
}) {
  const { t } = useTranslation();
  const navItems = [
    { key: 'home', label: t('nav.home'), action: () => {}, icon: null },
    { key: 'explore', label: t('nav.explore'), action: () => onNavigate('/categories'), icon: Grid3X3 },
    { key: 'search', label: t('nav.advancedSearch'), action: () => onNavigate('/search'), icon: Filter },
    { key: 'quickSearch', label: '', action: onSearch, icon: Search },
    { key: 'favorites', label: '', action: () => onNavigate('/favorites'), icon: Heart },
    { key: 'history', label: '', action: () => onNavigate('/history'), icon: Clock },
    { key: 'settings', label: '', action: () => onNavigate('/settings'), icon: Settings },
  ];
  
  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-12 py-6 bg-gradient-to-b from-background via-background/80 to-transparent">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Film className="w-10 h-10 text-primary" />
          <span className="text-3xl font-bold gradient-text">StreamTV</span>
        </div>
        <nav className="flex items-center gap-8">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            const isItemFocused = isFocused && focusedIndex === idx;
            return (
              <button 
                key={item.key}
                onClick={item.action}
                className={`text-xl transition-colors flex items-center gap-2 px-3 py-2 rounded-lg ${
                  isItemFocused 
                    ? 'bg-primary text-primary-foreground ring-2 ring-primary' 
                    : idx === 0 
                      ? 'font-medium hover:text-primary' 
                      : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {Icon && <Icon className="w-6 h-6" />}
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
});

// Memoized footer
const Footer = memo(function Footer() {
  const { t } = useTranslation();
  
  return (
    <footer className="fixed bottom-0 left-0 right-0 px-12 py-5 bg-gradient-to-t from-background to-transparent">
      <div className="flex justify-center gap-10 text-base text-muted-foreground">
        <span>◀▶ {t('footer.navigate')}</span>
        <span>⏎ {t('footer.select')}</span>
        <span>🔴 {t('footer.search')}</span>
        <span>⮌ {t('footer.back')}</span>
      </div>
    </footer>
  );
});

const Index = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const repository = useMovieRepository();
  const { settings } = useSettings();
  const { continueWatching, removeFromHistory } = useWatchHistory();
  const [heroMovie, setHeroMovie] = useState<Movie | null>(null);
  const [heroDetail, setHeroDetail] = useState<MovieDetail | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [autoPlayTrailer, setAutoPlayTrailer] = useState(false);
  const focusTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // TV Navigation state
  const [focusArea, setFocusArea] = useState<'header' | 'hero' | 'content'>('content');
  const [headerFocusIndex, setHeaderFocusIndex] = useState(0);
  const [contentRowIndex, setContentRowIndex] = useState(0);
  const [contentColIndex, setContentColIndex] = useState(0);
  const rowRefs = useRef<Map<number, any>>(new Map());
  const headerNavCount = 7; // Number of header nav items

  // Use config for cache times
  const queryOptions = { 
    staleTime: config.cache.staleTime, 
    gcTime: config.cache.gcTime 
  };

  // Get enabled categories from settings
  const enabledCategories = useMemo(() => 
    settings.homeCategories.filter(c => c.enabled),
    [settings.homeCategories]
  );

  // Create query hooks for each category type
  const { data: newMovies } = useQuery({
    queryKey: ['newMovies'],
    queryFn: () => repository.fetchNewMovies(1),
    enabled: enabledCategories.some(c => c.type === 'new'),
    ...queryOptions,
  });

  const { data: seriesMovies } = useQuery({
    queryKey: ['seriesMovies'],
    queryFn: () => repository.fetchSeriesMovies(1),
    enabled: enabledCategories.some(c => c.type === 'series'),
    ...queryOptions,
  });

  const { data: singleMovies } = useQuery({
    queryKey: ['singleMovies'],
    queryFn: () => repository.fetchSingleMovies(1),
    enabled: enabledCategories.some(c => c.type === 'single'),
    ...queryOptions,
  });

  const { data: dubbedMovies } = useQuery({
    queryKey: ['dubbedMovies'],
    queryFn: () => repository.fetchDubbedMovies(1),
    enabled: enabledCategories.some(c => c.type === 'dubbed'),
    ...queryOptions,
  });

  const { data: narratedMovies } = useQuery({
    queryKey: ['narratedMovies'],
    queryFn: () => repository.fetchNarratedMovies(1),
    enabled: enabledCategories.some(c => c.type === 'narrated'),
    ...queryOptions,
  });

  // Category queries
  const { data: actionMovies } = useQuery({
    queryKey: ['category', 'hanh-dong'],
    queryFn: () => repository.fetchMoviesByCategory('hanh-dong', 1),
    enabled: enabledCategories.some(c => c.type === 'category' && c.slug === 'hanh-dong'),
    ...queryOptions,
  });

  const { data: horrorMovies } = useQuery({
    queryKey: ['category', 'kinh-di'],
    queryFn: () => repository.fetchMoviesByCategory('kinh-di', 1),
    enabled: enabledCategories.some(c => c.type === 'category' && c.slug === 'kinh-di'),
    ...queryOptions,
  });

  const { data: comedyMovies } = useQuery({
    queryKey: ['category', 'hai-huoc'],
    queryFn: () => repository.fetchMoviesByCategory('hai-huoc', 1),
    enabled: enabledCategories.some(c => c.type === 'category' && c.slug === 'hai-huoc'),
    ...queryOptions,
  });

  const { data: scifiMovies } = useQuery({
    queryKey: ['category', 'vien-tuong'],
    queryFn: () => repository.fetchMoviesByCategory('vien-tuong', 1),
    enabled: enabledCategories.some(c => c.type === 'category' && c.slug === 'vien-tuong'),
    ...queryOptions,
  });

  const { data: animationMovies } = useQuery({
    queryKey: ['category', 'hoat-hinh'],
    queryFn: () => repository.fetchMoviesByCategory('hoat-hinh', 1),
    enabled: enabledCategories.some(c => c.type === 'category' && c.slug === 'hoat-hinh'),
    ...queryOptions,
  });

  // Country queries
  const { data: koreanMovies } = useQuery({
    queryKey: ['country', 'han-quoc'],
    queryFn: () => repository.fetchMoviesByCountry('han-quoc', 1),
    enabled: enabledCategories.some(c => c.type === 'country' && c.slug === 'han-quoc'),
    ...queryOptions,
  });

  const { data: chineseMovies } = useQuery({
    queryKey: ['country', 'trung-quoc'],
    queryFn: () => repository.fetchMoviesByCountry('trung-quoc', 1),
    enabled: enabledCategories.some(c => c.type === 'country' && c.slug === 'trung-quoc'),
    ...queryOptions,
  });

  const { data: japaneseMovies } = useQuery({
    queryKey: ['country', 'nhat-ban'],
    queryFn: () => repository.fetchMoviesByCountry('nhat-ban', 1),
    enabled: enabledCategories.some(c => c.type === 'country' && c.slug === 'nhat-ban'),
    ...queryOptions,
  });

  const { data: thaiMovies } = useQuery({
    queryKey: ['country', 'thai-lan'],
    queryFn: () => repository.fetchMoviesByCountry('thai-lan', 1),
    enabled: enabledCategories.some(c => c.type === 'country' && c.slug === 'thai-lan'),
    ...queryOptions,
  });

  const { data: usukMovies } = useQuery({
    queryKey: ['country', 'au-my'],
    queryFn: () => repository.fetchMoviesByCountry('au-my', 1),
    enabled: enabledCategories.some(c => c.type === 'country' && c.slug === 'au-my'),
    ...queryOptions,
  });

  // Map category configs to data
  const categoryDataMap = useMemo(() => ({
    newMovies: { data: newMovies?.items, path: '/type/phim-moi-cap-nhat' },
    series: { data: seriesMovies?.items, path: '/type/phim-bo' },
    singleMovies: { data: singleMovies?.items, path: '/type/phim-le' },
    dubbed: { data: dubbedMovies?.items, path: '/type/phim-long-tieng' },
    narrated: { data: narratedMovies?.items, path: '/type/phim-thuyet-minh' },
    action: { data: actionMovies?.items, path: '/category/hanh-dong' },
    horror: { data: horrorMovies?.items, path: '/category/kinh-di' },
    comedy: { data: comedyMovies?.items, path: '/category/hai-huoc' },
    scifi: { data: scifiMovies?.items, path: '/category/vien-tuong' },
    animation: { data: animationMovies?.items, path: '/category/hoat-hinh' },
    korean: { data: koreanMovies?.items, path: '/country/han-quoc' },
    chinese: { data: chineseMovies?.items, path: '/country/trung-quoc' },
    japanese: { data: japaneseMovies?.items, path: '/country/nhat-ban' },
    thai: { data: thaiMovies?.items, path: '/country/thai-lan' },
    usuk: { data: usukMovies?.items, path: '/country/au-my' },
  }), [newMovies, seriesMovies, singleMovies, dubbedMovies, narratedMovies, 
       actionMovies, horrorMovies, comedyMovies, scifiMovies, animationMovies,
       koreanMovies, chineseMovies, japaneseMovies, thaiMovies, usukMovies]);

  // Set hero movie once
  useEffect(() => {
    if (newMovies?.items?.[0] && !heroMovie) {
      setHeroMovie(newMovies.items[0]);
    }
  }, [newMovies?.items]);

  // Fetch hero movie detail for trailer
  useEffect(() => {
    if (heroMovie?.slug) {
      repository.fetchMovieDetail(heroMovie.slug).then(data => {
        setHeroDetail(data.movie);
      }).catch(() => {
        setHeroDetail(null);
      });
    }
  }, [heroMovie?.slug, repository]);

  // Callbacks
  const handleSearch = useCallback(() => setShowSearch(true), []);
  const handleCloseSearch = useCallback(() => setShowSearch(false), []);
  const handleNavigate = useCallback((path: string) => navigate(path), [navigate]);
  
  const handleMovieSelect = useCallback((movie: Movie) => {
    setHeroMovie(movie);
    setAutoPlayTrailer(false);
    
    if (focusTimerRef.current) {
      clearTimeout(focusTimerRef.current);
    }
    
    if (settings.autoPlayTrailer) {
      focusTimerRef.current = setTimeout(() => {
        setAutoPlayTrailer(true);
      }, config.ui.autoPlayTrailerDelay);
    }
  }, [settings.autoPlayTrailer]);

  const handleTrailerPlay = useCallback((movie: Movie) => {
    if (heroMovie?._id === movie._id) {
      setAutoPlayTrailer(true);
    }
  }, [heroMovie?._id]);

  useEffect(() => {
    return () => {
      if (focusTimerRef.current) {
        clearTimeout(focusTimerRef.current);
      }
    };
  }, []);

  const handleBackOnHome = useCallback(() => {
    if (showSearch) {
      setShowSearch(false);
    } else {
      setShowExitDialog(true);
    }
  }, [showSearch]);

  const handleExitConfirm = useCallback(() => {
    const platform = getPlatform();
    platform.exitApp();
  }, []);

  const handleExitCancel = useCallback(() => {
    setShowExitDialog(false);
  }, []);

  // Get visible content rows for navigation
  const visibleRows = useMemo(() => {
    return enabledCategories.filter(cat => {
      if (cat.type === 'history') return continueWatching.length > 0;
      const info = categoryDataMap[cat.key as keyof typeof categoryDataMap];
      return info?.data?.length > 0;
    });
  }, [enabledCategories, categoryDataMap, continueWatching]);

  useRemoteNavigation({
    onBack: handleBackOnHome,
    onColorKey: (color) => color === 'red' && setShowSearch(true),
    onNavigate: (dir) => {
      if (focusArea === 'header') {
        if (dir === 'left') setHeaderFocusIndex(Math.max(0, headerFocusIndex - 1));
        if (dir === 'right') setHeaderFocusIndex(Math.min(headerNavCount - 1, headerFocusIndex + 1));
        if (dir === 'down') setFocusArea('content');
      } else if (focusArea === 'content') {
        if (dir === 'up') {
          if (contentRowIndex === 0) {
            setFocusArea('header');
          } else {
            setContentRowIndex(Math.max(0, contentRowIndex - 1));
          }
        }
        if (dir === 'down') setContentRowIndex(Math.min(visibleRows.length - 1, contentRowIndex + 1));
        if (dir === 'left') setContentColIndex(Math.max(0, contentColIndex - 1));
        if (dir === 'right') setContentColIndex(contentColIndex + 1);
      }
    },
    onSelect: () => {
      if (focusArea === 'header') {
        // Trigger header nav action
        const actions = [() => {}, () => navigate('/categories'), () => navigate('/search'), 
                         () => setShowSearch(true), () => navigate('/favorites'), 
                         () => navigate('/history'), () => navigate('/settings')];
        actions[headerFocusIndex]?.();
      }
      // Content selection handled by MovieCard click
    },
  });

  const containerClass = settings.lowPerformanceMode ? 'bg-background low-perf' : 'bg-background';

  return (
    <div className={`${containerClass}`} style={{ minHeight: '100vh', overflowY: 'auto' }}>
      <Header 
        onSearch={handleSearch} 
        onNavigate={handleNavigate}
        isFocused={focusArea === 'header'}
        focusedIndex={headerFocusIndex}
      />
      
      <HeroSection 
        movie={heroMovie} 
        trailerUrl={heroDetail?.trailer_url}
        autoPlayTrailer={autoPlayTrailer && settings.autoPlayTrailer}
        muted={settings.autoPlayMuted}
      />

      <main className="-mt-20 relative z-10 pb-24 space-y-2">
        {visibleRows.map((cat, rowIdx) => {
          if (cat.type === 'history') {
            return (
              <ContinueWatchingRow 
                key={cat.key}
                items={continueWatching}
                onRemove={removeFromHistory}
              />
            );
          }

          const categoryInfo = categoryDataMap[cat.key as keyof typeof categoryDataMap];
          return (
            <ContentRow 
              key={cat.key}
              title={t(`home.${cat.key}`)} 
              movies={categoryInfo.data}
              onMovieSelect={handleMovieSelect}
              onTrailerPlay={handleTrailerPlay}
              onTitleClick={() => navigate(categoryInfo.path)}
              isFocused={focusArea === 'content' && contentRowIndex === rowIdx}
              focusedIndex={contentColIndex}
              onFocusChange={setContentColIndex}
            />
          );
        })}
      </main>

      <Footer />

      {showSearch && (
        <Suspense fallback={<div className="fixed inset-0 bg-background/90" />}>
          <SearchModal isOpen={showSearch} onClose={handleCloseSearch} />
        </Suspense>
      )}

      <ExitConfirmDialog 
        isOpen={showExitDialog}
        onConfirm={handleExitConfirm}
        onCancel={handleExitCancel}
      />
    </div>
  );
};

export default Index;
