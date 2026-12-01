import React, { useState } from 'react';
import './Photo.css';

/**
 * A photo from data/sectorImages.js with a loading shimmer and a fallback when
 * it cannot load. `fit="contain"` suits mineral specimens shot on a plain
 * background. No text is drawn on the photo: authors and licences are listed
 * on the Photo credits page (/credits). `credit` / `creditLink` are accepted
 * for older callers and ignored.
 */
// eslint-disable-next-line no-unused-vars
export default function Photo({ image, className = '', fit = 'cover', ratio, eager = false, credit, creditLink, fallbackLabel }) {
  const [state, setState] = useState(image ? 'loading' : 'error');
  const style = ratio ? { aspectRatio: ratio } : undefined;

  return (
    <figure className={`photo photo--${fit} is-${state} ${className}`} style={style}>
      {image && state !== 'error' && (
        <img
          src={image.src}
          alt={image.alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('ready')}
          onError={() => setState('error')}
        />
      )}
      {state === 'error' && (
        <span className="photo-fallback" role={image ? 'img' : undefined} aria-label={image?.alt}>
          {fallbackLabel}
        </span>
      )}
    </figure>
  );
}
