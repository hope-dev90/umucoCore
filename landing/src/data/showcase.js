import culturePoster from '../assets/images/intore.jpg';
import miningPoster from '../assets/images/GOLD.jpg';
import museumCover from '../assets/images/pala.jpg';

export const SHOWCASE_SLIDES = [
  {
    id: 'culture',
    type: 'youtube',
    videoId: 'A_6rHN_GlCw',
    start: 3,
    end: 28,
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
    start: 15,
    end: 38,
    poster: miningPoster,
    textKey: 'showcase.mining',
  },
];

export const slideDuration = (slide) => slide.duration ?? slide.end - slide.start;