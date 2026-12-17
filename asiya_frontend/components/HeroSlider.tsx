'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react';

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  badgeIcon?: string;
  image: string;
  href: string;
  buttonText: string;
}

const SLIDES: Slide[] = [
  {
    id: 1,
    title: 'СВЕЖЕСТЬ В КАЖДЫЙ ДОМ',
    subtitle: 'Супермаркет «Азия» • Костанай',
    description: 'Доставка свежих овощей, фруктов, мяса и продуктов на дом в Костанае за 40 минут. Прямые поставки каждый день.',
    badge: 'Быстрая доставка за 40 мин',
    badgeIcon: '⚡',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&auto=format&fit=crop&q=80',
    href: '/catalog',
    buttonText: 'Перейти к покупкам',
  },
  {
    id: 2,
    title: 'СОБСТВЕННАЯ ВЫПЕЧКА',
    subtitle: 'Пекарня супермаркета «Азия»',
    description: 'Хрустящий горячий хлеб, сдобные круассаны, пироги и лепешки прямо из нашей печи каждый день.',
    badge: 'С пылу с жару',
    badgeIcon: '🥐',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1600&auto=format&fit=crop&q=80',
    href: '/catalog/bakery',
    buttonText: 'Выбрать выпечку',
  },
  {
    id: 3,
    title: 'ОТБОРНЫЕ ОВОЩИ И ФРУКТЫ',
    subtitle: '100% контроль свежести',
    description: 'Сладкие сезонные фрукты, хрустящие овощи и свежая зелень. Ручной отбор каждого продукта перед отправкой.',
    badge: 'Натуральные продукты',
    badgeIcon: '🍏',
    image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1600&auto=format&fit=crop&q=80',
    href: '/catalog/produce',
    buttonText: 'Свежие фрукты и овощи',
  },
  {
    id: 4,
    title: 'ВЫГОДА И БОНУСЫ',
    subtitle: 'Программа лояльности «Азия Бонус»',
    description: 'Копите до 5% бонусов с каждого чека и оплачивайте ими до 50% стоимости будущих покупок.',
    badge: 'Скидки и кэшбэк',
    badgeIcon: '🎁',
    image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1600&auto=format&fit=crop&q=80',
    href: '/delivery',
    buttonText: 'Узнать больше',
  },
  {
    id: 5,
    title: 'БЕСПЛАТНАЯ ДОСТАВКА',
    subtitle: 'При заказе от 5 000 ₸ по Костанаю',
    description: 'Доставим ваши любимые продукты прямо до двери за 40 минут абсолютно бесплатно. Сборка с заботой и свежестью.',
    badge: '0 ₸ доставка от 5 000 ₸',
    badgeIcon: '🚚',
    image: 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=1600&auto=format&fit=crop&q=80',
    href: '/delivery',
    buttonText: 'Подробнее о доставке',
  },
];

export const HeroSlider: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  return (
    <div
      className="relative rounded-3xl overflow-hidden shadow-premium select-none group min-h-[300px] sm:min-h-[380px] md:min-h-[420px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Слайды */}
      <div className="relative w-full h-[300px] sm:h-[380px] md:h-[420px]">
        {SLIDES.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {/* Фотография фона */}
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                unoptimized
                priority={index === 0}
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="object-cover"
              />

              {/* Мягкий темный градиент для идеальной читаемости текста */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 sm:via-black/50 to-transparent" />

              {/* Контент слайда */}
              <div className="relative z-20 h-full flex flex-col justify-center p-6 sm:p-10 md:p-14 max-w-2xl text-white space-y-3 sm:space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-wider text-white w-fit shadow-xs">
                  {slide.badgeIcon ? (
                    <span className="text-sm">{slide.badgeIcon}</span>
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  )}
                  <span>{slide.badge}</span>
                </div>

                <div className="space-y-1">
                  <span className="text-xs sm:text-sm font-semibold tracking-wide text-brand-100 text-red-300 uppercase">
                    {slide.subtitle}
                  </span>
                  <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight uppercase text-white drop-shadow-sm">
                    {slide.title}
                  </h1>
                </div>

                <p className="text-gray-200 text-xs sm:text-sm leading-relaxed max-w-lg line-clamp-2 sm:line-clamp-none">
                  {slide.description}
                </p>

                <div className="pt-2 sm:pt-4">
                  <Link
                    href={slide.href}
                    className="inline-flex items-center gap-2 bg-brand hover:bg-brandHover active:scale-95 text-white px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl font-bold text-xs sm:text-sm shadow-lg shadow-brand/30 transition-all duration-200 cursor-pointer"
                  >
                    <span>{slide.buttonText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Кнопки Назад / Вперед (как в референсе) */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Предыдущий слайд"
        className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/80 hover:bg-white text-gray-900 shadow-md backdrop-blur-sm flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 hover:scale-105 active:scale-95 cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Следующий слайд"
        className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/80 hover:bg-white text-gray-900 shadow-md backdrop-blur-sm flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 hover:scale-105 active:scale-95 cursor-pointer"
      >
        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      {/* Точки индикаторы (Dots) внизу */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
        {SLIDES.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setCurrentSlide(index)}
            aria-label={`Перейти к слайду ${index + 1}`}
            className={`transition-all duration-300 rounded-full cursor-pointer ${
              index === currentSlide
                ? 'w-8 h-2.5 bg-brand shadow-sm'
                : 'w-2.5 h-2.5 bg-white/60 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;
