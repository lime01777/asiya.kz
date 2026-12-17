'use client';

import React from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import {
  Store,
  ShoppingBag,
  Sparkles,
  Clock,
  ShieldCheck,
  HeartHandshake,
  Wheat,
  ArrowRight,
  Leaf,
} from 'lucide-react';

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background pb-20 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        {/* Хлебные крошки */}
        <Breadcrumbs items={[{ label: 'О компании' }]} />

        {/* 1. HERO-БЛОК С ФОНОВЫМ ИЗОБРАЖЕНИЕМ И ЗАГОЛОВКОМ */}
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white min-h-[360px] sm:min-h-[460px] flex items-center shadow-2xl">
          {/* Фоновое качественное изображение супермаркета с градиентным затемнением */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-luminosity scale-105 transition-transform duration-1000"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=1600&auto=format&fit=crop&q=80')",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-transparent" />

          {/* Содержимое Hero */}
          <div className="relative z-10 max-w-2xl p-6 sm:p-12 lg:p-16 space-y-4 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand/30 backdrop-blur-md border border-brand/50 text-xs sm:text-sm font-bold text-red-200">
              <Sparkles className="w-4 h-4 text-brand" />
              <span>Сеть продуктовых супермаркетов Костаная</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white">
              Сеть супермаркетов <span className="text-brand">«Азия»</span> в Костанае
            </h1>

            <p className="text-gray-300 text-sm sm:text-lg leading-relaxed max-w-xl">
              Более 15 лет мы обеспечиваем жителей города Костанай свежими продуктами, ароматной выпечкой собственной пекарни и безупречным сервисом быстрой доставки прямо до вашей кухни.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4">
              <Link
                href="/catalog"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-buy hover:bg-buyHover text-white font-bold text-sm sm:text-base shadow-lg shadow-buy/25 transition-all active:scale-95 cursor-pointer"
              >
                <span>Перейти к покупкам</span>
                <ArrowRight className="w-5 h-5" />
              </Link>

              <Link
                href="/contacts"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-bold text-sm sm:text-base transition-all active:scale-95 cursor-pointer"
              >
                <span>Адреса филиалов</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 2. БЛОК С ЦИФРАМИ (GRID ИЗ 4 КАРТОЧЕК) */}
        <section className="space-y-4">
          <div className="text-center sm:text-left">
            <h2 className="text-xl sm:text-2xl font-black text-textMain tracking-tight">
              «Азия» в цифрах и фактах
            </h2>
            <p className="text-sm text-textMuted mt-1">
              Надежный проводник в мир качественных и свежих продуктов
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {/* Карточка 1 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-premium hover:shadow-cardHover transition-all flex flex-col justify-between">
              <div className="w-13 h-13 rounded-2xl bg-red-50 text-brand flex items-center justify-center mb-4">
                <Store className="w-7 h-7" />
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-black text-textMain tracking-tight">
                  6 филиалов
                </div>
                <p className="text-sm text-textMuted mt-1.5 leading-relaxed">
                  Удобно расположены во всех ключевых районах Костаная, включая Сити-Центр, КЖБИ и Вокзал.
                </p>
              </div>
            </div>

            {/* Карточка 2 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-premium hover:shadow-cardHover transition-all flex flex-col justify-between">
              <div className="w-13 h-13 rounded-2xl bg-green-50 text-green-700 flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-black text-textMain tracking-tight">
                  15 000+
                </div>
                <div className="text-sm font-bold text-textMain mt-0.5">товаров в наличии</div>
                <p className="text-sm text-textMuted mt-1.5 leading-relaxed">
                  Огромный ассортимент: молочная продукция, мясная гастрономия, бакалея, свежие овощи и бытовая химия.
                </p>
              </div>
            </div>

            {/* Карточка 3 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-premium hover:shadow-cardHover transition-all flex flex-col justify-between">
              <div className="w-13 h-13 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                <Wheat className="w-7 h-7" />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-textMain tracking-tight">
                  Свежая выпечка
                </div>
                <div className="text-sm font-bold text-textMain mt-0.5">каждый день с 08:00</div>
                <p className="text-sm text-textMuted mt-1.5 leading-relaxed">
                  Хрустящие багеты, домашний подовый хлеб, горячая самса и пироги собственной пекарни.
                </p>
              </div>
            </div>

            {/* Карточка 4 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-premium hover:shadow-cardHover transition-all flex flex-col justify-between">
              <div className="w-13 h-13 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <Clock className="w-7 h-7" />
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-black text-textMain tracking-tight">
                  от 30 минут
                </div>
                <div className="text-sm font-bold text-textMain mt-0.5">экспресс-доставка</div>
                <p className="text-sm text-textMuted mt-1.5 leading-relaxed">
                  Бережная сборка в термосумках и быстрая доставка курьерами прямо до двери квартиры.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. БЛОК С ТЕКСТОМ О МИССИИ КОМПАНИИ */}
        <section className="bg-white rounded-3xl p-6 sm:p-10 lg:p-12 border border-gray-100 shadow-premium space-y-8">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-brand">
              Наша философия и ценности
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-textMain tracking-tight">
              Свежесть в каждый дом — миссия супермаркета «Азия»
            </h2>
            <p className="text-textMuted text-sm sm:text-base leading-relaxed">
              Мы верим, что ежедневные покупки должны приносить радость и экономить ваше драгоценное время. Создавая удобный интернет-супермаркет с сетью физических магазинов в Костанае, мы соединили традиционную заботу о свежести продуктов с современными цифровыми технологиями.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            {/* Ценность 1 */}
            <div className="p-6 rounded-2xl bg-gray-50/80 border border-gray-100 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-brand flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-textMain">100% контроль качества</h3>
              <p className="text-xs sm:text-sm text-textMuted leading-relaxed">
                Каждая партия мяса, молочной продукции и зелени проходит многоступенчатую проверку сроков годности. Наши сборщики отбирают товары как для себя.
              </p>
            </div>

            {/* Ценность 2 */}
            <div className="p-6 rounded-2xl bg-gray-50/80 border border-gray-100 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 text-green-700 flex items-center justify-center">
                <Leaf className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-textMain">Локальные фермеры Казахстана</h3>
              <p className="text-xs sm:text-sm text-textMuted leading-relaxed">
                Мы напрямую сотрудничаем с проверенными костанайскими животноводческими и растениеводческими хозяйствами, поставляя парное мясо и свежие грунтовые овощи без посредников.
              </p>
            </div>

            {/* Ценность 3 */}
            <div className="p-6 rounded-2xl bg-gray-50/80 border border-gray-100 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-textMain">Честные цены и лояльность</h3>
              <p className="text-xs sm:text-sm text-textMuted leading-relaxed">
                Социально значимые продукты по доступным ценам, программа «Азия Бонус» с возвратом 2% кешбэка на каждый заказ и регулярные еженедельные акции.
              </p>
            </div>
          </div>
        </section>

        {/* 4. ПРИГЛАШЕНИЕ К ПОКУПКАМ */}
        <div className="rounded-3xl bg-gradient-to-r from-brand to-brandHover text-white p-6 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-premium">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
              Готовы сделать первый заказ?
            </h3>
            <p className="text-white/80 text-sm sm:text-base max-w-lg">
              Соберите корзину прямо сейчас — мы привезем продукты свежими и охлажденными за 45 минут!
            </p>
          </div>

          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-white text-brand hover:bg-gray-100 font-extrabold text-base shadow-lg transition-all active:scale-95 cursor-pointer shrink-0"
          >
            <span>В каталог товаров</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </main>
  );
}
