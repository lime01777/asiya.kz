import React from 'react';

export default function ProductLoading() {
  return (
    <main className="min-h-screen bg-background pb-20 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Хлебные крошки */}
        <div className="flex items-center gap-2 animate-pulse">
          <div className="h-4 w-20 bg-gray-200/80 rounded" />
          <div className="h-4 w-4 bg-gray-200/80 rounded" />
          <div className="h-4 w-28 bg-gray-200/80 rounded" />
          <div className="h-4 w-4 bg-gray-200/80 rounded" />
          <div className="h-4 w-40 bg-gray-200/80 rounded" />
        </div>

        {/* Основная карточка товара */}
        <div className="bg-surface rounded-3xl shadow-premium p-4 sm:p-8 lg:p-10 border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start animate-pulse">
          {/* Левая колонка: Галерея фото */}
          <div className="space-y-4">
            <div className="relative aspect-square w-full bg-gray-100 rounded-3xl shadow-md border border-gray-100/90 flex items-center justify-center p-6 overflow-hidden">
              <div className="w-24 h-24 rounded-3xl bg-gray-200/70" />
            </div>

            <div className="flex items-center gap-3 overflow-hidden pb-2 pt-1">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gray-100 border border-gray-200 shrink-0"
                />
              ))}
            </div>
          </div>

          {/* Правая колонка: Инфо и покупка */}
          <div className="space-y-6 flex flex-col justify-between h-full">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-4 w-28 bg-gray-100 rounded-md" />
                <div className="h-6 w-20 bg-gray-100 rounded-full" />
              </div>

              <div className="space-y-2">
                <div className="h-8 w-4/5 bg-gray-200 rounded-xl" />
                <div className="h-6 w-2/5 bg-gray-200 rounded-lg" />
              </div>

              <div className="h-4 w-48 bg-gray-100 rounded-md" />

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2">
                <div className="h-8 w-36 bg-gray-200 rounded-lg" />
                <div className="h-4 w-28 bg-gray-100 rounded" />
              </div>

              <div className="h-12 w-full bg-gray-200 rounded-2xl" />
            </div>

            <div className="pt-6 border-t border-gray-100 space-y-3">
              <div className="h-5 w-40 bg-gray-200 rounded-md" />
              <div className="space-y-2">
                <div className="h-4 w-full bg-gray-100 rounded" />
                <div className="h-4 w-5/6 bg-gray-100 rounded" />
                <div className="h-4 w-2/3 bg-gray-100 rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
