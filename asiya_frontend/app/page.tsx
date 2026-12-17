'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import useStore from '@/store/useStore';
import { Product } from '@/types';
import ProductCard from '@/components/ProductCard';
import ProductSkeleton from '@/components/ProductSkeleton';
import HeroSlider from '@/components/HeroSlider';
import FeaturesBar from '@/components/FeaturesBar';
import CategoryList from '@/components/CategoryList';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { Sparkles, ShoppingBag } from 'lucide-react';

const CATEGORY_ICONS: Record<string, string> = {
  'Собственная пекарня и сдоба': '🥐',
  'Фрукты, овощи и зелень': '🍏',
  'Молочные продукты и сыры': '🥛',
  'Мясо, птица и гастрономия': '🥩',
  'Бакалея и крупы': '🌾',
  'Напитки, соки и воды': '🥤',
};

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get('search') || '';

  const { selectedStore, setQuickViewProduct } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>(urlSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    setSearchQuery(urlSearch);
  }, [urlSearch]);

  // Запрос к /api/products/ с параметром ?store_id={selectedStore}
  useEffect(() => {
    let isMounted = true;

    if (!selectedStore) {
      setLoading(true);
      return;
    }

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await api.get('/products/', {
          params: { store_id: selectedStore },
        });

        if (isMounted) {
          const results = Array.isArray(res.data)
            ? res.data
            : (res.data?.results || []);
          setProducts(results);
        }
      } catch (err: unknown) {
        if (isMounted) {
          console.error('Ошибка загрузки товаров:', err);
          setError('Не удалось загрузить каталог товаров для выбранного филиала.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, [selectedStore]);

  // Список категорий из полученных товаров
  const categories = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => {
      const catName = p.category?.name || 'Другое';
      map.set(catName, (map.get(catName) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({
      name,
      count,
      icon: CATEGORY_ICONS[name] || '🛒',
    }));
  }, [products]);

  // Фильтрация товаров по поисковому запросу и категории
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
      const catName = p.category?.name || 'Другое';
      const matchesCategory = selectedCategory === 'all' || catName === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  const clearSearch = () => {
    setSearchQuery('');
    router.push('/');
  };

  return (
    <div className="space-y-10 sm:space-y-12 pb-14">
      {/* 1. Главный интерактивный слайдер баннеров (в точности как в референсе) */}
      <section aria-label="Промо-слайдер">
        <HeroSlider />
      </section>

      {/* 2. Плашки преимуществ (Доставка 40 мин, 100% Свежесть, Оплата Kaspi QR, Азия Бонус) */}
      <section aria-label="Преимущества супермаркета">
        <FeaturesBar />
      </section>

      {/* 3. Покупки по категориям (Shopping by Category с плавным зумом) */}
      <section aria-label="Категории товаров">
        <CategoryList />
      </section>

      {/* 4. Популярные товары и каталог (Our Popular Products) */}
      <section aria-label="Популярные товары" className="space-y-6 pt-2">
        {/* Заголовок секции */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Свежий ассортимент</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-textMain tracking-tight">
              {selectedCategory === 'all' ? 'Популярные продукты' : selectedCategory}
            </h2>
            <p className="text-xs text-textMuted mt-0.5">
              Центр онлайн-сборки: ЖК «Жана Кала» • Доставка по всему Костанаю за 40 минут
            </p>
          </div>

          {!loading && (
            <span className="text-xs font-bold text-textMuted bg-gray-100 px-3.5 py-1.5 rounded-full w-fit">
              {filteredProducts.length} позиций в наличии
            </span>
          )}
        </div>

        {/* Если активен поиск по каталогу, показываем плашку активного фильтра */}
        {searchQuery && (
          <div className="flex items-center justify-between p-3.5 bg-red-50 border border-red-200 rounded-2xl text-sm">
            <div className="flex items-center gap-2 text-red-900">
              <span>Результаты поиска:</span>
              <span className="font-bold underline decoration-brand">«{searchQuery}»</span>
              <span className="text-xs bg-brand text-white px-2 py-0.5 rounded-full font-bold">
                {filteredProducts.length} найдено
              </span>
            </div>
            <button
              onClick={clearSearch}
              className="flex items-center gap-1 text-xs font-bold text-red-700 hover:text-red-900 bg-surface px-3 py-1.5 rounded-xl border border-red-200 shadow-sm transition-colors cursor-pointer"
            >
              <XMarkIcon className="w-3.5 h-3.5" />
              <span>Сбросить поиск</span>
            </button>
          </div>
        )}

        {/* Быстрые фильтры по категориям (табы) */}
        {!loading && categories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer shadow-xs ${
                selectedCategory === 'all'
                  ? 'bg-brand text-white shadow-sm'
                  : 'bg-surface text-gray-700 hover:bg-gray-50 border border-gray-100'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Все товары ({products.length})</span>
            </button>

            {categories.map((cat) => {
              const isActive = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer shadow-xs ${
                    isActive
                      ? 'bg-brand text-white shadow-sm'
                      : 'bg-surface text-gray-700 hover:bg-gray-50 border border-gray-100'
                  }`}
                >
                  <span className="text-sm">{cat.icon}</span>
                  <span>{cat.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ml-0.5 ${
                      isActive ? 'bg-black/20 text-white' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Ошибка */}
        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
            ⚠️ {error}
          </div>
        )}

        {/* Сетка товаров / Скелетоны */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <ProductSkeleton key={idx} />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-surface rounded-3xl border border-gray-100 p-8 sm:p-12 text-center space-y-3 shadow-premium">
            <span className="text-5xl inline-block">🔍</span>
            <h3 className="text-base font-bold text-gray-900">Товары не найдены</h3>
            <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
              Попробуйте изменить поисковый запрос, сбросить фильтры или выбрать другой филиал «Азии».
            </p>
            {(searchQuery || selectedCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-2 px-5 py-2.5 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer"
              >
                Сбросить фильтры
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={`${product.id}-${selectedStore}`}
                product={product}
                onQuickView={(p) => setQuickViewProduct(p)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Быстрый просмотр товара рендерится глобально в AppLayout */}
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="space-y-8 pb-12">
          <div className="h-64 sm:h-96 rounded-3xl bg-gray-200 animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-20 bg-gray-200 rounded-2xl animate-pulse" />
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <ProductSkeleton key={idx} />
            ))}
          </div>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
