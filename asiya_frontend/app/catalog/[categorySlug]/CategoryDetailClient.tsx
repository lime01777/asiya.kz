'use client';

import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import useStore from '@/store/useStore';
import { Product } from '@/types';
import ProductCard from '@/components/ProductCard';
import ProductSkeleton from '@/components/ui/ProductSkeleton';
import CategorySkeleton from '@/components/ui/CategorySkeleton';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import {
  SlidersHorizontal,
  X,
  Search,
  RotateCcw,
  Check,
  Sparkles,
  ArrowUpDown,
  Scale,
} from 'lucide-react';

const CATEGORY_NAMES: Record<string, string> = {
  bakery: 'Собственная пекарня и сдоба',
  produce: 'Фрукты, овощи и зелень',
  dairy: 'Молочные продукты и сыры',
  meat: 'Мясо, птица и гастрономия',
  grocery: 'Бакалея и крупы',
  beverages: 'Напитки, соки и воды',
};

const CATEGORIES_LIST = [
  { slug: 'produce', name: 'Овощи и фрукты' },
  { slug: 'dairy', name: 'Молочные продукты' },
  { slug: 'meat', name: 'Мясо и птица' },
  { slug: 'bakery', name: 'Свежая выпечка' },
  { slug: 'grocery', name: 'Бакалея' },
  { slug: 'beverages', name: 'Напитки' },
];

const DEFAULT_BRANDS: Record<string, string[]> = {
  produce: ['Агрофирма', 'Фермерское хозяйство', 'Природный продукт', 'Импорт', 'Тепличный комбинат'],
  dairy: ['ДЕП', 'Молочный комбинат', 'Фермерское', 'Danone', 'President', 'FoodMaster'],
  meat: ['Азия Кулинария', 'Курочка Ряба', 'Мясной двор', 'Халал Ферма', 'Импорт'],
  bakery: ['Пекарня Азия', 'Французский багет', 'Хлебозавод №1', 'Костанай-Нан'],
  grocery: ['Корона', 'Цесна', 'Барилла', 'Шедевр', 'Маслодел', 'Увелка'],
  beverages: ['TASSAY', 'Asu', 'Coca-Cola', 'DADA', 'Gracio', 'Borjomi'],
};

export default function CategoryProductsPage({
  initialCategorySlug,
}: {
  initialCategorySlug?: string;
} = {}) {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const categorySlug =
    initialCategorySlug !== undefined
      ? initialCategorySlug
      : String(params?.categorySlug || '');
  const isAllCategories = !categorySlug || categorySlug === 'all';
  const { selectedStore, setQuickViewProduct } = useStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [categoryName, setCategoryName] = useState<string>(
    isAllCategories ? 'Каталог всех товаров' : (CATEGORY_NAMES[categorySlug] || categorySlug)
  );
  const [loading, setLoading] = useState<boolean>(true);

  // 1. Фильтры (инициализация из URL)
  const [priceMin, setPriceMin] = useState<string>(searchParams.get('min_price') || '');
  const [priceMax, setPriceMax] = useState<string>(searchParams.get('max_price') || '');
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    searchParams.get('brands') ? searchParams.get('brands')!.split(',').filter(Boolean) : []
  );
  const [brandSearch, setBrandSearch] = useState<string>('');

  // Тип товара: null - любой, true - весовой, false - штучный
  const [weightFilter, setWeightFilter] = useState<'all' | 'weight' | 'piece'>(() => {
    const val = searchParams.get('is_weight');
    if (val === 'true') return 'weight';
    if (val === 'false') return 'piece';
    return 'all';
  });

  // Особые предложения (iOS тогглы)
  const [onlyInStock, setOnlyInStock] = useState<boolean>(
    searchParams.get('in_stock') === 'true'
  );
  const [onlyDiscount, setOnlyDiscount] = useState<boolean>(
    searchParams.get('has_discount') === 'true'
  );
  const [onlyNew, setOnlyNew] = useState<boolean>(
    searchParams.get('is_new') === 'true'
  );

  // Сортировка
  const [sortBy, setSortBy] = useState<string>(searchParams.get('sort') || 'popular');

  // Мобильная шторка фильтров
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);

  // Свайп вниз для закрытия шторки фильтров на мобильных
  const [filterTouchStartY, setFilterTouchStartY] = useState<number | null>(null);
  const [filterDragOffsetY, setFilterDragOffsetY] = useState<number>(0);
  const isFilterDraggingRef = useRef<boolean>(false);

  // Перехват кнопки «Назад» на Android при открытой шторке фильтров
  useEffect(() => {
    if (!isMobileDrawerOpen) return;

    window.history.pushState({ modal: 'filters-drawer' }, '');

    const handlePopState = () => {
      setIsMobileDrawerOpen(false);
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isMobileDrawerOpen]);

  const handleCloseFilterDrawer = () => {
    if (typeof window !== 'undefined' && window.history.state?.modal === 'filters-drawer') {
      window.history.back();
    } else {
      setIsMobileDrawerOpen(false);
    }
  };

  const handleFilterTouchStart = (e: React.TouchEvent) => {
    setFilterTouchStartY(e.touches[0].clientY);
    isFilterDraggingRef.current = true;
  };

  const handleFilterTouchMove = (e: React.TouchEvent) => {
    if (!isFilterDraggingRef.current || filterTouchStartY === null) return;
    const currentY = e.touches[0].clientY;
    const diff = currentY - filterTouchStartY;
    if (diff > 0) {
      setFilterDragOffsetY(diff);
    }
  };

  const handleFilterTouchEnd = () => {
    if (filterDragOffsetY > 70) {
      handleCloseFilterDrawer();
    }
    setFilterDragOffsetY(0);
    setFilterTouchStartY(null);
    isFilterDraggingRef.current = false;
  };

  // Синхронизация фильтров в URL query string
  const syncUrlParams = useCallback(
    (updates: {
      pMin?: string;
      pMax?: string;
      brands?: string[];
      wFilter?: 'all' | 'weight' | 'piece';
      inStock?: boolean;
      discount?: boolean;
      isNew?: boolean;
      sort?: string;
    }) => {
      const qMin = updates.pMin !== undefined ? updates.pMin : priceMin;
      const qMax = updates.pMax !== undefined ? updates.pMax : priceMax;
      const qBrands = updates.brands !== undefined ? updates.brands : selectedBrands;
      const qWeight = updates.wFilter !== undefined ? updates.wFilter : weightFilter;
      const qInStock = updates.inStock !== undefined ? updates.inStock : onlyInStock;
      const qDiscount = updates.discount !== undefined ? updates.discount : onlyDiscount;
      const qNew = updates.isNew !== undefined ? updates.isNew : onlyNew;
      const qSort = updates.sort !== undefined ? updates.sort : sortBy;

      const p = new URLSearchParams();
      if (qMin) p.set('min_price', qMin);
      if (qMax) p.set('max_price', qMax);
      if (qBrands.length > 0) p.set('brands', qBrands.join(','));
      if (qWeight === 'weight') p.set('is_weight', 'true');
      if (qWeight === 'piece') p.set('is_weight', 'false');
      if (qInStock) p.set('in_stock', 'true');
      if (qDiscount) p.set('has_discount', 'true');
      if (qNew) p.set('is_new', 'true');
      if (qSort && qSort !== 'popular') p.set('sort', qSort);

      const qs = p.toString();
      const basePath = isAllCategories ? '/catalog' : `/catalog/${categorySlug}`;
      router.replace(`${basePath}${qs ? `?${qs}` : ''}`, { scroll: false });
    },
    [
      categorySlug,
      isAllCategories,
      onlyDiscount,
      onlyInStock,
      onlyNew,
      priceMax,
      priceMin,
      router,
      selectedBrands,
      sortBy,
      weightFilter,
    ]
  );

  // Загрузка товаров категории из API
  useEffect(() => {
    let isMounted = true;

    const fetchCategoryProducts = async () => {
      try {
        setLoading(true);

        const res = await api.get('/products/', {
          params: {
            store_id: selectedStore,
            ...(isAllCategories ? {} : { category: categorySlug }),
          },
        });

        if (isMounted) {
          const list: Product[] = Array.isArray(res.data)
            ? res.data
            : (res.data?.results || []);

          setProducts(list);

          if (isAllCategories) {
            setCategoryName('Каталог всех товаров');
          } else if (list.length > 0 && list[0].category?.name) {
            setCategoryName(list[0].category.name);
          } else if (CATEGORY_NAMES[categorySlug]) {
            setCategoryName(CATEGORY_NAMES[categorySlug]);
          }
        }
      } catch (err) {
        console.error('Ошибка загрузки товаров категории:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCategoryProducts();

    return () => {
      isMounted = false;
    };
  }, [categorySlug, isAllCategories, selectedStore]);

  // Список брендов для текущей категории (из товаров + дефолтный список)
  const availableBrands = useMemo(() => {
    const brandsSet = new Set<string>();

    // Добавляем бренды из каталога товаров
    products.forEach((p) => {
      const lower = p.name.toLowerCase();
      if (lower.includes('деп')) brandsSet.add('ДЕП');
      if (lower.includes('корона')) brandsSet.add('Корона');
      if (lower.includes('tassay')) brandsSet.add('TASSAY');
      if (lower.includes('цесна')) brandsSet.add('Цесна');
      if (lower.includes('курочка ряба')) brandsSet.add('Курочка Ряба');
      if (lower.includes('азия')) brandsSet.add('Азия Кулинария');
    });

    // Дополняем бренды по категории
    const categoryDefaults = DEFAULT_BRANDS[categorySlug] || [
      'Агрофирма',
      'Фермерское хозяйство',
      'Природный продукт',
      'Импорт',
    ];
    categoryDefaults.forEach((b) => brandsSet.add(b));

    return Array.from(brandsSet);
  }, [categorySlug, products]);

  // Фильтрация брендов по строке поиска в сайдбаре
  const filteredBrandsList = useMemo(() => {
    if (!brandSearch.trim()) return availableBrands;
    return availableBrands.filter((b) =>
      b.toLowerCase().includes(brandSearch.toLowerCase())
    );
  }, [availableBrands, brandSearch]);

  // Фильтрация и сортировка товаров
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const price = parseFloat(String(p.price || '0'));
        const stock = parseFloat(String(p.stock || '0'));

        // 1. Цена
        if (priceMin && price < parseFloat(priceMin)) return false;
        if (priceMax && price > parseFloat(priceMax)) return false;

        // 2. Тип товара
        if (weightFilter === 'weight' && !p.is_weight) return false;
        if (weightFilter === 'piece' && p.is_weight) return false;

        // 3. Особые предложения
        if (onlyInStock && (stock <= 0 || price <= 0)) return false;
        if (onlyDiscount && p.id % 3 !== 0) return false;
        if (onlyNew && p.id % 2 !== 0) return false;

        // 4. Бренды
        if (selectedBrands.length > 0) {
          const matchBrand = selectedBrands.some((brand) =>
            p.name.toLowerCase().includes(brand.toLowerCase())
          );
          if (!matchBrand) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = parseFloat(String(a.price || '0'));
        const priceB = parseFloat(String(b.price || '0'));

        if (sortBy === 'price_asc') return priceA - priceB;
        if (sortBy === 'price_desc') return priceB - priceA;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return 0; // popular (по умолчанию)
      });
  }, [
    products,
    priceMin,
    priceMax,
    weightFilter,
    onlyInStock,
    onlyDiscount,
    onlyNew,
    selectedBrands,
    sortBy,
  ]);

  // Количество активных фильтров
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (priceMin || priceMax) count++;
    if (selectedBrands.length > 0) count += selectedBrands.length;
    if (weightFilter !== 'all') count++;
    if (onlyInStock) count++;
    if (onlyDiscount) count++;
    if (onlyNew) count++;
    return count;
  }, [priceMin, priceMax, selectedBrands, weightFilter, onlyInStock, onlyDiscount, onlyNew]);

  // Сброс всех фильтров
  const handleResetFilters = () => {
    setPriceMin('');
    setPriceMax('');
    setSelectedBrands([]);
    setBrandSearch('');
    setWeightFilter('all');
    setOnlyInStock(false);
    setOnlyDiscount(false);
    setOnlyNew(false);
    syncUrlParams({
      pMin: '',
      pMax: '',
      brands: [],
      wFilter: 'all',
      inStock: false,
      discount: false,
      isNew: false,
    });
  };

  // Переключение бренда
  const toggleBrand = (brand: string) => {
    const next = selectedBrands.includes(brand)
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand];
    setSelectedBrands(next);
    syncUrlParams({ brands: next });
  };

  // Обработчики изменения цены
  const handlePriceMinChange = (val: string) => {
    setPriceMin(val);
    syncUrlParams({ pMin: val });
  };

  const handlePriceMaxChange = (val: string) => {
    setPriceMax(val);
    syncUrlParams({ pMax: val });
  };

  // Компонент контента фильтров (используется и в Desktop Sidebar, и в Mobile BottomSheet)
  const FilterContent = (
    <div className="space-y-6">
      {/* 1. ГРУППА ФИЛЬТРОВ: Цена, ₸ */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-xs text-gray-900 uppercase tracking-wider">
            Цена, ₸
          </h3>
          {(priceMin || priceMax) && (
            <button
              onClick={() => {
                setPriceMin('');
                setPriceMax('');
                syncUrlParams({ pMin: '', pMax: '' });
              }}
              className="text-[11px] text-brand hover:underline font-bold cursor-pointer"
            >
              Сбросить
            </button>
          )}
        </div>

        {/* Два инпута с серым фоном */}
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-gray-100/80 rounded-xl px-3 py-2 flex items-center border border-transparent focus-within:border-brand focus-within:bg-white transition-all">
            <span className="text-xs text-gray-400 mr-1.5 select-none font-medium">от</span>
            <input
              type="number"
              inputMode="decimal"
              placeholder="0"
              value={priceMin}
              onChange={(e) => handlePriceMinChange(e.target.value)}
              className="w-full bg-transparent text-base sm:text-xs font-bold text-gray-900 outline-none"
            />
            <span className="text-xs text-gray-400 ml-1 select-none">₸</span>
          </div>

          <span className="text-gray-300 font-bold select-none">—</span>

          <div className="flex-1 bg-gray-100/80 rounded-xl px-3 py-2 flex items-center border border-transparent focus-within:border-brand focus-within:bg-white transition-all">
            <span className="text-xs text-gray-400 mr-1.5 select-none font-medium">до</span>
            <input
              type="number"
              inputMode="decimal"
              placeholder="5000"
              value={priceMax}
              onChange={(e) => handlePriceMaxChange(e.target.value)}
              className="w-full bg-transparent text-base sm:text-xs font-bold text-gray-900 outline-none"
            />
            <span className="text-xs text-gray-400 ml-1 select-none">₸</span>
          </div>
        </div>

        {/* Range Slider (Ползунок цен) */}
        <div className="pt-2">
          <input
            type="range"
            min={100}
            max={6000}
            step={50}
            value={priceMax ? Number(priceMax) : 6000}
            onChange={(e) => handlePriceMaxChange(e.target.value)}
            className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-buy focus:outline-none"
          />
          <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1 select-none">
            <span>100 ₸</span>
            <span>3 000 ₸</span>
            <span>6 000 ₸</span>
          </div>
        </div>
      </div>

      {/* 2. ГРУППА ФИЛЬТРОВ: Бренды */}
      <div className="space-y-3 pt-5 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-xs text-gray-900 uppercase tracking-wider">
            Бренды
          </h3>
          {selectedBrands.length > 0 && (
            <button
              onClick={() => {
                setSelectedBrands([]);
                syncUrlParams({ brands: [] });
              }}
              className="text-[11px] text-brand hover:underline font-bold cursor-pointer"
            >
              Сбросить
            </button>
          )}
        </div>

        {/* Поисковый инпут по брендам */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Поиск бренда..."
            value={brandSearch}
            onChange={(e) => setBrandSearch(e.target.value)}
            className="w-full bg-gray-100/70 border border-transparent focus:border-brand focus:bg-white rounded-xl pl-8 pr-3 py-1.5 text-base sm:text-xs text-gray-800 placeholder-gray-400 outline-none transition-all"
          />
          {brandSearch && (
            <button
              onClick={() => setBrandSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Список чекбоксов со скроллбаром */}
        <div className="max-h-48 overflow-y-auto space-y-2 pr-1.5 scrollbar-thin scrollbar-thumb-gray-200">
          {filteredBrandsList.length === 0 ? (
            <div className="text-[11px] text-gray-400 py-2 text-center">Бренд не найден</div>
          ) : (
            filteredBrandsList.map((brand) => {
              const isChecked = selectedBrands.includes(brand);
              return (
                <label
                  key={brand}
                  className="flex items-center justify-between gap-2.5 text-xs text-gray-700 hover:text-gray-900 cursor-pointer select-none group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                        isChecked
                          ? 'bg-buy border-buy text-white'
                          : 'border-gray-300 bg-white group-hover:border-gray-400'
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className="truncate">{brand}</span>
                  </div>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={isChecked}
                    onChange={() => toggleBrand(brand)}
                  />
                </label>
              );
            })
          )}
        </div>
      </div>

      {/* 3. ГРУППА ФИЛЬТРОВ: Тип товара */}
      <div className="space-y-3 pt-5 border-t border-gray-100">
        <h3 className="font-extrabold text-xs text-gray-900 uppercase tracking-wider">
          Тип товара
        </h3>
        <div className="space-y-2">
          {/* Весовой товар */}
          <label className="flex items-center gap-2.5 text-xs text-gray-700 hover:text-gray-900 cursor-pointer select-none group">
            <div
              className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                weightFilter === 'weight'
                  ? 'bg-buy border-buy text-white'
                  : 'border-gray-300 bg-white group-hover:border-gray-400'
              }`}
            >
              {weightFilter === 'weight' && <Check className="w-3 h-3 stroke-[3]" />}
            </div>
            <div className="flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-amber-500" />
              <span>Весовой товар</span>
            </div>
            <input
              type="checkbox"
              className="sr-only"
              checked={weightFilter === 'weight'}
              onChange={() => {
                const next = weightFilter === 'weight' ? 'all' : 'weight';
                setWeightFilter(next);
                syncUrlParams({ wFilter: next });
              }}
            />
          </label>

          {/* Штучный товар */}
          <label className="flex items-center gap-2.5 text-xs text-gray-700 hover:text-gray-900 cursor-pointer select-none group">
            <div
              className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                weightFilter === 'piece'
                  ? 'bg-buy border-buy text-white'
                  : 'border-gray-300 bg-white group-hover:border-gray-400'
              }`}
            >
              {weightFilter === 'piece' && <Check className="w-3 h-3 stroke-[3]" />}
            </div>
            <div className="flex items-center gap-1.5">
              <span>Штучный товар</span>
            </div>
            <input
              type="checkbox"
              className="sr-only"
              checked={weightFilter === 'piece'}
              onChange={() => {
                const next = weightFilter === 'piece' ? 'all' : 'piece';
                setWeightFilter(next);
                syncUrlParams({ wFilter: next });
              }}
            />
          </label>
        </div>
      </div>

      {/* 4. ГРУППА ФИЛЬТРОВ: Особые предложения (iOS тогглы) */}
      <div className="space-y-4 pt-5 border-t border-gray-100">
        <h3 className="font-extrabold text-xs text-gray-900 uppercase tracking-wider">
          Особые предложения
        </h3>

        <div className="space-y-3">
          {/* Только в наличии */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-800">
              Только в наличии
            </span>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => {
                  const val = e.target.checked;
                  setOnlyInStock(val);
                  syncUrlParams({ inStock: val });
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-buy"></div>
            </label>
          </div>

          {/* Со скидкой */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-gray-800">Со скидкой</span>
              <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-brand/10 text-brand">
                -15%
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyDiscount}
                onChange={(e) => {
                  const val = e.target.checked;
                  setOnlyDiscount(val);
                  syncUrlParams({ discount: val });
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-buy"></div>
            </label>
          </div>

          {/* Новинки */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-gray-800">Новинки</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyNew}
                onChange={(e) => {
                  const val = e.target.checked;
                  setOnlyNew(val);
                  syncUrlParams({ isNew: val });
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-buy"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Кнопка сброса всех фильтров */}
      {activeFiltersCount > 0 && (
        <button
          type="button"
          onClick={handleResetFilters}
          className="w-full py-2.5 rounded-xl border border-gray-200 hover:border-gray-300 bg-gray-50 hover:bg-gray-100 text-xs font-bold text-gray-700 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Сбросить все ({activeFiltersCount})</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="space-y-6 pb-16">
      {/* Хлебные крошки */}
      <Breadcrumbs
        items={
          isAllCategories
            ? [{ label: 'Каталог товаров' }]
            : [
                { label: 'Каталог', href: '/catalog' },
                { label: categoryName },
              ]
        }
      />

      {/* Верхний заголовок категории и контролы */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-textMain tracking-tight">
            {categoryName}
          </h1>
          <p className="text-xs sm:text-sm text-textMuted mt-0.5">
            {isAllCategories
              ? 'Все свежие продукты сети супермаркетов «Азия» в Костанае'
              : 'Товары с полок сети супермаркетов «Азия» в Костанае'}
          </p>
        </div>

        {/* Сортировка и количество */}
        <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 sm:py-1.5 shadow-xs text-xs flex-1 sm:flex-initial">
            <ArrowUpDown className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => {
                const val = e.target.value;
                setSortBy(val);
                syncUrlParams({ sort: val });
              }}
              className="bg-transparent font-semibold text-gray-800 outline-none cursor-pointer w-full"
            >
              <option value="popular">По популярности</option>
              <option value="price_asc">Сначала дешевле</option>
              <option value="price_desc">Сначала дороже</option>
              <option value="name">По названию (А–Я)</option>
            </select>
          </div>

          <span className="inline-flex text-xs font-bold text-textMuted bg-gray-100 px-3 py-2 rounded-xl shrink-0">
            {filteredProducts.length} поз.
          </span>
        </div>
      </div>

      {/* Горизонтальные табы категорий для мобильной версии каталога (до md) */}
      <div className="md:hidden flex items-center gap-2 overflow-x-auto no-scrollbar py-1 -mx-1 px-1">
        <Link
          href="/catalog"
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
            isAllCategories
              ? 'bg-brand text-white shadow-xs'
              : 'bg-surface text-gray-700 border border-gray-200'
          }`}
        >
          Все товары
        </Link>
        {CATEGORIES_LIST.map((cat) => {
          const isActive = !isAllCategories && cat.slug === categorySlug;
          return (
            <Link
              key={cat.slug}
              href={`/catalog/${cat.slug}`}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                isActive
                  ? 'bg-brand text-white shadow-xs'
                  : 'bg-surface text-gray-700 border border-gray-200'
              }`}
            >
              {cat.name}
            </Link>
          );
        })}
      </div>

      {/* Плавающая кнопка «Фильтры» по центру снизу (над Bottom Navigation) */}
      <div className="md:hidden fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] inset-x-0 flex justify-center z-40 pointer-events-none">
        <button
          type="button"
          onClick={() => setIsMobileDrawerOpen(true)}
          className="pointer-events-auto h-12 bg-gray-900/95 hover:bg-gray-900 text-white rounded-full px-5 py-2.5 flex items-center gap-2.5 shadow-2xl shadow-black/40 backdrop-blur-md active:scale-95 transition-all cursor-pointer border border-white/20 select-none"
        >
          <SlidersHorizontal className="w-4 h-4 text-buy" />
          <span className="font-bold text-xs tracking-wide">Фильтры</span>
          {activeFiltersCount > 0 ? (
            <span className="w-5 h-5 rounded-full bg-brand text-white text-[10px] font-black flex items-center justify-center shadow-xs">
              {activeFiltersCount}
            </span>
          ) : (
            <span className="text-[11px] text-gray-400 font-medium">
              • {filteredProducts.length}
            </span>
          )}
        </button>
      </div>

      {/* Основная сетка: Десктопный Сайдбар слева + Сетка товаров справа */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        {/* 1. ДЕСКТОПНЫЙ САЙДБАР ФИЛЬТРОВ (скрыт на мобильных экранах до md) */}
        <aside className="hidden md:block bg-surface rounded-3xl border border-gray-100 p-6 space-y-6 shadow-premium">
          {loading ? (
            <CategorySkeleton />
          ) : (
            <>
              {/* Раздел: Категории каталога */}
              <div className="space-y-2">
                <h3 className="font-extrabold text-xs text-gray-900 uppercase tracking-wider">
                  Категории
                </h3>
                <div className="space-y-1">
                  <Link
                    href="/catalog"
                    className={`block px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isAllCategories
                        ? 'bg-brand text-white font-bold shadow-xs'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    Все товары
                  </Link>
                  {CATEGORIES_LIST.map((cat) => {
                    const isActive = !isAllCategories && cat.slug === categorySlug;
                    return (
                      <Link
                        key={cat.slug}
                        href={`/catalog/${cat.slug}`}
                        className={`block px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                          isActive
                            ? 'bg-brand text-white font-bold shadow-xs'
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                      >
                        {cat.name}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                {FilterContent}
              </div>
            </>
          )}
        </aside>

        {/* 2. ПРАВАЯ КОЛОНКА: Сетка товаров (8 скелетонов при загрузке) */}
        <div className="md:col-span-3">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4">
              {Array.from({ length: 9 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-surface rounded-3xl border border-gray-100 p-6 sm:p-10 text-center space-y-4 shadow-premium">
              <span className="text-5xl inline-block">🔍</span>
              <h3 className="text-lg font-bold text-gray-900">
                По вашим фильтрам ничего не найдено
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
                Попробуйте расширить диапазон цен, снять выбор брендов или отключить ограничения по наличию.
              </p>
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-800 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Сбросить фильтры</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={`${product.id}-${selectedStore}`}
                  product={product}
                  onQuickView={(p) => setQuickViewProduct(p as Product)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2. МОБИЛЬНЫЙ UX: Выезжающая снизу шторка (BottomSheet на 90% экрана) */}
      {isMobileDrawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
          {/* Затемнение фона (Backdrop) */}
          <div
            onClick={handleCloseFilterDrawer}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
          />

          {/* Сам BottomSheet */}
          <div
            style={{
              transform: filterDragOffsetY > 0 ? `translateY(${filterDragOffsetY}px)` : undefined,
              transition: filterDragOffsetY === 0 ? 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
            }}
            className="relative bg-surface rounded-t-3xl shadow-premium z-10 max-h-[90vh] h-[90vh] flex flex-col animate-in slide-in-from-bottom duration-300 overflow-hidden"
          >
            {/* Ручка шторки (Drag Handle) со свайпом вниз */}
            <div
              onTouchStart={handleFilterTouchStart}
              onTouchMove={handleFilterTouchMove}
              onTouchEnd={handleFilterTouchEnd}
              className="pt-3 pb-2 flex justify-center flex-shrink-0 cursor-grab active:cursor-grabbing touch-none select-none"
            >
              <div className="w-12 h-1.5 bg-gray-300 hover:bg-gray-400 rounded-full transition-colors" />
            </div>

            {/* Шапка шторки */}
            <div
              onTouchStart={handleFilterTouchStart}
              onTouchMove={handleFilterTouchMove}
              onTouchEnd={handleFilterTouchEnd}
              className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between select-none"
            >
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-buy" />
                <h2 className="text-lg font-black text-gray-900">Фильтры</h2>
                {activeFiltersCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-brand text-white text-[10px] font-black flex items-center justify-center">
                    {activeFiltersCount}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs text-brand font-bold hover:underline cursor-pointer"
                  >
                    Сбросить
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCloseFilterDrawer}
                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-900 cursor-pointer transition-colors"
                  aria-label="Закрыть"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Скроллируемое тело фильтров */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Выбор категории на мобилках */}
              <div className="space-y-2">
                <h3 className="font-extrabold text-xs text-gray-900 uppercase tracking-wider">
                  Категории
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/catalog"
                    onClick={handleCloseFilterDrawer}
                    className={`block px-3 py-2 rounded-xl text-xs font-semibold text-center transition-all ${
                      isAllCategories
                        ? 'bg-brand text-white font-bold shadow-xs'
                        : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    Все товары
                  </Link>
                  {CATEGORIES_LIST.map((cat) => {
                    const isActive = !isAllCategories && cat.slug === categorySlug;
                    return (
                      <Link
                        key={cat.slug}
                        href={`/catalog/${cat.slug}`}
                        onClick={handleCloseFilterDrawer}
                        className={`block px-3 py-2 rounded-xl text-xs font-semibold text-center transition-all ${
                          isActive
                            ? 'bg-brand text-white font-bold shadow-xs'
                            : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
                        }`}
                      >
                        {cat.name}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                {FilterContent}
              </div>
            </div>

            {/* Фиксированный футер снизу с кнопкой "Показать N товаров" с учетом pb-safe */}
            <div className="p-4 pb-safe border-t border-gray-100 bg-surface sticky bottom-0">
              <button
                type="button"
                onClick={handleCloseFilterDrawer}
                className="w-full h-12 rounded-xl bg-buy hover:bg-buyHover active:scale-98 text-white font-bold text-sm shadow-lg shadow-buy/20 flex items-center justify-center gap-2 cursor-pointer transition-all select-none"
              >
                <span>Показать {filteredProducts.length} товаров</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Быстрый просмотр товара рендерится глобально в AppLayout */}
    </div>
  );
}