'use client';

import React, { useState } from 'react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import {
  MapPin,
  Clock,
  Phone,
  Send,
  CheckCircle2,
  AlertCircle,
  Building2,
  Navigation,
  Compass,
} from 'lucide-react';

interface BranchInfo {
  id: number;
  name: string;
  address: string;
  workingHours: string;
  phone: string;
  badge?: string;
  isOnlineHub?: boolean;
}

export default function ContactsPage() {
  // Данные 6 филиалов в Костанае
  const branches: BranchInfo[] = [
    {
      id: 3,
      name: 'Супермаркет «Азия» — ЖК «Жана Кала»',
      address: 'г. Костанай, пр. Абая, 111',
      workingHours: '08:00 – 23:00 (ежедневно)',
      phone: '+7 (7142) 54-12-80',
      badge: '⭐ Центр онлайн-сборки и быстрой доставки',
      isOnlineHub: true,
    },
    {
      id: 1,
      name: 'ТД «Азия» — Сити-Центр',
      address: 'г. Костанай, ул. Алтынсарина, 134А',
      workingHours: '08:00 – 23:00 (ежедневно)',
      phone: '+7 (7142) 53-37-23',
      badge: 'Центральный',
    },
    {
      id: 2,
      name: 'ТД «Азия» — 9-й микрорайон',
      address: 'г. Костанай, 9-й микрорайон, д. 6',
      workingHours: '08:00 – 23:00 (ежедневно)',
      phone: '+7 (7142) 22-16-03',
    },
    {
      id: 4,
      name: 'Супермаркет «Азия Экспресс» — Вокзал',
      address: 'г. Костанай, ул. Б. Майлина, 21',
      workingHours: 'Круглосуточно 24/7',
      phone: '+7 (7142) 53-52-48',
      badge: 'Круглосуточно 24/7',
    },
    {
      id: 5,
      name: 'ТД «Азия» — Западный / КЖБИ',
      address: 'г. Костанай, ул. Чернышевского, 68Б',
      workingHours: '08:00 – 23:00 (ежедневно)',
      phone: '+7 (7142) 39-03-66',
    },
    {
      id: 6,
      name: 'Супермаркет «Азия» — Складская',
      address: 'г. Костанай, ул. Рабочая, 169А',
      workingHours: '08:30 – 22:00 (ежедневно)',
      phone: '+7 (777) 241-62-88',
      badge: 'Оптовые цены',
    },
  ];

  // Состояние формы обратной связи
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!name.trim() || !phone.trim() || !message.trim()) {
      setErrorMessage('Пожалуйста, заполните все обязательные поля.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccessMessage('Спасибо за обращение! Наш менеджер свяжется с вами в течение 15 минут.');
      setName('');
      setPhone('');
      setMessage('');
      setTimeout(() => setSuccessMessage(null), 5000);
    }, 600);
  };

  return (
    <main className="min-h-screen bg-background pb-20 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Хлебные крошки */}
        <Breadcrumbs items={[{ label: 'Контакты' }]} />

        {/* 1. ЗАГОЛОВОК И ВВОДНЫЙ ТЕКСТ */}
        <div className="space-y-3 max-w-3xl">
          <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-brand">
            Свяжитесь с нами
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-textMain tracking-tight">
            Контакты и филиалы в Костанае
          </h1>
          <p className="text-textMuted text-sm sm:text-base leading-relaxed">
            Сеть супермаркетов «Азия» насчитывает 6 магазинов по всему городу. Выберите ближайший филиал для покупок или оформите онлайн-заказ с доставкой к вашему столу.
          </p>
        </div>

        {/* 2. СЕТКА (GRID) ИЗ 6 КАРТОЧЕК ДЛЯ КАЖДОГО ФИЛИАЛА */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold text-textMain tracking-tight">
              Наши супермаркеты
            </h2>
            <span className="text-xs text-textMuted font-medium">6 магазинов в г. Костанай</span>
          </div>

          {/* Информационный баннер о едином центре онлайн-сборки */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg shadow-red-600/15">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-black text-sm sm:text-base tracking-tight">
                  Единый центр онлайн-заказов и быстрой доставки: ЖК «Жана Кала»
                </h3>
                <p className="text-xs text-white/90 mt-0.5 max-w-3xl">
                  Все интернет-заказы формируются на центральном складе супермаркета по адресу <strong>пр. Абая, 111</strong> с контролем свежести и собственной пекарней. Доставка по всему Костанаю осуществляется курьером за 40 минут!
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {branches.map((branch) => (
              <div
                key={branch.id}
                className={`bg-surface rounded-2xl p-4 sm:p-6 transition-all flex flex-col justify-between space-y-4 relative overflow-hidden group ${
                  branch.isOnlineHub
                    ? 'border-2 border-brand ring-4 ring-brand/10 shadow-lg'
                    : 'border border-gray-100 shadow-premium hover:shadow-cardHover'
                }`}
              >
                {/* Бейдж особенности филиала */}
                {branch.badge && (
                  <div className="absolute top-4 right-4">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-red-50 text-brand border border-red-100">
                      {branch.badge}
                    </span>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-red-50 text-brand flex items-center justify-center transition-transform group-hover:scale-110">
                    <MapPin className="w-6 h-6" />
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-textMain group-hover:text-brand transition-colors">
                      {branch.name}
                    </h3>
                    <div className="flex items-start gap-2 text-xs sm:text-sm text-textMuted mt-1.5">
                      <Navigation className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                      <span>{branch.address}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 space-y-2 text-xs sm:text-sm">
                  {/* Режим работы */}
                  <div className="flex items-center gap-2 text-gray-700">
                    <Clock className="w-4 h-4 text-brand shrink-0" />
                    <span>{branch.workingHours}</span>
                  </div>

                  {/* Телефон */}
                  <div className="flex items-center gap-2 text-gray-700">
                    <Phone className="w-4 h-4 text-brand shrink-0" />
                    <a
                      href={`tel:${branch.phone.replace(/\D/g, '')}`}
                      className="font-bold text-brand hover:underline"
                    >
                      {branch.phone}
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. ЗАГЛУШКА ПОД КАРТУ ФИЛИАЛОВ */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold text-textMain tracking-tight">
              Карта супермаркетов
            </h2>
            <span className="text-xs text-brand font-semibold">г. Костанай</span>
          </div>

          <div className="relative w-full h-80 sm:h-96 bg-gray-200 rounded-3xl border border-gray-300/80 overflow-hidden shadow-inner flex flex-col items-center justify-center p-6 text-center select-none group">
            {/* Декоративная подложка стилизованной карты */}
            <div className="absolute inset-0 opacity-25 bg-[radial-gradient(currentColor_1px,transparent_1px)] text-gray-400 [background-size:24px_24px]" />

            {/* Метки филиалов на интерактивной карте */}
            <div className="absolute top-1/4 left-1/3 flex flex-col items-center">
              <span className="w-4 h-4 rounded-full bg-brand ring-4 ring-brand/30 animate-pulse" />
              <span className="text-[10px] font-bold bg-white text-gray-800 px-2 py-0.5 rounded shadow mt-1">
                Сити-Центр
              </span>
            </div>

            <div className="absolute top-1/2 left-2/3 flex flex-col items-center">
              <span className="w-4 h-4 rounded-full bg-brand ring-4 ring-brand/30" />
              <span className="text-[10px] font-bold bg-white text-gray-800 px-2 py-0.5 rounded shadow mt-1">
                ЖК «Жана Кала»
              </span>
            </div>

            <div className="absolute bottom-1/4 left-1/4 flex flex-col items-center">
              <span className="w-4 h-4 rounded-full bg-brand ring-4 ring-brand/30" />
              <span className="text-[10px] font-bold bg-white text-gray-800 px-2 py-0.5 rounded shadow mt-1">
                Вокзал (24/7)
              </span>
            </div>

            <div className="relative z-10 space-y-3 max-w-md bg-white/95 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-gray-100">
              <div className="w-12 h-12 rounded-full bg-red-50 text-brand flex items-center justify-center mx-auto">
                <Compass className="w-6 h-6 animate-spin duration-1000" />
              </div>
              <h3 className="text-lg font-bold text-textMain">
                Интерактивная карта филиалов
              </h3>
              <p className="text-xs text-textMuted leading-relaxed">
                Все 6 супермаркетов «Азия» в Костанае интегрированы с Яндекс.Картами и 2GIS для построения оптимального маршрута.
              </p>
              <div className="flex items-center justify-center gap-3 pt-1">
                <a
                  href="https://2gis.kz/kostanay"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-800 transition-colors"
                >
                  Открыть в 2GIS
                </a>
                <a
                  href="https://yandex.kz/maps"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-brand hover:bg-brandHover text-xs font-bold text-white transition-colors"
                >
                  Яндекс.Карты
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 4. БЛОК "ФОРМА ОБРАТНОЙ СВЯЗИ" И КОНТАКТЫ ОФИСА */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Инфо службы поддержки */}
          <div className="bg-surface rounded-2xl p-4 sm:p-6 border border-gray-100 shadow-premium space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-brand flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-textMain">Служба заботы</h3>
                <p className="text-xs sm:text-sm text-textMuted mt-1">
                  Единый контакт-центр по вопросам качества, онлайн-заказов и сотрудничества
                </p>
              </div>

              <div className="space-y-3 pt-2 text-xs sm:text-sm">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-textMuted font-bold block">
                    Единая справочная:
                  </span>
                  <a href="tel:+77142541280" className="text-base font-black text-brand hover:underline">
                    +7 (7142) 54-12-80
                  </a>
                </div>

                <div>
                  <span className="text-[11px] uppercase tracking-wider text-textMuted font-bold block">
                    WhatsApp горячая линия:
                  </span>
                  <a href="https://wa.me/77772416288" className="text-sm font-bold text-green-700 hover:underline">
                    +7 (777) 241-62-88
                  </a>
                </div>

                <div>
                  <span className="text-[11px] uppercase tracking-wider text-textMuted font-bold block">
                    Электронная почта:
                  </span>
                  <a href="mailto:support@asiya.kz" className="text-sm font-semibold text-textMain hover:text-brand">
                    support@asiya.kz
                  </a>
                </div>

                <div>
                  <span className="text-[11px] uppercase tracking-wider text-textMuted font-bold block">
                    Юридический адрес:
                  </span>
                  <span className="text-textMuted">
                    Республика Казахстан, г. Костанай, ул. Алтынсарина, 134А (ИП «ТД АЗИЯ»)
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 text-xs text-textMuted">
              Отвечаем на звонки ежедневно с 08:00 до 23:00 без выходных
            </div>
          </div>

          {/* Сама форма обратной связи */}
          <div className="lg:col-span-2 bg-surface rounded-2xl p-4 sm:p-6 border border-gray-100 shadow-premium">
            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-black text-textMain tracking-tight">
                Напишите нам
              </h3>
              <p className="text-xs sm:text-sm text-textMuted mt-1">
                Есть предложения, вопросы по доставке или отзыв о товаре? Заполните форму, и мы обязательно ответим.
              </p>
            </div>

            {successMessage && (
              <div className="mb-6 p-4 rounded-2xl bg-green-50 border border-green-200 text-green-800 text-sm font-semibold flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Имя */}
                <div>
                  <label className="block text-xs font-semibold text-textMuted mb-1.5">
                    Ваше имя *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Например, Арман"
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-base sm:text-sm text-textMain focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all"
                  />
                </div>

                {/* Телефон */}
                <div>
                  <label className="block text-xs font-semibold text-textMuted mb-1.5">
                    Контактный телефон *
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+7 (7XX) XXX-XX-XX"
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-base sm:text-sm text-textMain focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Сообщение */}
              <div>
                <label className="block text-xs font-semibold text-textMuted mb-1.5">
                  Ваше сообщение или вопрос *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Опишите ваш вопрос, пожелание или предложение..."
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-base sm:text-sm text-textMain focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-brand hover:bg-brandHover text-white font-bold text-sm shadow-md shadow-brand/20 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Отправка...' : 'Отправить обращение'}</span>
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
