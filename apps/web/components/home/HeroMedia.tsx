'use client';

import React, { useEffect, useRef, useState } from 'react';
import { preload } from 'react-dom';

interface Variant {
  desktop: string;
  mobile: string;
  poster: string;
}

const HYDERABAD: Variant = {
  desktop: '/video/hero-hyderabad.mp4',
  mobile: '/video/hero-hyderabad-mobile.mp4',
  poster: '/video/hero-hyderabad.jpg',
};

const BENGALURU: Variant = {
  desktop: '/video/hero-bengaluru.mp4',
  mobile: '/video/hero-bengaluru-mobile.mp4',
  poster: '/video/hero-bengaluru.jpg',
};

// Optimised encodes for known hero videos. The legacy 32 MB '/herovideo.mp4' (still the CMS
// default in older saved settings) maps to its trimmed, compressed version.
const KNOWN: Record<string, Variant> = {
  '/herovideo.mp4': HYDERABAD,
  '/video/hero-hyderabad.mp4': HYDERABAD,
  '/herovideo-bengaluru.mp4': BENGALURU,
  '/video/hero-bengaluru.mp4': BENGALURU,
};

// Unknown URLs (e.g. a new Bengaluru clip or a CMS-supplied URL) play as-is for both sizes and
// show the Hyderabad poster until their first frame is ready.
export function variantFor(url: string): Variant {
  return KNOWN[url] || { desktop: url, mobile: url, poster: HYDERABAD.poster };
}

// Background video costs data and CPU; skip it where the visitor has asked us to.
function shouldPlayVideo() {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conn?.saveData) return false;
  if (conn?.effectiveType && /2g$/.test(conn.effectiveType)) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return true;
}

export interface HeroMediaProps {
  /** Video for the selected city. */
  videoUrl: string;
  /** Video to use if `videoUrl` fails to load. */
  fallbackUrl: string;
}

export function HeroMedia({ videoUrl, fallbackUrl }: HeroMediaProps) {
  const [enabled, setEnabled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  const ref = useRef<HTMLVideoElement | null>(null);

  // Start the video only after the page has loaded and the main thread is idle, so it never
  // competes with the poster, fonts and scripts on first load.
  useEffect(() => {
    if (!shouldPlayVideo()) return;
    setIsMobile(window.matchMedia('(max-width: 767px)').matches);
    let idleId: number | undefined;
    let timerId: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => setEnabled(true), { timeout: 2500 });
      } else {
        timerId = setTimeout(() => setEnabled(true), 1200);
      }
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timerId !== undefined) clearTimeout(timerId);
    };
  }, []);

  const requested = failed.includes(videoUrl) ? fallbackUrl : videoUrl;
  const variant = variantFor(requested);
  const src = enabled ? (isMobile ? variant.mobile : variant.desktop) : undefined;

  // Fetch the poster at high priority during server render: it is the hero's first paint.
  preload(variant.poster, { as: 'image', fetchPriority: 'high' });

  // A source change swaps the video in place (same element, same size, so the first frame never
  // counts as a new, larger paint than the poster). Start playback, retrying on first
  // interaction for browsers that hold autoplay until the user touches the page.
  useEffect(() => {
    const el = ref.current;
    if (!src || !el) return;
    const play = () => {
      el.muted = true;
      el.play().catch(() => {});
    };
    play();
    window.addEventListener('pointerdown', play, { once: true });
    window.addEventListener('touchstart', play, { once: true });
    return () => {
      window.removeEventListener('pointerdown', play);
      window.removeEventListener('touchstart', play);
    };
  }, [src]);

  return (
    <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <video
        ref={ref}
        data-testid="hero-video"
        src={src}
        poster={variant.poster}
        muted
        loop
        playsInline
        autoPlay
        preload={src ? 'auto' : 'none'}
        onError={() => {
          if (src && requested !== fallbackUrl) setFailed((f) => [...f, requested]);
        }}
        className="absolute inset-0 h-full w-full object-cover object-[center_70%]"
      />
    </div>
  );
}
