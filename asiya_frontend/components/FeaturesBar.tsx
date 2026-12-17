'use client';

import React from 'react';
import { Truck, ShieldCheck, CreditCard, Gift } from 'lucide-react';

const FEATURES = [
  {
    icon: Truck,
    title: 'Быстрая доставка',
    description: 'От 40 минут по г. Костанай прямо к вашей двери',
    color: 'text-brand',
    bg: 'bg-red-50',
  },
  {
    icon: ShieldCheck,
    title: '100% Свежесть',
    description: 'Ежедневный строгий отбор и контроль качества',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  {
    icon: CreditCard,
    title: 'Удобная оплата',
    description: 'Kaspi QR, картой курьеру или при получении',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
  },
  {
    icon: Gift,
    title: 'Азия Бонус',
    description: 'Кэшбэк до 5% с каждого чека на ваш баланс',
    color: 'text-purple-600',
    bg: 'bg-purple-50',
  },
];

export const FeaturesBar: React.FC = () => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 select-none">
      {FEATURES.map((item, index) => {
        const Icon = item.icon;
        return (
          <div
            key={index}
            className="bg-surface rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-premium flex items-start gap-3.5 hover:shadow-cardHover transition-all duration-200 group"
          >
            <div
              className={`w-11 h-11 rounded-xl ${item.bg} ${item.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <h4 className="text-xs sm:text-sm font-bold text-textMain group-hover:text-brand transition-colors truncate">
                {item.title}
              </h4>
              <p className="text-[11px] sm:text-xs text-textMuted leading-snug line-clamp-2">
                {item.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FeaturesBar;
