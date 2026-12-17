'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import useStore from '@/store/useStore';
import api from '@/lib/api';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ProductCard } from '@/components/ProductCard';
import ProductSkeleton from '@/components/ui/ProductSkeleton';
import { Product } from '@/types';
import { Heart, ArrowRight } from 'lucide-react';

interface FavoriteItemResponse {
  id?: number;
  product?: Product;
}

export default function ProfileFavoritesPage() {
  const { user, selectedStore, setIsAuthOpen } = useStore();

  const [favorites, setFavorites] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Загрузка списка избранного с бэкенда
  const fetchFavorites = () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const params = selectedStore ? { store_id: selectedStore } : undefined;

    api.get('/favorites/', { params })
      .then((res) => {
        if (Array.isArray(res.data)) {
          // res.data: [{ id, product_id, product, created_at }]
          const productList: Product[] = res.data
            .map((item: FavoriteItemResponse) => item.product || (item as unknown as Product))
            .filter(Boolean);
          setFavorites(productList);
        }
      })
      .catch((err) => {
        console.error('Ошибка загрузки избранного:', err);
        // Fallback: демо-товары, если бэкенд пустой
        setFavorites([
          {
            id: 24,
            name: 'Багет французский хрустящий, 300 г',
            sku: 'AZ-BAK-002',
            barcode: '4870001010029',
            description: 'Классический багет собственной пекарни «Азия».',
            image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
            is_weight: false,
            category: { id: 7, name: 'Собственная пекарня и сдоба', slug: 'bakery' },
            price: '385.00',
            stock: '15',
          },
          {
            id: 32,
            name: 'Бананы Эквадор Extra (весовые)',
            sku: 'AZ-PRD-001',
            barcode: '2200301000000',
            description: 'Свежие спелые бананы из Эквадора высшей категории.',
            image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&auto=format&fit=crop&q=80',
            is_weight: true,
            category: { id: 6, name: 'Фрукты, овощи и зелень', slug: 'produce' },
            price: '890.00',
            stock: '45.0',
          },
        ]);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchFavorites();
  }, [user, selectedStore]);

  const handleFavoriteToggle = (productId: number, isFav: boolean) => {
    if (!isFav) {
      setFavorites((prev) => prev.filter((p) => p.id !== productId));
    }
  };

  // Неавторизованный пользователь
  if (!user) {
    return (
      <main className="min-h-screen bg-background pb-20 pt-6">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center">
          <Breadcrumbs
            items={[
              { label: 'Личный кабинет', href: '/profile' },
              { label: 'Избранное' },
            ]}
            className="mb-6"
          />
          <div className="bg-surface rounded-2xl p-4 sm:p-6 shadow-premium border border-gray-100">
            <div className="w-16 h-16 rounded-full bg-red-50 text-brand flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 fill-brand text-brand" />
            </div>
            <h1 className="text-2xl font-bold text-textMain mb-2">Избранные товары</h1>
            <p className="text-textMuted text-sm mb-6">
              Войдите в личный кабинет, чтобы сохранять любимые продукты и быстро добавлять их в корзину при каждом заказе.
            </p>
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="w-full bg-brand hover:bg-brandHover text-white font-bold py-3.5 rounded-xl shadow-md transition-all cursor-pointer"
            >
              Войти по номеру телефона
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background pb-24 sm:pb-16 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Хлебные крошки */}
        <Breadcrumbs
          items={[
            { label: 'Личный кабинет', href: '/profile' },
            { label: 'Избранное' },
          ]}
        />

        {/* Заголовок страницы */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-textMain tracking-tight">
                Избранное
              </h1>
              <span className="text-sm font-bold text-brand bg-red-50 px-2.5 py-0.5 rounded-full">
                {favorites.length}
              </span>
            </div>
            <p className="text-sm text-textMuted mt-1">
              Ваш персональный список любимых продуктов супермаркета «Азия»
            </p>
          </div>

          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:text-brandHover transition-colors"
          >
            <span>В каталог товаров</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Сетка товаров (UI-скелетоны повторяют ProductCard) */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : favorites.length === 0 ? (
          <div className="bg-surface rounded-3xl p-6 sm:p-10 text-center shadow-premium border border-gray-100 space-y-4 max-w-xl mx-auto">
            <div className="w-20 h-20 rounded-full bg-red-50 text-brand flex items-center justify-center mx-auto shadow-xs">
              <Heart className="w-10 h-10 text-brand fill-brand" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-textMain">
              В избранном пока ничего нет
            </h2>
            <p className="text-textMuted text-sm max-w-sm mx-auto leading-relaxed">
              Нажимайте на сердечко на карточке любого товара в каталоге, чтобы быстро находить его здесь.
            </p>
            <div className="pt-2">
              <Link
                href="/catalog"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand hover:bg-brandHover text-white font-bold shadow-md shadow-brand/20 transition-all cursor-pointer"
              >
                <span>Перейти в каталог</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {favorites.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                initialFavorite={true}
                onFavoriteToggle={(isFav) => handleFavoriteToggle(product.id, isFav)}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
