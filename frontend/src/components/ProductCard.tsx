'use client';

import React, { useState } from 'react';
import { Product } from '@/types/product';
import { useStore } from '@/store/useStore';

interface ProductCardProps {
  product: Product;
  storeId: number | null;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, storeId }) => {
  const { addToCart } = useStore();
  const stockNum = parseFloat(product.stock) || 0;
  const priceNum = parseFloat(product.price ?? '0') || 0;
  const isOutOfStock = stockNum <= 0 || priceNum <= 0;

  // Weight products start with 0.5 kg, piece products start with 1 pc
  const [quantity, setQuantity] = useState<number>(product.is_weight ? 0.5 : 1);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [isAdded, setIsAdded] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fallback category icon based on name/slug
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

  const handleQuantityChange = (val: number) => {
    const step = product.is_weight ? 0.1 : 1;
    const minVal = step;
    let clamped = Math.max(minVal, val);
    if (stockNum > 0 && clamped > stockNum) {
      clamped = stockNum;
    }
    setQuantity(product.is_weight ? parseFloat(clamped.toFixed(2)) : Math.round(clamped));
    setErrorMessage(null);
  };

  const handleAddToCart = async () => {
    if (isOutOfStock || isAdding) return;

    try {
      setIsAdding(true);
      setErrorMessage(null);

      const res = await addToCart(product.id, quantity, storeId);

      if (res.success) {
        setIsAdded(true);
        setTimeout(() => {
          setIsAdded(false);
        }, 1800);
      } else if (res.error) {
        setErrorMessage(res.error);
      }
    } finally {
      setIsAdding(false);
    }
  };

  const totalCalculatedPrice = (priceNum * quantity).toFixed(0);

  return (
    <div
      className={`group relative flex flex-col justify-between bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
        isOutOfStock
          ? 'opacity-60 bg-gray-50/70 border-gray-200 shadow-none'
          : 'border-gray-200/80 hover:border-emerald-300 hover:shadow-lg hover:-translate-y-0.5'
      }`}
    >
      {/* Top Media / Photo Section */}
      <div className="relative w-full aspect-square bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4 overflow-hidden border-b border-gray-100">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-2">
            <span className="text-5xl sm:text-6xl select-none group-hover:scale-110 transition-transform duration-300">
              {getCategoryIcon(product.category?.name)}
            </span>
          </div>
        )}

        {/* Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {product.category && (
            <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/90 backdrop-blur shadow-sm text-gray-700 border border-gray-200/60">
              {product.category.name}
            </span>
          )}
          {product.is_weight && (
            <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100/90 text-amber-800 border border-amber-200">
              Весовой
            </span>
          )}
        </div>

        {/* Out of Stock Overlay Badge */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] flex items-center justify-center p-3">
            <span className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-bold text-xs uppercase tracking-wider shadow-md">
              Нет в наличии
            </span>
          </div>
        )}
      </div>

      {/* Product Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Article / SKU */}
          <div className="text-[11px] text-gray-400 mb-1">
            Арт: {product.sku}
          </div>

          {/* Product Name */}
          <h3
            title={product.name}
            className="text-sm font-semibold text-gray-900 line-clamp-2 min-h-[40px] leading-snug group-hover:text-emerald-700 transition-colors"
          >
            {product.name}
          </h3>

          {/* Stock availability hint */}
          <div className="mt-2 text-xs flex items-center justify-between">
            {isOutOfStock ? (
              <span className="text-red-500 font-medium">Товар распродан</span>
            ) : (
              <span className="text-gray-500">
                Остаток: <strong className="text-gray-700 font-semibold">{product.is_weight ? `${stockNum.toFixed(2)} кг` : `${Math.floor(stockNum)} шт`}</strong>
              </span>
            )}
          </div>
        </div>

        {/* Price & Quantity & Actions */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex flex-col gap-3">
          {/* Price Tag */}
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-xl font-extrabold text-gray-900 tracking-tight">
                {priceNum > 0 ? priceNum.toLocaleString('ru-RU') : '—'} ₸
              </span>
              <span className="text-xs text-gray-500 ml-1">
                /{product.is_weight ? 'кг' : 'шт'}
              </span>
            </div>
            {!isOutOfStock && quantity > (product.is_weight ? 0.5 : 1) && (
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                ≈ {totalCalculatedPrice} ₸
              </span>
            )}
          </div>

          {/* Quantity Controls */}
          {isOutOfStock ? null : (
            <div className="flex items-center gap-2">
              {product.is_weight ? (
                /* Weighted product: Weight Input with 0.1 step */
                <div className="w-full flex items-center justify-between bg-gray-50 rounded-xl border border-gray-200 p-1">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(quantity - 0.1)}
                    disabled={quantity <= 0.1}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed text-base font-bold transition-colors"
                  >
                    −
                  </button>

                  <div className="flex items-center justify-center gap-1 px-2 flex-1">
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      max={stockNum > 0 ? stockNum : undefined}
                      value={quantity}
                      onChange={(e) => handleQuantityChange(parseFloat(e.target.value) || 0.1)}
                      className="w-16 text-center font-bold text-sm bg-transparent text-gray-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 rounded py-0.5"
                    />
                    <span className="text-xs font-medium text-gray-500">кг</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleQuantityChange(quantity + 0.1)}
                    disabled={stockNum > 0 && quantity >= stockNum}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed text-base font-bold transition-colors"
                  >
                    +
                  </button>
                </div>
              ) : (
                /* Piece product: +/- 1 piece controls */
                <div className="w-full flex items-center justify-between bg-gray-50 rounded-xl border border-gray-200 p-1">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(quantity - 1)}
                    disabled={quantity <= 1}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed text-base font-bold transition-colors"
                  >
                    −
                  </button>

                  <div className="flex items-center justify-center gap-1 px-2 flex-1">
                    <span className="font-bold text-sm text-gray-900">{quantity}</span>
                    <span className="text-xs font-medium text-gray-500">шт</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleQuantityChange(quantity + 1)}
                    disabled={stockNum > 0 && quantity >= stockNum}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed text-base font-bold transition-colors"
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div className="text-[11px] text-red-600 bg-red-50 p-1.5 rounded-lg border border-red-100">
              {errorMessage}
            </div>
          )}

          {/* Add to Cart Button */}
          {isOutOfStock ? (
            <button
              disabled
              className="w-full py-2.5 px-4 rounded-xl font-medium text-sm bg-gray-200 text-gray-500 cursor-not-allowed select-none transition-colors"
            >
              Нет в наличии
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isAdding}
              className={`w-full py-2.5 px-4 rounded-xl font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 ${
                isAdded
                  ? 'bg-teal-700 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-emerald-600/20 hover:shadow-md'
              }`}
            >
              {isAdding ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    />
                  </svg>
                  <span>Добавление...</span>
                </>
              ) : isAdded ? (
                <>
                  <span>✓ В корзине</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                    />
                  </svg>
                  <span>В корзину</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
