import { useState, useCallback, useRef, useEffect, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Loader2 } from 'lucide-react';
import { VoiceSearchButton } from '@/presentation/components/VoiceSearchButton';
import { Movie } from '@/domain/entities';
import { movieRepository } from '@/infrastructure/api';
import { useRemoteNavigation } from '@/presentation/hooks';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Memoized search result item
const SearchResultItem = memo(function SearchResultItem({ 
  movie, 
  isFocused, 
  onClick 
}: { 
  movie: Movie; 
  isFocused: boolean; 
  onClick: () => void;
}) {
  const imageUrl = movie.thumb_url || movie.poster_url;
  
  return (
    <div
      onClick={onClick}
      className={`flex gap-4 p-4 rounded-xl cursor-pointer transition-all ${
        isFocused 
          ? 'bg-primary/20 ring-2 ring-primary scale-[1.02]' 
          : 'bg-secondary/50 hover:bg-secondary'
      }`}
    >
      <img
        src={movieRepository.getImageUrl(imageUrl)}
        alt=""
        className="w-20 h-28 object-cover rounded-lg flex-shrink-0"
        loading="lazy"
      />
      <div className="flex-1 flex flex-col justify-center min-w-0">
        <h3 className="text-lg font-semibold mb-1 truncate">{movie.name}</h3>
        <p className="text-muted-foreground text-sm mb-2 truncate">{movie.origin_name}</p>
        <div className="flex items-center gap-3">
          <span className="quality-badge text-xs">{movie.quality || 'HD'}</span>
          <span className="text-sm text-muted-foreground">{movie.year}</span>
        </div>
      </div>
    </div>
  );
});

export const SearchModal = memo(function SearchModal({ isOpen, onClose }: SearchModalProps) {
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
    // Reset state when closing
    if (!isOpen) {
      setQuery('');
      setResults([]);
      setFocusedIndex(-1);
    }
  }, [isOpen]);

  // Remote navigation
  useRemoteNavigation({
    onNavigate: (dir) => {
      if (!isOpen || results.length === 0) return;
      if (dir === 'down') {
        setFocusedIndex(prev => Math.min(prev + 1, results.length - 1));
      } else if (dir === 'up') {
        setFocusedIndex(prev => {
          const newIndex = prev - 1;
          if (newIndex < 0) inputRef.current?.focus();
          return Math.max(newIndex, -1);
        });
      }
    },
    onSelect: () => {
      if (focusedIndex >= 0 && results[focusedIndex]) {
        handleMovieSelect(results[focusedIndex]);
      }
    },
    onBack: () => isOpen && onClose(),
  });

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const data = await movieRepository.searchMovies(query);
        setResults(data.items?.slice(0, 10) || []); // Limit results for performance
        setFocusedIndex(-1);
      } catch (error) {
        console.error('Search error:', error);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const handleMovieSelect = useCallback((movie: Movie) => {
    onClose();
    navigate(`/movie/${movie.slug}`);
  }, [navigate, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-background/95 animate-fade-in">
      <div className="max-w-3xl mx-auto px-8 py-12">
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
              className="w-full pl-14 pr-4 py-4 text-lg bg-secondary rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
              autoFocus
            />
            {isSearching && (
              <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 animate-spin text-primary" />
            )}
          </div>
          <VoiceSearchButton 
            onResult={(text) => setQuery(text)} 
            size="lg"
          />
          <button
            onClick={onClose}
            className="p-4 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Results */}
        <div className="space-y-2 max-h-[65vh] overflow-y-auto">
          {results.length === 0 && query && !isSearching && (
            <div className="text-center py-12 text-muted-foreground">
              Không tìm thấy kết quả cho "{query}"
            </div>
          )}

          {results.map((movie, index) => (
            <SearchResultItem
              key={movie._id}
              movie={movie}
              isFocused={focusedIndex === index}
              onClick={() => handleMovieSelect(movie)}
            />
          ))}
        </div>

        {/* Keyboard hints */}
        <div className="fixed bottom-8 left-0 right-0 flex justify-center gap-8 text-sm text-muted-foreground">
          <span>▲▼ Chọn</span>
          <span>⏎ Xem</span>
          <span>ESC Đóng</span>
        </div>
      </div>
    </div>
  );
});
