'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import useStore from '@/store/useStore';
import { CartItem } from '@/types';
import { TrashIcon, XMarkIcon, ShoppingBagIcon } from '@heroicons/react/24/outline';

export const CartSidebar: React.FC = () => {
  const router = useRouter();
  const { cart, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart } = useStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCartOpen(false);
      }
    };
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCartOpen, setIsCartOpen]);

  const handleStep = (item: CartItem, delta: number) => {
    const nextQty = item.is_weight
      ? parseFloat((item.quantity + delta).toFixed(2))
      : item.quantity + delta;

    if (nextQty <= 0) {
      removeFromCart(item.product_id);
    } else {
      updateQuantity(item.product_id, nextQty);
    }
  };

  const getCategoryIcon = (categoryName?: string) => {
    const lower = (categoryName || '').toLowerCase();
    if (lower.includes('молоч') || lower.includes('сыр') || lower.includes('кефир')) return '🥛';
    if (lower.includes('пекар') || lower.includes('хлеб') || lower.includes('выпеч')) return '🥖';
    if (lower.includes('фрукт') || lower.includes('овощ')) return '🍎';
    if (lower.includes('мясо') || lower.includes('птиц') || lower.includes('колбас')) return '🥩';
    if (lower.includes('напит') || lower.includes('сок') || lower.includes('вода')) return '🧃';
    if (lower.includes('бакале')) return '🌾';
    return '🛒';
  };

  const grandTotal = cart.reduce((sum, item) => sum + item.total_price, 0);
  const totalCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-surface shadow-premium flex flex-col justify-between">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                <ShoppingBagIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 leading-none">
                  Корзина покупок
                </h2>
                <span className="text-xs text-gray-500 mt-1 block">
                  Супермаркет «Азия»
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {cart.length} поз.
              </span>
              <button
                onClick={() => setIsCartOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 transition-colors cursor-pointer"
                aria-label="Закрыть корзину"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Список позиций */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            {cart.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-20 h-20 rounded-full bg-red-50 text-brand flex items-center justify-center text-3xl mx-auto shadow-inner">
                  <ShoppingBagIcon className="w-10 h-10 text-brand stroke-[1.8]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-800">Здесь пока пусто</h3>
                  <p className="text-xs text-gray-500 max-w-xs mx-auto mt-1">
                    Добавьте товары из каталога супермаркета, чтобы оформить доставку.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    router.push('/catalog');
                  }}
                  className="inline-flex items-center px-5 py-2.5 text-xs font-bold rounded-xl text-white bg-brand hover:bg-brandHover transition-colors shadow-sm cursor-pointer"
                >
                  Перейти в каталог
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.product_id}
                  className="flex gap-3 p-3 bg-white rounded-xl border border-gray-100 shadow-sm hover:border-emerald-200 transition-all"
                >
                  <div className="relative w-16 h-16 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0 p-1 border border-gray-100 overflow-hidden">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        loading="lazy"
                        className="object-contain p-1"
                      />
                    ) : (
                      <span className="text-2xl select-none">
                        {getCategoryIcon(item.name)}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="text-xs sm:text-sm font-semibold text-gray-900 truncate" title={item.name}>
                          {item.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.product_id)}
                          className="text-gray-300 hover:text-red-500 p-0.5 rounded transition-colors cursor-pointer"
                          title="Удалить из корзины"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="text-[11px] text-gray-500 mt-0.5">
                        {item.unit_price.toLocaleString('ru-RU')} ₸ /{item.is_weight ? 'кг' : 'шт'}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-gray-50">
                      {item.is_weight ? (
                        <div className="flex items-center gap-1 bg-gray-50 rounded-lg border border-gray-200 px-1 py-0.5">
                          <button
                            type="button"
                            onClick={() => handleStep(item, -0.1)}
                            className="w-6 h-6 flex items-center justify-center text-xs font-bold text-gray-700 hover:bg-white rounded transition-colors cursor-pointer"
                          >
                            −
                          </button>
                          <span className="w-12 text-center text-xs font-bold text-gray-900">
                            {item.quantity.toFixed(1)}
                          </span>
                          <span className="text-[10px] text-gray-500 pr-1">кг</span>
                          <button
                            type="button"
                            onClick={() => handleStep(item, 0.1)}
                            className="w-6 h-6 flex items-center justify-center text-xs font-bold text-gray-700 hover:bg-white rounded transition-colors cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 bg-gray-50 rounded-lg border border-gray-200 px-2 py-0.5">
                          <button
                            type="button"
                            onClick={() => handleStep(item, -1)}
                            className="w-6 h-6 flex items-center justify-center text-xs font-bold text-gray-700 hover:bg-white rounded transition-colors cursor-pointer"
                          >
                            −
                          </button>
                          <span className="text-xs font-bold text-gray-900 min-w-[16px] text-center">
                            {item.quantity}
                          </span>
                          <span className="text-[10px] text-gray-500">шт</span>
                          <button
                            type="button"
                            onClick={() => handleStep(item, 1)}
                            className="w-6 h-6 flex items-center justify-center text-xs font-bold text-gray-700 hover:bg-white rounded transition-colors cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      )}

                      <div className="text-right">
                        <span className="text-sm font-extrabold text-gray-900">
                          {item.total_price.toLocaleString('ru-RU')} ₸
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Футер с итоговой суммой и кнопкой чекаута */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-6 border-t border-gray-100 bg-surface shadow-premium space-y-3">
              <div className="space-y-1.5 text-xs text-gray-500">
                <div className="flex items-center justify-between">
                  <span>Позиций в заказе:</span>
                  <span className="font-medium text-gray-700">{cart.length} ({totalCount} шт/кг)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Доставка по г. Костанай:</span>
                  <span className="font-semibold text-buy">Бесплатно</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-200 text-sm font-bold text-gray-900">
                  <span className="text-base">Итого к оплате:</span>
                  <span className="text-xl text-buy font-extrabold">
                    {grandTotal.toLocaleString('ru-RU')} ₸
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  router.push('/checkout');
                }}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-buy hover:bg-buyHover active:scale-95 shadow-lg shadow-buy/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Оформить заказ</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartSidebar;
