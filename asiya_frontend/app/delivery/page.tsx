'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import {
  Truck,
  CreditCard,
  Clock,
  ShieldCheck,
  ChevronDown,
  QrCode,
  Banknote,
  Coins,
  ThermometerSnowflake,
} from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

export default function DeliveryPage() {
  const [activeTab, setActiveTab] = useState<'delivery' | 'payment'>('delivery');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  const faqItems: FaqItem[] = [
    {
      question: 'Как вернуть товар, если он не подошел или нарушена упаковка?',
      answer:
        'Вы можете проверить качество продуктов в присутствии курьера. Если товар имеет дефект или нарушена герметичность упаковки, вы можете отказаться от позиции на месте, и сумма будет моментально пересчитана. Также возврат товаров надлежащего качества возможен в течение 14 дней в любом супермаркете сети «Азия» при наличии фискального чека.',
    },
    {
      question: 'Как оплатить онлайн через Kaspi QR или банковской картой?',
      answer:
        'При оформлении заказа в корзине выберите «Kaspi QR» или «Оплата при получении». При выборе Kaspi QR на экране отобразится QR-код для моментальной оплаты в приложении Kaspi.kz. Также все наши курьеры экипированы мобильными POS-терминалами для приема банковских карт любых банков Казахстана (Visa, Mastercard, Apple Pay).',
    },
    {
      question: 'Как рассчитывается стоимость весовых продуктов (мяса, овощей, фруктов)?',
      answer:
        'В каталоге указана базовая цена за 1 кг. При заказе вы указываете желаемый вес (например, 1.5 кг бананов или 0.8 кг говядины). На этапе сборки в супермаркете товар взвешивается на поверенных электронных весах, и в чек попадает точная стоимость с точностью до 1 грамма.',
    },
    {
      question: 'Что произойдет, если нужного товара не окажется на полке супермаркета?',
      answer:
        'Наш обученный сборщик незамедлительно свяжется с вами по телефону или в WhatsApp, предложив альтернативу аналогичного бренда или более свежую партию. Если замена вам не подойдет, позиция будет исключена из чека без каких-либо списаний.',
    },
    {
      question: 'Как работает бонусная программа «Азия Бонус»?',
      answer:
        'Каждый авторизованный покупатель получает виртуальную бонусную карту. За каждый доставленный заказ вам начисляется 2% от суммы заказа в виде бонусов (1 бонус = 1 ₸). Накопленные бонусы можно списывать до 100% стоимости покупок в корзине интернет-магазина или на кассах супермаркетов.',
    },
    {
      question: 'В каких условиях доставляются охлажденные и замороженные продукты?',
      answer:
        'Все заказы комплектуются в профессиональные термосумки с хладоэлементами. Мясо, рыба, молочная продукция и мороженое сохраняют оптимальный температурный режим от полок супермаркета до вашей двери даже в жаркую летнюю погоду.',
    },
  ];

  return (
    <main className="min-h-screen bg-background pb-20 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Хлебные крошки */}
        <Breadcrumbs items={[{ label: 'Доставка и оплата' }]} />

        {/* 1. ЗАГОЛОВОК И ТАБ-ПЕРЕКЛЮЧАТЕЛЬ */}
        <div className="space-y-4">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-brand">
              Сервис и условия
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-textMain tracking-tight">
              Доставка и оплата в Костанае
            </h1>
            <p className="text-textMuted text-sm sm:text-base leading-relaxed">
              Быстрая бережная доставка продуктов питания и бытовых товаров прямо до дверей вашей квартиры или офиса от 30 минут.
            </p>
          </div>

          {/* Табы: Доставка / Оплата */}
          <div className="flex items-center gap-2 p-1.5 bg-gray-200/70 rounded-2xl max-w-md">
            <button
              type="button"
              onClick={() => setActiveTab('delivery')}
              className={`flex-1 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'delivery'
                  ? 'bg-white text-brand shadow-sm'
                  : 'text-textMuted hover:text-textMain'
              }`}
            >
              <Truck className="w-4 h-4" />
              <span>Зоны доставки</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('payment')}
              className={`flex-1 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'payment'
                  ? 'bg-white text-brand shadow-sm'
                  : 'text-textMuted hover:text-textMain'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Способы оплаты</span>
            </button>
          </div>
        </div>

        {/* =========================================================================
            2. ТАБ 1: ЗОНЫ И СТОИМОСТЬ ДОСТАВКИ
           ========================================================================= */}
        {activeTab === 'delivery' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Карточки зон доставки */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* ЗЕЛЕНАЯ ЗОНА */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-green-200 shadow-premium flex flex-col justify-between space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-green-500 text-white text-[10px] font-black uppercase px-4 py-1 rounded-bl-2xl">
                  Популярная
                </div>

                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-green-50 text-green-700 flex items-center justify-center font-bold">
                    <Truck className="w-6 h-6" />
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-green-700">
                      Зона 1
                    </span>
                    <h3 className="text-xl font-black text-textMain mt-0.5">
                      Центральные районы
                    </h3>
                    <p className="text-xs sm:text-sm text-textMuted mt-1">
                      Сити-Центр, КЖБИ, Западный, Вокзал, ЖК «Жана Кала», 9-й микрорайон
                    </p>
                  </div>

                  <div className="space-y-2 pt-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-textMain">БЕСПЛАТНО</span>
                    </div>
                    <p className="text-xs font-semibold text-green-700">
                      при сумме заказа от 5 000 ₸
                    </p>
                    <p className="text-xs text-textMuted">
                      при заказе до 5 000 ₸ — 500 ₸
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center gap-2 text-xs font-bold text-gray-700">
                  <Clock className="w-4 h-4 text-green-600" />
                  <span>Время доставки: 30 – 45 минут</span>
                </div>
              </div>

              {/* ЖЕЛТАЯ ЗОНА */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-amber-200 shadow-premium flex flex-col justify-between space-y-6 relative overflow-hidden">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                    <Truck className="w-6 h-6" />
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                      Зона 2
                    </span>
                    <h3 className="text-xl font-black text-textMain mt-0.5">
                      Спальные микрорайоны
                    </h3>
                    <p className="text-xs sm:text-sm text-textMuted mt-1">
                      мкр. Аэропорт, мкр. Юбилейный, Северо-Запад, мкр. Дружба, Костанай-2
                    </p>
                  </div>

                  <div className="space-y-2 pt-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-textMain">700 ₸</span>
                    </div>
                    <p className="text-xs font-semibold text-green-700">
                      БЕСПЛАТНО при заказе от 10 000 ₸
                    </p>
                    <p className="text-xs text-textMuted">
                      фиксированная ставка по микрорайонам
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center gap-2 text-xs font-bold text-gray-700">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>Время доставки: 45 – 60 минут</span>
                </div>
              </div>

              {/* СИНЯЯ ЗОНА */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-blue-200 shadow-premium flex flex-col justify-between space-y-6 relative overflow-hidden">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <Truck className="w-6 h-6" />
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Зона 3
                    </span>
                    <h3 className="text-xl font-black text-textMain mt-0.5">
                      Пригородные поселки
                    </h3>
                    <p className="text-xs sm:text-sm text-textMuted mt-1">
                      г. Тобыл (Затобольск), с. Мичурино, с. Красный Партизан, Заречное
                    </p>
                  </div>

                  <div className="space-y-2 pt-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-textMain">1 200 ₸</span>
                    </div>
                    <p className="text-xs font-semibold text-green-700">
                      БЕСПЛАТНО при заказе от 15 000 ₸
                    </p>
                    <p className="text-xs text-textMuted">
                      доставка за черту города
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center gap-2 text-xs font-bold text-gray-700">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>Время доставки: 60 – 90 минут</span>
                </div>
              </div>
            </div>

            {/* Особенности стандартов доставки */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-premium grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-brand flex items-center justify-center shrink-0">
                  <ThermometerSnowflake className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-textMain">Термосумки и хладоэлементы</h4>
                  <p className="text-xs text-textMuted mt-0.5">
                    Замороженные и молочные продукты доставляются в идеальном температурном режиме.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-50 text-green-700 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-textMain">Бережная сборка</h4>
                  <p className="text-xs text-textMuted mt-0.5">
                    Бытовая химия упаковывается в отдельные пакеты от пищевых продуктов.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-textMain">График доставки</h4>
                  <p className="text-xs text-textMuted mt-0.5">
                    Курьерская служба работает без перерывов и выходных с 08:30 до 22:30.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            3. ТАБ 2: СПОСОБЫ ОПЛАТЫ
           ========================================================================= */}
        {activeTab === 'payment' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* 1. Kaspi QR */}
              <div className="bg-surface rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-premium space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-red-50 text-brand flex items-center justify-center font-black text-xl">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-textMain">Kaspi QR</h3>
                  <p className="text-xs sm:text-sm text-textMuted mt-1 leading-relaxed">
                    Быстрая и безопасная оплата через приложение Kaspi.kz прямо на сайте или по QR-коду у курьера.
                  </p>
                </div>
                <div className="text-[11px] font-bold text-buy bg-emerald-50 px-3 py-1 rounded-full inline-block">
                  Без комиссии 0%
                </div>
              </div>

              {/* 2. Halyk QR */}
              <div className="bg-surface rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-premium space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-green-50 text-buy flex items-center justify-center font-black text-xl">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-textMain">Halyk QR / Карты</h3>
                  <p className="text-xs sm:text-sm text-textMuted mt-1 leading-relaxed">
                    Оплата бонусами Halyk Club и банковскими картами через терминал курьера при вручении заказа.
                  </p>
                </div>
                <div className="text-[11px] font-bold text-buy bg-emerald-50 px-3 py-1 rounded-full inline-block">
                  Бонусы Halyk начисляются
                </div>
              </div>

              {/* 3. Банковские карты Visa / Mastercard */}
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-premium space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-textMain">Банковской картой курьеру</h3>
                  <p className="text-xs sm:text-sm text-textMuted mt-1 leading-relaxed">
                    Курьер привезет переносной бесконтактный POS-терминал. Принимаются любые карты, Apple Pay и Google Pay.
                  </p>
                </div>
                <div className="text-[11px] font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full inline-block">
                  Бесконтактный NFC
                </div>
              </div>

              {/* 4. Наличные */}
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-premium space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Banknote className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-textMain">Наличными при получении</h3>
                  <p className="text-xs sm:text-sm text-textMuted mt-1 leading-relaxed">
                    Оплата наличными тенге курьеру с выдачей фискального кассового чека. Пожалуйста, укажите в комментарии, с какой суммы потребуется сдача.
                  </p>
                </div>
                <div className="text-[11px] font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-full inline-block">
                  Сдача с любой суммы
                </div>
              </div>

              {/* 5. Бонусы «Азия Бонус» */}
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-premium space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-red-50 text-brand flex items-center justify-center">
                  <Coins className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-textMain">Бонусы «Азия Бонус»</h3>
                  <p className="text-xs sm:text-sm text-textMuted mt-1 leading-relaxed">
                    Списывайте накопленные баллы прямо в корзине при оформлении заказа. Оплатить бонусами можно до 100% чека (1 бонус = 1 ₸).
                  </p>
                </div>
                <div className="text-[11px] font-bold text-brand bg-red-50 px-3 py-1 rounded-full inline-block">
                  1 бонус = 1 ₸
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            4. ЧАСТЫЕ ВОПРОСЫ (FAQ АККОРДЕОН)
           ========================================================================= */}
        <section className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-premium space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-brand">
                Вопросы и ответы
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-textMain tracking-tight mt-1">
              Часто задаваемые вопросы
            </h2>
            <p className="text-sm text-textMuted mt-1">
              Все, что нужно знать о заказе, возврате товаров и доставке продуктов в Костанае
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {faqItems.map((item, index) => {
              const isOpen = openFaqIndex === index;

              return (
                <div
                  key={index}
                  className="rounded-2xl border border-gray-100 overflow-hidden transition-all bg-gray-50/50 hover:bg-gray-50"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 cursor-pointer select-none"
                  >
                    <span className="font-bold text-sm sm:text-base text-textMain">
                      {item.question}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full bg-white flex items-center justify-center text-gray-500 shadow-xs transition-transform duration-200 shrink-0 ${
                        isOpen ? 'rotate-180 text-brand bg-red-50' : ''
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-5 sm:px-5 sm:pb-6 text-xs sm:text-sm text-textMuted leading-relaxed animate-in fade-in duration-150 border-t border-gray-100/60 pt-3">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. ФУТЕР БАННЕР */}
        <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-xl sm:text-2xl font-bold">Остались вопросы по заказу?</h3>
            <p className="text-gray-400 text-xs sm:text-sm">
              Позвоните в единую справочную службу сети «Азия»: +7 (7142) 54-12-80
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/contacts"
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              Контакты филиалов
            </Link>

            <Link
              href="/catalog"
              className="px-6 py-3 rounded-xl bg-buy hover:bg-buyHover text-white font-bold text-xs sm:text-sm shadow-md transition-colors cursor-pointer"
            >
              Сделать заказ
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
