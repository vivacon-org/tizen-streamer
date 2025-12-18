import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { HeroSection, ContentRow } from '@/components/tv/ContentRow';
import { fetchNewMovies, fetchSingleMovies, fetchSeriesMovies, Movie } from '@/services/movieApi';
import { useRemoteNavigation } from '@/hooks/useRemoteNavigation';
import { Search, Film } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Index = () => {
  const navigate = useNavigate();
  const [heroMovie, setHeroMovie] = useState<Movie | null>(null);

  // Fetch data
  const { data: newMovies } = useQuery({
    queryKey: ['newMovies'],
    queryFn: () => fetchNewMovies(1),
  });

  const { data: singleMovies } = useQuery({
    queryKey: ['singleMovies'],
    queryFn: () => fetchSingleMovies(1),
  });

  const { data: seriesMovies } = useQuery({
    queryKey: ['seriesMovies'],
    queryFn: () => fetchSeriesMovies(1),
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
      // Handle back - could show exit dialog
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
            <button className="text-tv-base text-muted-foreground hover:text-foreground transition-colors">
              Phim Lẻ
            </button>
            <button className="text-tv-base text-muted-foreground hover:text-foreground transition-colors">
              Phim Bộ
            </button>
            <button className="text-tv-base text-muted-foreground hover:text-foreground transition-colors">
              <Search className="w-6 h-6" />
            </button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <HeroSection movie={heroMovie} />

      {/* Content Rows */}
      <main className="-mt-20 relative z-10 pb-20 space-y-8">
        {newMovies?.items && (
          <ContentRow 
            title="🔥 Phim Mới Cập Nhật" 
            movies={newMovies.items} 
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
        
        {seriesMovies?.items && (
          <ContentRow 
            title="📺 Phim Bộ Đang Hot" 
            movies={seriesMovies.items}
            onMovieSelect={setHeroMovie}
          />
        )}
      </main>

      {/* Footer hint for TV remote */}
      <footer className="fixed bottom-0 left-0 right-0 px-tv-gutter py-4 bg-gradient-to-t from-background to-transparent">
        <div className="flex justify-center gap-8 text-sm text-muted-foreground">
          <span>◀▶ Di chuyển</span>
          <span>⏎ Chọn</span>
          <span>⮌ Quay lại</span>
        </div>
      </footer>
    </div>
  );
};

export default Index;
