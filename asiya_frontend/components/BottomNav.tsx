'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import useStore from '@/store/useStore';
import { Home, LayoutGrid, ShoppingBag, User } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const pathname = usePathname();
  const { cart, setIsCartOpen, setIsAuthOpen, user } = useStore();

  const totalItemsCount = cart.reduce((total, item) => total + (Number(item.quantity) || 1), 0);

  // На странице деталки товара скрываем нижнюю навигацию, уступая место Sticky Buy Bar
  if (pathname?.startsWith('/product/')) {
    return null;
  }

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-surface/95 backdrop-blur border-t border-gray-200/90 z-40 px-2 pt-1.5 pb-safe select-none shadow-premium h-[calc(3.5rem+env(safe-area-inset-bottom,0px))]">
      <div className="grid grid-cols-4 items-center h-14">
        {/* 1. Главная */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl active:scale-95 transition-transform duration-100 ${
            pathname === '/' ? 'text-brand font-bold bg-red-50/70 shadow-xs' : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">Главная</span>
        </Link>

        {/* 2. Каталог */}
        <Link
          href="/catalog"
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl active:scale-95 transition-transform duration-100 ${
            pathname.startsWith('/catalog') ? 'text-brand font-bold bg-red-50/70 shadow-xs' : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">Каталог</span>
        </Link>

        {/* 3. Корзина */}
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 py-1 text-gray-500 hover:text-gray-900 cursor-pointer active:scale-95 transition-transform duration-100 select-none"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {totalItemsCount > 0 && (
              <span
                key={totalItemsCount}
                className="absolute -top-1.5 -right-2 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-black text-white bg-brand rounded-full ring-2 ring-white shadow-sm animate-badge-bounce select-none"
              >
                {totalItemsCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-tight">Корзина</span>
        </button>

        {/* 4. Профиль / Войти */}
        <Link
          href={user ? '/profile' : '#'}
          onClick={(e) => {
            if (!user) {
              e.preventDefault();
              setIsAuthOpen(true);
            }
          }}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl cursor-pointer active:scale-95 transition-transform duration-100 ${
            pathname.startsWith('/profile') ? 'text-brand font-bold bg-red-50/70 shadow-xs' : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          {user ? (
            <div className="relative">
              <div className="w-5 h-5 rounded-full bg-brand text-white flex items-center justify-center text-[10px] font-black">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400 ring-1 ring-white" />
            </div>
          ) : (
            <User className="w-5 h-5" />
          )}
          <span className="text-[10px] tracking-tight">{user ? user.name.split(' ')[0] : 'Профиль'}</span>
        </Link>
      </div>
    </nav>
  );
};

export default BottomNav;
