import React from "react";

const SITE = {
  flower: "/assets/brand/site/heading-flower.svg",
  flowerLeft: "/assets/brand/site/heading-flower-left.svg",
  flowerFull: "/assets/brand/site/flower.svg",
  birds: "/assets/brand/site/birds.gif",
  sectionLeft: "/assets/brand/site/section-flower-left.svg",
  sectionRight: "/assets/brand/site/section-flower-right.svg",
};

/** Official site flower accents for auth / marketing screens */
export function FloralDecor({ side = "right" }) {
  const isRight = side === "right";
  return (
    <div
      className={`absolute top-0 ${isRight ? "right-0" : "left-0"} w-[min(42vw,320px)] h-[min(70vh,480px)] pointer-events-none -z-0 overflow-hidden`}
      aria-hidden="true"
    >
      <img
        src={isRight ? SITE.flower : SITE.flowerLeft}
        alt=""
        className={`absolute ${isRight ? "top-0 right-0" : "top-0 left-0"} w-full max-w-[280px] opacity-55`}
        decoding="async"
      />
      <img
        src={SITE.birds}
        alt=""
        className={`absolute bottom-8 ${isRight ? "right-6" : "left-6"} w-28 sm:w-36 opacity-90 drop-shadow-sm`}
        decoding="async"
      />
    </div>
  );
}

export function AmbientGlows() {
  return (
    <>
      <div className="ambient-glow ambient-glow-tl" aria-hidden="true" />
      <div className="ambient-glow pink ambient-glow-br" aria-hidden="true" />
      <img
        src={SITE.sectionLeft}
        alt=""
        className="absolute bottom-0 left-0 w-40 opacity-30 pointer-events-none select-none"
        decoding="async"
        aria-hidden="true"
      />
      <img
        src={SITE.sectionRight}
        alt=""
        className="absolute top-24 right-0 w-36 opacity-25 pointer-events-none select-none hidden sm:block"
        decoding="async"
        aria-hidden="true"
      />
    </>
  );
}

export function CornerLeaf({ position = "top-right" }) {
  const map = {
    "top-right": "top-0 right-0",
    "top-left": "top-0 left-0",
    "bottom-right": "bottom-0 right-0",
    "bottom-left": "bottom-0 left-0",
  };
  const src =
    position.includes("left") ? SITE.flowerLeft : SITE.flower;
  return (
    <img
      src={src}
      alt=""
      className={`absolute ${map[position]} w-[180px] sm:w-[220px] opacity-45 pointer-events-none select-none`}
      decoding="async"
      aria-hidden="true"
    />
  );
}

export function BrandBirds({ className = "w-28" }) {
  return (
    <img
      src={SITE.birds}
      alt=""
      className={`pointer-events-none select-none ${className}`}
      decoding="async"
      aria-hidden="true"
    />
  );
}
