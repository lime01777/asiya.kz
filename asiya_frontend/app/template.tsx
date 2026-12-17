'use client';

import React from 'react';

/**
 * Next.js Template для плавного появления страниц (Page Transition)
 * Remount-ится при каждом клиентском переходе между роутами (например, Каталог -> Товар),
 * обеспечивая мягкий fade-in за 200 мс.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="animate-page-fade w-full">
      {children}
    </div>
  );
}
