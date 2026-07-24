import React from "react";

/** Hosted lesson video embed. */
export default function BunnyPlayer({
  videoId,
  libraryId = "712357",
  title = "Lesson video",
  className = "",
  fill = false,
}) {
  if (!videoId) return null;
  const qs = new URLSearchParams({
    autoplay: "false",
    preload: "true",
    responsive: "true",
    rememberPosition: "true",
  });
  const src = `https://player.mediadelivery.net/embed/${libraryId}/${videoId}?${qs.toString()}`;
  const iframe = (
    <iframe
      src={src}
      title={title}
      loading="lazy"
      allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      className={fill ? "absolute inset-0 h-full w-full border-0" : "absolute inset-0 h-full w-full border-0"}
      data-testid="bunny-player"
    />
  );
  if (fill) return <div className={`absolute inset-0 ${className}`}>{iframe}</div>;
  return (
    <div className={`relative w-full overflow-hidden bg-brand-dark ${className}`} style={{ paddingTop: "56.25%" }}>
      {iframe}
    </div>
  );
}
