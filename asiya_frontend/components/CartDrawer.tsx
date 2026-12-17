'use client';

import React, { Fragment, useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react';
import useStore, { formatPrice } from '@/store/useStore';
import { CartItem } from '@/types';
import { X, Trash2, Plus, Minus, ArrowRight, MapPin, Check, Tag, Loader2, Copy } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getProductImageUrl } from '@/lib/productImages';
import EmptyState from '@/components/ui/EmptyState';

export const CartDrawer: React.FC = () => {
  const router = useRouter();
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    syncCartWithBackend,
    promoCode,
    discountAmount,
    applyPromo,
    removePromo,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);

  // Фоновая актуализация остатков на складе и цен при каждом открытии корзины
  useEffect(() => {
    if (isCartOpen) {
      syncCartWithBackend();
    }
  }, [isCartOpen, syncCartWithBackend]);

  // Жест «свайп вниз» для закрытия шторки на мобильных
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState<number>(0);
  const isDraggingRef = useRef<boolean>(false);

  // Аппаратная кнопка «Назад» на Android: перехватываем popstate
  useEffect(() => {
    if (!isCartOpen) return;

    window.history.pushState({ modal: 'cart-drawer' }, '');

    const handlePopState = () => {
      setIsCartOpen(false);
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isCartOpen, setIsCartOpen]);

  const handleClose = () => {
    setIsCartOpen(false);
    if (typeof window !== 'undefined' && window.history.state?.modal === 'cart-drawer') {
      try {
        window.history.back();
      } catch {}
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
    isDraggingRef.current = true;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDraggingRef.current || touchStartY === null) return;
    const currentY = e.touches[0].clientY;
    const diff = currentY - touchStartY;
    if (diff > 0) {
      setDragOffsetY(diff);
    }
  };

  const handleTouchEnd = () => {
    if (dragOffsetY > 70) {
      handleClose();
    }
    setDragOffsetY(0);
    setTouchStartY(null);
    isDraggingRef.current = false;
  };

  const handleStep = (item: CartItem, delta: number) => {
    const nextQty = item.is_weight
      ? parseFloat((item.quantity + delta).toFixed(2))
      : item.quantity + delta;

    // 1. Нехватка на складе: блокировка и тост
    if (delta > 0 && item.available_stock !== undefined && item.available_stock > 0) {
      if (item.quantity >= item.available_stock || nextQty > item.available_stock) {
        const unit = item.is_weight ? 'кг' : 'шт';
        toast.error(`Доступно только ${item.available_stock} ${unit}`);
        return;
      }
    }

    if (nextQty <= 0) {
      removeFromCart(item.product_id);
    } else {
      updateQuantity(item.product_id, nextQty);
    }
  };

  const rawSubtotal = cart.reduce((sum, item) => sum + (Number(item.total_price) || 0), 0);
  const subtotal = Math.round((rawSubtotal + Number.EPSILON) * 100) / 100;
  const effectiveDiscount = promoCode ? Math.min(subtotal, Math.round((discountAmount + Number.EPSILON) * 100) / 100) : 0;
  const grandTotal = Math.round((Math.max(0, subtotal - effectiveDiscount) + Number.EPSILON) * 100) / 100;
  const totalCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  const hasOutOfStockItems = cart.some(
    (item) => item.available_stock !== undefined && item.available_stock <= 0
  );

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setIsApplyingPromo(true);
    setPromoError(null);
    const res = await applyPromo(promoInput.trim());
    setIsApplyingPromo(false);
    if (!res.success) {
      setPromoError(res.error || 'Неверный промокод');
      toast.error(res.error || 'Неверный промокод');
    } else {
      setPromoInput('');
      toast.success('Промокод успешно применен!');
    }
  };

  const handleCheckout = () => {
    if (hasOutOfStockItems) {
      toast.error('Пожалуйста, удалите закончившиеся товары из корзины перед оформлением');
      return;
    }
    if (cart.length === 0) {
      toast.error('Ваша корзина пуста');
      return;
    }
    setIsCartOpen(false);
    router.push('/checkout');
  };

  return (
    <Transition show={isCartOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleClose}>
        {/* 1. Затемнение фона (Overlay): fixed inset-0, bg-black/40, backdrop-blur-sm */}
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity" />
        </TransitionChild>

        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-x-0 bottom-0 md:inset-y-0 md:left-auto md:right-0 flex max-w-full">
              {/* 
                2. Адаптивный контейнер:
                   - На мобильных (< md): Bottom Sheet снизу на 90% высоты экрана (h-[90vh]), rounded-t-3xl
                   - На десктопе (md+): Боковой Drawer справа (w-full max-w-md h-full), rounded-l-3xl
              */}
              <TransitionChild
                as={Fragment}
                enter="transform transition ease-out duration-300"
                enterFrom="translate-y-full md:translate-y-0 md:translate-x-full"
                enterTo="translate-y-0 md:translate-x-0"
                leave="transform transition ease-in duration-200"
                leaveFrom="translate-y-0 md:translate-x-0"
                leaveTo="translate-y-full md:translate-y-0 md:translate-x-full"
              >
                <DialogPanel
                  style={{
                    transform: dragOffsetY > 0 ? `translateY(${dragOffsetY}px)` : undefined,
                    transition: dragOffsetY === 0 ? 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
                  }}
                  className="pointer-events-auto fixed inset-x-0 bottom-0 md:inset-y-0 md:left-auto md:right-0 h-[90vh] md:h-full w-full md:max-w-md bg-surface shadow-premium flex flex-col rounded-t-3xl md:rounded-t-none md:rounded-l-3xl overflow-hidden"
                >
                  
                  {/* Серая ручка (drag handle) сверху для мобильных Bottom Sheet со свайпом вниз */}
                  <div
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    className="md:hidden pt-3 pb-2 flex justify-center flex-shrink-0 bg-white cursor-grab active:cursor-grabbing touch-none select-none"
                  >
                    <div className="w-12 h-1.5 bg-gray-300 hover:bg-gray-400 rounded-full transition-colors" />
                  </div>

                  {/* 3. Шапка корзины */}
                  <div
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-white flex-shrink-0 select-none"
                  >
                    <div>
                      <DialogTitle className="text-xl sm:text-2xl font-black text-textMain tracking-tight">
                        Ваша корзина
                      </DialogTitle>
                      <p className="text-xs text-textMuted mt-0.5">
                        {cart.length > 0
                          ? `${cart.length} ${cart.length === 1 ? 'товар' : 'товаров'} на сумму ${grandTotal.toLocaleString('ru-RU')} ₸`
                          : 'Корзина пока пуста'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleClose}
                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full hover:bg-gray-100 flex items-center justify-center text-textMuted hover:text-textMain transition-colors cursor-pointer"
                      aria-label="Закрыть корзину"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Список товаров корзины (min-h-0 для идеального скролла во flexbox) */}
                  <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 divide-y divide-gray-50 no-scrollbar">
                    {cart.length === 0 ? (
                      <div className="py-10">
                        <EmptyState
                          type="cart"
                          title="Здесь пока пусто"
                          description="Добавьте свежие продукты из супермаркета «Азия» для быстрой доставки."
                          actionText="Перейти в каталог"
                          className="border-none shadow-none p-4"
                          onAction={() => {
                            setIsCartOpen(false);
                            router.push('/catalog');
                          }}
                        />
                      </div>
                    ) : (
                      cart.map((item) => {
                        const isOutOfStock = item.available_stock !== undefined && item.available_stock <= 0;
                        const isMaxStockReached = item.available_stock !== undefined && item.available_stock > 0 && item.quantity >= item.available_stock;
                        const isOverStock = item.available_stock !== undefined && item.available_stock > 0 && item.quantity > item.available_stock;

                        return (
                          <div
                            key={item.product_id}
                            className={`flex flex-col sm:flex-row gap-3 sm:gap-4 py-4 border-b border-gray-100 items-start sm:items-center justify-between transition-all ${
                              isOutOfStock
                                ? 'opacity-50 bg-red-50/20 rounded-2xl p-3 my-1 border border-dashed border-red-200'
                                : ''
                            }`}
                          >
                            <div className="flex gap-3 sm:gap-4 items-center flex-1 min-w-0">
                              {/* Фото товара */}
                              <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-gray-50 flex items-center justify-center p-2 flex-shrink-0 overflow-hidden">
                                <Image
                                  src={getProductImageUrl(undefined, item.name, undefined, item.image)}
                                  alt={item.name}
                                  fill
                                  sizes="64px"
                                  loading="lazy"
                                  className={`object-contain p-2 ${isOutOfStock ? 'grayscale' : ''}`}
                                />
                              </div>

                              {/* Название и цена */}
                              <div className="flex-1 min-w-0 pr-2">
                                <h4
                                  title={item.name}
                                  className="font-medium text-xs sm:text-sm text-textMain line-clamp-2 leading-tight"
                                >
                                  {item.name}
                                </h4>

                                <div className="flex items-center gap-2 mt-1 text-xs text-textMuted">
                                  <span>
                                    {formatPrice(item.unit_price)} ₸ /{item.is_weight ? 'кг' : 'шт'}
                                  </span>
                                  <span>•</span>
                                  <span className="font-bold text-textMain">
                                    {formatPrice(item.total_price)} ₸
                                  </span>
                                </div>

                                {/* Красная надпись "Товар закончился" для отсутствующего товара */}
                                {isOutOfStock && (
                                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-md mt-1.5 border border-red-200 select-none">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                                    <span>Товар закончился</span>
                                  </div>
                                )}

                                {/* Предупреждение о нехватке на складе, если в корзине больше остатка */}
                                {!isOutOfStock && isOverStock && (
                                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded mt-1 border border-amber-200">
                                    <span>Доступно только {item.available_stock} {item.is_weight ? 'кг' : 'шт'}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Контролы / Кнопка удаления */}
                            <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                              {isOutOfStock ? (
                                /* Заблокированные действия + Кнопка "Удалить из корзины" */
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      removeFromCart(item.product_id);
                                      toast.success(`Товар «${item.name}» удален из корзины`);
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 active:scale-95 rounded-xl border border-red-200 transition-all cursor-pointer shadow-xs select-none"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                                    <span>Удалить из корзины</span>
                                  </button>
                                </div>
                              ) : (
                                /* Контрол количества со счетчиком */
                                <div className="h-10 rounded-2xl bg-gray-100 p-1 flex items-center justify-between gap-1 shadow-xs">
                                  <button
                                    type="button"
                                    onClick={() => handleStep(item, item.is_weight ? -0.1 : -1)}
                                    className="relative w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center text-textMain hover:text-buy active:scale-95 transition-transform duration-100 cursor-pointer select-none after:content-[''] after:absolute after:-inset-1.5"
                                    aria-label="Уменьшить"
                                  >
                                    {item.quantity <= (item.is_weight ? 0.1 : 1) ? (
                                      <Trash2 className="w-3.5 h-3.5 text-red-500" />
                                    ) : (
                                      <Minus className="w-3.5 h-3.5" />
                                    )}
                                  </button>

                                  <span className="text-xs font-bold text-textMain min-w-[36px] text-center select-none px-1">
                                    {item.quantity}
                                  </span>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isMaxStockReached || isOverStock) {
                                        const unit = item.is_weight ? 'кг' : 'шт';
                                        toast.error(`Доступно только ${item.available_stock} ${unit}`);
                                        return;
                                      }
                                      handleStep(item, item.is_weight ? 0.1 : 1);
                                    }}
                                    className={`relative w-8 h-8 rounded-xl shadow-xs flex items-center justify-center transition-all duration-100 select-none after:content-[''] after:absolute after:-inset-1.5 ${
                                      isMaxStockReached || isOverStock
                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-40 shadow-none'
                                        : 'bg-white text-textMain hover:text-buy active:scale-95 cursor-pointer'
                                    }`}
                                    aria-label="Увеличить"
                                    aria-disabled={isMaxStockReached || isOverStock}
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* 5. Footer корзины: всегда прилипает к низу шторки (mt-auto sticky bottom-0) */}
                  {cart.length > 0 && (
                    <div className="mt-auto sticky bottom-0 bg-surface border-t border-gray-100 p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom,0px))] pb-safe shadow-premium space-y-3 flex-shrink-0 z-10">
                      {/* Индикатор доставки */}
                      <div className="flex items-center justify-between text-xs text-textMuted bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-100/60">
                        <div className="flex items-center gap-1.5 font-medium text-emerald-800">
                          <MapPin className="w-4 h-4 text-buy flex-shrink-0" />
                          <span className="truncate">Доставка: г. Костанай</span>
                        </div>
                        <Check className="w-4 h-4 text-buy flex-shrink-0" />
                      </div>

                      {/* Блок «Есть промокод?» */}
                      {!promoCode ? (
                        <div className="bg-gray-50/80 p-3 rounded-2xl border border-gray-200/60 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                              <Tag className="w-3.5 h-3.5 text-buy" />
                              Есть промокод?
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={promoInput}
                              onChange={(e) => {
                                setPromoInput(e.target.value);
                                setPromoError(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleApplyPromo();
                                }
                              }}
                              placeholder="Введите код..."
                              className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-base sm:text-xs font-semibold uppercase outline-none focus:border-buy focus:ring-1 focus:ring-buy text-textMain placeholder:text-gray-400 placeholder:normal-case transition-all"
                            />
                            <button
                              type="button"
                              onClick={handleApplyPromo}
                              disabled={isApplyingPromo || !promoInput.trim()}
                              className="px-3.5 py-2 rounded-xl bg-gray-900 hover:bg-black disabled:bg-gray-200 disabled:text-gray-400 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1"
                            >
                              {isApplyingPromo ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                'Применить'
                              )}
                            </button>
                          </div>
                          {promoError && (
                            <p className="text-[11px] text-red-500 font-medium pl-0.5">{promoError}</p>
                          )}
                        </div>
                      ) : (
                        <div className="bg-emerald-50/80 p-3 rounded-2xl border border-emerald-200/80 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                              <Check className="w-4 h-4 text-emerald-600" />
                            </div>
                            <div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (promoCode) {
                                    navigator.clipboard.writeText(promoCode);
                                    toast.success(`Промокод ${promoCode} скопирован в буфер!`);
                                  }
                                }}
                                className="text-xs font-black text-emerald-800 uppercase tracking-wide flex items-center gap-1 hover:underline cursor-pointer"
                                title="Нажмите, чтобы скопировать"
                              >
                                {promoCode}
                                <Copy className="w-3 h-3 text-emerald-600" />
                              </button>
                              <div className="text-[11px] text-emerald-600 font-medium">
                                Промокод активен
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-emerald-600">
                              - {effectiveDiscount.toLocaleString('ru-RU')} ₸
                            </span>
                            <button
                              type="button"
                              onClick={removePromo}
                              className="w-6 h-6 rounded-full hover:bg-emerald-200/60 flex items-center justify-center text-emerald-700 transition-colors cursor-pointer"
                              title="Удалить промокод"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Суммы и доставка */}
                      <div className="space-y-1.5 text-xs text-textMuted">
                        <div className="flex items-center justify-between">
                          <span>Товары ({totalCount} шт/кг):</span>
                          <span className="font-semibold text-textMain">
                            {formatPrice(subtotal)} ₸
                          </span>
                        </div>
                        {effectiveDiscount > 0 && (
                          <div className="flex items-center justify-between text-emerald-600 font-bold">
                            <span>Скидка по промокоду ({promoCode}):</span>
                            <span>- {formatPrice(effectiveDiscount)} ₸</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span>Доставка по городу:</span>
                          <span className="font-semibold text-buy">Бесплатно</span>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-sm">
                          <span className="font-bold text-textMain">Итого к оплате:</span>
                          <span className="text-xl sm:text-2xl font-black text-textMain tracking-tight">
                            {formatPrice(grandTotal)} ₸
                          </span>
                        </div>
                      </div>

                      {/* Кнопка "Оформить заказ" */}
                      <button
                        type="button"
                        onClick={handleCheckout}
                        className={`w-full py-3.5 rounded-2xl font-bold text-base shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer select-none ${
                          hasOutOfStockItems
                            ? 'bg-gray-400 hover:bg-gray-500 text-white'
                            : 'bg-buy hover:bg-buyHover text-white'
                        }`}
                      >
                        <span>{hasOutOfStockItems ? 'Удалите закончившиеся товары' : 'Оформить заказ'}</span>
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default CartDrawer;
