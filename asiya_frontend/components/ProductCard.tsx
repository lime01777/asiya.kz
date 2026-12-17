'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';
import useStore from '@/store/useStore';
import { Product } from '@/types';
import { ShoppingCart, Plus, Minus, Check, Heart, Scale, Flame, Star, Eye } from 'lucide-react';
import { getProductImageUrl } from '@/lib/productImages';
import { trackAddToCart } from '@/lib/analytics';

export interface ProductData {
  id: number;
  name: string;
  image?: string | null;
  price: number | string | null;
  stock: number | string;
  is_weight: boolean;
  category?: { id: number; name: string; slug?: string } | null;
  sku?: string;
  description?: string;
}

interface ProductCardProps {
  product: Product | ProductData;
  initialFavorite?: boolean;
  onFavoriteToggle?: (isFavorite: boolean) => void;
  onQuickView?: (product: Product | ProductData) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  initialFavorite,
  onFavoriteToggle,
  onQuickView,
}) => {
  const router = useRouter();
  const { addToCart, updateQuantity, removeFromCart, cart, setQuickViewProduct } = useStore();
  const stockNum = parseFloat(String(product.stock)) || 0;
  const priceNum = parseFloat(String(product.price || '0')) || 0;
  const isOutOfStock = stockNum <= 0 || priceNum <= 0;

  const [isFavorite, setIsFavorite] = useState<boolean>(initialFavorite ?? false);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const [imgError, setImgError] = useState<boolean>(false);

  // Проверяем наличие товара в корзине
  const existingCartItem = cart.find(
    (item) => item.product_id === product.id || item.product?.id === product.id
  );
  const isInCart = Boolean(existingCartItem);
  const currentQuantity = existingCartItem
    ? Number(existingCartItem.quantity)
    : (product.is_weight ? 0.5 : 1);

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

  // Изменение веса или количества через useStore
  const handleStep = async (e: React.MouseEvent, delta: number) => {
    e.stopPropagation();
    if (isOutOfStock) return;

    if (product.is_weight) {
      const nextVal = parseFloat((currentQuantity + delta).toFixed(2));
      if (nextVal <= 0.05) {
        await removeFromCart(product.id);
        return;
      }
      const finalVal = stockNum > 0 && nextVal > stockNum ? stockNum : nextVal;
      await updateQuantity(product.id, finalVal);
    } else {
      const nextVal = currentQuantity + delta;
      if (nextVal <= 0) {
        await removeFromCart(product.id);
        return;
      }
      const finalVal = stockNum > 0 && nextVal > stockNum ? stockNum : nextVal;
      await updateQuantity(product.id, finalVal);
    }
  };

  // Добавление в корзину через useStore
  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock || isAdding) return;

    const qtyToAdd = product.is_weight ? 0.5 : 1;

    try {
      setIsAdding(true);
      const res = await addToCart(product, qtyToAdd);
      if (res.success) {
        trackAddToCart(product, qtyToAdd);
        setJustAdded(true);
        toast.success(`«${product.name}» в корзине`, { id: `cart-${product.id}`, duration: 1500 });
        setTimeout(() => setJustAdded(false), 1400);
      } else if (res.error) {
        toast.error(res.error);
      }
    } catch (err) {
      console.error('Ошибка добавления в корзину:', err);
      toast.error('Не удалось добавить товар в корзину');
    } finally {
      setIsAdding(false);
    }
  };

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextState = !isFavorite;
    setIsFavorite(nextState);
    if (nextState) {
      toast.success('Добавлено в избранное');
    }
    if (onFavoriteToggle) {
      onFavoriteToggle(nextState);
    }
    try {
      await api.post(`/favorites/${product.id}/toggle/`);
    } catch {
      // Revert if API fails
      setIsFavorite(!nextState);
    }
  };

  // Демонстрационная скидка для некоторых товаров (как на макетах -15%)
  const hasDiscount = (product.id % 3 === 0);
  const oldPrice = hasDiscount ? Math.round(priceNum * 1.18) : null;

  return (
    <div
      onClick={() => router.push(`/product/${product.sku || product.id}`)}
      className={`group bg-surface rounded-2xl border border-gray-100 p-3.5 sm:p-4 shadow-premium hover:shadow-cardHover transition-all duration-200 cursor-pointer flex flex-col justify-between h-full relative ${
        isOutOfStock ? 'opacity-60' : ''
      }`}
    >
      {/* Кнопка "В избранное" (в правом верхнем углу) */}
      <button
        type="button"
        onClick={toggleWishlist}
        className="absolute top-2 right-2 z-20 w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white/90 hover:bg-white shadow-xs flex items-center justify-center cursor-pointer select-none active:scale-95 transition-transform duration-100"
        aria-label="В избранное"
      >
        <Heart
          className={`w-5 h-5 transition-colors ${
            isFavorite ? 'fill-brand text-brand' : 'text-gray-400 hover:text-brand'
          }`}
        />
      </button>

      {/* Верхняя часть карточки */}
      <div>
        {/* Блок изображения с серым фоном и плавной загрузкой (предотвращает CLS) */}
        <div className="relative aspect-square w-full bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden mb-2">
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            loading="lazy"
            onError={() => {
              if (!imgError) setImgError(true);
            }}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />

          {/* Бейджи в левом верхнем углу */}
          <div className="absolute top-2 left-2 flex flex-col gap-1 pointer-events-none z-10">
            {hasDiscount && (
              <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-brand text-white shadow-xs">
                -15%
              </span>
            )}
            {product.is_weight ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500 text-white shadow-xs">
                <Scale className="w-3 h-3" />
                Весовой
              </span>
            ) : (
              stockNum > 50 && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-600 text-white shadow-xs">
                  <Flame className="w-3 h-3" />
                  Хит
                </span>
              )
            )}
          </div>

          {/* Кнопка "Быстрый просмотр": на мобилках компактная иконка глаза в углу, на десктопе — плашка по ховеру */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setQuickViewProduct(product);
              if (onQuickView) {
                onQuickView(product);
              }
            }}
            aria-label="Быстрый просмотр"
            className="absolute bottom-2 right-2 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 z-20 w-8 h-8 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full bg-white/95 hover:bg-white text-gray-800 shadow-md flex items-center justify-center gap-1.5 text-[11px] font-bold opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-xs whitespace-nowrap"
          >
            <Eye className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-brand" />
            <span className="hidden sm:inline">Быстрый просмотр</span>
          </button>

          {/* Плашка «Нет в наличии» */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-white/75 backdrop-blur-[2px] flex items-center justify-center p-2 z-10">
              <span className="px-3 py-1 rounded-full bg-gray-200 text-gray-700 font-bold text-xs shadow-sm">
                Нет в наличии
              </span>
            </div>
          )}
        </div>

        {/* Название товара */}
        <h3
          title={product.name}
          className="line-clamp-2 text-xs sm:text-sm font-semibold text-textMain leading-snug group-hover:text-brand transition-colors"
        >
          {product.name}
        </h3>

        {/* Рейтинг (звездочки как на макете) */}
        <div className="flex items-center gap-1.5 my-1.5">
          <div className="flex text-amber-400 text-xs">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          </div>
          <span className="text-[11px] font-bold text-textMuted">4.8</span>
        </div>
      </div>

      {/* Нижняя часть: Цена и Кнопка «В корзину» */}
      <div className="mt-2 pt-2 border-t border-gray-50">
        {/* Блок цены */}
        <div className="flex items-baseline justify-between mb-2.5">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base sm:text-lg font-black text-textMain tracking-tight">
              {priceNum > 0 ? priceNum.toLocaleString('ru-RU') : '—'} ₸
            </span>
            {oldPrice && (
              <span className="text-xs text-textMuted line-through font-normal">
                {oldPrice.toLocaleString('ru-RU')} ₸
              </span>
            )}
            <span className="text-xs text-textMuted font-normal">
              /{product.is_weight ? 'кг' : 'шт'}
            </span>
          </div>

          {!isOutOfStock && (
            <span className="text-[10px] text-textMuted font-medium">
              {product.is_weight ? `${stockNum.toFixed(1)} кг` : `${Math.floor(stockNum)} шт`}
            </span>
          )}
        </div>

        {/* Кнопка действия (Зеленая «В корзину» или степпер при наличии в корзине) */}
        {isOutOfStock ? (
          <button
            disabled
            className="w-full h-10 rounded-xl bg-gray-100 text-textMuted font-semibold text-xs cursor-not-allowed select-none flex items-center justify-center"
          >
            Закончился
          </button>
        ) : isInCart ? (
          /* ТОВАР В КОРЗИНЕ: Серая капсула со степпером (для весового или штучного) */
          <div className="w-full h-10 rounded-xl bg-gray-100 p-1 flex items-center justify-between transition-colors hover:bg-gray-200/80">
            <button
              type="button"
              onClick={(e) => handleStep(e, product.is_weight ? -0.1 : -1)}
              className="relative w-8 h-8 rounded-xl bg-white text-textMain flex items-center justify-center shadow-xs hover:text-buy active:scale-95 transition-transform duration-100 cursor-pointer select-none after:content-[''] after:absolute after:-inset-1.5"
              aria-label="Уменьшить"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-1 font-bold text-xs text-buy px-2 select-none">
              <span>{product.is_weight ? currentQuantity.toFixed(1) : currentQuantity}</span>
              <span className="text-[11px] text-textMuted font-medium">
                {product.is_weight ? 'кг' : 'шт'}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-buy ml-0.5 inline-block" />
            </div>

            <button
              type="button"
              onClick={(e) => handleStep(e, product.is_weight ? 0.1 : 1)}
              disabled={stockNum > 0 && currentQuantity >= stockNum}
              className="relative w-8 h-8 rounded-xl bg-white text-textMain flex items-center justify-center shadow-xs hover:text-buy active:scale-95 transition-transform duration-100 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed select-none after:content-[''] after:absolute after:-inset-1.5"
              aria-label="Увеличить"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          /* ТОВАР НЕ В КОРЗИНЕ: Сочная зеленая кнопка «В корзину» с иконкой тележки */
          <button
            type="button"
            onClick={(e) => handleAddToCart(e)}
            disabled={isAdding}
            className="w-full h-10 rounded-xl bg-buy hover:bg-buyHover active:scale-95 transition-transform duration-100 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs select-none"
          >
            {isAdding ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : justAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>Добавлено</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                <span>В корзину</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
