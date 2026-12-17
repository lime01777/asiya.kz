'use client';

import React, { useEffect, useState, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import useStore from '@/store/useStore';
import { Product } from '@/types';
import ProductCard from '@/components/ProductCard';
import ProductSkeleton from '@/components/ProductSkeleton';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import SearchBar from '@/components/SearchBar';
import {
  Search,
  Sparkles,
  ArrowRight,
  ShoppingBag,
  PackageOpen,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const POPULAR_SEARCH_TAGS = [
  'Томаты',
  'Огурцы',
  'Хлеб',
  'Молоко',
  'Сметана',
  'Говядина',
  'Бананы',
  'Яблоки',
  'Сыр',
  'Чай',
];

const POPULAR_CATEGORIES = [
  { name: 'Овощи и фрукты', slug: 'produce', icon: '🍏' },
  { name: 'Молочные продукты', slug: 'dairy', icon: '🥛' },
  { name: 'Свежая выпечка', slug: 'bakery', icon: '🥐' },
  { name: 'Мясо и птица', slug: 'meat', icon: '🥩' },
  { name: 'Бакалея', slug: 'grocery', icon: '🌾' },
  { name: 'Напитки', slug: 'beverages', icon: '🥤' },
];

function formatProductCount(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod100 >= 11 && mod100 <= 19) {
    return `${count} товаров`;
  }
  if (mod10 === 1) {
    return `${count} товар`;
  }
  if (mod10 >= 2 && mod10 <= 4) {
    return `${count} товара`;
  }
  return `${count} товаров`;
}

function SearchResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { selectedStore } = useStore();

  const query = (searchParams.get('q') || searchParams.get('search') || '').trim();

  const [products, setProducts] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  // Хиты продаж для карусели в пустом состоянии
  const [hitProducts, setHitProducts] = useState<Product[]>([]);
  const carouselRef = useRef<HTMLDivElement>(null);

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const scrollAmount = direction === 'left' ? -320 : 320;
    carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  // Загрузка хитов продаж, если результаты поиска пусты
  useEffect(() => {
    if (products.length === 0 && query && !loading) {
      api
        .get('/products/', {
          params: { store_id: selectedStore || undefined },
        })
        .then((res) => {
          const list: Product[] = Array.isArray(res.data)
            ? res.data
            : res.data?.results || [];
          setHitProducts(list.slice(0, 10));
        })
        .catch((err) => {
          console.error('Ошибка загрузки хитов продаж:', err);
        });
    }
  }, [products.length, query, loading, selectedStore]);

  useEffect(() => {
    let isMounted = true;

    if (!query) {
      setProducts([]);
      setTotalCount(0);
      setLoading(false);
      return;
    }

    setLoading(true);

    api
      .get('/products/', {
        params: {
          search: query,
          store_id: selectedStore || undefined,
        },
      })
      .then((res) => {
        if (isMounted) {
          const list: Product[] = Array.isArray(res.data)
            ? res.data
            : res.data?.results || [];
          const count: number =
            typeof res.data?.count === 'number' ? res.data.count : list.length;

          setProducts(list);
          setTotalCount(count);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Ошибка загрузки результатов поиска:', err);
        if (isMounted) {
          setProducts([]);
          setTotalCount(0);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [query, selectedStore]);

  const breadcrumbs = [
    { label: 'Поиск', href: '/search' },
    ...(query ? [{ label: `«${query}»` }] : []),
  ];

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* Хлебные крошки */}
      <Breadcrumbs items={breadcrumbs} />

      {/* Поисковая шапка с полем ввода */}
      <div className="bg-gradient-to-r from-red-50/70 via-white to-gray-50 border border-gray-100 rounded-3xl p-4 sm:p-8 shadow-premium">
        <div className="max-w-3xl space-y-4">
          <div className="flex items-center gap-2 text-brand font-bold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Умный поиск товаров по Костанаю</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-textMain tracking-tight">
            {query ? (
              <>
                Результаты поиска:{' '}
                <span className="text-brand">«{query}»</span>
              </>
            ) : (
              'Поиск продуктов в супермаркете «Азия»'
            )}
          </h1>

          <p className="text-xs sm:text-sm text-textMuted">
            Находите любимые продукты, свежую выпечку и товары со скидками.
            Поиск понимает опечатки (например, «памидор» найдет «Томаты»).
          </p>

          {/* Строка поиска для уточнения запроса */}
          <div className="pt-2">
            <SearchBar
              initialQuery={query}
              placeholder="Что вы хотите найти? Например: молоко, багет, мясо..."
              className="max-w-2xl"
              inputClassName="bg-white border-gray-200"
            />
          </div>

          {/* Популярные теги запросов */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-xs font-semibold text-textMuted">
              Часто ищут:
            </span>
            {POPULAR_SEARCH_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => router.push(`/search?q=${encodeURIComponent(tag)}`)}
                className={`text-xs px-2.5 py-1 rounded-xl border transition-all cursor-pointer ${
                  query.toLowerCase() === tag.toLowerCase()
                    ? 'bg-brand text-white border-brand font-semibold shadow-xs'
                    : 'bg-white hover:bg-gray-100 text-textMain border-gray-200'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Информационный бейдж о количестве найденных товаров */}
      {query && !loading && (
        <div className="flex items-center justify-between flex-wrap gap-2 px-1">
          <div className="flex items-center gap-2 text-sm text-textMain">
            <span className="font-bold text-base sm:text-lg">
              {formatProductCount(totalCount)}
            </span>
            <span className="text-textMuted text-xs sm:text-sm">
              в выбранном филиале супермаркета
            </span>
          </div>

          {products.length > 0 && (
            <Link
              href="/catalog"
              className="text-xs font-semibold text-brand hover:text-brandHover flex items-center gap-1 transition-colors"
            >
              <span>Смотреть весь каталог</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}

      {/* Список товаров / Загрузка / Пустое состояние */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-6">
          {Array.from({ length: 10 }).map((_, index) => (
            <ProductSkeleton key={index} />
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : query ? (
        /* Пустое состояние (когда по запросу ничего не нашлось) */
        <div className="space-y-8 animate-in fade-in duration-300">
          <div className="bg-surface rounded-3xl border border-gray-100 p-6 sm:p-10 text-center max-w-2xl mx-auto shadow-premium space-y-6">
            {/* Иконка грустного смайла / пустой коробки */}
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-inner border border-amber-200/60">
              <PackageOpen className="w-10 h-10 sm:w-12 sm:h-12 stroke-[1.8]" />
              <span className="absolute -bottom-1 -right-1 text-2xl select-none" role="img" aria-label="Грустный смайл">
                🙁
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-black text-textMain tracking-tight">
                Мы не нашли &laquo;{query}&raquo;, но у нас много других свежих продуктов
              </h2>
              <p className="text-xs sm:text-sm text-textMuted max-w-md mx-auto leading-relaxed">
                Проверьте правильность написания слов, используйте более общие термины или выберите товары из категорий ниже.
              </p>
            </div>

            {/* Быстрый переход по категориям */}
            <div className="pt-2">
              <div className="text-xs font-bold text-textMuted uppercase tracking-wider mb-3">
                Популярные категории
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 text-left">
                {POPULAR_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/catalog/${cat.slug}`}
                    className="p-3 rounded-2xl bg-gray-50 hover:bg-red-50/60 border border-gray-100 hover:border-red-200 transition-all flex items-center gap-2.5 group"
                  >
                    <span className="text-xl flex-shrink-0">{cat.icon}</span>
                    <span className="text-xs font-semibold text-textMain group-hover:text-brand transition-colors truncate">
                      {cat.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/catalog"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand hover:bg-brandHover text-white px-6 py-3 rounded-xl font-bold text-sm shadow-xs transition-all cursor-pointer active:scale-95"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Перейти в каталог</span>
              </Link>
              <Link
                href="/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-textMain px-6 py-3 rounded-xl font-semibold text-sm transition-all"
              >
                <span>На главную</span>
              </Link>
            </div>
          </div>

          {/* 3. Карусель "Хиты продаж" */}
          {hitProducts.length > 0 && (
            <div className="bg-surface rounded-3xl border border-gray-100 p-5 sm:p-8 shadow-premium space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-red-50 text-brand flex items-center justify-center text-lg shadow-xs">
                    🔥
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-textMain tracking-tight">
                      Хиты продаж
                    </h3>
                    <p className="text-xs text-textMuted">
                      Популярные товары, которые выбирают покупатели супермаркета «Азия»
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollCarousel('left')}
                    className="w-8 h-8 rounded-full border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-600 hover:text-brand transition-colors cursor-pointer shadow-xs active:scale-95"
                    aria-label="Назад"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarousel('right')}
                    className="w-8 h-8 rounded-full border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-600 hover:text-brand transition-colors cursor-pointer shadow-xs active:scale-95"
                    aria-label="Вперед"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Карусель товаров */}
              <div
                ref={carouselRef}
                className="flex gap-4 overflow-x-auto pb-3 pt-1 no-scrollbar scroll-smooth snap-x snap-mandatory"
              >
                {hitProducts.map((product) => (
                  <div
                    key={product.id}
                    className="w-[190px] sm:w-[220px] flex-shrink-0 snap-start"
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Пустое состояние при открытии /search без параметров */
        <div className="bg-surface rounded-3xl border border-gray-100 p-6 sm:p-10 text-center max-w-2xl mx-auto shadow-premium space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 text-gray-500 flex items-center justify-center mx-auto">
            <Search className="w-8 h-8 text-gray-400" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-textMain">
              Введите поисковый запрос
            </h2>
            <p className="text-xs sm:text-sm text-textMuted max-w-md mx-auto">
              Воспользуйтесь строкой поиска выше, чтобы найти нужные продукты в
              супермаркете «Азия» в Костанае.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 text-left pt-2">
            {POPULAR_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/catalog/${cat.slug}`}
                className="p-3 rounded-2xl bg-gray-50 hover:bg-red-50/60 border border-gray-100 hover:border-red-200 transition-all flex items-center gap-2.5 group"
              >
                <span className="text-xl flex-shrink-0">{cat.icon}</span>
                <span className="text-xs font-semibold text-textMain group-hover:text-brand transition-colors truncate">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 pb-12">
          <div className="h-8 w-48 bg-gray-100 animate-pulse rounded-lg" />
          <div className="h-44 bg-gray-100 animate-pulse rounded-3xl" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-6">
            {Array.from({ length: 10 }).map((_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        </div>
      }
    >
      <SearchResultsContent />
    </Suspense>
  );
}
