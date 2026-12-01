'use client';

import { useEffect, useRef } from 'react';
import { markup } from './markup';
import { initHome } from './initHome';

export default function HomeLive() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    return initHome(ref.current, markup);
  }, []);

  return <div ref={ref} dangerouslySetInnerHTML={{ __html: markup }} suppressHydrationWarning />;
}
