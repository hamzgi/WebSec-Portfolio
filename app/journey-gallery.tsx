"use client";

import { useEffect, useState } from "react";

type Photo = { id: string; title: string; imageUrl: string };

export default function JourneyGallery({ photos }: { photos: Photo[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (photos.length < 2 || paused || interacting || reducedMotion) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % photos.length), 4000);
    return () => window.clearInterval(timer);
  }, [photos.length, paused, interacting, reducedMotion]);
  if (!photos.length) return null;
  const currentIndex = index % photos.length;
  const current = photos[currentIndex];
  const next = photos[(currentIndex + 1) % photos.length];
  const after = photos[(currentIndex + 2) % photos.length];
  const move = (amount: number) => setIndex((current) => (current + amount + photos.length) % photos.length);
  return (
    <div className="journey-gallery" role="region" aria-label="활동 사진 모음" aria-roledescription="슬라이드" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocus={() => setInteracting(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false); }}>
      <div className="journey-gallery-top"><span>FIELD NOTES / PHOTO LOG</span><span>{String(currentIndex + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}</span></div>
      <div className="journey-stack">
        {photos.length > 2 && <div className="journey-photo journey-photo-back" aria-hidden="true"><img src={after.imageUrl} alt="" loading="lazy" /></div>}
        {photos.length > 1 && <div className="journey-photo journey-photo-middle" aria-hidden="true"><img src={next.imageUrl} alt="" loading="lazy" /></div>}
        <figure className="journey-photo journey-photo-front" key={current.id}>
          <img src={current.imageUrl} alt={current.title} loading="lazy" />
          <figcaption><span>{current.title}</span><span aria-hidden="true">✳</span></figcaption>
        </figure>
      </div>
      {photos.length > 1 && <div className="journey-gallery-controls">
        <span className="journey-gallery-hint">MOMENTS ALONG THE WAY</span>
        <div><button type="button" onClick={() => move(-1)} aria-label="이전 활동 사진">←</button><button type="button" onClick={() => move(1)} aria-label="다음 활동 사진">→</button>{!reducedMotion && <button type="button" className="journey-pause" onClick={() => setPaused(!paused)} aria-label={paused ? "자동 넘김 재생" : "자동 넘김 일시정지"} aria-pressed={paused}>{paused ? "재생" : "일시정지"}</button>}</div>
      </div>}
    </div>
  );
}
