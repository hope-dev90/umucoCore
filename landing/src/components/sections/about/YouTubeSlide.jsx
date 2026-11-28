import { useEffect, useRef, useState } from 'react';
import { loadYouTubeApi } from '../../../lib/youtube';

const PLAYING = 1;
const ENDED = 0;

export default function YouTubeSlide({ slide, active, muted, onPlaying, onEnded }) {
  const hostRef = useRef(null);
  const playerRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const callbacks = useRef({ onPlaying, onEnded });
  callbacks.current = { onPlaying, onEnded };
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    let cancelled = false;
    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !hostRef.current) return;
        playerRef.current = new YT.Player(hostRef.current, {
          host: 'https://www.youtube-nocookie.com',
          videoId: slide.videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3, 
            cc_load_policy: 0, 
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            mute: 1,
            start: slide.start,
            end: slide.end,
          },
          events: {
            onReady: (e) => {
              e.target.mute();
              setReady(true);
            },
            onStateChange: (e) => {
              const isPlaying = e.data === PLAYING;
              setPlaying(isPlaying);
              if (isPlaying) {
                try {
                  e.target.unloadModule('captions');
                  e.target.unloadModule('cc');
                } catch {
                 
                }
                if (activeRef.current) callbacks.current.onPlaying?.();
              }
              if (e.data === ENDED && activeRef.current) callbacks.current.onEnded?.();
            },
          },
        });
      })
      .catch(() => {
      });
    return () => {
      cancelled = true;
      playerRef.current?.destroy?.();
      playerRef.current = null;
    };
  }, [slide.videoId, slide.start, slide.end]);
  useEffect(() => {
    const player = playerRef.current;
    if (!ready || !player) return;
    if (active) {
      player.seekTo(slide.start, true);
      player.playVideo();
    } else {
      player.pauseVideo();
      setPlaying(false);
    }
  }, [active, ready, slide.start]);

  useEffect(() => {
    const player = playerRef.current;
    if (!ready || !player) return;
    if (muted) player.mute();
    else {
      player.unMute();
      player.setVolume(100);
    }
  }, [muted, ready]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[max(56.25vw,100%)] w-[max(177.78vh,100%)] -translate-x-1/2 -translate-y-1/2 scale-[1.18] [&_iframe]:h-full [&_iframe]:w-full">
        <div ref={hostRef} className="h-full w-full" />
      </div>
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
