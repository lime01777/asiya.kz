'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sparkles, ShieldCheck, Clock } from 'lucide-react';

export const PromoBanner: React.FC = () => {
  return (
    <div className="relative rounded-3xl overflow-hidden shadow-premium bg-gradient-to-r from-red-900 via-brand to-rose-700 text-white p-6 sm:p-10 md:p-12 select-none">
      {/* Фоновый декор */}
      <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-20 lg:opacity-30 pointer-events-none hidden sm:block">
        <Image
          src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80"
          alt="Продукты"
          fill
          className="object-cover"
        />
      </div>

      <div className="relative z-10 max-w-xl space-y-4">
        {/* Бейдж */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-wider text-white">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Быстрый онлайн-заказ</span>
        </div>

        {/* Заголовок */}
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight uppercase">
          БЕСПЛАТНАЯ ДОСТАВКА <br className="hidden sm:inline" />
          <span className="text-amber-300">ОТ 5 000 ₸</span>
        </h2>

        {/* Описание */}
        <p className="text-xs sm:text-sm text-red-100 leading-relaxed max-w-md">
          Заказывайте любимые овощи, мясо, свежую выпечку и бакалею без очередей и тяжелых сумок. Доставим за 40 минут по всему Костанаю!
        </p>

        {/* Преимущества мини */}
        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-medium text-red-100">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-300" />
            <span>40 минут</span>
          </span>
          <span className="text-white/40">•</span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            <span>Контроль сроков</span>
          </span>
          <span className="text-white/40">•</span>
          <span className="flex items-center gap-1">
            <span>💳 Kaspi QR</span>
          </span>
        </div>

        {/* Кнопка действия */}
        <div className="pt-2">
          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 bg-white hover:bg-gray-100 text-brand px-6 sm:px-8 py-3 rounded-xl font-bold text-xs sm:text-sm shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95 cursor-pointer"
          >
            <span>Собрать корзину</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PromoBanner;
