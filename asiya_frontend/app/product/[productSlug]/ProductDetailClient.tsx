'use client';

import React, { useEffect, useState, useRef, Fragment } from 'react';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react';
import api from '@/lib/api';
import useStore from '@/store/useStore';
import { Product, Review } from '@/types';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import ProductCard from '@/components/ProductCard';
import { trackAddToCart } from '@/lib/analytics';
import { getProductGallery } from '@/lib/productImages';
import {
  ShoppingBag,
  Plus,
  Minus,
  Check,
  ShieldCheck,
  Truck,
  Scale,
  Flame,
  Heart,
  Share2,
  Leaf,
  ChevronLeft,
  ChevronRight,
  Star,
  Clock,
  MapPin,
  Sparkles,
  X,
  MessageSquare,
  Loader2,
} from 'lucide-react';

interface NutritionInfo {
  calories: string;
  proteins: string;
  fats: string;
  carbs: string;
}

function getNutritionForProduct(name: string): NutritionInfo {
  const lower = name.toLowerCase();

  if (lower.includes('томат') || lower.includes('помидор')) {
    return { calories: '20 ккал', proteins: '1.1 г', fats: '0.2 г', carbs: '3.7 г' };
  }
  if (lower.includes('огур')) {
    return { calories: '15 ккал', proteins: '0.8 г', fats: '0.1 г', carbs: '2.8 г' };
  }
  if (lower.includes('банан')) {
    return { calories: '89 ккал', proteins: '1.5 г', fats: '0.3 г', carbs: '21.8 г' };
  }
  if (lower.includes('яблок')) {
    return { calories: '52 ккал', proteins: '0.4 г', fats: '0.4 г', carbs: '13.8 г' };
  }
  if (lower.includes('картоф')) {
    return { calories: '77 ккал', proteins: '2.0 г', fats: '0.4 г', carbs: '16.3 г' };
  }
  if (lower.includes('молок') || lower.includes('кефир')) {
    return { calories: '60 ккал', proteins: '3.0 г', fats: '3.2 г', carbs: '4.7 г' };
  }
  if (lower.includes('сметан') || lower.includes('масло сливоч')) {
    return { calories: '206 ккал', proteins: '2.8 г', fats: '20.0 г', carbs: '3.6 г' };
  }
  if (lower.includes('хлеб') || lower.includes('багет') || lower.includes('выпечк') || lower.includes('самса')) {
    return { calories: '254 ккал', proteins: '8.1 г', fats: '2.3 г', carbs: '48.5 г' };
  }
  if (lower.includes('мясо') || lower.includes('говядин') || lower.includes('куриц') || lower.includes('филе')) {
    return { calories: '185 ккал', proteins: '21.4 г', fats: '11.0 г', carbs: '0.0 г' };
  }
  if (lower.includes('чай') || lower.includes('вод')) {
    return { calories: '0 ккал', proteins: '0.0 г', fats: '0.0 г', carbs: '0.0 г' };
  }

  // Общее значение по умолчанию (бакалея/крупы)
  return { calories: '135 ккал', proteins: '4.5 г', fats: '1.8 г', carbs: '25.0 г' };
}

export default function ProductDetailPage() {
  const params = useParams();
  const productSlug = String(params?.productSlug || '');
  const {
    selectedStore,
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
    user,
    accessToken,
    setIsAuthOpen,
  } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [crossSellProducts, setCrossSellProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'reviews'>('desc');

  // Отзывы
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState<boolean>(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState<boolean>(false);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [reviewText, setReviewText] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState<string | null>(null);

  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchProductData = async () => {
      try {
        setLoading(true);

        const res = await api.get('/products/', {
          params: { store_id: selectedStore },
        });

        if (isMounted) {
          const list: Product[] = Array.isArray(res.data) ? res.data : (res.data?.results || []);
          const found = list.find(
            (p) =>
              String(p.id) === productSlug ||
              p.sku.toLowerCase() === productSlug.toLowerCase() ||
              encodeURIComponent(p.name.toLowerCase()) === productSlug.toLowerCase()
          );

          if (found) {
            setProduct(found);
            // Подбор сопутствующих товаров
            const related = list.filter((p) => p.id !== found.id);
            setCrossSellProducts(related.slice(0, 8));
          } else if (list.length > 0) {
            setProduct(list[0]);
            setCrossSellProducts(list.slice(1, 9));
          }
        }
      } catch (err) {
        console.error('Ошибка загрузки товара:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProductData();

    return () => {
      isMounted = false;
    };
  }, [productSlug, selectedStore]);

  // Загрузка проверенных отзывов к товару
  const fetchReviews = async (productId: number) => {
    try {
      setReviewsLoading(true);
      const res = await api.get(`/products/${productId}/reviews/`);
      if (Array.isArray(res.data)) {
        setReviews(res.data);
      }
    } catch (err) {
      console.error('Ошибка загрузки отзывов:', err);
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    if (product?.id) {
      fetchReviews(product.id);
    }
  }, [product?.id]);

  const handleOpenReviewModal = () => {
    if (!accessToken && !user) {
      setIsAuthOpen(true);
      return;
    }
    setReviewRating(5);
    setHoverRating(null);
    setReviewText('');
    setReviewError(null);
    setReviewSuccessMsg(null);
    setIsReviewModalOpen(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product?.id) return;
    if (!reviewText.trim()) {
      setReviewError('Пожалуйста, напишите текст вашего отзыва.');
      return;
    }

    try {
      setIsSubmittingReview(true);
      setReviewError(null);
      const res = await api.post(`/products/${product.id}/reviews/`, {
        rating: reviewRating,
        text: reviewText.trim(),
      });

      setReviewSuccessMsg(
        res.data?.message || 'Спасибо за отзыв! Он появится на сайте после модерации.'
      );

      setTimeout(() => {
        setIsReviewModalOpen(false);
        setReviewSuccessMsg(null);
        setReviewText('');
      }, 2500);
    } catch (err: unknown) {
      console.error('Ошибка отправки отзыва:', err);
      let errorMsg = 'Не удалось отправить отзыв. Попробуйте позже.';
      if (typeof err === 'object' && err !== null && 'response' in err) {
        const data = (err as { response?: { data?: { error?: string; detail?: string } } }).response?.data;
        if (data?.error) errorMsg = data.error;
        else if (data?.detail) errorMsg = data.detail;
      }
      setReviewError(errorMsg);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const existingCartItem = cart.find(
    (item) => item.product_id === product?.id || item.product?.id === product?.id
  );

  const defaultQty = product?.is_weight ? 0.5 : 1;
  const [quantity, setQuantity] = useState<number>(defaultQty);

  // Синхронизация количества с корзиной
  useEffect(() => {
    if (existingCartItem) {
      setQuantity(Number(existingCartItem.quantity));
    }
  }, [existingCartItem]);

  const stockNum = parseFloat(String(product?.stock || 0));
  const priceNum = parseFloat(String(product?.price || 0));
  const isOutOfStock = stockNum <= 0 || priceNum <= 0;

  // Изменение веса / количества
  const handleStep = async (delta: number) => {
    if (!product || isOutOfStock) return;

    let nextVal: number;
    if (product.is_weight) {
      nextVal = parseFloat((quantity + delta).toFixed(2));
      if (nextVal <= 0.05) {
        if (existingCartItem) {
          await removeFromCart(product.id);
        }
        setQuantity(0.5);
        return;
      }
      if (stockNum > 0 && nextVal > stockNum) nextVal = stockNum;
    } else {
      nextVal = quantity + delta;
      if (nextVal <= 0) {
        if (existingCartItem) {
          await removeFromCart(product.id);
        }
        setQuantity(1);
        return;
      }
      if (stockNum > 0 && nextVal > stockNum) nextVal = stockNum;
    }

    setQuantity(nextVal);

    if (existingCartItem) {
      await updateQuantity(product.id, nextVal);
    }
  };

  // Добавление в корзину
  const handleAddToCart = async () => {
    if (!product || isOutOfStock || isAdding) return;

    try {
      setIsAdding(true);
      const res = await addToCart(product, quantity);
      if (res.success) {
        trackAddToCart(product, quantity);
        setJustAdded(true);
        setTimeout(() => setJustAdded(false), 1400);
      } else if (res.error) {
        alert(res.error);
      }
    } catch (err) {
      console.error('Ошибка добавления:', err);
    } finally {
      setIsAdding(false);
    }
  };

  // Избранное
  const handleToggleFavorite = async () => {
    if (!product) return;
    const nextState = !isFavorite;
    setIsFavorite(nextState);
    if (nextState) {
      toast.success('Добавлено в избранное');
    }
    try {
      await api.post(`/favorites/${product.id}/toggle/`);
    } catch (err) {
      console.error('Ошибка избранного:', err);
      setIsFavorite(!nextState);
    }
  };

  // Поделиться ссылкой
  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      toast.success('Ссылка на товар скопирована!');
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Скролл карусели сопутствующих товаров
  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 pb-20 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/4" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="aspect-square bg-gray-200 rounded-3xl" />
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-6 bg-gray-200 rounded w-1/3" />
            <div className="grid grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-16 bg-gray-100 rounded-xl" />
              ))}
            </div>
            <div className="h-24 bg-gray-200 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20 space-y-3">
        <h2 className="text-xl font-bold text-textMain">Товар не найден</h2>
        <p className="text-sm text-textMuted">Возможно, он был перемещён или закончился на складе.</p>
      </div>
    );
  }

  const galleryImages = getProductGallery(
    product.sku,
    product.name,
    product.category?.slug,
    product.image
  );
  const currentPhoto = galleryImages[selectedImageIndex] || galleryImages[0];
  const nutrition = getNutritionForProduct(product.name);

  // Скидка для визуального акцента
  const hasDiscount = product.id % 3 === 0;
  const oldPrice = hasDiscount ? Math.round(priceNum * 1.18) : null;
  const isOrganic = product.category?.slug === 'produce' || product.name.toLowerCase().includes('томат') || product.name.toLowerCase().includes('огур') || product.name.toLowerCase().includes('яблок');

  return (
    <div className="space-y-8 pb-28 md:pb-16">
      {/* Хлебные крошки */}
      <Breadcrumbs
        items={[
          { label: 'Каталог', href: '/catalog' },
          ...(product.category
            ? [{ label: product.category.name, href: `/catalog/${product.category.slug}` }]
            : []),
          { label: product.name },
        ]}
      />

      {/* Основная карточка товара */}
      <div className="bg-surface rounded-3xl shadow-premium p-4 sm:p-8 lg:p-10 border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* 1. ГАЛЕРЕЯ ИЗОБРАЖЕНИЙ (Слева) */}
        <div className="space-y-4">
          {/* Главное фото со скруглением 3xl, серым фоном при загрузке и плавной анимацией */}
          <div className="relative aspect-square w-full bg-gray-100 rounded-3xl shadow-md border border-gray-100/90 flex items-center justify-center overflow-hidden group">
            <Image
              src={currentPhoto}
              alt={product.name}
              fill
              unoptimized
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover group-hover:scale-105 transition-all duration-500"
            />

            {/* Динамические бейджи поверх фото слева */}
            <div className="absolute top-4 left-4 flex flex-col gap-2 z-10 pointer-events-none">
              {hasDiscount && (
                <span className="inline-flex items-center gap-1 text-xs font-black px-3 py-1 rounded-full bg-brand text-white shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  -15% Акция
                </span>
              )}
              {isOrganic && (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-600 text-white shadow-sm">
                  <Leaf className="w-3.5 h-3.5" />
                  Органик
                </span>
              )}
              {product.is_weight ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-amber-500 text-white shadow-sm">
                  <Scale className="w-3.5 h-3.5" />
                  Весовой товар
                </span>
              ) : (
                stockNum > 40 && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-brand text-white shadow-sm">
                    <Flame className="w-3.5 h-3.5" />
                    Хит продаж
                  </span>
                )
              )}
            </div>

            {/* Кнопка "В избранное" в правом верхнем углу фото */}
            <button
              type="button"
              onClick={handleToggleFavorite}
              className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-white/90 hover:bg-white backdrop-blur shadow-md flex items-center justify-center cursor-pointer select-none active:scale-95 transition-transform duration-100"
              aria-label="В избранное"
            >
              <Heart
                className={`w-5 h-5 transition-colors ${
                  isFavorite ? 'fill-brand text-brand' : 'text-gray-400 hover:text-brand'
                }`}
              />
            </button>
          </div>

          {/* Миниатюры под главным фото */}
          <div className="flex items-center gap-3 overflow-x-auto scrollbar-none pb-2 pt-1">
            {galleryImages.map((imgUrl, index) => {
              const isActive = selectedImageIndex === index;
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => {
                    if (selectedImageIndex !== index) {
                      setSelectedImageIndex(index);
                    }
                  }}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl p-1 bg-gray-100 border-2 transition-all cursor-pointer shrink-0 overflow-hidden ${
                    isActive
                      ? 'border-brand ring-2 ring-brand/20 shadow-sm scale-105'
                      : 'border-gray-200 hover:border-gray-300 opacity-70 hover:opacity-100'
                  }`}
                  aria-label={`Ракурс ${index + 1}`}
                >
                  <Image
                    src={imgUrl}
                    alt={`${product.name} ракурс ${index + 1}`}
                    fill
                    unoptimized
                    sizes="80px"
                    loading="lazy"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. ИНФОРМАЦИЯ И ХАРАКТЕРИСТИКИ (По центру/Справа) */}
        <div className="space-y-6 flex flex-col justify-between h-full">
          <div className="space-y-4">
            {/* Артикул и рейтинг */}
            <div className="flex items-center justify-between text-xs text-textMuted">
              <span className="font-mono uppercase tracking-wider">
                Арт. {product.sku}
              </span>
              <div className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-full">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="font-bold text-gray-800">4.9</span>
                <span className="text-gray-400 text-[11px]">(24 отзыва)</span>
              </div>
            </div>

            {/* Название */}
            <h1 className="text-2xl sm:text-3xl font-black text-textMain leading-tight">
              {product.name}
            </h1>

            {/* Блок цены */}
            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-3xl sm:text-4xl font-black text-textMain tracking-tight">
                {priceNum > 0 ? priceNum.toLocaleString('ru-RU') : '—'} ₸
              </span>
              {oldPrice && (
                <span className="text-lg text-gray-400 line-through font-normal">
                  {oldPrice.toLocaleString('ru-RU')} ₸
                </span>
              )}
              <span className="text-sm text-textMuted font-medium">
                /{product.is_weight ? 'кг' : 'шт'}
              </span>
            </div>

            {/* Наличие в выбранном магазине */}
            <div className="text-xs">
              {isOutOfStock ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 text-red-600 font-bold">
                  Нет в наличии
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-brand font-bold">
                  <MapPin className="w-3.5 h-3.5" />
                  В наличии в супермаркете «Азия» ({product.is_weight ? `${stockNum.toFixed(1)} кг` : `${Math.floor(stockNum)} шт`})
                </span>
              )}
            </div>

            {/* 2. БЛОК ХАРАКТЕРИСТИК: Пищевая ценность (БЖУ и Калорийность) */}
            <div className="pt-2">
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5">
                Пищевая ценность (на 100 г продукта):
              </div>
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
                  <div className="text-[11px] text-gray-400 font-medium">Калории</div>
                  <div className="text-sm sm:text-base font-black text-gray-900 mt-0.5">
                    {nutrition.calories}
                  </div>
                </div>
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
                  <div className="text-[11px] text-gray-400 font-medium">Белки</div>
                  <div className="text-sm sm:text-base font-black text-gray-900 mt-0.5">
                    {nutrition.proteins}
                  </div>
                </div>
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
                  <div className="text-[11px] text-gray-400 font-medium">Жиры</div>
                  <div className="text-sm sm:text-base font-black text-gray-900 mt-0.5">
                    {nutrition.fats}
                  </div>
                </div>
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
                  <div className="text-[11px] text-gray-400 font-medium">Углеводы</div>
                  <div className="text-sm sm:text-base font-black text-gray-900 mt-0.5">
                    {nutrition.carbs}
                  </div>
                </div>
              </div>
            </div>

            {/* Краткое описание */}
            {product.description && (
              <p className="text-sm text-textMuted leading-relaxed pt-1">
                {product.description}
              </p>
            )}
          </div>

          {/* Панель добавления в корзину (Для десктопа) */}
          <div className="pt-6 border-t border-gray-100 space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* Контрол веса/количества */}
              <div className="w-full sm:w-auto h-12 rounded-xl bg-gray-100 px-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleStep(product.is_weight ? -0.1 : -1)}
                  disabled={quantity <= (product.is_weight ? 0.1 : 1)}
                  className="relative w-8 h-8 rounded-lg bg-white shadow-xs flex items-center justify-center text-textMain hover:text-buy cursor-pointer disabled:opacity-30 select-none active:scale-95 transition-transform duration-100 after:content-[''] after:absolute after:-inset-1.5"
                  aria-label="Уменьшить"
                >
                  <Minus className="w-4 h-4" />
                </button>
                {product.is_weight ? (
                  <div className="flex items-center justify-center px-1">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={quantity}
                      onChange={(e) => {
                        const val = e.target.value.replace(',', '.');
                        const num = parseFloat(val);
                        if (!isNaN(num) && num > 0) {
                          setQuantity(num);
                        }
                      }}
                      className="w-12 text-center bg-transparent font-bold text-base sm:text-sm text-textMain outline-none focus:bg-white focus:rounded-md focus:ring-1 focus:ring-buy"
                      aria-label="Вес товара в килограммах"
                    />
                    <span className="text-xs text-textMuted font-medium select-none ml-0.5">кг</span>
                  </div>
                ) : (
                  <span className="font-bold text-base sm:text-sm text-textMain min-w-[70px] text-center select-none">
                    {quantity} шт
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleStep(product.is_weight ? 0.1 : 1)}
                  disabled={stockNum > 0 && quantity >= stockNum}
                  className="relative w-8 h-8 rounded-lg bg-white shadow-xs flex items-center justify-center text-textMain hover:text-buy cursor-pointer disabled:opacity-30 select-none active:scale-95 transition-transform duration-100 after:content-[''] after:absolute after:-inset-1.5"
                  aria-label="Увеличить"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Зеленая кнопка добавления в корзину */}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock || isAdding}
                className="w-full sm:flex-1 h-12 rounded-xl bg-buy hover:bg-buyHover text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform duration-100 disabled:opacity-40 select-none"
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
                    <span>В корзину • {(priceNum * quantity).toFixed(0)} ₸</span>
                  </>
                )}
              </button>
            </div>

            {/* Дополнительные быстрые действия */}
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleToggleFavorite}
                className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 hover:border-gray-300 bg-white text-xs font-bold text-textMain flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-brand text-brand' : 'text-gray-400'}`} />
                <span>{isFavorite ? 'В избранном' : 'В избранное'}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 hover:border-gray-300 bg-white text-xs font-bold text-textMain flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-gray-400" />
                <span>{copiedLink ? 'Ссылка скопирована!' : 'Поделиться'}</span>
              </button>
            </div>

            {/* Доверие и гарантии */}
            <div className="grid grid-cols-2 gap-3 pt-3 text-xs text-textMuted border-t border-gray-100">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-buy shrink-0" />
                <span>Доставка по Костанаю от 30 мин</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-buy shrink-0" />
                <span>100% гарантия свежести</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Детальные вкладки: Описание, Характеристики, Отзывы */}
      <div className="bg-surface rounded-3xl shadow-premium p-6 sm:p-8 border border-gray-100 space-y-4">
        <div className="flex items-center gap-6 border-b border-gray-100 pb-3 text-sm font-bold">
          <button
            onClick={() => setActiveTab('desc')}
            className={`pb-3 -mb-3 cursor-pointer transition-colors ${
              activeTab === 'desc'
                ? 'text-brand border-b-2 border-brand font-black'
                : 'text-textMuted hover:text-textMain'
            }`}
          >
            Описание
          </button>
          <button
            onClick={() => setActiveTab('specs')}
            className={`pb-3 -mb-3 cursor-pointer transition-colors ${
              activeTab === 'specs'
                ? 'text-brand border-b-2 border-brand font-black'
                : 'text-textMuted hover:text-textMain'
            }`}
          >
            Характеристики
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 -mb-3 cursor-pointer transition-colors flex items-center gap-1.5 ${
              activeTab === 'reviews'
                ? 'text-brand border-b-2 border-brand font-black'
                : 'text-textMuted hover:text-textMain'
            }`}
          >
            <span>Отзывы</span>
            <span className="text-[11px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-bold">
              {reviews.length}
            </span>
          </button>
        </div>

        {activeTab === 'desc' && (
          <div className="text-sm text-textMuted leading-relaxed max-w-3xl pt-2 space-y-3">
            <p>
              {product.description ||
                'Свежие отборные продукты напрямую с полок супермаркетов «Азия» в Костанае. Мы бережно отбираем каждую единицу товара, проверяем товарный вид, целостность упаковки и строго соблюдаем температурную цепочку хранения от склада до вашей двери.'}
            </p>
            <p>
              Курьеры доставляют заказ в специализированных термосумках, поэтому овощи и фрукты остаются хрустящими, выпечка — ароматной, а заморозка не подтаивает.
            </p>
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl pt-2 text-sm">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-400">Страна производства:</span>
              <span className="font-semibold text-gray-800">Казахстан</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-400">Условия хранения:</span>
              <span className="font-semibold text-gray-800">+2°C ... +6°C</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-400">Срок годности:</span>
              <span className="font-semibold text-gray-800">7 суток</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-400">Тип фасовки:</span>
              <span className="font-semibold text-gray-800">
                {product.is_weight ? 'Весовой товар' : 'Штучная упаковка'}
              </span>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-6 pt-2">
            {/* Сводка отзывов + Кнопка «Оставить отзыв» */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-amber-50/70 to-orange-50/40 border border-amber-100/80">
              <div className="flex items-center gap-4">
                <div className="text-3xl sm:text-4xl font-black text-amber-600">
                  {reviews.length > 0
                    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
                    : '5.0'}
                </div>
                <div>
                  <div className="flex text-amber-400">
                    {[1, 2, 3, 4, 5].map((i) => {
                      const avg = reviews.length > 0
                        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
                        : 5;
                      return (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i <= Math.round(avg) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <div className="text-xs text-gray-600 mt-1 font-medium">
                    {reviews.length > 0
                      ? `На основе ${reviews.length} ${
                          reviews.length === 1 ? 'отзыва' : 'отзывов'
                        } покупателей супермаркетов «Азия»`
                      : 'Будьте первым, кто оставит отзыв об этом товаре'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleOpenReviewModal}
                className="self-start sm:self-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand hover:bg-brandHover text-white text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Оставить отзыв</span>
              </button>
            </div>

            {/* Список отзывов */}
            {reviewsLoading ? (
              <div className="space-y-4 pt-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse space-y-2.5 pt-4 first:pt-0 border-t border-gray-100 first:border-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-24 h-4 bg-gray-200 rounded-md" />
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <div key={s} className="w-3.5 h-3.5 rounded-full bg-gray-200" />
                          ))}
                        </div>
                      </div>
                      <div className="w-20 h-3 bg-gray-100 rounded-md" />
                    </div>
                    <div className="space-y-1.5 pt-1">
                      <div className="w-full h-3.5 bg-gray-100 rounded-md" />
                      <div className="w-4/5 h-3.5 bg-gray-100 rounded-md" />
                    </div>
                  </div>
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
                  <Star className="w-6 h-6 fill-amber-400" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-gray-800">Пока нет отзывов</h4>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto">
                    Вы пробовали этот товар? Поделитесь своими впечатлениями с другими покупателями!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenReviewModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-brand bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Написать первый отзыв</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3 divide-y divide-gray-100">
                {reviews.map((rev) => (
                  <div key={rev.id} className="pt-3.5 first:pt-0">
                    <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 text-sm">
                          {rev.user_name || 'Покупатель'}
                        </span>
                        <div className="flex text-amber-400">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="flex items-center gap-1 text-[11px] text-gray-400">
                        <Clock className="w-3 h-3" />
                        {new Date(rev.created_at).toLocaleDateString('ru-RU', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                      {rev.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4. БЛОК КРОСС-СЕЙЛА: «С этим товаром покупают» */}
      {crossSellProducts.length > 0 && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-textMain tracking-tight">
                С этим товаром покупают
              </h2>
              <p className="text-xs sm:text-sm text-textMuted mt-0.5">
                Популярные дополнения к вашей корзине
              </p>
            </div>

            {/* Стрелки управления каруселью на десктопе */}
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel('left')}
                className="w-9 h-9 rounded-full bg-white border border-gray-200 hover:border-brand hover:text-brand flex items-center justify-center shadow-xs transition-all cursor-pointer"
                aria-label="Назад"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel('right')}
                className="w-9 h-9 rounded-full bg-white border border-gray-200 hover:border-brand hover:text-brand flex items-center justify-center shadow-xs transition-all cursor-pointer"
                aria-label="Вперед"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Карусель товаров */}
          <div
            ref={carouselRef}
            className="flex items-stretch gap-4 overflow-x-auto scrollbar-none pb-4 pt-1 snap-x snap-mandatory"
          >
            {crossSellProducts.map((relatedItem) => (
              <div
                key={relatedItem.id}
                className="w-[190px] sm:w-[220px] shrink-0 snap-start flex flex-col"
              >
                <ProductCard product={relatedItem} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. STICKY BOTTOM BAR (Для мобильных экранов: до md) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 w-full bg-surface/95 backdrop-blur-md border-t border-gray-100 p-4 pb-safe z-40 shadow-premium">
        <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
          {/* Итоговая цена */}
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] text-textMuted font-medium truncate">
              Итого к оплате:
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-base font-black text-gray-900 tracking-tight whitespace-nowrap">
                {(priceNum * quantity).toLocaleString('ru-RU')} ₸
              </span>
              <span className="text-[10px] text-gray-400">
                ({quantity} {product.is_weight ? 'кг' : 'шт'})
              </span>
            </div>
          </div>

          {/* Мини-степпер и кнопка добавления */}
          <div className="flex items-center gap-2">
            {/* Степер веса/количества */}
            <div className="h-10 rounded-xl bg-gray-100 px-1 flex items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={() => handleStep(product.is_weight ? -0.1 : -1)}
                disabled={quantity <= (product.is_weight ? 0.1 : 1)}
                className="relative w-8 h-8 rounded-lg bg-white shadow-xs flex items-center justify-center text-gray-700 active:scale-95 transition-transform duration-100 disabled:opacity-30 cursor-pointer select-none after:content-[''] after:absolute after:-inset-1.5"
                aria-label="Уменьшить"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              {product.is_weight ? (
                <div className="flex items-center justify-center px-1">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={quantity}
                    onChange={(e) => {
                      const val = e.target.value.replace(',', '.');
                      const num = parseFloat(val);
                      if (!isNaN(num) && num > 0) {
                        setQuantity(num);
                      }
                    }}
                    className="w-10 text-center bg-transparent font-bold text-base text-gray-800 outline-none focus:bg-white focus:rounded-md"
                    aria-label="Вес товара"
                  />
                  <span className="text-[10px] text-gray-500 font-medium select-none">кг</span>
                </div>
              ) : (
                <span className="font-bold text-xs text-gray-800 min-w-[36px] text-center select-none">
                  {quantity}
                </span>
              )}
              <button
                type="button"
                onClick={() => handleStep(product.is_weight ? 0.1 : 1)}
                disabled={stockNum > 0 && quantity >= stockNum}
                className="relative w-8 h-8 rounded-lg bg-white shadow-xs flex items-center justify-center text-gray-700 active:scale-95 transition-transform duration-100 disabled:opacity-30 cursor-pointer select-none after:content-[''] after:absolute after:-inset-1.5"
                aria-label="Увеличить"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Кнопка "В корзину" */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock || isAdding}
              className="h-10 px-4 rounded-xl bg-buy hover:bg-buyHover active:scale-95 transition-transform duration-100 text-white font-bold text-xs shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap select-none"
            >
              {isAdding ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>В корзине!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>В корзину</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Модальное окно: Оставить отзыв */}
      <Transition show={isReviewModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setIsReviewModalOpen(false)}>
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

          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <TransitionChild
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <DialogPanel className="w-full max-w-md transform overflow-hidden rounded-3xl bg-surface p-4 sm:p-6 text-left align-middle shadow-premium transition-all border border-gray-100 space-y-5">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
                    <div>
                      <DialogTitle as="h3" className="text-lg font-black text-gray-900 tracking-tight">
                        Оставить отзыв
                      </DialogTitle>
                      <p className="text-xs text-gray-500 mt-0.5 truncate max-w-xs" title={product?.name}>
                        {product?.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsReviewModalOpen(false)}
                      className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {reviewSuccessMsg ? (
                    <div className="py-6 text-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-xl font-bold">
                        ✓
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-sm text-gray-900">Спасибо за ваш отзыв!</h4>
                        <p className="text-xs text-gray-600 max-w-xs mx-auto">
                          {reviewSuccessMsg}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitReview} className="space-y-4">
                      {/* Оценка звездами */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Ваша оценка <span className="text-red-500">*</span>
                        </label>
                        <div className="flex items-center gap-1 py-1">
                          {[1, 2, 3, 4, 5].map((star) => {
                            const isFilled = (hoverRating !== null ? hoverRating : reviewRating) >= star;
                            return (
                              <button
                                key={star}
                                type="button"
                                onMouseEnter={() => setHoverRating(star)}
                                onMouseLeave={() => setHoverRating(null)}
                                onClick={() => setReviewRating(star)}
                                className="p-1 text-amber-400 hover:scale-110 active:scale-95 transition-all cursor-pointer"
                                aria-label={`${star} звезд`}
                              >
                                <Star
                                  className={`w-7 h-7 sm:w-8 sm:h-8 ${
                                    isFilled ? 'fill-amber-400 text-amber-400' : 'text-gray-200'
                                  }`}
                                />
                              </button>
                            );
                          })}
                          <span className="ml-2 text-xs font-bold text-gray-600 select-none">
                            {reviewRating === 5 && '⭐️ Отлично'}
                            {reviewRating === 4 && '⭐️ Хорошо'}
                            {reviewRating === 3 && '⭐️ Нормально'}
                            {reviewRating === 2 && '⭐️ Плохо'}
                            {reviewRating === 1 && '⭐️ Ужасно'}
                          </span>
                        </div>
                      </div>

                      {/* Текст отзыва */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Текст отзыва <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          rows={4}
                          required
                          value={reviewText}
                          onChange={(e) => {
                            setReviewText(e.target.value);
                            setReviewError(null);
                          }}
                          placeholder="Поделитесь вкусом, качеством упаковки и свежестью продукта..."
                          className="w-full p-3.5 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:border-brand focus:bg-white focus:ring-1 focus:ring-brand text-gray-900 transition-all resize-none"
                        />
                      </div>

                      {reviewError && (
                        <p className="text-xs text-red-500 font-medium">{reviewError}</p>
                      )}

                      {/* Кнопка отправки */}
                      <button
                        type="submit"
                        disabled={isSubmittingReview || !reviewText.trim()}
                        className="w-full py-3.5 px-5 rounded-2xl font-bold text-xs sm:text-sm text-white bg-brand hover:bg-brandHover active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-brand/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isSubmittingReview ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Отправка отзыва...</span>
                          </>
                        ) : (
                          <span>Опубликовать отзыв</span>
                        )}
                      </button>
                    </form>
                  )}
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
}