'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import useStore, { formatPrice, roundQty } from '@/store/useStore';
import { CartItem } from '@/types';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import EmptyState from '@/components/ui/EmptyState';
import { getProductImageUrl } from '@/lib/productImages';
import { Trash2, Plus, Minus, ArrowRight, ShieldCheck, Truck } from 'lucide-react';

export default function CartFullPage() {
  const router = useRouter();
  const { cart, updateQuantity, removeFromCart, clearCart, syncCartWithBackend } = useStore();

  useEffect(() => {
    syncCartWithBackend();
  }, [syncCartWithBackend]);

  const handleStep = (item: CartItem, delta: number) => {
    const nextQty = roundQty(item.quantity + delta, item.is_weight);

    // Защита от превышения остатка на складе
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

  const hasOutOfStockItems = cart.some(
    (item) => item.available_stock !== undefined && item.available_stock <= 0
  );

  const grandTotal = Math.round((cart.reduce((sum, item) => sum + (Number(item.total_price) || 0), 0) + Number.EPSILON) * 100) / 100;
  const totalCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  const handleProceedCheckout = () => {
    if (hasOutOfStockItems) {
      toast.error('Пожалуйста, удалите закончившиеся товары из корзины перед оформлением');
      return;
    }
    router.push('/checkout');
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Хлебные крошки */}
      <Breadcrumbs items={[{ label: 'Корзина покупок' }]} />

      <div className="flex items-center justify-between">
        <h1 className="text-2xl sm:text-3xl font-black text-textMain tracking-tight">
          Корзина покупок
        </h1>

        {cart.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
          >
            Очистить корзину
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <EmptyState
          type="cart"
          title="Здесь пока пусто"
          description="Загляните в каталог, чтобы выбрать свежие продукты для доставки на дом по Костанаю."
          actionText="Перейти в каталог"
          actionHref="/catalog"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Список товаров (2 колонки) */}
          <div className="lg:col-span-2 bg-surface rounded-3xl shadow-premium p-6 border border-gray-100 divide-y divide-gray-100">
            {cart.map((item) => {
              const isOutOfStock = item.available_stock !== undefined && item.available_stock <= 0;
              const isMaxStockReached = item.available_stock !== undefined && item.available_stock > 0 && item.quantity >= item.available_stock;
              const isOverStock = item.available_stock !== undefined && item.available_stock > 0 && item.quantity > item.available_stock;

              return (
                <div
                  key={item.product_id}
                  className={`py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
                    isOutOfStock ? 'opacity-50 bg-red-50/20 rounded-2xl p-3 border border-dashed border-red-200' : ''
                  }`}
                >
                  {/* Фото и название */}
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="relative w-20 h-20 rounded-2xl bg-gray-50 flex items-center justify-center p-2 flex-shrink-0 overflow-hidden">
                      <Image
                        src={getProductImageUrl(undefined, item.name, undefined, item.image)}
                        alt={item.name}
                        fill
                        sizes="80px"
                        loading="lazy"
                        className={`object-contain p-2 ${isOutOfStock ? 'grayscale' : ''}`}
                      />
                    </div>

                    <div className="space-y-1 min-w-0">
                      <h3 className="font-bold text-sm sm:text-base text-textMain line-clamp-2">
                        {item.name}
                      </h3>
                      <div className="text-xs text-textMuted">
                        {(Number(item.unit_price) || 0).toLocaleString('ru-RU')} ₸ /{item.is_weight ? 'кг' : 'шт'}
                      </div>

                      {/* Красная надпись «Товар закончился» */}
                      {isOutOfStock && (
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-md mt-1 border border-red-200 select-none">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          <span>Товар закончился</span>
                        </div>
                      )}

                      {/* Предупреждение о нехватке на складе */}
                      {!isOutOfStock && isOverStock && (
                        <div className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded mt-1 border border-amber-200">
                          <span>Доступно только {item.available_stock} {item.is_weight ? 'кг' : 'шт'}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Контрол количества и стоимость */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-gray-50">
                    {isOutOfStock ? (
                      /* Заблокированные действия + Кнопка "Удалить из корзины" */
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
                    ) : (
                      <>
                        {/* Капсула количества */}
                        <div className="h-10 bg-gray-100 rounded-full px-1.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleStep(item, item.is_weight ? -0.1 : -1)}
                            className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center text-textMain hover:text-brand cursor-pointer select-none active:scale-95 transition-transform duration-100"
                            aria-label="Уменьшить"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>

                          <span className="min-w-[50px] text-center text-xs font-bold text-textMain select-none">
                            {item.quantity}{' '}
                            <span className="text-[10px] text-textMuted font-normal">
                              {item.is_weight ? 'кг' : 'шт'}
                            </span>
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
                            className={`w-7 h-7 rounded-full shadow-sm flex items-center justify-center select-none active:scale-95 transition-all duration-100 ${
                              isMaxStockReached || isOverStock
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-40 shadow-none'
                                : 'bg-white text-textMain hover:text-brand cursor-pointer'
                            }`}
                            aria-label="Увеличить"
                            aria-disabled={isMaxStockReached || isOverStock}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Итого за позицию */}
                        <div className="text-right min-w-[80px]">
                          <div className="font-black text-base text-textMain">
                            {formatPrice(item.total_price)} ₸
                          </div>
                        </div>

                        {/* Удаление */}
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product_id)}
                          className="p-2 text-gray-300 hover:text-red-500 rounded-full hover:bg-gray-50 transition-colors cursor-pointer"
                          title="Удалить"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Саммари заказа (1 колонка) */}
          <div className="bg-surface rounded-3xl shadow-premium p-4 sm:p-6 border border-gray-100 space-y-5 sticky top-28">
            <h3 className="font-black text-lg text-textMain">Детали заказа</h3>

            <div className="space-y-2 text-xs text-textMuted">
              <div className="flex items-center justify-between">
                <span>Товаров в заказе:</span>
                <span className="font-bold text-textMain">{cart.length} поз. ({totalCount} шт/кг)</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Доставка по г. Костанай:</span>
                <span className="font-bold text-brand">Бесплатно</span>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex items-baseline justify-between">
              <span className="font-bold text-base text-textMain">Итого:</span>
              <span className="text-2xl font-black text-textMain tracking-tight">
                {formatPrice(grandTotal)} ₸
              </span>
            </div>

            <button
              type="button"
              onClick={handleProceedCheckout}
              className={`w-full text-white py-4 rounded-2xl font-bold text-base shadow-lg active:scale-95 transition-all duration-100 flex items-center justify-center gap-2 cursor-pointer select-none ${
                hasOutOfStockItems
                  ? 'bg-gray-400 hover:bg-gray-500 shadow-gray-400/20'
                  : 'bg-brand hover:bg-brandHover shadow-brand/25'
              }`}
            >
              <span>{hasOutOfStockItems ? 'Удалите закончившиеся товары' : 'Перейти к оформлению'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <div className="pt-2 flex flex-col gap-2 text-xs text-textMuted">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-brand" />
                <span>Доставка от 40 минут прямо до двери</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand" />
                <span>Оплата онлайн Kaspi QR или картой курьеру</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
