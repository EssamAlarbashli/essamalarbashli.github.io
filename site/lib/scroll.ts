'use client';

import Lenis from 'lenis';
import { useEffect, type RefObject } from 'react';
import { clamp } from './math';

/**
 * One requestAnimationFrame loop runs the whole page. Lenis advances first, then each
 * section reads its own position and writes styles straight to its elements, so
 * scrolling never causes a React render.
 */
type Frame = (time: number) => void;
const frames = new Set<Frame>();
let lenis: Lenis | null = null;

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function startScroll() {
  if (!prefersReducedMotion()) lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1.1 });
  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    frames.forEach((fn) => fn(time));
    document.documentElement.dataset.ready = '';
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
}

/**
 * One section on screen at a time. When the visitor stops scrolling with the edge between two
 * sections in view, the page finishes the move in the direction they
 * were going, unless they had barely started it.
 */
export function settleOnSections() {
  let moved = false;
  let touching = false;
  let lastY = window.scrollY;
  let still = 0;
  let down = true;
  const onMove = () => { moved = true; still = performance.now(); };
  const onTouch = (e: TouchEvent) => { touching = e.touches.length > 0; onMove(); };
  const wheelLike = ['wheel', 'keydown', 'pointerdown'] as const;
  const touchLike = ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const;
  wheelLike.forEach((type) => window.addEventListener(type, onMove, { passive: true }));
  touchLike.forEach((type) => window.addEventListener(type, onTouch, { passive: true }));

  const stop = onFrame((time) => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) > 0.5) { down = y > lastY; lastY = y; still = time; return; }
    if (!lenis || !moved || touching || time - still < 180) return;
    moved = false;
    const vh = window.innerHeight;
    for (const el of document.querySelectorAll<HTMLElement>('[data-panel]')) {
      const { top } = el.getBoundingClientRect();
      // A sliver at the bottom can be the phone browser's own bar, so leave it.
      if (top < 4 || top > vh - 90) continue;
      lenis.scrollTo(y + (top < vh * (down ? 0.75 : 0.25) ? top : top - vh), { duration: 0.7 });
      return;
    }
  });
  return () => {
    stop();
    wheelLike.forEach((type) => window.removeEventListener(type, onMove));
    touchLike.forEach((type) => window.removeEventListener(type, onTouch));
  };
}

export function scrollToId(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  if (lenis) lenis.scrollTo(target, { duration: 1.8 });
  else target.scrollIntoView();
}

/** Same condition as the phone layout in globals.css. */
const PHONE = '(max-width: 599px), (max-width: 1100px) and (orientation: portrait)';

export type StageInfo = { vw: number; vh: number; small: boolean; resized: boolean };

/**
 * Drives a tall section with a sticky child. `render` receives 0 when the section's top
 * meets the top of the screen and 1 when the sticky child is about to let go. It only
 * runs while the section is on screen and something has changed.
 */
export function useStage(
  ref: RefObject<HTMLElement | null>,
  render: (el: HTMLElement, p: number, info: StageInfo) => void,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const phone = window.matchMedia(PHONE);
    let last = -1;
    let size = '';
    const frame = () => {
      const rect = el.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      if (rect.bottom < -vh || rect.top > vh * 2) return;
      const p = clamp(-rect.top / Math.max(1, rect.height - vh));
      const now = `${vw}x${vh}`;
      const resized = now !== size;
      if (!resized && Math.abs(p - last) < 0.00005) return;
      last = p;
      size = now;
      render(el, p, { vw, vh, small: phone.matches, resized });
    };
    frames.add(frame);
    // Widths change once the web font arrives, so measure again.
    document.fonts?.ready.then(() => { size = ''; });
    return () => { frames.delete(frame); };
  }, [ref, render]);
}

export function onFrame(fn: Frame) {
  frames.add(fn);
  return () => { frames.delete(fn); };
}
