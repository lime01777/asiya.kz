import React from 'react';

interface ProductSkeletonProps {
  className?: string;
}

export const ProductSkeleton: React.FC<ProductSkeletonProps> = ({ className = '' }) => {
  return (
    <div
      className={`bg-surface rounded-2xl border border-gray-100 p-3.5 sm:p-4 shadow-premium flex flex-col justify-between h-full relative animate-pulse select-none overflow-hidden ${className}`}
    >
      {/* Кнопка "В избранное" (в правом верхнем углу) */}
      <div className="absolute top-2 right-2 z-10 w-9 h-9 rounded-full bg-gray-100/90" />

      {/* Верхняя часть карточки */}
      <div>
        {/* Блок изображения (aspect-square) */}
        <div className="relative aspect-square w-full bg-gray-100/80 rounded-xl flex items-center justify-center p-2 overflow-hidden mb-2.5">
          {/* Скелетон бейджа скидки/метки */}
          <div className="absolute top-2 left-2 w-10 h-4 bg-gray-200/70 rounded-md" />
          {/* Центровой плейсхолдер картинки */}
          <div className="w-16 h-16 rounded-2xl bg-gray-200/40" />
        </div>

        {/* Название товара: 2 строчки */}
        <div className="space-y-1.5 mb-2.5">
          <div className="h-3.5 bg-gray-100 rounded-md w-11/12" />
          <div className="h-3.5 bg-gray-100 rounded-md w-3/5" />
        </div>

        {/* Рейтинг (5 звездочек и число 4.8) */}
        <div className="flex items-center gap-1.5 my-1.5">
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="w-3.5 h-3.5 rounded-full bg-gray-100" />
            ))}
          </div>
          <div className="h-3 bg-gray-100 rounded-md w-6 ml-1" />
        </div>
      </div>

      {/* Нижняя часть: Цена и Кнопка «В корзину» */}
      <div className="mt-2 pt-2 border-t border-gray-50">
        {/* Блок цены */}
        <div className="flex items-baseline justify-between mb-2.5">
          <div className="flex items-baseline gap-1.5">
            <div className="h-5 bg-gray-200/90 rounded-md w-24" />
            <div className="h-3 bg-gray-100 rounded-md w-8" />
          </div>
          <div className="h-3 bg-gray-100 rounded-md w-10" />
        </div>

        {/* Кнопка действия «В корзину» */}
        <div className="w-full h-10 rounded-xl bg-gray-200/80" />
      </div>
    </div>
  );
};

export default ProductSkeleton;
