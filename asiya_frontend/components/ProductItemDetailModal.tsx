'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { Product } from '@/types';
import { ProductData } from '@/components/ProductCard';
import useStore from '@/store/useStore';
import { getProductImageUrl } from '@/lib/productImages';
import { trackAddToCart } from '@/lib/analytics';
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  Check,
  Star,
  Scale,
  Flame,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

interface ProductItemDetailModalProps {
  product: Product | ProductData | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ProductItemDetailModal: React.FC<ProductItemDetailModalProps> = ({
  product,
  isOpen,
  onClose,
}) => {
  const { addToCart, cart } = useStore();

  const stockNum = parseFloat(String(product?.stock || 0));
  const priceNum = parseFloat(String(product?.price || 0));
  const isOutOfStock = stockNum <= 0 || priceNum <= 0;

  const defaultQty = product?.is_weight ? 0.5 : 1;
  const [quantity, setQuantity] = useState<number>(defaultQty);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const [imgError, setImgError] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Синхронизация количества с корзиной при открытии
  useEffect(() => {
    if (!product) return;
    const existing = cart.find(
      (item) => item.product_id === product.id || item.product?.id === product.id
    );
    if (existing) {
      setQuantity(Number(existing.quantity));
    } else {
      setQuantity(product.is_weight ? 0.5 : 1);
    }
    setImgError(false);
  }, [product, cart]);

  // Закрытие по клавише Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!mounted || !isOpen || !product) return null;

  const rawImageUrl = getProductImageUrl(
    product.sku,
    product.name,
    product.category?.slug,
    product.image
  );
  const fallbackImageUrl = getProductImageUrl(
    product.sku,
    product.name,
    product.category?.slug,
    null
  );
  const imageUrl = imgError ? fallbackImageUrl : rawImageUrl;

  const hasDiscount = product.id % 3 === 0;
  const oldPrice = hasDiscount ? Math.round(priceNum * 1.18) : null;
  const unitText = product.is_weight ? 'кг' : 'шт';
  const step = product.is_weight ? 0.1 : 1;

  // Изменение количества
  const handleQuantityChange = (delta: number) => {
    if (isOutOfStock) return;
    let nextVal: number;
    if (product.is_weight) {
      nextVal = parseFloat((quantity + delta).toFixed(2));
      if (nextVal < 0.1) nextVal = 0.1;
    } else {
      nextVal = quantity + delta;
      if (nextVal < 1) nextVal = 1;
    }
    if (stockNum > 0 && nextVal > stockNum) {
      nextVal = stockNum;
      toast(`Максимально доступно: ${stockNum} ${unitText}`, { icon: '⚠️' });
    }
    setQuantity(nextVal);
  };

  // Добавление в корзину
  const handleAddToCart = async () => {
    if (isOutOfStock || isAdding) return;
    try {
      setIsAdding(true);
      const res = await addToCart(product, quantity);
      if (res.success) {
        trackAddToCart(product, quantity);
        setJustAdded(true);
        toast.success(`«${product.name}» (${quantity} ${unitText}) добавлен в корзину!`);
        setTimeout(() => setJustAdded(false), 1500);
      } else if (res.error) {
        toast.error(res.error);
      }
    } catch {
      toast.error('Не удалось добавить в корзину');
    } finally {
      setIsAdding(false);
    }
  };

  const totalPrice = Math.round(quantity * priceNum);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 select-none animate-in fade-in duration-200">
      {/* Затемнение фона */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Модальное окно */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-gray-100 z-10 animate-in zoom-in-95 duration-200">
        {/* Кнопка закрытия */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 p-5 sm:p-8 gap-6 sm:gap-8 items-center">
          {/* Левая колонка: Изображение товара */}
          <div className="relative aspect-square w-full bg-gray-100 rounded-2xl flex items-center justify-center overflow-hidden shadow-inner">
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 400px"
              onError={() => {
                if (!imgError) setImgError(true);
              }}
              className="object-cover transition-all duration-300"
            />

            {/* Бейджи */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
              {hasDiscount && (
                <span className="text-xs font-black px-2.5 py-1 rounded-md bg-brand text-white shadow-sm">
                  -15% Акция
                </span>
              )}
              {product.is_weight ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-md bg-amber-500 text-white shadow-sm">
                  <Scale className="w-3.5 h-3.5" />
                  Весовой
                </span>
              ) : (
                stockNum > 30 && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-md bg-emerald-600 text-white shadow-sm">
                    <Flame className="w-3.5 h-3.5" />
                    Хит
                  </span>
                )
              )}
            </div>

            {isOutOfStock && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] flex items-center justify-center z-10">
                <span className="px-4 py-2 rounded-full bg-gray-200 text-gray-700 font-bold text-sm shadow-sm">
                  Нет в наличии
                </span>
              </div>
            )}
          </div>

          {/* Правая колонка: Описание, Количество и Покупка */}
          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              {/* Категория и рейтинг */}
              <div className="flex items-center justify-between text-xs text-textMuted">
                <span className="font-semibold text-brand">
                  {product.category?.name || 'Супермаркет «Азия»'}
                </span>
                <div className="flex items-center gap-1 text-amber-400">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span className="font-bold text-gray-800 text-xs">4.9</span>
                </div>
              </div>

              {/* Название */}
              <h2 className="text-xl sm:text-2xl font-black text-textMain leading-tight">
                {product.name}
              </h2>

              {/* Артикул */}
              {product.sku && (
                <p className="text-[11px] font-mono text-gray-400 uppercase">
                  Арт. {product.sku}
                </p>
              )}

              {/* Описание */}
              <p className="text-xs text-textMuted leading-relaxed line-clamp-3">
                {product.description ||
                  'Свежий и качественный продукт с ежедневным контролем сроков годности от супермаркета «Азия».'}
              </p>
            </div>

            {/* Блок цены */}
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 flex items-baseline justify-between">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-black text-textMain">
                    {Math.round(priceNum).toLocaleString('ru-RU')} ₸
                  </span>
                  <span className="text-xs font-bold text-textMuted">/{unitText}</span>
                </div>
                {oldPrice && (
                  <span className="text-xs text-gray-400 line-through">
                    {oldPrice.toLocaleString('ru-RU')} ₸
                  </span>
                )}
              </div>

              {/* Наличие */}
              <div className="text-right">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  В наличии
                </span>
              </div>
            </div>

            {/* Выбор количества и итоговый пересчет (как в референсе = $XX) */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-textMuted">Количество:</span>

                {/* Stepper */}
                <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-1 shadow-xs">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(-step)}
                    disabled={isOutOfStock}
                    aria-label="Уменьшить"
                    className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-40 flex items-center justify-center text-textMain transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>

                  <span className="font-bold text-sm text-textMain min-w-[50px] text-center">
                    {quantity} {unitText}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleQuantityChange(step)}
                    disabled={isOutOfStock}
                    aria-label="Увеличить"
                    className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-40 flex items-center justify-center text-textMain transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Итоговая сумма заказа */}
              <div className="flex items-center justify-between text-sm py-1 border-t border-gray-100">
                <span className="font-medium text-textMuted">Итого к оплате:</span>
                <span className="font-black text-lg text-textMain">
                  = {totalPrice.toLocaleString('ru-RU')} ₸
                </span>
              </div>

              {/* Кнопка "Добавить в корзину" */}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock || isAdding}
                className={`w-full py-3.5 px-6 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all duration-200 cursor-pointer ${
                  justAdded
                    ? 'bg-emerald-600 text-white'
                    : isOutOfStock
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : 'bg-brand hover:bg-brandHover active:scale-95 text-white shadow-brand/20'
                }`}
              >
                {isAdding ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : justAdded ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Добавлено в корзину!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5" />
                    <span>Добавить в корзину</span>
                  </>
                )}
              </button>

              {/* Ссылка на полную страницу товара */}
              <div className="text-center pt-1">
                <Link
                  href={`/product/${product.sku || product.id}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline"
                >
                  <span>Перейти на страницу товара</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ProductItemDetailModal;
