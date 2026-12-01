import { useEffect, useRef, useState } from 'react';
import { loadYouTubeApi } from '../../../lib/youtube';
import { isSlowConnection } from '../../../lib/connection';

const PLAYING = 1;
const ENDED = 0;
const BUFFERING = 3;

// YouTube picks the quality itself; these are the levels that look blurry
// full-screen (144p, 240p, 360p). Above these the video is shown.
const LOW_QUALITY = ['tiny', 'small', 'medium'];
const QUALITY_CHECK_MS = 1000;
const LOW_QUALITY_GRACE_MS = 3000; // YouTube often starts low, then improves
const MAX_BUFFERING_MS = 2500;

/**
 * Background YouTube video. On a slow connection, or when playback turns
 * blurry or keeps stalling, it shows the slide's photo instead.
 */
export default function YouTubeSlide({ slide, active, muted, onPlaying, onEnded }) {
  const hostRef = useRef(null);
  const playerRef = useRef(null);
  const [slow] = useState(isSlowConnection);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [degraded, setDegraded] = useState(false);
  const callbacks = useRef({ onPlaying, onEnded });
  callbacks.current = { onPlaying, onEnded };
  const activeRef = useRef(active);
  activeRef.current = active;
  const bufferingSince = useRef(null);

  const usePhoto = slow || degraded;

  useEffect(() => {
    if (slow) return undefined;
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
              bufferingSince.current = e.data === BUFFERING ? (bufferingSince.current ?? Date.now()) : null;
              if (isPlaying) {
                try {
                  e.target.unloadModule('captions');
                  e.target.unloadModule('cc');
                } catch {
                  /* captions module not loaded */
                }
                if (activeRef.current) callbacks.current.onPlaying?.();
              }
              if (e.data === ENDED && activeRef.current) callbacks.current.onEnded?.();
            },
          },
        });
      })
      .catch(() => {
        // YouTube unreachable: keep showing the photo.
        if (!cancelled) setDegraded(true);
      });
    return () => {
      cancelled = true;
      playerRef.current?.destroy?.();
      playerRef.current = null;
    };
  }, [slow, slide.videoId, slide.start, slide.end]);

  // Slow connection: no video at all, so tell the showcase the slide has started.
  useEffect(() => {
    if (slow && active) callbacks.current.onPlaying?.();
  }, [slow, active]);

  useEffect(() => {
    const player = playerRef.current;
    if (!ready || !player) return;
    if (active && !degraded) {
      player.seekTo(slide.start, true);
      player.playVideo();
    } else {
      player.pauseVideo();
      setPlaying(false);
    }
  }, [active, ready, degraded, slide.start]);

  // While the slide plays, watch for blurry quality or long stalls.
  useEffect(() => {
    if (!active || !ready || degraded) return undefined;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      const stalled = bufferingSince.current != null && Date.now() - bufferingSince.current > MAX_BUFFERING_MS;
      let quality;
      try {
        quality = player.getPlaybackQuality?.();
      } catch {
        quality = undefined;
      }
      const blurry =
        player.getPlayerState?.() === PLAYING &&
        LOW_QUALITY.includes(quality) &&
        Date.now() - startedAt > LOW_QUALITY_GRACE_MS;
      if (stalled || blurry) {
        setDegraded(true);
        if (activeRef.current) callbacks.current.onPlaying?.();
      }
    }, QUALITY_CHECK_MS);
    return () => clearInterval(timer);
  }, [active, ready, degraded]);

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
      {!slow && (
        <div
          className={`pointer-events-none absolute left-1/2 top-1/2 h-[max(56.25vw,100%)] w-[max(177.78vh,100%)] -translate-x-1/2 -translate-y-1/2 scale-[1.18] transition-opacity duration-700 [&_iframe]:h-full [&_iframe]:w-full ${
            degraded ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div ref={hostRef} className="h-full w-full" />
        </div>
      )}
      <img
        src={slide.poster}
        alt=""
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
          active ? 'animate-ken-burns' : ''
        } ${playing && !usePhoto ? 'opacity-0' : 'opacity-100'}`}
      />
    </div>
  );
}
