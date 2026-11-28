import React, { useState } from 'react';
import './Photo.css';

/**
 * A photo from data/sectorImages.js with a loading shimmer, a fallback when it
 * cannot load, and its credit. `fit="contain"` suits mineral specimens shot on
 * a plain background. Inside a link (a clickable card) pass `creditLink={false}`
 * so the credit is plain text rather than a nested link.
 */
export default function Photo({ image, className = '', fit = 'cover', ratio, eager = false, credit = true, creditLink = true, fallbackLabel }) {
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
      {credit && image && state === 'ready' && (
        <figcaption className="photo-credit">
          {creditLink ? (
            <a href={image.page} target="_blank" rel="noopener noreferrer">
              {image.credit} · {image.license}
            </a>
          ) : <span>{image.credit} · {image.license}</span>}
        </figcaption>
      )}
    </figure>
  );
}
