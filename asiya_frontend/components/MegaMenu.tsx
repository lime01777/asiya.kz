'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import {
  ChevronRight,
  ArrowRight,
  Sparkles,
  Flame,
  Scale,
  X,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { CATEGORY_IMAGE_MAP, CATEGORY_ICON_MAP, getProductImageUrl } from '@/lib/productImages';
import { Product } from '@/types';

export interface Category {
  id: number;
  name: string;
  slug: string;
  parent?: number | null;
  children?: Array<{ id: number; name: string; slug: string }>;
}

interface SubcategoryPreset {
  title: string;
  subtitle: string;
  query?: string;
  badge?: string;
}

const SUBCATEGORY_PRESETS: Record<string, SubcategoryPreset[]> = {
  produce: [
    { title: 'Свежие фрукты и цитрусовые', subtitle: 'Яблоки, бананы, апельсины, груши', query: 'Яблок' },
    { title: 'Тепличные овощи', subtitle: 'Томаты розовые, огурцы, перец', query: 'Томат' },
    { title: 'Овощи борщевой группы (СЗПТ)', subtitle: 'Картофель, морковь, лук, капуста', query: 'Картоф', badge: 'СЗПТ' },
    { title: 'Свежая зелень и салаты', subtitle: 'Укроп, петрушка, зеленый лук', query: 'Укроп' },
    { title: 'Экзотика и лимоны', subtitle: 'Мандарины Марокко, лимоны', query: 'Мандарин' },
    { title: 'Все фрукты и овощи', subtitle: 'Полный ассортимент раздела (17 поз.)' },
  ],
  dairy: [
    { title: 'Молоко и сливки «ДЕП»', subtitle: 'Пастеризованное 3.2%, топленое 4%', query: 'Молоко', badge: 'Хит' },
    { title: 'Кефир, ряженка и снежок', subtitle: 'Живые кисломолочные продукты', query: 'Кефир' },
    { title: 'Сметана и домашний творог', subtitle: 'Сметана 15-20%, творог 5-9%', query: 'Творог' },
    { title: 'Твердые и рассольные сыры', subtitle: 'Голландский 45%, Сулугуни, Янтарь', query: 'Сыр' },
    { title: 'Сливочное масло ГОСТ', subtitle: 'Крестьянское 72.5% и 82.5% ДЕП', query: 'Масло сливочное' },
    { title: 'Вся молочная продукция', subtitle: 'Полный ассортимент раздела (15 поз.)' },
  ],
  meat: [
    { title: 'Охлажденная говядина (Костанай)', subtitle: 'Мякоть, лопатка, антрекот, фарш', query: 'Говядина', badge: 'Фермерское' },
    { title: 'Курица и птица «Курочка Ряба»', subtitle: 'Филе грудки, голень, бедро, крылья', query: 'Курин' },
    { title: 'Колбасы и деликатесы Халал', subtitle: 'Сервелат Мусульманский, Докторская', query: 'Колбаса' },
    { title: 'Сосиски и сардельки', subtitle: 'Сосиски Молочные ГОСТ', query: 'Сосиски' },
    { title: 'Пельмени, манты и вареники', subtitle: 'Ручная лепка цеха «Азия»', query: 'Пельмени', badge: 'Свой цех' },
    { title: 'Все мясо и гастрономия', subtitle: 'Полный ассортимент раздела (14 поз.)' },
  ],
  bakery: [
    { title: 'Горячий хлеб и багеты', subtitle: 'Формовой из печи, Бородинский, багет', query: 'Хлеб', badge: 'Каждые 2ч' },
    { title: 'Тандырные лепешки', subtitle: 'С кунжутом и чернушкой из тандыра', query: 'Лепешка' },
    { title: 'Самса, пироги и чебуреки', subtitle: 'С рубленой говядиной, осетинский пирог', query: 'Самса' },
    { title: 'Круассаны и сладкая сдоба', subtitle: 'Бельгийский шоколад, Синнабон, рулеты', query: 'Круассан' },
    { title: 'Домашние печеные пирожки', subtitle: 'С картофелем и лесными грибами', query: 'Пирожок' },
    { title: 'Вся выпечка пекарни «Азия»', subtitle: 'Полный ассортимент раздела (11 поз.)' },
  ],
  grocery: [
    { title: 'Костанайская мука высшего сорта', subtitle: '«Корона» и «Пионер Элит» 2 кг', query: 'Мука', badge: 'Костанай' },
    { title: 'Макароны и паста «Султан»', subtitle: 'Спагетти, спирали, перья из твердой пшеницы', query: 'Султан' },
    { title: 'Крупы: гречка и рис', subtitle: 'Гречка ядрица «Корона», рис «Ак-Маржан»', query: 'Крупа' },
    { title: 'Растительное масло', subtitle: 'Подсолнечное рафинированное «Шедевр»', query: 'Масло подсолнечное' },
    { title: 'Сахар и все для чаепития', subtitle: 'Сахар-рафинад «Корона»', query: 'Сахар' },
    { title: 'Вся бакалея и крупы', subtitle: 'Полный ассортимент раздела (9 поз.)' },
  ],
  beverages: [
    { title: 'Природная питьевая вода', subtitle: 'Артезианская TASSAY и ASU 1.5 л', query: 'Вода' },
    { title: '100% натуральные соки', subtitle: 'Gracio Апельсин прямого отжима', query: 'Сок', badge: 'Без сахара' },
    { title: 'Кенийский черный чай', subtitle: '«Ассам» и «Пиала Gold» гранулированный', query: 'Чай' },
    { title: 'Зеленый и жасминовый чай', subtitle: 'Ahmad Tea с лепестками жасмина', query: 'Ahmad' },
    { title: 'Напитки со скидкой', subtitle: 'Выгодные упаковки на каждый день' },
    { title: 'Все напитки, соки и воды', subtitle: 'Полный ассортимент раздела (6 поз.)' },
  ],
};

// Предпочтительный порядок категорий для удобства покупателей
const CATEGORY_ORDER = ['produce', 'dairy', 'meat', 'bakery', 'grocery', 'beverages'];

interface MegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MegaMenu: React.FC<MegaMenuProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>('produce');

  useEffect(() => {
    let isMounted = true;

    const fetchMenuData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories/'),
          api.get('/products/'),
        ]);
        if (!isMounted) return;

        const catList: Category[] = Array.isArray(catRes.data)
          ? catRes.data
          : (catRes.data?.results || []);
        const rootCats = catList
          .filter((c) => !c.parent)
          .sort((a, b) => {
            const idxA = CATEGORY_ORDER.indexOf(a.slug);
            const idxB = CATEGORY_ORDER.indexOf(b.slug);
            return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
          });

        setCategories(rootCats);
        if (rootCats.length > 0 && !rootCats.some((c) => c.slug === activeCategorySlug)) {
          setActiveCategorySlug(rootCats[0].slug);
        }

        const prodList: Product[] = Array.isArray(prodRes.data)
          ? prodRes.data
          : (prodRes.data?.results || []);
        setProducts(prodList);
      } catch (err) {
        console.error('Ошибка загрузки данных для мега-меню:', err);
      }
    };

    fetchMenuData();

    return () => {
      isMounted = false;
    };
  }, [activeCategorySlug]);

  // Закрытие по клавише Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === activeCategorySlug) || categories[0],
    [categories, activeCategorySlug]
  );

  // Товары выбранной категории (для живого превью справа)
  const categoryProducts = useMemo(() => {
    if (!activeCategory) return [];
    return products
      .filter((p) => p.category?.slug === activeCategory.slug || p.category?.name === activeCategory.name)
      .slice(0, 4);
  }, [products, activeCategory]);

  // Количество товаров в каждой категории
  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach((p) => {
      const slug = p.category?.slug;
      if (slug) map[slug] = (map[slug] || 0) + 1;
    });
    return map;
  }, [products]);

  if (!isOpen) return null;

  const activeSlug = activeCategory?.slug || 'produce';
  const activeIcon = CATEGORY_ICON_MAP[activeSlug] || '🛒';
  const activeImage =
    CATEGORY_IMAGE_MAP[activeSlug] ||
    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80';
  const presets = SUBCATEGORY_PRESETS[activeSlug] || SUBCATEGORY_PRESETS.produce;

  return (
    <>
      {/* Затемнение под шапкой (шапка имеет z-30, поэтому оверлей z-20 никогда не перекрывает навигацию) */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/35 backdrop-blur-[2px] z-20 animate-in fade-in duration-150"
      />

      {/* Выпадающая панель каталога прямо под нижней границей Header (z-30) */}
      <div className="absolute top-full left-0 w-full bg-surface shadow-2xl border-t border-gray-100 z-30 animate-in fade-in slide-in-from-top-1 duration-200 max-h-[82vh] overflow-y-auto">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
          {/* =====================================================================
              МОБИЛЬНАЯ И ПЛАНШЕТНАЯ ВЕРСИЯ КАТАЛОГА (< md)
             ===================================================================== */}
          <div className="md:hidden space-y-4 pb-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
              <div>
                <h3 className="text-base font-black text-textMain">Каталог супермаркета «Азия»</h3>
                <p className="text-[11px] text-textMuted">
                  {products.length || 72} свежих товаров • Доставка за 40 минут
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 cursor-pointer"
                aria-label="Закрыть каталог"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Быстрые кнопки на мобильном */}
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/catalog"
                onClick={onClose}
                className="p-3 rounded-2xl bg-brand text-white font-bold text-xs flex items-center justify-between shadow-sm"
              >
                <span className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4" />
                  <span>Все товары ({products.length || 72})</span>
                </span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href="/catalog?has_discount=true"
                onClick={onClose}
                className="p-3 rounded-2xl bg-red-50 text-brand border border-red-200 font-bold text-xs flex items-center justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <Flame className="w-4 h-4" />
                  <span>Акции и скидки -15%</span>
                </span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Сетка из 6 категорий с фото на мобильном */}
            <div className="grid grid-cols-2 gap-2.5">
              {categories.map((cat) => {
                const icon = CATEGORY_ICON_MAP[cat.slug] || '🛒';
                const img = CATEGORY_IMAGE_MAP[cat.slug] || activeImage;
                const count = categoryCounts[cat.slug] || 0;
                return (
                  <Link
                    key={cat.id}
                    href={`/catalog/${cat.slug}`}
                    onClick={onClose}
                    className="group p-2.5 rounded-2xl bg-gray-50 hover:bg-red-50/60 border border-gray-100 flex items-center gap-2.5 transition-all"
                  >
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-white shrink-0 border border-gray-200">
                      <Image
                        src={img}
                        alt={cat.name}
                        fill
                        unoptimized
                        sizes="48px"
                        className="object-cover"
                      />
                      <span className="absolute bottom-0.5 right-0.5 text-xs bg-white/90 rounded px-1">
                        {icon}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-textMain line-clamp-2 leading-tight">
                        {cat.name}
                      </div>
                      {count > 0 && (
                        <div className="text-[10px] font-semibold text-textMuted mt-0.5">
                          {count} товаров
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* =====================================================================
              ДЕСКТОПНАЯ ВЕРСИЯ МЕГА-МЕНЮ (md+) — Выровненная сетка с товарами
             ===================================================================== */}
          <div className="hidden md:grid md:grid-cols-12 gap-6 items-stretch">
            {/* ЛЕВАЯ КОЛОНКА (4 из 12): Список всех отделов супермаркета */}
            <div className="md:col-span-4 lg:col-span-3 flex flex-col justify-between border-r border-gray-100 pr-5">
              <div className="space-y-1">
                <div className="text-[11px] font-extrabold text-textMuted uppercase tracking-wider px-3 py-1.5 mb-1 flex items-center justify-between">
                  <span>Отделы супермаркета</span>
                  <span className="text-brand font-black">{products.length || 72} SKU</span>
                </div>

                {categories.map((cat) => {
                  const isActive = cat.slug === activeSlug;
                  const icon = CATEGORY_ICON_MAP[cat.slug] || '🛒';
                  const count = categoryCounts[cat.slug] || 0;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onMouseEnter={() => setActiveCategorySlug(cat.slug)}
                      onClick={() => {
                        onClose();
                        router.push(`/catalog/${cat.slug}`);
                      }}
                      className={`w-full text-left px-3.5 py-3 rounded-2xl transition-all flex items-center justify-between text-xs lg:text-sm cursor-pointer ${
                        isActive
                          ? 'bg-brand text-white font-bold shadow-md shadow-brand/20'
                          : 'text-textMain hover:bg-gray-50 font-semibold'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-base shrink-0">{icon}</span>
                        <span className="truncate">{cat.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        {count > 0 && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                            }`}
                          >
                            {count}
                          </span>
                        )}
                        <ChevronRight
                          className={`w-4 h-4 transition-transform ${
                            isActive ? 'text-white translate-x-0.5' : 'text-gray-300'
                          }`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Нижние быстрые ссылки в левой колонке */}
              <div className="pt-4 mt-4 border-t border-gray-100 space-y-2">
                <Link
                  href="/catalog?has_discount=true"
                  onClick={onClose}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-brand font-bold text-xs flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Flame className="w-4 h-4" />
                    <span>Товары по акции -15%</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/catalog?is_weight=true"
                  onClick={onClose}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Scale className="w-4 h-4 text-amber-600" />
                    <span>Весовые товары (на развес)</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* ПРАВАЯ КОЛОНКА (8 из 12): Подкатегории + Популярные товары + Баннер */}
            <div className="md:col-span-8 lg:col-span-9 flex flex-col justify-between space-y-5">
              {/* 1. Шапка выбранного отдела */}
              <div className="flex items-center justify-between pb-3.5 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-red-50 flex items-center justify-center text-2xl shadow-2xs">
                    {activeIcon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg lg:text-xl font-black text-textMain tracking-tight">
                        {activeCategory?.name}
                      </h3>
                      {categoryCounts[activeSlug] && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                          {categoryCounts[activeSlug]} товаров
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-textMuted">
                      Свежий ассортимент центра онлайн-сборки ЖК «Жана Кала»
                    </p>
                  </div>
                </div>

                <Link
                  href={`/catalog/${activeSlug}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand hover:bg-brandHover text-white text-xs font-bold transition-colors shadow-xs"
                >
                  <span>Смотреть все товары</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* 2. Сетка подразделов (6 карточек в 3 колонки) */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
                {presets.map((sub, idx) => {
                  const href = sub.query
                    ? `/search?q=${encodeURIComponent(sub.query)}`
                    : `/catalog/${activeSlug}`;
                  return (
                    <Link
                      key={idx}
                      href={href}
                      onClick={onClose}
                      className="p-3 rounded-2xl bg-gray-50/90 hover:bg-red-50/70 border border-gray-100 hover:border-red-200 transition-all group flex flex-col justify-between gap-1"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-textMain group-hover:text-brand transition-colors leading-snug">
                          {sub.title}
                        </span>
                        {sub.badge ? (
                          <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-brand/10 text-brand shrink-0">
                            {sub.badge}
                          </span>
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-brand group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
                        )}
                      </div>
                      <span className="text-[11px] text-textMuted line-clamp-1">
                        {sub.subtitle}
                      </span>
                    </Link>
                  );
                })}
              </div>

              {/* 3. Живое превью 4 популярных товаров выбранной категории */}
              {categoryProducts.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-gray-500 uppercase tracking-wider text-[11px]">
                      Популярные товары в разделе «{activeCategory?.name}»
                    </span>
                    <Link
                      href={`/catalog/${activeSlug}`}
                      onClick={onClose}
                      className="text-[11px] font-bold text-brand hover:underline"
                    >
                      Показать все →
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {categoryProducts.map((prod) => {
                      const imgUrl = getProductImageUrl(
                        prod.sku,
                        prod.name,
                        prod.category?.slug,
                        prod.image
                      );
                      const priceNum = parseFloat(String(prod.price || 0));
                      return (
                        <Link
                          key={prod.id}
                          href={`/product/${prod.sku || prod.id}`}
                          onClick={onClose}
                          className="p-2.5 rounded-2xl bg-white hover:bg-gray-50 border border-gray-100 hover:border-brand/30 shadow-2xs transition-all flex items-center gap-2.5 group"
                        >
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-gray-100 shrink-0 border border-gray-100">
                            <Image
                              src={imgUrl}
                              alt={prod.name}
                              fill
                              unoptimized
                              sizes="48px"
                              className="object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-textMain group-hover:text-brand transition-colors line-clamp-1">
                              {prod.name}
                            </div>
                            <div className="text-xs font-black text-brand mt-0.5">
                              {Math.round(priceNum).toLocaleString('ru-RU')} ₸
                              <span className="text-[10px] font-normal text-textMuted">
                                /{prod.is_weight ? 'кг' : 'шт'}
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 4. Нижний промо-баннер отдела */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-gray-50 via-red-50/40 to-amber-50/40 border border-gray-100 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden shadow-xs flex-shrink-0 border border-white">
                    <Image
                      src={activeImage}
                      alt={activeCategory?.name || 'Категория'}
                      fill
                      unoptimized
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-textMain flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-brand shrink-0" />
                      <span className="truncate">Свежие поставки каждый день • Контроль сроков годности</span>
                    </div>
                    <p className="text-[11px] text-textMuted mt-0.5 truncate flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Бесплатная экспресс-доставка за 40 минут при заказе от 5 000 ₸ по всему Костанаю</span>
                    </p>
                  </div>
                </div>

                <Link
                  href={`/catalog/${activeSlug}`}
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-brand text-white font-bold text-xs transition-colors shadow-xs shrink-0"
                >
                  Перейти в отдел
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MegaMenu;
