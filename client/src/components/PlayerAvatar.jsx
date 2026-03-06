import { useState, useEffect } from 'react';
import { getImageUrl } from '../nameImages.js';

export default function PlayerAvatar({ name, size = 36 }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getImageUrl(name).then(url => {
      if (!cancelled) setSrc(url);
    });
    return () => { cancelled = true; };
  }, [name]);

  if (!src) {
    return (
      <div
        className="player-avatar player-avatar-placeholder"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <img
      className="player-avatar"
      src={src}
      alt={name}
      style={{ width: size, height: size }}
    />
  );
}
