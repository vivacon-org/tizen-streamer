import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { 
  ArrowLeft, Maximize, Minimize, SkipBack, SkipForward, Loader2, List, X, 
  Play, Pause, RotateCcw, RotateCw, Volume2, VolumeX, Settings, 
  PictureInPicture2, Monitor
} from 'lucide-react';
import { useRemoteNavigation } from '@/presentation/hooks';
import { useState, useRef, useEffect, useCallback } from 'react';
import Hls from 'hls.js';

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SEEK_SECONDS = 10;

type PlayerMode = 'iframe' | 'native';

export default function Watch() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const repository = useMovieRepository();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Player state
  const [playerMode, setPlayerMode] = useState<PlayerMode>('iframe'); // Default to iframe
  const [showControls, setShowControls] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Episode state
  const [currentEp, setCurrentEp] = useState(parseInt(searchParams.get('ep') || '0'));
  const [selectedServer, setSelectedServer] = useState(0);
  
  // UI panels
  const [showEpisodeList, setShowEpisodeList] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // Quality levels (for native mode)
  const [qualityLevels, setQualityLevels] = useState<{ height: number; index: number }[]>([]);
  const [currentQuality, setCurrentQuality] = useState(-1);

  const { data, isLoading: isDataLoading } = useQuery({
    queryKey: ['movie', slug],
    queryFn: () => repository.fetchMovieDetail(slug!),
    enabled: !!slug,
  });

  const episodes = data?.episodes || [];
  const currentServer = episodes[selectedServer];
  const serverEpisodes = currentServer?.server_data || [];
  const currentEpisode = serverEpisodes[currentEp];

  // Save/restore playback position (only for native mode)
  const getStorageKey = useCallback(() => `playback_${slug}_${currentEp}`, [slug, currentEp]);
  
  const savePosition = useCallback(() => {
    if (videoRef.current && currentTime > 10 && playerMode === 'native') {
      localStorage.setItem(getStorageKey(), currentTime.toString());
    }
  }, [currentTime, getStorageKey, playerMode]);

  // Initialize native HLS player
  useEffect(() => {
    if (playerMode !== 'native' || !currentEpisode || !videoRef.current) return;
    
    const videoUrl = currentEpisode.link_m3u8;
    if (!videoUrl) {
      setPlayerMode('iframe');
      return;
    }
    
    // Cleanup previous
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    setIsLoading(true);

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
        startLevel: -1,
      });
      
      hls.loadSource(videoUrl);
      hls.attachMedia(videoRef.current);
      
      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        setIsLoading(false);
        const levels = data.levels
          .map((level, index) => ({ height: level.height, index }))
          .filter(l => l.height)
          .sort((a, b) => b.height - a.height);
        setQualityLevels(levels);
        
        // Restore position
        const saved = localStorage.getItem(getStorageKey());
        if (saved) {
          const time = parseFloat(saved);
          if (time > 10 && videoRef.current) {
            videoRef.current.currentTime = time;
          }
        }
        
        videoRef.current?.play().catch(() => {});
      });
      
      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        setCurrentQuality(data.level);
      });
      
      hls.on(Hls.Events.ERROR, (_, data) => {
        console.error('HLS Error:', data);
        if (data.fatal) {
          console.log('Fatal HLS error, falling back to iframe');
          hls.destroy();
          hlsRef.current = null;
          setPlayerMode('iframe');
        }
      });
      
      hlsRef.current = hls;
    } else if (videoRef.current.canPlayType('application/vnd.apple.mpegurl')) {
      // Safari native HLS
      videoRef.current.src = videoUrl;
      videoRef.current.addEventListener('loadedmetadata', () => {
        setIsLoading(false);
        videoRef.current?.play().catch(() => {});
      }, { once: true });
    } else {
      setPlayerMode('iframe');
    }

    return () => {
      savePosition();
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [playerMode, currentEpisode, getStorageKey, savePosition]);

  // Video event handlers (native mode only)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || playerMode !== 'native') return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      if (video.buffered.length > 0) {
        setBuffered(video.buffered.end(video.buffered.length - 1));
      }
    };
    const handleDurationChange = () => setDuration(video.duration);
    const handlePlay = () => { setIsPlaying(true); setIsBuffering(false); };
    const handlePause = () => setIsPlaying(false);
    const handleWaiting = () => setIsBuffering(true);
    const handleCanPlay = () => { setIsLoading(false); setIsBuffering(false); };
    const handleEnded = () => {
      if (currentEp < serverEpisodes.length - 1) {
        changeEpisode(currentEp + 1);
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('durationchange', handleDurationChange);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('durationchange', handleDurationChange);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('ended', handleEnded);
    };
  }, [playerMode, currentEp, serverEpisodes.length]);

  // Iframe load handler
  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  // Save position periodically (native mode)
  useEffect(() => {
    if (playerMode !== 'native') return;
    const interval = setInterval(savePosition, 5000);
    return () => clearInterval(interval);
  }, [savePosition, playerMode]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Auto-hide controls
  const resetControlsTimeout = useCallback(() => {
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    setShowControls(true);
    if ((isPlaying || playerMode === 'iframe') && !showEpisodeList && !showSettings) {
      controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 4000);
    }
  }, [isPlaying, showEpisodeList, showSettings, playerMode]);

  useEffect(() => {
    resetControlsTimeout();
    return () => { if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current); };
  }, [resetControlsTimeout]);

  // Playback controls (native mode only)
  const togglePlay = useCallback(() => {
    if (playerMode !== 'native' || !videoRef.current) return;
    if (isPlaying) videoRef.current.pause();
    else videoRef.current.play();
  }, [isPlaying, playerMode]);

  const seek = useCallback((seconds: number) => {
    if (playerMode !== 'native' || !videoRef.current) return;
    videoRef.current.currentTime = Math.max(0, Math.min(duration, videoRef.current.currentTime + seconds));
    resetControlsTimeout();
  }, [duration, playerMode, resetControlsTimeout]);

  const seekTo = useCallback((time: number) => {
    if (playerMode !== 'native' || !videoRef.current) return;
    videoRef.current.currentTime = time;
  }, [playerMode]);

  const toggleMute = useCallback(() => {
    if (playerMode !== 'native' || !videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(!isMuted);
  }, [isMuted, playerMode]);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else containerRef.current.requestFullscreen();
  }, []);

  const togglePiP = useCallback(async () => {
    if (playerMode !== 'native' || !videoRef.current) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await videoRef.current.requestPictureInPicture();
    } catch (e) { console.error('PiP error:', e); }
  }, [playerMode]);

  const setQuality = useCallback((level: number) => {
    if (hlsRef.current) {
      hlsRef.current.currentLevel = level;
      setCurrentQuality(level);
    }
    setShowSettings(false);
  }, []);

  const switchPlayerMode = useCallback(() => {
    const newMode = playerMode === 'iframe' ? 'native' : 'iframe';
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    setPlayerMode(newMode);
    setIsLoading(true);
  }, [playerMode]);

  // Apply volume/speed changes
  useEffect(() => { if (videoRef.current) videoRef.current.volume = volume; }, [volume]);
  useEffect(() => { if (videoRef.current) videoRef.current.playbackRate = playbackSpeed; }, [playbackSpeed]);

  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (playerMode !== 'native' || !progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    seekTo(percent * duration);
  }, [duration, seekTo, playerMode]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (playerMode !== 'native') return;
      
      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'arrowleft':
          e.preventDefault();
          seek(e.shiftKey ? -30 : -SEEK_SECONDS);
          break;
        case 'arrowright':
          e.preventDefault();
          seek(e.shiftKey ? 30 : SEEK_SECONDS);
          break;
        case 'arrowup':
          e.preventDefault();
          setVolume(v => Math.min(1, v + 0.1));
          break;
        case 'arrowdown':
          e.preventDefault();
          setVolume(v => Math.max(0, v - 0.1));
          break;
        case 'm':
          toggleMute();
          break;
        case 'f':
          toggleFullscreen();
          break;
        case 'p':
          togglePiP();
          break;
        case 'escape':
          if (showSettings) setShowSettings(false);
          else if (showEpisodeList) setShowEpisodeList(false);
          break;
      }
      resetControlsTimeout();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerMode, showSettings, showEpisodeList, resetControlsTimeout, togglePlay, seek, toggleMute, toggleFullscreen, togglePiP]);

  // Remote navigation
  useRemoteNavigation({
    onBack: () => {
      if (showSettings) setShowSettings(false);
      else if (showEpisodeList) setShowEpisodeList(false);
      else navigate(-1);
    },
    onNavigate: (dir) => {
      resetControlsTimeout();
      if (showEpisodeList || showSettings) return;
      if (playerMode === 'native') {
        if (dir === 'right') seek(SEEK_SECONDS);
        if (dir === 'left') seek(-SEEK_SECONDS);
      }
    },
    onColorKey: (color) => {
      resetControlsTimeout();
      if (color === 'blue') setShowEpisodeList(!showEpisodeList);
      if (color === 'red' && currentEp > 0) changeEpisode(currentEp - 1);
      if (color === 'green' && currentEp < serverEpisodes.length - 1) changeEpisode(currentEp + 1);
      if (color === 'yellow' && playerMode === 'native') togglePlay();
    },
  });

  const changeEpisode = (index: number) => {
    localStorage.removeItem(getStorageKey());
    setCurrentEp(index);
    setIsLoading(true);
    setCurrentTime(0);
  };

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hrs > 0) return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isDataLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!data || serverEpisodes.length === 0) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <p className="text-lg text-muted-foreground">Không tìm thấy video</p>
        <button onClick={() => navigate(-1)} className="px-4 py-2 bg-secondary rounded-lg">Quay lại</button>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="min-h-screen bg-black relative select-none"
      onMouseMove={resetControlsTimeout}
      onTouchStart={resetControlsTimeout}
    >
      {/* Video Player */}
      {playerMode === 'iframe' ? (
        <iframe
          src={currentEpisode?.link_embed}
          className="w-full h-screen border-0"
          allowFullScreen
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          onLoad={handleIframeLoad}
        />
      ) : (
        <video
          ref={videoRef}
          className="w-full h-screen object-contain bg-black cursor-pointer"
          playsInline
          onClick={togglePlay}
        />
      )}

      {/* Loading/Buffering */}
      {(isLoading || isBuffering) && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10 pointer-events-none">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      )}

      {/* Controls */}
      <div className={`absolute inset-0 transition-opacity duration-200 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/10 rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-semibold truncate">{data.movie.name}</h1>
              <p className="text-sm text-muted-foreground truncate">{currentEpisode?.name}</p>
            </div>
            {episodes.length > 1 && (
              <select
                value={selectedServer}
                onChange={(e) => {
                  setSelectedServer(parseInt(e.target.value));
                  setCurrentEp(0);
                  setIsLoading(true);
                }}
                className="bg-white/10 px-3 py-1.5 rounded text-sm"
              >
                {episodes.map((server, idx) => (
                  <option key={idx} value={idx}>{server.server_name}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Center Play Button (native mode, paused) */}
        {playerMode === 'native' && !isPlaying && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
              <Play className="w-8 h-8 ml-1" fill="white" />
            </div>
          </div>
        )}

        {/* Bottom Bar */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
          {/* Progress Bar (native mode only) */}
          {playerMode === 'native' && (
            <div 
              ref={progressRef}
              className="w-full h-1.5 bg-white/20 rounded-full mb-3 cursor-pointer group relative"
              onClick={handleProgressClick}
            >
              <div className="absolute h-full bg-white/30 rounded-full" style={{ width: `${duration ? (buffered / duration) * 100 : 0}%` }} />
              <div className="absolute h-full bg-primary rounded-full" style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}>
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full scale-0 group-hover:scale-100 transition-transform" />
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            {/* Left Controls */}
            <div className="flex items-center gap-1">
              {playerMode === 'native' && (
                <>
                  <button onClick={() => seek(-SEEK_SECONDS)} className="p-2 hover:bg-white/10 rounded-full" title="-10s">
                    <RotateCcw className="w-5 h-5" />
                  </button>
                  <button onClick={togglePlay} className="p-2 hover:bg-white/10 rounded-full">
                    {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                  </button>
                  <button onClick={() => seek(SEEK_SECONDS)} className="p-2 hover:bg-white/10 rounded-full" title="+10s">
                    <RotateCw className="w-5 h-5" />
                  </button>
                  <button onClick={toggleMute} className="p-2 hover:bg-white/10 rounded-full">
                    {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </button>
                  <span className="text-xs ml-1 tabular-nums">{formatTime(currentTime)} / {formatTime(duration)}</span>
                </>
              )}
            </div>

            <div className="flex-1" />

            {/* Right Controls */}
            <div className="flex items-center gap-1">
              {/* Episode Nav */}
              <button 
                onClick={() => currentEp > 0 && changeEpisode(currentEp - 1)}
                disabled={currentEp === 0}
                className={`p-2 rounded-full ${currentEp === 0 ? 'opacity-40' : 'hover:bg-white/10'}`}
              >
                <SkipBack className="w-5 h-5" />
              </button>
              <span className="text-xs px-2">{currentEp + 1}/{serverEpisodes.length}</span>
              <button 
                onClick={() => currentEp < serverEpisodes.length - 1 && changeEpisode(currentEp + 1)}
                disabled={currentEp >= serverEpisodes.length - 1}
                className={`p-2 rounded-full ${currentEp >= serverEpisodes.length - 1 ? 'opacity-40' : 'hover:bg-white/10'}`}
              >
                <SkipForward className="w-5 h-5" />
              </button>

              {/* Settings (native mode) */}
              {playerMode === 'native' && (
                <button 
                  onClick={() => setShowSettings(!showSettings)}
                  className={`p-2 rounded-full ${showSettings ? 'bg-white/20' : 'hover:bg-white/10'}`}
                >
                  <Settings className="w-5 h-5" />
                </button>
              )}

              {/* Switch Player Mode */}
              <button 
                onClick={switchPlayerMode}
                className="p-2 hover:bg-white/10 rounded-full"
                title={playerMode === 'iframe' ? 'Switch to Native Player' : 'Switch to Embed Player'}
              >
                <Monitor className="w-5 h-5" />
              </button>

              {/* PiP (native mode) */}
              {playerMode === 'native' && (
                <button onClick={togglePiP} className="p-2 hover:bg-white/10 rounded-full" title="Picture-in-Picture">
                  <PictureInPicture2 className="w-5 h-5" />
                </button>
              )}

              {/* Episodes */}
              <button onClick={() => setShowEpisodeList(!showEpisodeList)} className="p-2 hover:bg-white/10 rounded-full">
                <List className="w-5 h-5" />
              </button>

              {/* Fullscreen */}
              <button onClick={toggleFullscreen} className="p-2 hover:bg-white/10 rounded-full">
                {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Hints */}
          <div className="flex justify-center gap-4 text-[10px] text-muted-foreground mt-2">
            {playerMode === 'native' ? (
              <>
                <span>Space: Play</span>
                <span>←→: Seek</span>
                <span>F: Fullscreen</span>
              </>
            ) : (
              <span>Use embed player controls</span>
            )}
          </div>
        </div>
      </div>

      {/* Settings Panel (native mode) */}
      {showSettings && playerMode === 'native' && (
        <div className="absolute right-4 bottom-24 bg-black/90 rounded-lg p-3 min-w-[200px] z-20">
          <div className="text-sm font-medium mb-2">Speed</div>
          <div className="flex flex-wrap gap-1 mb-3">
            {PLAYBACK_SPEEDS.map(speed => (
              <button
                key={speed}
                onClick={() => setPlaybackSpeed(speed)}
                className={`px-3 py-1 rounded text-sm ${playbackSpeed === speed ? 'bg-primary text-primary-foreground' : 'bg-white/10 hover:bg-white/20'}`}
              >
                {speed}x
              </button>
            ))}
          </div>
          
          {qualityLevels.length > 0 && (
            <>
              <div className="text-sm font-medium mb-2">Quality</div>
              <div className="space-y-1">
                <button
                  onClick={() => setQuality(-1)}
                  className={`w-full px-3 py-1.5 rounded text-sm text-left ${currentQuality === -1 ? 'bg-primary text-primary-foreground' : 'bg-white/10 hover:bg-white/20'}`}
                >
                  Auto
                </button>
                {qualityLevels.map(level => (
                  <button
                    key={level.index}
                    onClick={() => setQuality(level.index)}
                    className={`w-full px-3 py-1.5 rounded text-sm text-left ${currentQuality === level.index ? 'bg-primary text-primary-foreground' : 'bg-white/10 hover:bg-white/20'}`}
                  >
                    {level.height}p
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Episode List Sidebar */}
      <div className={`absolute right-0 top-0 bottom-0 w-72 bg-black/95 transform transition-transform duration-200 z-20 ${showEpisodeList ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-4 h-full flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Episodes</h3>
            <button onClick={() => setShowEpisodeList(false)} className="p-1.5 hover:bg-white/10 rounded-full">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-5 gap-1">
              {serverEpisodes.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => { changeEpisode(idx); setShowEpisodeList(false); }}
                  className={`py-2 rounded text-sm font-medium transition-colors ${idx === currentEp ? 'bg-primary text-primary-foreground' : 'bg-white/10 hover:bg-white/20'}`}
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