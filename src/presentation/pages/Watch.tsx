import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { ArrowLeft, Maximize, SkipBack, SkipForward, Loader2, List, X } from 'lucide-react';
import { useRemoteNavigation } from '@/presentation/hooks';
import { useState, useRef, useEffect } from 'react';

export default function Watch() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const repository = useMovieRepository();
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  const [showControls, setShowControls] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [currentEp, setCurrentEp] = useState(parseInt(searchParams.get('ep') || '0'));
  const [selectedServer, setSelectedServer] = useState(0);
  const [showEpisodeList, setShowEpisodeList] = useState(false);

  const { data, isLoading: isDataLoading } = useQuery({
    queryKey: ['movie', slug],
    queryFn: () => repository.fetchMovieDetail(slug!),
    enabled: !!slug,
  });

  const episodes = data?.episodes || [];
  const currentServer = episodes[selectedServer];
  const serverEpisodes = currentServer?.server_data || [];
  const currentEpisode = serverEpisodes[currentEp];

  // Auto-hide controls
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (showControls && !showEpisodeList) {
      timeout = setTimeout(() => setShowControls(false), 5000);
    }
    return () => clearTimeout(timeout);
  }, [showControls, showEpisodeList]);

  // Remote navigation
  useRemoteNavigation({
    onBack: () => {
      if (showEpisodeList) {
        setShowEpisodeList(false);
      } else {
        navigate(-1);
      }
    },
    onNavigate: (dir) => {
      setShowControls(true);
      if (dir === 'right' && !showEpisodeList) {
        setShowEpisodeList(true);
      }
      if (dir === 'left' && showEpisodeList) {
        setShowEpisodeList(false);
      }
    },
    onColorKey: (color) => {
      if (color === 'blue') {
        setShowEpisodeList(!showEpisodeList);
      }
      if (color === 'red' && currentEp > 0) {
        changeEpisode(currentEp - 1);
      }
      if (color === 'green' && currentEp < serverEpisodes.length - 1) {
        changeEpisode(currentEp + 1);
      }
    },
  });

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current.requestFullscreen();
    }
  };

  const changeEpisode = (index: number) => {
    setCurrentEp(index);
    setIsLoading(true);
  };

  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  if (isDataLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-16 h-16 animate-spin text-primary" />
      </div>
    );
  }

  if (!data || serverEpisodes.length === 0) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <p className="text-xl text-muted-foreground">Không tìm thấy video</p>
        <button onClick={() => navigate(-1)} className="btn-tv-secondary">
          Quay lại
        </button>
      </div>
    );
  }

  // Use embed URL for cross-origin playback
  const videoUrl = currentEpisode?.link_embed;

  return (
    <div 
      ref={containerRef}
      className="min-h-screen bg-black relative"
      onMouseMove={() => setShowControls(true)}
    >
      {/* Video Player (Iframe) */}
      <iframe
        ref={iframeRef}
        src={videoUrl}
        className="w-full h-screen border-0"
        allowFullScreen
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        onLoad={handleIframeLoad}
      />

      {/* Loading Overlay - only show briefly */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-10 animate-fade-in">
          <div className="text-center">
            <Loader2 className="w-16 h-16 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Đang tải video...</p>
            <p className="text-sm text-muted-foreground/60 mt-2">Nhấn Play để bắt đầu xem</p>
          </div>
        </div>
      )}

      {/* Controls Overlay */}
      <div className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 p-6 bg-gradient-to-b from-black/90 to-transparent pointer-events-auto">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex-1">
              <h1 className="text-tv-xl font-semibold">{data.movie.name}</h1>
              {currentEpisode && <p className="text-muted-foreground">{currentEpisode.name}</p>}
            </div>
            {/* Server Selector */}
            {episodes.length > 1 && (
              <select
                value={selectedServer}
                onChange={(e) => {
                  setSelectedServer(parseInt(e.target.value));
                  setCurrentEp(0);
                  setIsLoading(true);
                }}
                className="bg-secondary/80 px-4 py-2 rounded-lg text-sm"
              >
                {episodes.map((server, idx) => (
                  <option key={idx} value={idx}>{server.server_name}</option>
                ))}
              </select>
            )}
            <button 
              onClick={() => setShowEpisodeList(!showEpisodeList)}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <List className="w-6 h-6" />
            </button>
            <button onClick={toggleFullscreen} className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <Maximize className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent pointer-events-auto">
          <div className="flex items-center justify-between">
            {/* Episode Navigation */}
            <div className="flex items-center gap-4">
              <button 
                onClick={() => currentEp > 0 && changeEpisode(currentEp - 1)}
                disabled={currentEp === 0}
                className={`p-3 rounded-full transition-colors ${currentEp === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/10'}`}
              >
                <SkipBack className="w-5 h-5" />
              </button>
              <span className="text-sm">
                {currentEpisode?.name} / {serverEpisodes.length} tập
              </span>
              <button 
                onClick={() => currentEp < serverEpisodes.length - 1 && changeEpisode(currentEp + 1)}
                disabled={currentEp >= serverEpisodes.length - 1}
                className={`p-3 rounded-full transition-colors ${currentEp >= serverEpisodes.length - 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/10'}`}
              >
                <SkipForward className="w-5 h-5" />
              </button>
            </div>

            {/* Remote hints */}
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <span>🔴 Tập trước</span>
              <span>🟢 Tập sau</span>
              <span>🔵 DS tập</span>
            </div>
          </div>
        </div>
      </div>

      {/* Episode List Sidebar */}
      <div className={`absolute right-0 top-0 bottom-0 w-96 bg-background/95 backdrop-blur-sm transform transition-transform duration-300 z-20 ${showEpisodeList ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-tv-lg font-semibold">Danh sách tập</h3>
            <button onClick={() => setShowEpisodeList(false)} className="p-2 hover:bg-white/10 rounded-full">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Poster */}
          <div className="flex gap-4 mb-6">
            <img 
              src={repository.getImageUrl(data.movie.poster_url)} 
              alt={data.movie.name}
              className="w-24 h-36 object-cover rounded-lg"
            />
            <div>
              <h4 className="font-medium mb-1">{data.movie.name}</h4>
              <p className="text-sm text-muted-foreground mb-2">{data.movie.origin_name}</p>
              <span className="quality-badge text-xs">{data.movie.quality}</span>
            </div>
          </div>

          {/* Episodes Grid */}
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-4 gap-2">
              {serverEpisodes.map((ep, idx) => (
                <button
                  key={ep.slug}
                  onClick={() => {
                    changeEpisode(idx);
                    setShowEpisodeList(false);
                  }}
                  className={`py-3 px-2 rounded-lg text-sm font-medium transition-all ${
                    idx === currentEp 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-secondary/50 hover:bg-secondary'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
