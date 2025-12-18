import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { HeroSection, ContentRow, SearchModal } from '@/presentation/components/tv';
import { movieRepository } from '@/infrastructure/api';
import { Movie, POPULAR_CATEGORIES } from '@/domain';
import { useRemoteNavigation } from '@/presentation/hooks';
import { Search, Film } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Index = () => {
  const navigate = useNavigate();
  const [heroMovie, setHeroMovie] = useState<Movie | null>(null);
  const [showSearch, setShowSearch] = useState(false);

  // Fetch main data
  const { data: newMovies } = useQuery({
    queryKey: ['newMovies'],
    queryFn: () => movieRepository.fetchNewMovies(1),
  });

  const { data: singleMovies } = useQuery({
    queryKey: ['singleMovies'],
    queryFn: () => movieRepository.fetchSingleMovies(1),
  });

  const { data: seriesMovies } = useQuery({
    queryKey: ['seriesMovies'],
    queryFn: () => movieRepository.fetchSeriesMovies(1),
  });

  // Fetch category data
  const { data: actionMovies } = useQuery({
    queryKey: ['category', 'hanh-dong'],
    queryFn: () => movieRepository.fetchMoviesByCategory('hanh-dong', 1),
  });

  const { data: horrorMovies } = useQuery({
    queryKey: ['category', 'kinh-di'],
    queryFn: () => movieRepository.fetchMoviesByCategory('kinh-di', 1),
  });

  const { data: romanceMovies } = useQuery({
    queryKey: ['category', 'tinh-cam'],
    queryFn: () => movieRepository.fetchMoviesByCategory('tinh-cam', 1),
  });

  const { data: comedyMovies } = useQuery({
    queryKey: ['category', 'hai-huoc'],
    queryFn: () => movieRepository.fetchMoviesByCategory('hai-huoc', 1),
  });

  const { data: scifiMovies } = useQuery({
    queryKey: ['category', 'vien-tuong'],
    queryFn: () => movieRepository.fetchMoviesByCategory('vien-tuong', 1),
  });

  // Set hero movie
  useEffect(() => {
    if (newMovies?.items?.[0] && !heroMovie) {
      setHeroMovie(newMovies.items[0]);
    }
  }, [newMovies, heroMovie]);

  // Remote navigation
  useRemoteNavigation({
    onBack: () => {
      if (showSearch) {
        setShowSearch(false);
      }
    },
    onColorKey: (color) => {
      if (color === 'red') {
        setShowSearch(true);
      }
    },
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 px-tv-gutter py-6 bg-gradient-to-b from-background via-background/80 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Film className="w-8 h-8 text-primary" />
            <span className="text-tv-2xl font-bold gradient-text">StreamTV</span>
          </div>
          <nav className="flex items-center gap-8">
            <button className="text-tv-base font-medium hover:text-primary transition-colors">
              Trang Chủ
            </button>
            <button 
              onClick={() => navigate('/category/phim-le')}
              className="text-tv-base text-muted-foreground hover:text-foreground transition-colors"
            >
              Phim Lẻ
            </button>
            <button 
              onClick={() => navigate('/category/phim-bo')}
              className="text-tv-base text-muted-foreground hover:text-foreground transition-colors"
            >
              Phim Bộ
            </button>
            <button 
              onClick={() => setShowSearch(true)}
              className="text-tv-base text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
            >
              <Search className="w-5 h-5" />
              <span className="text-sm">(Đỏ)</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <HeroSection movie={heroMovie} />

      {/* Content Rows */}
      <main className="-mt-20 relative z-10 pb-20 space-y-6">
        {newMovies?.items && (
          <ContentRow 
            title="🔥 Phim Mới Cập Nhật" 
            movies={newMovies.items} 
            onMovieSelect={setHeroMovie}
          />
        )}
        
        {actionMovies?.items && (
          <ContentRow 
            title="💥 Hành Động" 
            movies={actionMovies.items}
            onMovieSelect={setHeroMovie}
          />
        )}

        {seriesMovies?.items && (
          <ContentRow 
            title="📺 Phim Bộ Đang Hot" 
            movies={seriesMovies.items}
            onMovieSelect={setHeroMovie}
          />
        )}

        {horrorMovies?.items && (
          <ContentRow 
            title="👻 Kinh Dị" 
            movies={horrorMovies.items}
            onMovieSelect={setHeroMovie}
          />
        )}
        
        {singleMovies?.items && (
          <ContentRow 
            title="🎬 Phim Lẻ Hay" 
            movies={singleMovies.items}
            onMovieSelect={setHeroMovie}
          />
        )}

        {romanceMovies?.items && (
          <ContentRow 
            title="💕 Tình Cảm" 
            movies={romanceMovies.items}
            onMovieSelect={setHeroMovie}
          />
        )}

        {comedyMovies?.items && (
          <ContentRow 
            title="😂 Hài Hước" 
            movies={comedyMovies.items}
            onMovieSelect={setHeroMovie}
          />
        )}

        {scifiMovies?.items && (
          <ContentRow 
            title="🚀 Viễn Tưởng" 
            movies={scifiMovies.items}
            onMovieSelect={setHeroMovie}
          />
        )}
      </main>

      {/* Footer hint for TV remote */}
      <footer className="fixed bottom-0 left-0 right-0 px-tv-gutter py-4 bg-gradient-to-t from-background to-transparent">
        <div className="flex justify-center gap-8 text-sm text-muted-foreground">
          <span>◀▶ Di chuyển</span>
          <span>⏎ Chọn</span>
          <span>🔴 Tìm kiếm</span>
          <span>⮌ Quay lại</span>
        </div>
      </footer>

      {/* Search Modal */}
      <SearchModal isOpen={showSearch} onClose={() => setShowSearch(false)} />
    </div>
  );
};

export default Index;
