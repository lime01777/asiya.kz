'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = '' }) => {
  return (
    <nav aria-label="Хлебные крошки" className={`flex items-center text-xs sm:text-sm text-textMuted ${className}`}>
      <ol className="flex items-center flex-wrap gap-1.5 sm:gap-2">
        {/* Ссылка на главную */}
        <li className="flex items-center">
          <Link
            href="/"
            className="flex items-center gap-1 hover:text-brand transition-colors text-textMuted"
            title="Главная"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Главная</span>
          </Link>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5 sm:gap-2">
              <ChevronRight className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="hover:text-brand transition-colors text-textMuted font-medium truncate max-w-[150px] sm:max-w-none"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className="font-semibold text-textMain truncate max-w-[180px] sm:max-w-none"
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
