import { useEffect, useRef, useState } from 'react';
import { isSlowConnection } from '../../../lib/connection';

/**
 * Plays a self-hosted clip (slide.videoSrc) instead of YouTube.
 * Same props as YouTubeSlide, so VideoShowcase can use either one.
 * The poster stays on screen until the video is actually playing.
 */
export default function LocalVideoSlide({ slide, active, muted, onPlaying, onEnded }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [slow] = useState(isSlowConnection);
  const src = slow && slide.videoSrcLow ? slide.videoSrcLow : slide.videoSrc;
  const callbacks = useRef({ onPlaying, onEnded });
  callbacks.current = { onPlaying, onEnded };
  const activeRef = useRef(active);
  activeRef.current = active;

  const start = slide.start ?? 0;
  const end = slide.end;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (active) {
      try {
        video.currentTime = start;
      } catch {
        /* metadata not loaded yet; the browser starts at 0 */
      }
      video.play().catch(() => {
        /* autoplay blocked: poster stays visible, the slide timer still advances */
      });
    } else {
      video.pause();
      setPlaying(false);
    }
  }, [active, start]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  const handleTimeUpdate = (e) => {
    if (end != null && e.currentTarget.currentTime >= end) {
      e.currentTarget.pause();
      if (activeRef.current) callbacks.current.onEnded?.();
    }
  };

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        src={src}
        poster={slide.poster}
        muted
        playsInline
        preload={active ? 'auto' : 'metadata'}
        onPlaying={() => {
          setPlaying(true);
          if (activeRef.current) callbacks.current.onPlaying?.();
        }}
        onPause={() => setPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => activeRef.current && callbacks.current.onEnded?.()}
        aria-hidden="true"
      />
      <img
        src={slide.poster}
        alt=""
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
          active ? 'animate-ken-burns' : ''
        } ${playing ? 'opacity-0' : 'opacity-100'}`}
      />
    </div>
  );
}
