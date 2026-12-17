'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import useStore from '@/store/useStore';
import { Home, LayoutGrid, ShoppingBag, User } from 'lucide-react';

export const BottomNavigation: React.FC = () => {
  const pathname = usePathname();
  const { cart, setIsCartOpen, isCartOpen, setIsAuthOpen, user } = useStore();

  const totalItemsCount = cart.reduce((total, item) => total + (Number(item.quantity) || 1), 0);

  // Скрываем нижнюю панель в служебном интерфейсе менеджеров и на детальной странице товара
  // (на странице товара приоритет имеет Sticky Buy Bar с кнопкой покупки)
  if (pathname?.startsWith('/manager') || pathname?.startsWith('/product/')) {
    return null;
  }

  const isHomeActive = pathname === '/';
  const isCatalogActive = pathname.startsWith('/catalog');
  const isCartActive = isCartOpen || pathname === '/cart';
  const isProfileActive = pathname.startsWith('/profile');

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 w-full bg-surface border-t border-gray-100 z-40 flex justify-around items-center h-[calc(4rem+env(safe-area-inset-bottom,0px))] pb-safe shadow-premium select-none"
    >
      {/* 1. Главная */}
      <Link
        href="/"
        className={`flex-1 min-h-[44px] flex flex-col items-center justify-center gap-1 py-1 active:scale-95 transition-transform duration-100 ${
          isHomeActive
            ? 'text-brand font-bold'
            : 'text-gray-500 hover:text-gray-900 font-medium'
        }`}
      >
        <Home className={`w-5 h-5 transition-transform ${isHomeActive ? 'scale-110 stroke-[2.5]' : ''}`} />
        <span className="text-[10px] tracking-tight leading-none">Главная</span>
      </Link>

      {/* 2. Каталог */}
      <Link
        href="/catalog"
        className={`flex-1 min-h-[44px] flex flex-col items-center justify-center gap-1 py-1 active:scale-95 transition-transform duration-100 ${
          isCatalogActive
            ? 'text-brand font-bold'
            : 'text-gray-500 hover:text-gray-900 font-medium'
        }`}
      >
        <LayoutGrid className={`w-5 h-5 transition-transform ${isCatalogActive ? 'scale-110 stroke-[2.5]' : ''}`} />
        <span className="text-[10px] tracking-tight leading-none">Каталог</span>
      </Link>

      {/* 3. Корзина */}
      <button
        type="button"
        onClick={() => setIsCartOpen(true)}
        className={`flex-1 min-h-[44px] relative flex flex-col items-center justify-center gap-1 py-1 cursor-pointer active:scale-95 transition-transform duration-100 ${
          isCartActive
            ? 'text-brand font-bold'
            : 'text-gray-500 hover:text-gray-900 font-medium'
        }`}
        aria-label="Корзина"
      >
        <div className="relative">
          <ShoppingBag className={`w-5 h-5 transition-transform ${isCartActive ? 'scale-110 stroke-[2.5]' : ''}`} />
          {totalItemsCount > 0 && (
            <span
              key={totalItemsCount}
              className="absolute -top-1.5 -right-2.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-black text-white bg-brand rounded-full ring-2 ring-white shadow-xs animate-badge-bounce select-none"
            >
              {totalItemsCount}
            </span>
          )}
        </div>
        <span className="text-[10px] tracking-tight leading-none">Корзина</span>
      </button>

      {/* 4. Профиль */}
      <Link
        href={user ? '/profile' : '#'}
        onClick={(e) => {
          if (!user) {
            e.preventDefault();
            setIsAuthOpen(true);
          }
        }}
        className={`flex-1 min-h-[44px] flex flex-col items-center justify-center gap-1 py-1 cursor-pointer active:scale-95 transition-transform duration-100 ${
          isProfileActive
            ? 'text-brand font-bold'
            : 'text-gray-500 hover:text-gray-900 font-medium'
        }`}
      >
        {user ? (
          <div className="relative">
            <div className="w-5 h-5 rounded-full bg-brand text-white flex items-center justify-center text-[10px] font-black shadow-xs">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
          </div>
        ) : (
          <User className={`w-5 h-5 transition-transform ${isProfileActive ? 'scale-110 stroke-[2.5]' : ''}`} />
        )}
        <div className="flex flex-col items-center leading-none">
          <span className="text-[10px] tracking-tight leading-none font-semibold truncate max-w-[70px]">
            {user ? user.name.split(' ')[0] : 'Профиль'}
          </span>
          {user && (
            <span className="text-[9px] font-black text-amber-600 leading-none mt-0.5">
              {Math.round(user.bonus_points ?? 0)} Б
            </span>
          )}
        </div>
      </Link>
    </nav>
  );
};

export default BottomNavigation;
