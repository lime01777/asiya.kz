'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import BottomNavigation from '@/components/layout/BottomNavigation';
import CartDrawer from '@/components/CartDrawer';
import AuthModal from '@/components/AuthModal';
import ProductItemDetailModal from '@/components/ProductItemDetailModal';
import Footer from '@/components/Footer';
import useStore from '@/store/useStore';

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const pathname = usePathname();
  const isManagerRoute = pathname?.startsWith('/manager');
  const { syncCartWithBackend, quickViewProduct, setQuickViewProduct } = useStore();

  useEffect(() => {
    // Автоматическая фоновая синхронизация корзины при загрузке приложения
    syncCartWithBackend();
  }, [syncCartWithBackend]);

  // Для служебного интерфейса менеджеров и сборщиков (/manager) скрываем клиентский Header и Footer
  if (isManagerRoute) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col">
        {children}
      </div>
    );
  }

  // Для интернет-магазина отображаем стандартный макет
  return (
    <>
      <div>
        <Header />
        <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
          {children}
        </main>
      </div>

      <Footer />
      <BottomNavigation />
      <CartDrawer />
      <AuthModal />
      <ProductItemDetailModal
        product={quickViewProduct}
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
