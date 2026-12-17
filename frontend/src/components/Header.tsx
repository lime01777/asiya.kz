'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useStore, StoreItem } from '@/store/useStore';

export const Header: React.FC = () => {
  const {
    selectedStore,
    setSelectedStore,
    cart,
    fetchCart,
    setIsCartOpen,
  } = useStore();

  const [stores, setStores] = useState<StoreItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchStores = async () => {
      try {
        setLoading(true);
        const response = await api.get<StoreItem[]>('/stores/');
        if (isMounted) {
          const activeStores = response.data.filter((s) => s.is_active);
          setStores(activeStores);

          // If no store is selected yet, or current selectedStore is not in the list, choose the first store
          if (activeStores.length > 0) {
            const currentExists = activeStores.some((s) => s.id === selectedStore);
            if (!currentExists || selectedStore === null) {
              setSelectedStore(activeStores[0].id);
            }
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          console.error('Failed to fetch stores:', err);
          setError('Не удалось загрузить список филиалов');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchStores();

    return () => {
      isMounted = false;
    };
  }, [selectedStore, setSelectedStore]);

  // Initial cart fetch
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleStoreChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStoreId = Number(e.target.value);
    setSelectedStore(newStoreId);
  };

  const currentStoreInfo = stores.find((s) => s.id === selectedStore);
  const cartItemsCount = cart?.total_items_count ?? 0;
  const cartTotalPriceNum = parseFloat(String(cart?.total_price || '0'));

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-black text-xl shadow-md ring-2 ring-emerald-500/20 select-none">
              А
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-gray-900">
                АЗИЯ
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                Супермаркет
              </span>
            </div>
          </div>

          {/* Store Branch Selector & Cart */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex items-center text-gray-500">
              <svg
                className="w-5 h-5 text-emerald-600 mr-1.5 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span className="text-xs sm:text-sm font-medium text-gray-700 hidden lg:inline">
                Филиал:
              </span>
            </div>

            {loading ? (
              <div className="animate-pulse bg-gray-200 h-9 w-44 sm:w-64 rounded-lg"></div>
            ) : error ? (
              <span className="text-xs text-red-500">{error}</span>
            ) : (
              <div className="relative">
                <select
                  value={selectedStore ?? ''}
                  onChange={handleStoreChange}
                  className="block w-full min-w-[190px] sm:min-w-[290px] max-w-md pl-3 pr-8 py-2 text-xs sm:text-sm font-medium text-gray-800 bg-gray-50 hover:bg-gray-100 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors cursor-pointer"
                >
                  {stores.map((store) => (
                    <option key={store.id} value={store.id}>
                      {store.name} ({store.address})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Cart Trigger Button */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all hover:shadow-lg cursor-pointer select-none"
            >
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span className="hidden sm:inline">Корзина</span>
              {cartTotalPriceNum > 0 && (
                <span className="hidden md:inline font-bold border-l border-emerald-500/80 pl-2">
                  {cartTotalPriceNum.toLocaleString('ru-RU')} ₸
                </span>
              )}
              <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[11px] font-black leading-none text-emerald-800 bg-white rounded-full">
                {cartItemsCount}
              </span>
            </button>
          </div>
        </div>

        {/* Selected Store info badge (address & phone) */}
        {currentStoreInfo && (
          <div className="pb-2 text-xs text-gray-500 flex items-center justify-between gap-3 border-t border-gray-100 pt-1.5 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>
                Активный филиал: <strong className="font-semibold text-gray-700">{currentStoreInfo.name}</strong>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span>
                📍 {currentStoreInfo.address}
              </span>
              {currentStoreInfo.phone && (
                <span>
                  📞 <a href={`tel:${currentStoreInfo.phone}`} className="hover:text-emerald-600 transition-colors">{currentStoreInfo.phone}</a>
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
