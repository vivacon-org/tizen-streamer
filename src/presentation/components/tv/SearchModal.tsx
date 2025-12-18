import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Loader2 } from 'lucide-react';
import { Movie } from '@/domain/entities';
import { movieRepository } from '@/infrastructure/api';
import { useRemoteNavigation } from '@/presentation/hooks';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Movie[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Remote navigation for results
  useRemoteNavigation({
    onNavigate: (dir) => {
      if (!isOpen || results.length === 0) return;
      if (dir === 'down') {
        setFocusedIndex(prev => Math.min(prev + 1, results.length - 1));
      } else if (dir === 'up') {
        setFocusedIndex(prev => Math.max(prev - 1, -1));
        if (focusedIndex <= 0) {
          inputRef.current?.focus();
        }
      }
    },
    onSelect: () => {
      if (focusedIndex >= 0 && results[focusedIndex]) {
        handleMovieSelect(results[focusedIndex]);
      }
    },
    onBack: () => {
      if (isOpen) onClose();
    },
  });

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const data = await movieRepository.searchMovies(searchQuery);
      setResults(data.items || []);
      setFocusedIndex(-1);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch(query);
    }, 500);
    return () => clearTimeout(timer);
  }, [query, handleSearch]);

  const handleMovieSelect = (movie: Movie) => {
    onClose();
    navigate(`/movie/${movie.slug}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-sm animate-fade-in">
      <div className="max-w-4xl mx-auto px-tv-gutter py-tv-safe">
        {/* Search Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm kiếm phim..."
              className="w-full pl-14 pr-4 py-4 text-tv-lg bg-secondary rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              autoFocus
            />
            {isSearching && (
              <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 animate-spin text-primary" />
            )}
          </div>
          <button
            onClick={onClose}
            className="p-4 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search Results */}
        <div className="space-y-2 max-h-[70vh] overflow-y-auto">
          {results.length === 0 && query && !isSearching && (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-tv-lg">Không tìm thấy kết quả cho "{query}"</p>
            </div>
          )}

          {results.map((movie, index) => (
            <div
              key={movie._id}
              onClick={() => handleMovieSelect(movie)}
              className={`flex gap-4 p-4 rounded-xl cursor-pointer transition-all ${
                focusedIndex === index 
                  ? 'bg-primary/20 ring-2 ring-primary scale-[1.02]' 
                  : 'bg-secondary/50 hover:bg-secondary'
              }`}
            >
              <img
                src={movieRepository.getImageUrl(movie.poster_url)}
                alt={movie.name}
                className="w-24 h-36 object-cover rounded-lg flex-shrink-0"
              />
              <div className="flex-1 flex flex-col justify-center">
                <h3 className="text-tv-lg font-semibold mb-1">{movie.name}</h3>
                <p className="text-muted-foreground mb-2">{movie.origin_name}</p>
                <div className="flex items-center gap-3">
                  <span className="quality-badge text-xs">{movie.quality || 'HD'}</span>
                  <span className="text-sm text-muted-foreground">{movie.year}</span>
                  {movie.episode_current && (
                    <span className="text-sm text-muted-foreground">{movie.episode_current}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Keyboard hint */}
        <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-8 text-sm text-muted-foreground">
          <span>▲▼ Chọn kết quả</span>
          <span>⏎ Xem phim</span>
          <span>ESC Đóng</span>
        </div>
      </div>
    </div>
  );
}
