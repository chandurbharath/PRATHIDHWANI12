import React, { useRef, useState, useEffect } from 'react';
import { Volume2, VolumeX, SkipForward, Play } from 'lucide-react';

export default function FullScreenOpeningVideo({ onFinished }) {
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Play video automatically on first open
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setAutoplayBlocked(false);
        })
        .catch((err) => {
          console.warn('Autoplay blocked:', err);
          setAutoplayBlocked(true);
        });
    }

    // Safety timeout: If video fails or gets stuck, transition to main page after 10s
    const fallbackTimer = setTimeout(() => {
      handleComplete();
    }, 10000);

    return () => clearTimeout(fallbackTimer);
  }, []);

  const handleComplete = () => {
    setIsExiting(true);
    setTimeout(() => {
      if (onFinished) onFinished();
    }, 600); // Smooth 600ms fade-out transition
  };

  const handleManualPlay = () => {
    if (videoRef.current) {
      videoRef.current.play().then(() => {
        setAutoplayBlocked(false);
      });
    }
  };

  const toggleSound = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  return (
    <div 
      className={`fixed inset-0 z-[100] w-screen h-screen bg-black overflow-hidden select-none transition-all duration-700 ease-in-out ${
        isExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Background Fullscreen Video */}
      <video
        ref={videoRef}
        src="/opening_animation.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        onLoadedData={() => setVideoLoaded(true)}
        onEnded={handleComplete}
        className={`w-full h-full object-cover transition-opacity duration-500 ${
          videoLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ width: '100vw', height: '100vh', objectFit: 'cover' }}
      />

      {/* Top Controls: Sound & Skip Button */}
      <div className="absolute top-6 right-6 z-30 flex items-center gap-3">
        <button
          onClick={toggleSound}
          className="p-3 rounded-full bg-black/40 hover:bg-black/70 text-white/90 backdrop-blur-md border border-white/20 transition-all shadow-lg hover:scale-105"
          title={isMuted ? 'Unmute' : 'Mute'}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX className="w-5 h-5 text-gold-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
        </button>

        <button
          onClick={handleComplete}
          className="px-4 py-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md border border-white/30 text-xs font-bold transition-all shadow-lg flex items-center gap-1.5 hover:scale-105"
        >
          <span>Skip to Website</span>
          <SkipForward className="w-3.5 h-3.5 text-gold-400" />
        </button>
      </div>

      {/* Fallback Play Button if browser strictly blocked autoplay */}
      {autoplayBlocked && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-black/60 backdrop-blur-xs gap-4">
          <div className="w-16 h-16 bg-white rounded-2xl p-2 shadow-xl border border-gold-400 flex items-center justify-center">
            <img src="/rgukt_logo_clean.png" alt="RGUKT" className="w-full h-full object-contain" />
          </div>
          <button
            onClick={handleManualPlay}
            className="px-6 py-3 rounded-2xl bg-rgukt-800 hover:bg-rgukt-700 text-white font-bold text-sm shadow-2xl border border-gold-400/50 flex items-center gap-2.5 transition-all hover:scale-105"
          >
            <Play className="w-5 h-5 text-gold-400 fill-gold-400" />
            <span>Play Welcome Animation</span>
          </button>
          <button
            onClick={handleComplete}
            className="text-xs text-slate-400 hover:text-white underline transition-colors"
          >
            Or skip directly to website →
          </button>
        </div>
      )}

      {/* Elegant Bottom Progress Bar indicating duration */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2">
        <span className="text-[11px] font-semibold text-white/70 tracking-widest uppercase drop-shadow">
          Loading Prathidhwani...
        </span>
        <div className="w-48 sm:w-64 h-1 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
          <div className="h-full bg-gradient-to-r from-rgukt-500 via-gold-400 to-emerald-400 rounded-full animate-pulse w-full" />
        </div>
      </div>
    </div>
  );
}