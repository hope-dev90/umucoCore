import culturePoster from '../assets/images/intore.jpg';
import miningPoster from '../assets/images/GOLD.jpg';
import museumCover from '../assets/images/pala.jpg';

// Video slides play the self-hosted clip in public/videos/ when `videoSrc` is
// set (`videoSrcLow` is a lighter 720p copy used on slow connections).
// Remove `videoSrc` to stream `videoId` from YouTube instead.
// `start`/`end` (seconds) pick the part that plays; the files are already
// trimmed, so they run from 0 to the clip's length.
// Only use clips you own or have permission to host.
export const SHOWCASE_SLIDES = [
  {
    id: 'culture',
    type: 'youtube',
    videoId: 'A_6rHN_GlCw',
    videoSrc: '/videos/culture.mp4',
    videoSrcLow: '/videos/culture-720.mp4',
    start: 0,
    end: 25,
    poster: culturePoster,
    textKey: 'showcase.culture',
  },
  {
    id: 'museum',
    type: 'museum',
    duration: 26,
    poster: museumCover,
    audioSrc: null,
    textKey: 'showcase.museum',
  },
  {
    id: 'mining',
    type: 'youtube',
    videoId: '8wJF-ozJuBA',
    videoSrc: '/videos/mining.mp4',
    videoSrcLow: '/videos/mining-720.mp4',
    start: 0,
    end: 23,
    poster: miningPoster,
    textKey: 'showcase.mining',
  },
];

export const slideDuration = (slide) => slide.duration ?? slide.end - slide.start;