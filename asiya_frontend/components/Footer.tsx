import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-20 border-t border-slate-800 pb-24 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Бренд */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="bg-white px-2.5 py-1.5 rounded-xl shadow-sm inline-flex items-center justify-center">
                <Image
                  src="/logo.png"
                  alt="Супермаркет «Азия»"
                  width={100}
                  height={24}
                  loading="lazy"
                  className="h-6 w-auto object-contain"
                />
              </div>
              <span className="text-xs uppercase font-extrabold text-slate-300 tracking-wider">
                Костанай
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ведущая сеть современных супермаркетов в г. Костанай. Ежедневный контроль качества, собственное производство, свежая выпечка и быстрая доставка продуктов на дом.
            </p>
          </div>

          {/* Филиалы */}
          <div className="space-y-2 text-xs">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Супермаркеты в Костанае</h4>
            <p>• ТД «Азия» — Сити-Центр (ул. Алтынсарина, 134А)</p>
            <p>• ТД «Азия» — 9-й микрорайон, д. 6</p>
            <p>• Супермаркет «Азия» — ЖК «Жана Кала» (пр. Абая, 111)</p>
            <p>• Супермаркет «Азия Экспресс» — Вокзал (ул. Б. Майлина, 21)</p>
            <p>• ТД «Азия» — Западный / КЖБИ (ул. Чернышевского, 68Б)</p>
            <p>• Супермаркет «Азия» — Складская (ул. Рабочая, 169А)</p>
          </div>

          {/* Доставка и оплата */}
          <div className="space-y-2 text-xs">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
              <Link href="/delivery" className="hover:text-red-400 transition-colors">
                Условия доставки →
              </Link>
            </h4>
            <p>⏱️ Время доставки: от 30 до 45 минут</p>
            <p>🚚 Доставка по городу: бесплатная от 5 000 ₸</p>
            <p>💳 Оплата: Kaspi QR, Halyk QR, картой курьеру</p>
            <p>🕒 Режим работы: ежедневно с 08:00 до 23:00</p>
          </div>

          {/* Контакты */}
          <div className="space-y-2 text-xs">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
              <Link href="/contacts" className="hover:text-red-400 transition-colors">
                Контакты и филиалы →
              </Link>
            </h4>
            <p className="text-red-400 font-bold text-sm">+7 (7142) 54-12-80</p>
            <p>WhatsApp: +7 (777) 241-62-88</p>
            <p>Email: support@asiya.kz</p>
            <p className="pt-2 text-slate-500">ИП «ТД АЗИЯ», г. Костанай</p>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Интернет-супермаркет «Азия» (asiya.kz). Все права защищены.</p>
          <div className="flex items-center gap-3">
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-semibold">Kaspi QR</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-semibold">Halyk QR</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-semibold">Безопасная оплата</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
