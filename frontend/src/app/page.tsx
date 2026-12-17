'use client';

import React, { useEffect, useState, useTransition } from 'react';
import { api } from '@/lib/api';
import { useStore } from '@/store/useStore';
import { Product, ProductsResponse, Category } from '@/types/product';
import ProductCard from '@/components/ProductCard';

export default function Home() {
  const { selectedStore } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // Load categories once
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get<Category[]>('/categories/');
        setCategories(res.data);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  // Ensure a store is selected on first load if not hydrated from localStorage
  useEffect(() => {
    if (!selectedStore) {
      api.get('/stores/')
        .then((res) => {
          const firstStore = res.data.find((s: { id: number; is_active: boolean }) => s.is_active);
          if (firstStore) {
            useStore.getState().setSelectedStore(firstStore.id);
          }
        })
        .catch(() => {});
    }
  }, [selectedStore]);

  // Fetch products whenever selectedStore, selectedCategory or searchQuery changes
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

        // Build query params with mandatory store_id
        const params: Record<string, string | number> = {
          store_id: selectedStore,
        };
        if (selectedCategory && selectedCategory !== 'all') {
          params.category = selectedCategory;
        }
        if (searchQuery.trim()) {
          params.search = searchQuery.trim();
        }

        const res = await api.get<ProductsResponse | Product[]>('/products/', { params });

        if (isMounted) {
          const results = Array.isArray(res.data)
            ? res.data
            : (res.data?.results || []);

          startTransition(() => {
            setProducts(results);
          });
        }
      } catch (err: unknown) {
        if (isMounted) {
          console.error('Failed to fetch catalog:', err);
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
  }, [selectedStore, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6 pb-16">
      {/* Search & Category Filter Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200/80 space-y-4">
        {/* Search Input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Поиск продуктов (например: молоко, банан, мясо, хлеб)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 hover:bg-gray-100/80 focus:bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all placeholder:text-gray-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}
        </div>

        {/* Categories Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs sm:text-sm">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-full font-medium whitespace-nowrap transition-all ${
              selectedCategory === 'all'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            Все категории
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3.5 py-1.5 rounded-full font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat.slug
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Header Info Banner */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
            Каталог товаров
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Цены и наличие синхронизированы с выбранным филиалом сети «Азия»
          </p>
        </div>
        {!loading && (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-gray-100 text-gray-600">
            Найдено: {products.length}
          </span>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm flex items-center gap-2">
          <span>⚠️ {error}</span>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3 animate-pulse"
            >
              <div className="w-full aspect-square bg-gray-200 rounded-xl"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-8 bg-gray-200 rounded-xl mt-4"></div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center">
          <span className="text-5xl inline-block mb-3">🔍</span>
          <h3 className="text-lg font-bold text-gray-800">Товары не найдены</h3>
          <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
            Попробуйте изменить категорию, сбросить поисковый запрос или выбрать другой филиал супермаркета.
          </p>
          {(selectedCategory !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
            >
              Сбросить фильтры
            </button>
          )}
        </div>
      ) : (
        /* Product Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard
              key={`${product.id}-${selectedStore}`}
              product={product}
              storeId={selectedStore}
            />
          ))}
        </div>
      )}
    </div>
  );
}
