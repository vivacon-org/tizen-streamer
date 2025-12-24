import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { ArrowLeft, Maximize, Minimize, SkipBack, SkipForward, Loader2, List, X, Play, Pause, RotateCcw, RotateCw, Volume2, VolumeX } from 'lucide-react';
import { useRemoteNavigation, useWatchHistory } from '@/presentation/hooks';
import { useState, useRef, useEffect, useCallback } from 'react';
import Hls from 'hls.js';
import { config } from '@/config';

export default function Watch() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const repository = useMovieRepository();
  const { addToHistory, updateProgress, getHistoryItem } = useWatchHistory();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const lastSavedTimeRef = useRef(0);
  const resumeTimeRef = useRef<number | null>(null);
  
  const [showControls, setShowControls] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentEp, setCurrentEp] = useState(parseInt(searchParams.get('ep') || '0'));
  const [selectedServer, setSelectedServer] = useState(parseInt(searchParams.get('server') || '0'));
  const [showEpisodeList, setShowEpisodeList] = useState(false);
  const [useIframe, setUseIframe] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPosition, setHoverPosition] = useState(0);
  
  // Get resume time from URL param (for continue watching)
  const resumeTimeParam = searchParams.get('t');

  const { data, isLoading: isDataLoading } = useQuery({
    queryKey: ['movie', slug],
    queryFn: () => repository.fetchMovieDetail(slug!),
    enabled: !!slug,
  });

  const episodes = data?.episodes || [];
  const currentServer = episodes[selectedServer];
  const serverEpisodes = currentServer?.server_data || [];
  const currentEpisode = serverEpisodes[currentEp];

  // Auto fullscreen on TV (check for Tizen/webOS)
  useEffect(() => {
    const isTv = typeof window !== 'undefined' && ('tizen' in window || 'webOS' in window);
    if (isTv && containerRef.current && !document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
    }
    
    // Track fullscreen state
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Add movie to history when episode changes
  useEffect(() => {
    if (data?.movie && currentEpisode) {
      addToHistory(data.movie, {
        slug: currentEpisode.slug,
        name: currentEpisode.name,
        serverIndex: selectedServer,
      });
    }
  }, [data?.movie, currentEpisode, selectedServer, addToHistory]);

  // Restore playback position from URL param or history
  useEffect(() => {
    if (!videoRef.current || useIframe) return;
    
    // Priority 1: URL param ?t=seconds (from continue watching button)
    if (resumeTimeParam && !resumeTimeRef.current) {
      const resumeTime = parseInt(resumeTimeParam);
      if (resumeTime > 0) {
        resumeTimeRef.current = resumeTime;
        // Wait for video to be ready before seeking
        const video = videoRef.current;
        const seekWhenReady = () => {
          if (video.readyState >= 1 && resumeTimeRef.current) {
            video.currentTime = resumeTimeRef.current;
            resumeTimeRef.current = null;
          }
        };
        video.addEventListener('loadedmetadata', seekWhenReady, { once: true });
        // Also try immediately in case already loaded
        seekWhenReady();
        return;
      }
    }
    
    // Priority 2: History (if same episode)
    if (!slug) return;
    const historyItem = getHistoryItem(slug);
    if (historyItem?.progress && historyItem.progress > 0) {
      if (historyItem.episodeSlug === currentEpisode?.slug) {
        videoRef.current.currentTime = historyItem.progress;
      }
    }
  }, [slug, currentEpisode?.slug, getHistoryItem, useIframe, resumeTimeParam]);

  // Initialize HLS player
  useEffect(() => {
    if (!currentEpisode || !videoRef.current) return;
    
    const videoUrl = currentEpisode.link_m3u8;
    
    // If no m3u8 link, fallback to iframe
    if (!videoUrl) {
      setUseIframe(true);
      setIsLoading(false);
      return;
    }
    
    setUseIframe(false);
    
    // Cleanup previous HLS instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
      });
      
      hls.loadSource(videoUrl);
      hls.attachMedia(videoRef.current);
      
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsLoading(false);
        videoRef.current?.play().catch(() => {});
      });
      
      hls.on(Hls.Events.ERROR, (_, errorData) => {
        if (errorData.fatal) {
          // Fallback to iframe on fatal error
          setUseIframe(true);
          setIsLoading(false);
        }
      });
      
      hlsRef.current = hls;
    } else if (videoRef.current.canPlayType('application/vnd.apple.mpegurl')) {
      // Safari native HLS
      videoRef.current.src = videoUrl;
      setIsLoading(false);
    } else {
      setUseIframe(true);
      setIsLoading(false);
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [currentEpisode]);

  // Video event handlers with progress tracking
  useEffect(() => {
    const video = videoRef.current;
    if (!video || useIframe) return;

    const handleTimeUpdate = () => {
      const time = video.currentTime;
      setCurrentTime(time);
      
      // Save progress every 10 seconds to reduce storage writes
      if (slug && Math.abs(time - lastSavedTimeRef.current) > config.history.saveIntervalSeconds) {
        lastSavedTimeRef.current = time;
        updateProgress(slug, time, video.duration, {
          slug: currentEpisode?.slug,
          name: currentEpisode?.name,
          serverIndex: selectedServer,
        });
      }
    };
    const handleDurationChange = () => setDuration(video.duration);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => {
      setIsPlaying(false);
      // Save progress immediately when paused
      if (slug && video.currentTime > 0) {
        updateProgress(slug, video.currentTime, video.duration, {
          slug: currentEpisode?.slug,
          name: currentEpisode?.name,
          serverIndex: selectedServer,
        });
      }
    };
    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('durationchange', handleDurationChange);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('canplay', handleCanPlay);

    return () => {
      // Save final progress on unmount
      if (slug && video.currentTime > 0) {
        updateProgress(slug, video.currentTime, video.duration, {
          slug: currentEpisode?.slug,
          name: currentEpisode?.name,
          serverIndex: selectedServer,
        });
      }
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('durationchange', handleDurationChange);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('canplay', handleCanPlay);
    };
  }, [useIframe, slug, currentEpisode, selectedServer, updateProgress]);

  // Auto-hide controls
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (showControls && !showEpisodeList && isPlaying) {
      timeout = setTimeout(() => setShowControls(false), 4000);
    }
    return () => clearTimeout(timeout);
  }, [showControls, showEpisodeList, isPlaying]);

  // Playback controls
  const togglePlay = useCallback(() => {
    if (!videoRef.current || useIframe) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
  }, [isPlaying, useIframe]);

  const seek = useCallback((seconds: number) => {
    if (!videoRef.current || useIframe) return;
    videoRef.current.currentTime = Math.max(0, Math.min(duration, videoRef.current.currentTime + seconds));
  }, [duration, useIframe]);

  const toggleMute = useCallback(() => {
    if (!videoRef.current || useIframe) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(!isMuted);
  }, [isMuted, useIframe]);

  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!progressRef.current || useIframe) return;
    const rect = progressRef.current.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const newTime = percent * duration;
    if (videoRef.current && !isNaN(newTime) && isFinite(newTime)) {
      videoRef.current.currentTime = newTime;
    }
  }, [duration, useIframe]);

  // Player focus states: 'video' | 'topbar' | 'episodes'
  const [focusArea, setFocusArea] = useState<'video' | 'topbar' | 'episodes'>('video');
  const [topbarFocusIndex, setTopbarFocusIndex] = useState(0);
  const [episodeFocusIndex, setEpisodeFocusIndex] = useState(currentEp);
  
  // Top bar focusable items: back, server selector, episode list, fullscreen
  const topbarItems = ['back', 'server', 'episodes', 'fullscreen'] as const;

  // Remote navigation with full TV support
  useRemoteNavigation({
    onBack: () => {
      if (showEpisodeList) {
        setShowEpisodeList(false);
        setFocusArea('video');
      } else if (focusArea !== 'video') {
        setFocusArea('video');
        setShowControls(false);
      } else {
        navigate(`/movie/${slug}`);
      }
    },
    // OK button = context-sensitive action
    onSelect: () => {
      setShowControls(true);
      
      if (focusArea === 'topbar') {
        // Handle top bar actions
        const item = topbarItems[topbarFocusIndex];
        if (item === 'back') navigate(`/movie/${slug}`);
        else if (item === 'episodes') setShowEpisodeList(prev => !prev);
        else if (item === 'fullscreen') toggleFullscreen();
        // Server selector needs special handling - click event
        return;
      }
      
      if (focusArea === 'episodes' && showEpisodeList) {
        // Select episode
        changeEpisode(episodeFocusIndex);
        setShowEpisodeList(false);
        setFocusArea('video');
        return;
      }
      
      // Default: toggle play/pause
      if (!useIframe) {
        togglePlay();
      }
    },
    onNavigate: (dir) => {
      setShowControls(true);
      
      // Episode list navigation
      if (showEpisodeList && focusArea === 'episodes') {
        const cols = 5;
        const total = serverEpisodes.length;
        let newIndex = episodeFocusIndex;
        
        if (dir === 'up') newIndex = Math.max(0, episodeFocusIndex - cols);
        if (dir === 'down') newIndex = Math.min(total - 1, episodeFocusIndex + cols);
        if (dir === 'left') newIndex = Math.max(0, episodeFocusIndex - 1);
        if (dir === 'right') newIndex = Math.min(total - 1, episodeFocusIndex + 1);
        
        setEpisodeFocusIndex(newIndex);
        return;
      }
      
      // Top bar navigation
      if (focusArea === 'topbar') {
        if (dir === 'left') {
          setTopbarFocusIndex(Math.max(0, topbarFocusIndex - 1));
        } else if (dir === 'right') {
          setTopbarFocusIndex(Math.min(topbarItems.length - 1, topbarFocusIndex + 1));
        } else if (dir === 'down') {
          setFocusArea('video');
        }
        return;
      }
      
      // Video area navigation
      if (focusArea === 'video') {
        if (dir === 'up') {
          setFocusArea('topbar');
          setTopbarFocusIndex(0);
        } else if (dir === 'down') {
          // Show controls if hidden
          if (!showControls) {
            setShowControls(true);
          }
        } else if (dir === 'left') {
          if (!showEpisodeList) seek(-10);
        } else if (dir === 'right') {
          if (!showEpisodeList) seek(10);
        }
        return;
      }
    },
    onLongPress: (dir, isHolding) => {
      if (!videoRef.current || useIframe || showEpisodeList || focusArea !== 'video') return;
      setShowControls(true);
      if (isHolding) {
        const seekAmount = dir === 'right' ? 5 : -5;
        videoRef.current.currentTime = Math.max(0, Math.min(duration, videoRef.current.currentTime + seekAmount));
      }
    },
    onPlayPause: () => {
      if (!useIframe) togglePlay();
    },
    onPlay: () => {
      if (!useIframe && videoRef.current) videoRef.current.play();
    },
    onPause: () => {
      if (!useIframe && videoRef.current) videoRef.current.pause();
    },
    onRewind: () => seek(-30),
    onFastForward: () => seek(30),
    onColorKey: (color) => {
      setShowControls(true);
      if (color === 'blue') {
        setShowEpisodeList(prev => !prev);
        setFocusArea(showEpisodeList ? 'video' : 'episodes');
        setEpisodeFocusIndex(currentEp);
      }
      if (color === 'red' && currentEp > 0) {
        changeEpisode(currentEp - 1);
      }
      if (color === 'green' && currentEp < serverEpisodes.length - 1) {
        changeEpisode(currentEp + 1);
      }
      if (color === 'yellow') {
        toggleMute();
      }
    },
  });
  
  // Sync episode focus when episode changes
  useEffect(() => {
    setEpisodeFocusIndex(currentEp);
  }, [currentEp]);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current.requestFullscreen();
    }
  }, []);

  const changeEpisode = useCallback((index: number) => {
    setCurrentEp(index);
    setIsLoading(true);
    setCurrentTime(0);
    lastSavedTimeRef.current = 0;
  }, []);

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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

  return (
    <div 
      ref={containerRef}
      className="min-h-screen bg-black relative select-none"
      onMouseMove={() => setShowControls(true)}
    >
      {/* Video Player */}
      {useIframe ? (
        <iframe
          src={currentEpisode?.link_embed}
          className="w-full h-screen border-0"
          allowFullScreen
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        />
      ) : (
        <video
          ref={videoRef}
          className="w-full h-screen object-contain bg-black"
          playsInline
          onClick={(e) => e.stopPropagation()}
        />
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-30 pointer-events-none">
          <div className="text-center">
            <Loader2 className="w-16 h-16 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Đang tải video...</p>
          </div>
        </div>
      )}

      {/* Controls Overlay */}
      <div 
        className={`absolute inset-0 z-20 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 p-6 bg-gradient-to-b from-black/90 to-transparent">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(`/movie/${slug}`)} 
              className={`p-2 rounded-full transition-colors ${
                focusArea === 'topbar' && topbarFocusIndex === 0 
                  ? 'bg-primary text-primary-foreground ring-2 ring-primary' 
                  : 'hover:bg-white/10'
              }`}
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex-1">
              <h1 className="text-tv-xl font-semibold">{data.movie.name}</h1>
              {currentEpisode && <p className="text-muted-foreground">{currentEpisode.name}</p>}
            </div>
            {/* Server/Version selector */}
            {episodes.length > 0 && (
              <select
                value={selectedServer}
                onChange={(e) => {
                  setSelectedServer(parseInt(e.target.value));
                  setCurrentEp(0);
                  setIsLoading(true);
                }}
                className={`bg-secondary/80 pl-4 pr-8 py-2 rounded-lg text-sm cursor-pointer appearance-none bg-no-repeat bg-right transition-all ${
                  focusArea === 'topbar' && topbarFocusIndex === 1 
                    ? 'ring-2 ring-primary' 
                    : ''
                }`}
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundPosition: 'right 8px center',
                }}
              >
                {episodes.map((server, idx) => (
                  <option key={idx} value={idx} className="bg-secondary text-foreground">{server.server_name}</option>
                ))}
              </select>
            )}
            <button 
              onClick={() => {
                setShowEpisodeList(!showEpisodeList);
                setFocusArea(showEpisodeList ? 'video' : 'episodes');
                setEpisodeFocusIndex(currentEp);
              }}
              className={`p-2 rounded-full transition-colors ${
                focusArea === 'topbar' && topbarFocusIndex === 2 
                  ? 'bg-primary text-primary-foreground ring-2 ring-primary' 
                  : 'hover:bg-white/10'
              }`}
            >
              <List className="w-6 h-6" />
            </button>
            <button 
              onClick={toggleFullscreen} 
              className={`p-2 rounded-full transition-colors ${
                focusArea === 'topbar' && topbarFocusIndex === 3 
                  ? 'bg-primary text-primary-foreground ring-2 ring-primary' 
                  : 'hover:bg-white/10'
              }`}
            >
              {isFullscreen ? <Minimize className="w-6 h-6" /> : <Maximize className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Center Play Button (when paused) */}
        {!isPlaying && !isLoading && !useIframe && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <button 
              onClick={togglePlay}
              className="w-20 h-20 rounded-full bg-primary/80 flex items-center justify-center hover:bg-primary transition-colors pointer-events-auto"
            >
              <Play className="w-10 h-10 text-primary-foreground ml-1" fill="currentColor" />
            </button>
          </div>
        )}

        {/* Bottom Bar */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent">
          {/* Progress Bar */}
          {!useIframe && (
            <div 
              ref={progressRef}
              className="w-full h-2 bg-white/20 rounded-full mb-4 cursor-pointer group relative"
              onClick={handleProgressClick}
              onMouseMove={(e) => {
                if (!progressRef.current) return;
                const rect = progressRef.current.getBoundingClientRect();
                const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                setHoverTime(percent * duration);
                setHoverPosition(e.clientX - rect.left);
              }}
              onMouseLeave={() => setHoverTime(null)}
            >
              {/* Played progress */}
              <div 
                className="h-full bg-primary rounded-full relative"
                style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg" />
              </div>
              
              {/* Hover time tooltip */}
              {hoverTime !== null && duration > 0 && (
                <div 
                  className="absolute bottom-full mb-2 px-2 py-1 bg-black/90 rounded text-sm font-medium whitespace-nowrap transform -translate-x-1/2 pointer-events-none"
                  style={{ left: hoverPosition }}
                >
                  {formatTime(hoverTime)}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between">
            {/* Playback Controls */}
            <div className="flex items-center gap-3">
              {!useIframe && (
                <>
                  <button 
                    onClick={() => seek(-10)}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    title="-10s"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={togglePlay}
                    className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                  >
                    {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                  </button>
                  <button 
                    onClick={() => seek(10)}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    title="+10s"
                  >
                    <RotateCw className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={toggleMute}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                  >
                    {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </button>
                  <span className="text-sm text-muted-foreground ml-2">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </>
              )}
            </div>

            {/* Episode Navigation */}
            <div className="flex items-center gap-4">
              <button 
                onClick={() => currentEp > 0 && changeEpisode(currentEp - 1)}
                disabled={currentEp === 0}
                className={`p-2 rounded-full transition-colors ${currentEp === 0 ? 'opacity-50' : 'hover:bg-white/10'}`}
              >
                <SkipBack className="w-5 h-5" />
              </button>
              <span className="text-sm">
                {currentEp + 1} / {serverEpisodes.length}
              </span>
              <button 
                onClick={() => currentEp < serverEpisodes.length - 1 && changeEpisode(currentEp + 1)}
                disabled={currentEp >= serverEpisodes.length - 1}
                className={`p-2 rounded-full transition-colors ${currentEp >= serverEpisodes.length - 1 ? 'opacity-50' : 'hover:bg-white/10'}`}
              >
                <SkipForward className="w-5 h-5" />
              </button>
            </div>

            {/* Remote hints */}
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>← -10s</span>
              <span>→ +10s</span>
              <span>🔴 Prev</span>
              <span>🟢 Next</span>
            </div>
          </div>
        </div>
      </div>

      {/* Episode List Sidebar */}
      <div 
        className={`absolute right-0 top-0 bottom-0 w-80 bg-background/95 transform transition-transform duration-300 z-30 ${showEpisodeList ? 'translate-x-0' : 'translate-x-full'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 h-full flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Danh sách tập</h3>
            <button onClick={() => setShowEpisodeList(false)} className="p-2 hover:bg-white/10 rounded-full">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex gap-3 mb-4">
            <img 
              src={repository.getImageUrl(data.movie.poster_url)} 
              alt={data.movie.name}
              className="w-16 h-24 object-cover rounded"
            />
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm line-clamp-2">{data.movie.name}</h4>
              <p className="text-xs text-muted-foreground mt-1">{data.movie.quality}</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-5 gap-1.5">
              {serverEpisodes.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    changeEpisode(idx);
                    setShowEpisodeList(false);
                    setFocusArea('video');
                  }}
                  className={`py-2 rounded text-sm font-medium transition-all ${
                    idx === currentEp 
                      ? 'bg-primary text-primary-foreground' 
                      : focusArea === 'episodes' && idx === episodeFocusIndex
                        ? 'bg-secondary ring-2 ring-primary'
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
