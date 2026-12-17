'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import useStore from '@/store/useStore';
import {
  MapPin,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  Phone,
  Flame,
  Truck,
  Sparkles,
} from 'lucide-react';
import MegaMenu from '@/components/MegaMenu';
import SearchBar from '@/components/SearchBar';

export interface Store {
  id: number;
  name: string;
  address: string;
  phone: string;
  is_active: boolean;
}

export const Header: React.FC = () => {
  const {
    selectedStore,
    setSelectedStore,
    cart,
    setIsCartOpen,
    setIsAuthOpen,
    user,
  } = useStore();

  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    // Единый склад и онлайн-сборка: ЖК «Жана Кала» (id: 7)
    if (!selectedStore || selectedStore !== 7) {
      setSelectedStore(7);
    }
  }, [selectedStore, setSelectedStore]);

  const totalItemsCount = cart.reduce((total, item) => total + (Number(item.quantity) || 1), 0);

  return (
    <header className="sticky top-0 z-50 bg-surface shadow-premium">
      <div className="relative z-30 bg-surface">
      {/* =========================================================================
          1. TOP BAR (Верхняя узкая полоса, bg-gray-100, text-sm)
         ========================================================================= */}
      <div className="bg-gray-100 text-xs sm:text-sm text-textMuted py-1.5 sm:py-2 border-b border-gray-200/60">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2">
          
          {/* Слева: Единый центр онлайн-сборки и доставки */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-gray-900 shrink-0">
              <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand flex-shrink-0" />
              <span>г. Костанай</span>
            </span>
            <span className="text-gray-300">•</span>
            <Link
              href="/contacts"
              className="inline-flex items-center gap-1 text-[11px] sm:text-xs text-textMuted hover:text-brand font-medium transition-colors truncate"
              title="Центральный склад онлайн-заказов сети супермаркетов «Азия»"
            >
              <span className="hidden xs:inline sm:inline">Сборка:</span>
              <span className="font-bold text-brand bg-red-50 hover:bg-red-100 px-1.5 sm:px-2 py-0.5 rounded-md border border-red-200/60 transition-colors truncate">
                ЖК «Жана Кала»
              </span>
            </Link>
          </div>

          {/* Справа: Ссылки "О компании", "Доставка и оплата", "Контакты" + Бонусы */}
          <div className="flex items-center gap-2.5 sm:gap-5 text-[11px] sm:text-xs font-medium shrink-0">
            {user && (
              <Link
                href="/profile"
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 rounded-full text-[11px] sm:text-xs font-bold text-amber-900 transition-colors shadow-xs"
                title="Баланс бонусной карты «Азия Бонус»"
              >
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-500 flex-shrink-0" />
                <span>{Math.round(user.bonus_points ?? 0)} Б</span>
              </Link>
            )}

            <Link
              href="/about"
              className="hidden md:inline hover:text-brand transition-colors text-textMuted"
            >
              О компании
            </Link>

            <Link
              href="/delivery"
              className="hover:text-brand transition-colors text-textMuted flex items-center gap-1"
            >
              <Truck className="w-3.5 h-3.5 text-brand hidden sm:inline" />
              <span className="hidden sm:inline">Доставка и оплата</span>
              <span className="sm:hidden">Доставка</span>
            </Link>

            <Link
              href="/contacts"
              className="hidden lg:inline hover:text-brand transition-colors text-textMuted"
            >
              Контакты
            </Link>

            <a
              href="tel:+77142541280"
              className="hidden xl:flex items-center gap-1 text-textMain font-semibold hover:text-brand transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-brand" />
              <span>+7 (7142) 54-12-80</span>
            </a>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. MIDDLE BAR (Основной блок: Логотип + Кнопка Каталог + Поиск + Действия)
         ========================================================================= */}
      <div className="bg-white py-2.5 sm:py-3.5 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-5">
          
          {/* 1. Логотип слева */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0 group">
            <Image
              src="/logo.png"
              alt="Супермаркет «Азия»"
              width={140}
              height={44}
              priority
              className="h-7 sm:h-11 w-auto object-contain group-hover:scale-105 transition-transform duration-200"
            />
          </Link>

          {/* 2. Кнопка "Каталог" (доступна и на мобильных, и на десктопе) */}
          <button
            type="button"
            onClick={() => setIsMegaMenuOpen((prev) => !prev)}
            aria-label="Открыть каталог"
            className="inline-flex items-center justify-center gap-2 bg-brand hover:bg-brandHover active:scale-95 text-white px-3 sm:px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer flex-shrink-0 select-none"
          >
            {isMegaMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span className="hidden xs:inline sm:inline">Каталог</span>
            <ChevronDown
              className={`hidden sm:inline w-3.5 h-3.5 transition-transform duration-200 ${
                isMegaMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* 3. По центру: Умная строка поиска (SearchBar с автодополнением) */}
          <div className="flex-1 max-w-xl min-w-0 relative">
            <SearchBar />
          </div>

          {/* 4. Справа: Иконки действий с подписями внизу (на мобилках скрыты в пользу BottomNavigation) */}
          <div className="hidden md:flex items-center gap-4 sm:gap-6 flex-shrink-0">
            {/* Профиль и Бонусы */}
            <Link
              href={user ? '/profile' : '#'}
              onClick={(e) => {
                if (!user) {
                  e.preventDefault();
                  setIsAuthOpen(true);
                }
              }}
              className="flex flex-col items-center justify-center text-textMain hover:text-brand transition-colors cursor-pointer group"
            >
              <div className="relative w-8 h-8 rounded-full bg-gray-50 group-hover:bg-red-50 flex items-center justify-center transition-colors">
                {user ? (
                  <div className="w-8 h-8 rounded-full bg-brand text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                ) : (
                  <User className="w-4 h-4 text-textMain group-hover:text-brand transition-colors" />
                )}
                {user && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                )}
              </div>
              <span className="text-[11px] font-bold text-textMain group-hover:text-brand mt-1 truncate max-w-[80px]">
                {user ? user.name.split(' ')[0] : 'Профиль'}
              </span>
              {user && (
                <span className="text-[10px] font-black text-amber-600 leading-none">
                  {Math.round(user.bonus_points ?? 0)} ₸
                </span>
              )}
            </Link>

            {/* Избранное */}
            <Link
              href="/profile/favorites"
              className="flex flex-col items-center justify-center text-textMain hover:text-brand transition-colors cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-full bg-gray-50 group-hover:bg-red-50 flex items-center justify-center transition-colors">
                <Heart className="w-4 h-4 text-textMain group-hover:text-brand transition-colors" />
              </div>
              <span className="text-[11px] font-medium text-textMuted group-hover:text-brand mt-1">
                Избранное
              </span>
            </Link>

            {/* Корзина (ShoppingBag с бейджем количества) */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative flex flex-col items-center justify-center text-textMain hover:text-brand transition-colors cursor-pointer group active:scale-95 transition-transform duration-100 select-none"
            >
              <div className="relative w-8 h-8 rounded-full bg-gray-50 group-hover:bg-red-50 flex items-center justify-center transition-colors">
                <ShoppingBag className="w-4 h-4 text-textMain group-hover:text-brand transition-colors" />
                {totalItemsCount > 0 && (
                  <span
                    key={totalItemsCount}
                    className="absolute -top-1 -right-1 bg-brand text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-white shadow-xs animate-badge-bounce select-none"
                  >
                    {totalItemsCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium text-textMuted group-hover:text-brand mt-1">
                Корзина
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          3. BOTTOM BAR (Горизонтальный список популярных категорий — и на десктопе, и на мобилках)
         ========================================================================= */}
      <div className="relative border-b border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2">
          {/* Горизонтальный список популярных категорий */}
          <nav className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-0.5 text-xs sm:text-sm font-semibold text-textMain">
            <Link
              href="/catalog/produce"
              onClick={() => setIsMegaMenuOpen(false)}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-gray-50 md:bg-transparent hover:bg-gray-100 text-textMain hover:text-brand transition-colors whitespace-nowrap flex items-center gap-1.5"
            >
              <span className="text-sm">🍏</span>
              <span>Овощи и фрукты</span>
            </Link>

            <Link
              href="/catalog/dairy"
              onClick={() => setIsMegaMenuOpen(false)}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-gray-50 md:bg-transparent hover:bg-gray-100 text-textMain hover:text-brand transition-colors whitespace-nowrap flex items-center gap-1.5"
            >
              <span className="text-sm">🥛</span>
              <span>Молочные продукты</span>
            </Link>

            <Link
              href="/catalog/meat"
              onClick={() => setIsMegaMenuOpen(false)}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-gray-50 md:bg-transparent hover:bg-gray-100 text-textMain hover:text-brand transition-colors whitespace-nowrap flex items-center gap-1.5"
            >
              <span className="text-sm">🥩</span>
              <span>Мясо и птица</span>
            </Link>

            <Link
              href="/catalog/bakery"
              onClick={() => setIsMegaMenuOpen(false)}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-gray-50 md:bg-transparent hover:bg-gray-100 text-textMain hover:text-brand transition-colors whitespace-nowrap flex items-center gap-1.5"
            >
              <span className="text-sm">🥐</span>
              <span>Свежая выпечка</span>
            </Link>

            <Link
              href="/catalog/grocery"
              onClick={() => setIsMegaMenuOpen(false)}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-gray-50 md:bg-transparent hover:bg-gray-100 text-textMain hover:text-brand transition-colors whitespace-nowrap flex items-center gap-1.5"
            >
              <span className="text-sm">🌾</span>
              <span>Бакалея</span>
            </Link>

            <Link
              href="/catalog/beverages"
              onClick={() => setIsMegaMenuOpen(false)}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-gray-50 md:bg-transparent hover:bg-gray-100 text-textMain hover:text-brand transition-colors whitespace-nowrap flex items-center gap-1.5"
            >
              <span className="text-sm">🥤</span>
              <span>Напитки</span>
            </Link>

            <Link
              href="/catalog?has_discount=true"
              onClick={() => setIsMegaMenuOpen(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-brand bg-red-50 hover:bg-red-100 transition-colors whitespace-nowrap ml-auto font-bold shrink-0"
            >
              <Flame className="w-3.5 h-3.5 text-brand" />
              <span>Акции %</span>
            </Link>
          </nav>
        </div>
      </div>
      </div>

      {/* Выпадающее Мега-меню (работает и на десктопе, и на мобилках) */}
      <MegaMenu
        isOpen={isMegaMenuOpen}
        onClose={() => setIsMegaMenuOpen(false)}
      />
    </header>
  );
};

export default Header;
