'use client';

import React from 'react';
import Link from 'next/link';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { Truck, Clock, ShieldCheck, CreditCard, Phone, ArrowRight } from 'lucide-react';

export default function DeliveryInfoPage() {
  return (
    <div className="space-y-8 pb-16 max-w-4xl mx-auto">
      {/* Хлебные крошки */}
      <Breadcrumbs items={[{ label: 'Условия доставки и оплаты' }]} />

      {/* Заголовок */}
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-4xl font-black text-textMain tracking-tight">
          Доставка и оплата в супермаркетах «Азия»
        </h1>
        <p className="text-sm text-textMuted">
          Экспресс-доставка продуктов питания и товаров для дома в г. Костанай
        </p>
      </div>

      {/* 4 Карточки ключевых преимуществ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-surface rounded-2xl p-4 sm:p-6 shadow-premium border border-gray-100 flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-brand flex items-center justify-center flex-shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base text-textMain">Доставка за 40–60 минут</h3>
            <p className="text-xs text-textMuted mt-1 leading-relaxed">
              Собираем заказ в ближайшем к вам филиале «Азии» и передаём курьеру без задержек.
            </p>
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-4 sm:p-6 shadow-premium border border-gray-100 flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-brand flex items-center justify-center flex-shrink-0">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base text-textMain">Бесплатная доставка</h3>
            <p className="text-xs text-textMuted mt-1 leading-relaxed">
              При заказе на сумму от 3 000 ₸ доставка по всему городу Костанай — 0 ₸.
            </p>
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-4 sm:p-6 shadow-premium border border-gray-100 flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-brand flex items-center justify-center flex-shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base text-textMain">Удобная оплата</h3>
            <p className="text-xs text-textMuted mt-1 leading-relaxed">
              Kaspi QR, Halyk QR, онлайн-оплата или банковской картой курьеру при получении.
            </p>
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-4 sm:p-6 shadow-premium border border-gray-100 flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-brand flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base text-textMain">Гарантия свежести</h3>
            <p className="text-xs text-textMuted mt-1 leading-relaxed">
              Проверяем сроки годности и товарный вид каждого продукта перед упаковкой.
            </p>
          </div>
        </div>
      </div>

      {/* Зоны и график работы */}
      <div className="bg-surface rounded-2xl p-4 sm:p-6 shadow-premium border border-gray-100 space-y-6">
        <h2 className="text-xl font-bold text-textMain">График работы службы доставки</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-textMuted">
          <div className="bg-gray-50 rounded-2xl p-4 space-y-1">
            <div className="font-bold text-textMain text-sm">Приём заказов</div>
            <div>Ежедневно с 08:30 до 22:30</div>
          </div>
          <div className="bg-gray-50 rounded-2xl p-4 space-y-1">
            <div className="font-bold text-textMain text-sm">Интервал доставки</div>
            <div>Каждые 30 минут по графику</div>
          </div>
          <div className="bg-gray-50 rounded-2xl p-4 space-y-1">
            <div className="font-bold text-textMain text-sm">Зона покрытия</div>
            <div>Все районы г. Костанай и пригород</div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-50 text-brand flex items-center justify-center">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-textMuted">Горячая линия супермаркета</div>
              <div className="font-bold text-textMain text-sm">+7 (7142) 54-12-80</div>
            </div>
          </div>

          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand hover:bg-brandHover text-white font-bold text-xs shadow-md transition-all cursor-pointer"
          >
            <span>Перейти в каталог</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
