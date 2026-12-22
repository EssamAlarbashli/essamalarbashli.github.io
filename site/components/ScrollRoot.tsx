'use client';

import { useEffect } from 'react';
import { scrollToId, startScroll } from '@/lib/scroll';

/** Starts the page's single scroll loop and sends in-page links through it. */
export function ScrollRoot({ children }: { children: React.ReactNode }) {
  useEffect(() => startScroll(), []);

  const onClick = (event: React.MouseEvent) => {
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    scrollToId(link.hash.slice(1));
  };

  return <div onClick={onClick}>{children}</div>;
}
