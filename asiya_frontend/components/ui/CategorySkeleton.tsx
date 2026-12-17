import React from 'react';

interface CategorySkeletonProps {
  className?: string;
}

export const CategorySkeleton: React.FC<CategorySkeletonProps> = ({ className = '' }) => {
  return (
    <div className={`space-y-6 animate-pulse select-none ${className}`}>
      {/* 1. Раздел: Категории каталога */}
      <div className="space-y-3">
        <div className="h-3.5 bg-gray-200 rounded-md w-24 mb-1" />
        <div className="space-y-1.5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-8 bg-gray-100 rounded-xl w-full flex items-center px-3"
            >
              <div
                className="h-3 bg-gray-200/80 rounded"
                style={{ width: `${60 + (i % 3) * 15}%` }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* 2. Раздел: Фильтр цен */}
      <div className="space-y-3 pt-5 border-t border-gray-100">
        <div className="h-3.5 bg-gray-200 rounded-md w-20" />
        {/* Инпуты от и до */}
        <div className="flex items-center gap-2">
          <div className="flex-1 h-9 bg-gray-100 rounded-xl" />
          <div className="w-2 h-0.5 bg-gray-200" />
          <div className="flex-1 h-9 bg-gray-100 rounded-xl" />
        </div>
        {/* Ползунок */}
        <div className="h-2 bg-gray-100 rounded-lg w-full mt-2" />
      </div>

      {/* 3. Раздел: Бренды */}
      <div className="space-y-3 pt-5 border-t border-gray-100">
        <div className="h-3.5 bg-gray-200 rounded-md w-16" />
        {/* Поле поиска брендов */}
        <div className="h-8 bg-gray-100 rounded-xl w-full" />
        {/* Список чекбоксов */}
        <div className="space-y-2.5 pt-1">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-md bg-gray-200/80 flex-shrink-0" />
              <div
                className="h-3 bg-gray-100 rounded"
                style={{ width: `${50 + (i % 4) * 12}%` }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* 4. Раздел: Особые предложения */}
      <div className="space-y-3 pt-5 border-t border-gray-100">
        <div className="h-3.5 bg-gray-200 rounded-md w-32" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="h-3 bg-gray-100 rounded w-28" />
              <div className="w-10 h-6 bg-gray-200/70 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategorySkeleton;
