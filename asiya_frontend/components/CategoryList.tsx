'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

export interface CategoryItem {
  id: string | number;
  name: string;
  slug: string;
  icon?: string;
  image: string;
  countText?: string;
}

const DEFAULT_CATEGORIES: CategoryItem[] = [
  {
    id: 1,
    name: 'Овощи и фрукты',
    slug: 'produce',
    icon: '🍏',
    image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400&auto=format&fit=crop&q=80',
    countText: 'от 280 ₸',
  },
  {
    id: 2,
    name: 'Свежая выпечка',
    slug: 'bakery',
    icon: '🥐',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80',
    countText: 'от 200 ₸',
  },
  {
    id: 3,
    name: 'Молоко и сыры',
    slug: 'dairy',
    icon: '🥛',
    image: 'https://images.unsplash.com/photo-1576186726188-c9d70843790f?w=600&auto=format&fit=crop&q=80',
    countText: 'от 180 ₸',
  },
  {
    id: 4,
    name: 'Мясо и птица',
    slug: 'meat',
    icon: '🥩',
    image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=600&auto=format&fit=crop&q=80',
    countText: 'от 950 ₸',
  },
  {
    id: 5,
    name: 'Напитки и соки',
    slug: 'beverages',
    icon: '🥤',
    image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=600&auto=format&fit=crop&q=80',
    countText: 'от 120 ₸',
  },
  {
    id: 6,
    name: 'Бакалея и крупы',
    slug: 'grocery',
    icon: '🌾',
    image: 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=600&auto=format&fit=crop&q=80',
    countText: 'от 250 ₸',
  },
];

interface CategoryListProps {
  categories?: CategoryItem[];
}

export const CategoryList: React.FC<CategoryListProps> = ({
  categories = DEFAULT_CATEGORIES,
}) => {
  return (
    <div className="space-y-4 select-none">
      {/* Заголовок секции */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-textMain tracking-tight">
            Покупки по категориям
          </h2>
          <p className="text-xs text-textMuted mt-0.5">
            Быстрый переход к свежим продуктам и товарам первой необходимости
          </p>
        </div>

        <Link
          href="/catalog"
          className="text-xs font-bold text-brand hover:text-brandHover transition-colors inline-flex items-center gap-1 group"
        >
          <span>Весь каталог</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* Сетка категорий (вдохновлена референсом с мягким фоном и анимацией зума) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {categories.map((cat, idx) => (
          <Link
            key={cat.id || idx}
            href={`/catalog/${cat.slug}`}
            className="group bg-surface rounded-2xl border border-gray-100 p-3 sm:p-4 shadow-premium hover:shadow-cardHover hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center justify-between cursor-pointer"
          >
            {/* Обертка изображения с зумом при ховере */}
            <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-red-50/50 mb-3 flex items-center justify-center">
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                unoptimized
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                loading="lazy"
                className="object-cover group-hover:scale-115 transition-transform duration-500 ease-out"
              />
              {/* Бейдж с иконкой */}
              {cat.icon && (
                <span className="absolute top-2 left-2 w-7 h-7 rounded-lg bg-white/90 backdrop-blur text-sm flex items-center justify-center shadow-xs">
                  {cat.icon}
                </span>
              )}
            </div>

            {/* Название и ценник "от ..." */}
            <div className="space-y-0.5 w-full">
              <h3 className="text-xs sm:text-sm font-bold text-textMain group-hover:text-brand transition-colors line-clamp-1">
                {cat.name}
              </h3>
              {cat.countText && (
                <p className="text-[11px] font-semibold text-textMuted group-hover:text-textMain transition-colors">
                  {cat.countText}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoryList;
