import { useState, useEffect, lazy, Suspense, memo, useCallback, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { HeroSection, ContentRow, ExitConfirmDialog } from '@/presentation/components/tv';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { useSettings } from '@/presentation/context/SettingsContext';
import { Movie, MovieDetail } from '@/domain';
import { useRemoteNavigation } from '@/presentation/hooks';
import { Search, Film, Grid3X3, Filter, Settings, Heart, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { config } from '@/config';
import { getPlatform } from '@/infrastructure/platform';

// Lazy load search modal - not needed initially
const SearchModal = lazy(() => 
  import('@/presentation/components/tv/SearchModal').then(m => ({ default: m.SearchModal }))
);

// Memoized header to prevent re-renders
const Header = memo(function Header({ 
  onSearch, 
  onNavigate 
}: { 
  onSearch: () => void; 
  onNavigate: (path: string) => void;
}) {
  const { t } = useTranslation();
  
  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-12 py-6 bg-gradient-to-b from-background via-background/80 to-transparent">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Film className="w-10 h-10 text-primary" />
          <span className="text-3xl font-bold gradient-text">StreamTV</span>
        </div>
        <nav className="flex items-center gap-8">
          <button className="text-xl font-medium hover:text-primary transition-colors">
            {t('nav.home')}
          </button>
          <button 
            onClick={() => onNavigate('/categories')}
            className="text-xl text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
          >
            <Grid3X3 className="w-6 h-6" />
            {t('nav.explore')}
          </button>
          <button 
            onClick={() => onNavigate('/search')}
            className="text-xl text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
          >
            <Filter className="w-6 h-6" />
            {t('nav.advancedSearch')}
          </button>
          <button 
            onClick={onSearch}
            className="text-xl text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
          >
            <Search className="w-6 h-6" />
          </button>
          <button 
            onClick={() => onNavigate('/favorites')}
            className="text-xl text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
            title={t('favorites.title')}
          >
            <Heart className="w-6 h-6" />
          </button>
          <button 
            onClick={() => onNavigate('/history')}
            className="text-xl text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
            title={t('history.title')}
          >
            <Clock className="w-6 h-6" />
          </button>
          <button 
            onClick={() => onNavigate('/settings')}
            className="text-xl text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
          >
            <Settings className="w-6 h-6" />
          </button>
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
  const [heroMovie, setHeroMovie] = useState<Movie | null>(null);
  const [heroDetail, setHeroDetail] = useState<MovieDetail | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [autoPlayTrailer, setAutoPlayTrailer] = useState(false);
  const focusTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Use config for cache times
  const queryOptions = { 
    staleTime: config.cache.staleTime, 
    gcTime: config.cache.gcTime 
  };

  const { data: newMovies } = useQuery({
    queryKey: ['newMovies'],
    queryFn: () => repository.fetchNewMovies(1),
    ...queryOptions,
  });

  const { data: seriesMovies } = useQuery({
    queryKey: ['seriesMovies'],
    queryFn: () => repository.fetchSeriesMovies(1),
    ...queryOptions,
  });

  const { data: actionMovies } = useQuery({
    queryKey: ['category', 'hanh-dong'],
    queryFn: () => repository.fetchMoviesByCategory('hanh-dong', 1),
    ...queryOptions,
  });

  const { data: horrorMovies } = useQuery({
    queryKey: ['category', 'kinh-di'],
    queryFn: () => repository.fetchMoviesByCategory('kinh-di', 1),
    ...queryOptions,
  });

  const { data: dubbedMovies } = useQuery({
    queryKey: ['dubbedMovies'],
    queryFn: () => repository.fetchDubbedMovies(1),
    ...queryOptions,
  });

  const { data: narratedMovies } = useQuery({
    queryKey: ['narratedMovies'],
    queryFn: () => repository.fetchNarratedMovies(1),
    ...queryOptions,
  });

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
    
    // Clear any existing timer
    if (focusTimerRef.current) {
      clearTimeout(focusTimerRef.current);
    }
    
    // Only start auto-play timer if setting is enabled
    if (settings.autoPlayTrailer) {
      focusTimerRef.current = setTimeout(() => {
        setAutoPlayTrailer(true);
      }, config.ui.autoPlayTrailerDelay);
    }
  }, [settings.autoPlayTrailer]);

  // Handle trailer auto-play from content row
  const handleTrailerPlay = useCallback((movie: Movie) => {
    if (heroMovie?._id === movie._id) {
      setAutoPlayTrailer(true);
    }
  }, [heroMovie?._id]);

  // Cleanup timer
  useEffect(() => {
    return () => {
      if (focusTimerRef.current) {
        clearTimeout(focusTimerRef.current);
      }
    };
  }, []);

  // Handle back button on home - show exit dialog
  const handleBackOnHome = useCallback(() => {
    if (showSearch) {
      setShowSearch(false);
    } else {
      setShowExitDialog(true);
    }
  }, [showSearch]);

  // Handle exit confirmation
  const handleExitConfirm = useCallback(() => {
    const platform = getPlatform();
    platform.exitApp();
  }, []);

  const handleExitCancel = useCallback(() => {
    setShowExitDialog(false);
  }, []);

  // Remote navigation
  useRemoteNavigation({
    onBack: handleBackOnHome,
    onColorKey: (color) => color === 'red' && setShowSearch(true),
  });

  return (
    <div className="min-h-screen bg-background">
      <Header onSearch={handleSearch} onNavigate={handleNavigate} />
      
      <HeroSection 
        movie={heroMovie} 
        trailerUrl={heroDetail?.trailer_url}
        autoPlayTrailer={autoPlayTrailer && settings.autoPlayTrailer}
        muted={settings.autoPlayMuted}
      />

      {/* Content Rows - Larger cards, fewer items visible */}
      <main className="-mt-20 relative z-10 pb-24 space-y-2">
        {newMovies?.items && (
          <ContentRow 
            title={t('home.newMovies')} 
            movies={newMovies.items} 
            onMovieSelect={handleMovieSelect}
            onTrailerPlay={handleTrailerPlay}
            onTitleClick={() => navigate('/type/phim-moi-cap-nhat')}
          />
        )}
        
        {actionMovies?.items && (
          <ContentRow 
            title={t('home.action')} 
            movies={actionMovies.items}
            onMovieSelect={handleMovieSelect}
            onTrailerPlay={handleTrailerPlay}
            onTitleClick={() => navigate('/category/hanh-dong')}
          />
        )}

        {seriesMovies?.items && (
          <ContentRow 
            title={t('home.series')} 
            movies={seriesMovies.items}
            onMovieSelect={handleMovieSelect}
            onTrailerPlay={handleTrailerPlay}
            onTitleClick={() => navigate('/type/phim-bo')}
          />
        )}

        {horrorMovies?.items && (
          <ContentRow 
            title={t('home.horror')} 
            movies={horrorMovies.items}
            onMovieSelect={handleMovieSelect}
            onTrailerPlay={handleTrailerPlay}
            onTitleClick={() => navigate('/category/kinh-di')}
          />
        )}

        {dubbedMovies?.items && (
          <ContentRow 
            title={t('home.dubbed')} 
            movies={dubbedMovies.items}
            onMovieSelect={handleMovieSelect}
            onTrailerPlay={handleTrailerPlay}
            onTitleClick={() => navigate('/type/phim-long-tieng')}
          />
        )}

        {narratedMovies?.items && (
          <ContentRow 
            title={t('home.narrated')} 
            movies={narratedMovies.items}
            onMovieSelect={handleMovieSelect}
            onTrailerPlay={handleTrailerPlay}
            onTitleClick={() => navigate('/type/phim-thuyet-minh')}
          />
        )}
      </main>

      <Footer />

      {/* Lazy loaded search modal */}
      {showSearch && (
        <Suspense fallback={<div className="fixed inset-0 bg-background/90" />}>
          <SearchModal isOpen={showSearch} onClose={handleCloseSearch} />
        </Suspense>
      )}

      {/* Exit confirmation dialog */}
      <ExitConfirmDialog 
        isOpen={showExitDialog}
        onConfirm={handleExitConfirm}
        onCancel={handleExitCancel}
      />
    </div>
  );
};

export default Index;
