import React from 'react';

/** Hosted video embed player (views / watch time collected by the video host). */
export default function BunnyPlayer({
  videoId,
  libraryId,
  embedUrl,
  title = 'Video',
  heatmap = false,
  className = '',
}) {
  if (!videoId && !embedUrl) {
    return (
      <div
        className={`aspect-video rounded-xl bg-[var(--surface-container)] flex items-center justify-center text-sm text-[var(--ink-muted)] ${className}`}
      >
        No video selected
      </div>
    );
  }

  let src = embedUrl;
  if (!src && libraryId && videoId) {
    const qs = new URLSearchParams({
      responsive: 'true',
      preload: 'true',
      autoplay: 'false',
    });
    if (heatmap) qs.set('showHeatmap', 'true');
    src = `https://player.mediadelivery.net/embed/${libraryId}/${videoId}?${qs.toString()}`;
  }

  return (
    <div className={`relative w-full overflow-hidden rounded-xl bg-black ${className}`} style={{ paddingTop: '56.25%' }}>
      <iframe
        src={src}
        title={title}
        loading="lazy"
        allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
        data-testid="bunny-player"
      />
    </div>
  );
}
