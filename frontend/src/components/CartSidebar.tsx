'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { CartItem } from '@/types/cart';

export const CartSidebar: React.FC = () => {
  const router = useRouter();
  const {
    cart,
    isCartOpen,
    isCartLoading,
    setIsCartOpen,
    updateCartItemQuantity,
    removeCartItem,
  } = useStore();

  const [updatingItemId, setUpdatingItemId] = useState<number | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Close on Escape key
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

  const handleQuantityStep = async (item: CartItem, delta: number) => {
    const currentQty = typeof item.quantity === 'number' ? item.quantity : parseFloat(String(item.quantity));
    let nextQty = currentQty + delta;

    if (item.product.is_weight) {
      nextQty = parseFloat(nextQty.toFixed(2));
    } else {
      nextQty = Math.round(nextQty);
    }

    if (nextQty <= 0) {
      // If quantity drops to 0, remove item
      handleRemove(item.id);
      return;
    }

    try {
      setUpdatingItemId(item.id);
      setErrorNotice(null);
      const res = await updateCartItemQuantity(item.id, nextQty);
      if (!res.success && res.error) {
        setErrorNotice(res.error);
      }
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleDirectWeightChange = async (item: CartItem, newWeight: number) => {
    if (isNaN(newWeight) || newWeight <= 0) return;
    try {
      setUpdatingItemId(item.id);
      setErrorNotice(null);
      const res = await updateCartItemQuantity(item.id, parseFloat(newWeight.toFixed(2)));
      if (!res.success && res.error) {
        setErrorNotice(res.error);
      }
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleRemove = async (itemId: number) => {
    try {
      setUpdatingItemId(itemId);
      setErrorNotice(null);
      await removeCartItem(itemId);
    } finally {
      setUpdatingItemId(null);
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

  const items = cart?.items || [];
  const totalPriceNum = parseFloat(String(cart?.total_price || '0'));

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity animate-fade-in"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                🛒
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 leading-none">
                  Корзина
                </h2>
                <span className="text-xs text-gray-500 mt-1 block">
                  {cart?.store_name || 'Супермаркет «Азия»'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {cart?.total_items_count ?? 0} поз.
              </span>
              <button
                onClick={() => setIsCartOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 transition-colors"
                aria-label="Закрыть корзину"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Error Notice */}
          {errorNotice && (
            <div className="bg-red-50 border-b border-red-100 px-4 py-2.5 text-xs text-red-700 flex items-center justify-between">
              <span>⚠️ {errorNotice}</span>
              <button onClick={() => setErrorNotice(null)} className="font-bold ml-2">✕</button>
            </div>
          )}

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            {isCartLoading && items.length === 0 ? (
              <div className="py-20 text-center text-gray-400 space-y-3">
                <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-sm">Загрузка корзины...</p>
              </div>
            ) : items.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-3xl mx-auto shadow-inner">
                  🛍️
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-800">Ваша корзина пуста</h3>
                  <p className="text-xs text-gray-500 max-w-xs mx-auto mt-1">
                    Добавьте товары из каталога супермаркета, чтобы оформить доставку.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="inline-flex items-center px-4 py-2 text-xs font-semibold rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm"
                >
                  Перейти в каталог
                </button>
              </div>
            ) : (
              items.map((item) => {
                const isItemUpdating = updatingItemId === item.id;
                const unitPriceNum = parseFloat(String(item.unit_price));
                const totalPricePosition = parseFloat(String(item.total_price));
                const currentQtyNum = parseFloat(String(item.quantity));

                return (
                  <div
                    key={item.id}
                    className={`relative flex gap-3 p-3 bg-white rounded-xl border border-gray-100 shadow-sm transition-all ${
                      isItemUpdating ? 'opacity-60 pointer-events-none' : 'hover:border-emerald-200'
                    }`}
                  >
                    {/* Item Photo / Icon */}
                    <div className="w-16 h-16 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0 p-1 border border-gray-100 overflow-hidden">
                      {item.product.image ? (
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span className="text-2xl select-none">
                          {getCategoryIcon(item.product.category_name)}
                        </span>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="text-xs sm:text-sm font-semibold text-gray-900 truncate" title={item.product.name}>
                            {item.product.name}
                          </h4>
                          <button
                            onClick={() => handleRemove(item.id)}
                            className="text-gray-300 hover:text-red-500 p-0.5 rounded transition-colors"
                            title="Удалить из корзины"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                        <div className="text-[11px] text-gray-500 mt-0.5">
                          {unitPriceNum.toLocaleString('ru-RU')} ₸ /{item.product.is_weight ? 'кг' : 'шт'}
                        </div>
                      </div>

                      {/* Quantity row & Subtotal */}
                      <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-gray-50">
                        {item.product.is_weight ? (
                          /* Weighted item quantity */
                          <div className="flex items-center gap-1 bg-gray-50 rounded-lg border border-gray-200 px-1 py-0.5">
                            <button
                              type="button"
                              onClick={() => handleQuantityStep(item, -0.1)}
                              className="w-6 h-6 flex items-center justify-center text-xs font-bold text-gray-700 hover:bg-white rounded transition-colors"
                            >
                              −
                            </button>
                            <input
                              type="number"
                              step="0.1"
                              min="0.1"
                              defaultValue={currentQtyNum}
                              key={currentQtyNum}
                              onBlur={(e) => handleDirectWeightChange(item, parseFloat(e.target.value))}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  handleDirectWeightChange(item, parseFloat((e.target as HTMLInputElement).value));
                                }
                              }}
                              className="w-12 text-center text-xs font-bold text-gray-900 bg-transparent focus:outline-none"
                            />
                            <span className="text-[10px] text-gray-500 pr-1">кг</span>
                            <button
                              type="button"
                              onClick={() => handleQuantityStep(item, 0.1)}
                              className="w-6 h-6 flex items-center justify-center text-xs font-bold text-gray-700 hover:bg-white rounded transition-colors"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          /* Piece item quantity */
                          <div className="flex items-center gap-2 bg-gray-50 rounded-lg border border-gray-200 px-2 py-0.5">
                            <button
                              type="button"
                              onClick={() => handleQuantityStep(item, -1)}
                              className="w-6 h-6 flex items-center justify-center text-xs font-bold text-gray-700 hover:bg-white rounded transition-colors"
                            >
                              −
                            </button>
                            <span className="text-xs font-bold text-gray-900 min-w-[16px] text-center">
                              {currentQtyNum}
                            </span>
                            <span className="text-[10px] text-gray-500">шт</span>
                            <button
                              type="button"
                              onClick={() => handleQuantityStep(item, 1)}
                              className="w-6 h-6 flex items-center justify-center text-xs font-bold text-gray-700 hover:bg-white rounded transition-colors"
                            >
                              +
                            </button>
                          </div>
                        )}

                        {/* Position Total Price */}
                        <div className="text-right">
                          <span className="text-sm font-extrabold text-gray-900">
                            {totalPricePosition.toLocaleString('ru-RU')} ₸
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer with Subtotal & Checkout */}
          {items.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/70 space-y-3">
              <div className="space-y-1.5 text-xs text-gray-500">
                <div className="flex items-center justify-between">
                  <span>Товаров в корзине:</span>
                  <span className="font-medium text-gray-700">{items.length} позиций</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Филиал оформления:</span>
                  <span className="font-medium text-gray-700 truncate max-w-[200px]">
                    {cart?.store_name}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-200 text-sm font-bold text-gray-900">
                  <span className="text-base">Итого к оплате:</span>
                  <span className="text-xl text-emerald-700 font-extrabold">
                    {totalPriceNum.toLocaleString('ru-RU')} ₸
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  router.push('/checkout');
                }}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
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
