import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchMovieDetail } from '@/services/movieApi';
import { ArrowLeft, Play, Pause, Volume2, VolumeX, Maximize, SkipBack, SkipForward } from 'lucide-react';
import { useRemoteNavigation } from '@/hooks/useRemoteNavigation';
import { useState, useRef, useEffect } from 'react';

export default function Watch() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [currentEp, setCurrentEp] = useState(parseInt(searchParams.get('ep') || '0'));

  const { data, isLoading } = useQuery({
    queryKey: ['movie', slug],
    queryFn: () => fetchMovieDetail(slug!),
    enabled: !!slug,
  });

  const episodes = data?.episodes[0]?.server_data || [];
  const currentEpisode = episodes[currentEp];

  // Auto-hide controls
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (showControls && isPlaying) {
      timeout = setTimeout(() => setShowControls(false), 3000);
    }
    return () => clearTimeout(timeout);
  }, [showControls, isPlaying]);

  // Remote navigation
  useRemoteNavigation({
    onBack: () => navigate(-1),
    onAction: (action) => {
      if (action === 'play' || action === 'pause') togglePlay();
    },
    onNavigate: (dir) => {
      setShowControls(true);
      if (dir === 'left') skip(-10);
      if (dir === 'right') skip(10);
    },
  });

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skip = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime += seconds;
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const percent = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(percent || 0);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (videoRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const percent = (e.clientX - rect.left) / rect.width;
      videoRef.current.currentTime = percent * videoRef.current.duration;
    }
  };

  if (isLoading || !data) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen bg-black relative"
      onMouseMove={() => setShowControls(true)}
      onClick={() => setShowControls(true)}
    >
      {/* Video Player */}
      <video
        ref={videoRef}
        src={currentEpisode?.link_m3u8}
        className="w-full h-screen object-contain"
        onTimeUpdate={handleTimeUpdate}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onClick={togglePlay}
      />

      {/* Controls Overlay */}
      <div className={`absolute inset-0 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 p-6 bg-gradient-to-b from-black/80 to-transparent">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/10 rounded-full">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-tv-xl font-semibold">{data.movie.name}</h1>
              {currentEpisode && <p className="text-muted-foreground">{currentEpisode.name}</p>}
            </div>
          </div>
        </div>

        {/* Center Play Button */}
        <div className="absolute inset-0 flex items-center justify-center">
          <button
            onClick={togglePlay}
            className="p-6 rounded-full bg-primary/80 hover:bg-primary transition-colors"
          >
            {isPlaying ? <Pause className="w-12 h-12" /> : <Play className="w-12 h-12" fill="currentColor" />}
          </button>
        </div>

        {/* Bottom Controls */}
        <div className="player-controls">
          {/* Progress Bar */}
          <div className="player-progress mb-4" onClick={handleProgressClick}>
            <div className="player-progress-fill" style={{ width: `${progress}%` }} />
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={togglePlay} className="p-2 hover:bg-white/10 rounded-full">
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </button>
              <button onClick={() => skip(-10)} className="p-2 hover:bg-white/10 rounded-full">
                <SkipBack className="w-6 h-6" />
              </button>
              <button onClick={() => skip(10)} className="p-2 hover:bg-white/10 rounded-full">
                <SkipForward className="w-6 h-6" />
              </button>
              <button onClick={() => setIsMuted(!isMuted)} className="p-2 hover:bg-white/10 rounded-full">
                {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
              </button>
            </div>

            {/* Episode Selector */}
            {episodes.length > 1 && (
              <select
                value={currentEp}
                onChange={(e) => setCurrentEp(parseInt(e.target.value))}
                className="bg-secondary px-4 py-2 rounded-lg"
              >
                {episodes.map((ep, idx) => (
                  <option key={ep.slug} value={idx}>{ep.name}</option>
                ))}
              </select>
            )}

            <button className="p-2 hover:bg-white/10 rounded-full">
              <Maximize className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
