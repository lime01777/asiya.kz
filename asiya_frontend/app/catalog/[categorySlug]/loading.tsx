import React from 'react';
import ProductSkeleton from '@/components/ui/ProductSkeleton';
import CategorySkeleton from '@/components/ui/CategorySkeleton';

export default function Loading() {
  return (
    <div className="space-y-6 pb-20">
      {/* Хлебные крошки и заголовок */}
      <div className="space-y-3">
        <div className="h-4 w-40 bg-gray-200/80 rounded animate-pulse" />
        <div className="h-8 w-64 bg-gray-200/80 rounded-xl animate-pulse" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        {/* Десктопный скелетон сайдбара */}
        <aside className="hidden md:block bg-white rounded-3xl border border-gray-100 p-6 shadow-premium">
          <CategorySkeleton />
        </aside>

        {/* Сетка скелетонов товаров (8 карточек) */}
        <div className="md:col-span-3">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
