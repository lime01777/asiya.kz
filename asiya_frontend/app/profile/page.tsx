'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import useStore from '@/store/useStore';
import api from '@/lib/api';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { getProductImageUrl } from '@/lib/productImages';
import {
  ShoppingBag,
  Heart,
  Percent,
  Settings,
  QrCode,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  X,
  Copy,
  Check,
  Coins,
  Truck,
  Package,
  Clock,
  ExternalLink,
  Search,
  MapPin,
  Phone,
  RotateCcw,
  LayoutDashboard,
} from 'lucide-react';

interface ProfileOrderItem {
  id: number;
  product: {
    id: number;
    name: string;
    sku: string;
    image?: string | null;
    is_weight: boolean;
  };
  quantity: string | number;
  price_at_moment: string | number;
  total_price: string | number;
}

interface ProfileOrder {
  id: number;
  store_name?: string;
  total_amount: string | number;
  applied_bonuses?: string | number;
  accrued_bonuses?: string | number;
  client_name: string;
  client_phone: string;
  delivery_address: string;
  status: string;
  status_display: string;
  tracking_url?: string;
  items: ProfileOrderItem[];
  created_at: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, setUser, logout, setIsAuthOpen, addToCart, setIsCartOpen } = useStore();

  const [bonusBalance, setBonusBalance] = useState<string>('0.00');
  const [bonusCardNumber, setBonusCardNumber] = useState<string>('AZ-777-8899');
  const [isBonusModalOpen, setIsBonusModalOpen] = useState<boolean>(false);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState<boolean>(false);
  const [copiedPromo, setCopiedPromo] = useState<boolean>(false);

  // Заказы пользователя прямо в Личном кабинете
  const [orders, setOrders] = useState<ProfileOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState<boolean>(true);
  const [trackInput, setTrackInput] = useState<string>('');
  const [isTracking, setIsTracking] = useState<boolean>(false);
  const [repeatingId, setRepeatingId] = useState<number | null>(null);

  // Синхронизация профиля и заказов с бэкендом
  useEffect(() => {
    if (!user) return;

    let isMounted = true;

    api
      .get('/users/profile/')
      .then((res) => {
        if (!isMounted) return;
        if (res.data) {
          const balance = res.data.bonus_balance || '0.00';
          setBonusBalance(balance);
          setUser({
            ...user,
            name: res.data.name || res.data.first_name || user.name,
            email: res.data.email ?? user.email,
            phone: res.data.phone_number ?? user.phone,
            bonus_points: parseFloat(balance),
          });
        }
      })
      .catch(() => {
        setBonusBalance(String(user.bonus_points || '0.00'));
      });

    setOrdersLoading(true);
    api
      .get('/orders/')
      .then((res) => {
        if (!isMounted) return;
        const list = Array.isArray(res.data?.results)
          ? res.data.results
          : Array.isArray(res.data)
          ? res.data
          : [];
        setOrders(list);
      })
      .catch((err) => {
        console.error('Ошибка загрузки заказов в профиле:', err);
      })
      .finally(() => {
        if (isMounted) setOrdersLoading(false);
      });

    if (user.bonus_card_number) {
      setBonusCardNumber(user.bonus_card_number);
    } else if (user.phone && user.phone.length >= 4) {
      setBonusCardNumber(`AZ-777-${user.phone.slice(-4)}`);
    }

    return () => {
      isMounted = false;
    };
  }, []);

  // Поиск заказа по номеру прямо из Личного кабинета
  const handleQuickTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = trackInput.replace(/\D/g, '');
    if (!cleanId) {
      toast.error('Введите номер заказа (например: 1 или 5)');
      return;
    }

    setIsTracking(true);
    try {
      const res = await api.get(`/orders/?track_id=${cleanId}`);
      const list: ProfileOrder[] = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.results)
        ? res.data.results
        : [];
      if (list.length > 0) {
        const found = list[0];
        setOrders((prev) => [found, ...prev.filter((o) => o.id !== found.id)]);
        toast.success(`Заказ #${found.id} найден: ${found.status_display}`);
      } else {
        toast.error(`Заказ #${cleanId} не найден`);
      }
    } catch {
      toast.error(`Заказ #${cleanId} не найден`);
    } finally {
      setIsTracking(false);
    }
  };

  // Повтор заказа в 1 клик
  const handleRepeatOrder = async (order: ProfileOrder) => {
    setRepeatingId(order.id);
    try {
      for (const item of order.items || []) {
        await addToCart(
          {
            id: item.product.id,
            name: item.product.name,
            sku: item.product.sku,
            barcode: '',
            description: '',
            image: item.product.image || null,
            is_weight: item.product.is_weight,
            category: null,
            price: String(item.price_at_moment),
            stock: '99',
          },
          parseFloat(String(item.quantity)) || 1
        );
      }
      toast.success(`Товары из заказа #${order.id} добавлены в корзину!`);
      setIsCartOpen(true);
    } catch {
      toast.error('Не удалось повторить заказ');
    } finally {
      setRepeatingId(null);
    }
  };

  const handleCopyPromo = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedPromo(true);
    toast.success(`Промокод ${code} скопирован!`);
    setTimeout(() => setCopiedPromo(false), 2000);
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  // Шаг прогресса заказа (1..4)
  const getOrderProgressStep = (status: string) => {
    if (status === 'delivered') return 4;
    if (status === 'delivering' || status === 'assembled') return 3;
    if (status === 'assembling') return 2;
    return 1;
  };

  // Экран неавторизованного пользователя
  if (!user) {
    return (
      <main className="min-h-screen bg-background pb-20 pt-6">
        <div className="max-w-xl mx-auto px-4 sm:px-6">
          <Breadcrumbs items={[{ label: 'Личный кабинет' }]} className="mb-6" />

          <div className="bg-white rounded-3xl p-8 sm:p-10 text-center shadow-premium border border-gray-100">
            <div className="w-20 h-20 bg-red-50 text-brand rounded-full flex items-center justify-center mx-auto mb-5 shadow-xs">
              <ShieldCheck className="w-10 h-10" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-textMain tracking-tight mb-2">
              Личный кабинет «Азия»
            </h1>
            <p className="text-textMuted text-sm sm:text-base leading-relaxed mb-8 max-w-sm mx-auto">
              Войдите по номеру телефона, чтобы копить бонусы за покупки, отслеживать заказы и курьера Яндекс Доставки.
            </p>

            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="w-full bg-brand hover:bg-brandHover text-white font-bold py-4 rounded-2xl shadow-lg shadow-brand/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-base cursor-pointer"
            >
              <span>Войти или зарегистрироваться</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </main>
    );
  }

  const totalAccruedFromOrders = orders.reduce(
    (sum, o) =>
      sum +
      (parseFloat(String(o.accrued_bonuses || 0)) ||
        Math.round((parseFloat(String(o.total_amount)) || 0) * 0.02)),
    0
  );
  const displayBonusNum = Math.max(parseFloat(bonusBalance || '0'), totalAccruedFromOrders);
  const formattedBonus = Math.round(displayBonusNum).toLocaleString('ru-RU');
  const activeOrders = orders.filter((o) => !['delivered', 'canceled'].includes(o.status));

  return (
    <main className="min-h-screen bg-background pb-24 sm:pb-16 pt-4 sm:pt-6">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Хлебные крошки и быстрые кнопки */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs items={[{ label: 'Личный кабинет' }]} />

          <div className="flex items-center gap-2">
            <Link
              href="/profile/orders"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand text-white font-bold text-xs shadow-sm hover:bg-brandHover transition-all"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Мои заказы ({orders.length})</span>
            </Link>

            {user.is_staff && (
              <Link
                href="/manager"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-900 text-white font-bold text-xs shadow-sm hover:bg-gray-800 transition-all"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-emerald-400" />
                <span>Панель менеджера</span>
              </Link>
            )}
          </div>
        </div>

        {/* 1. Верхний блок: Бонусная карта «Азия Бонус» + Быстрые кнопки */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand via-brand to-brandHover text-white p-6 sm:p-8 shadow-premium">
          <div className="absolute -top-16 -right-16 w-60 h-60 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-black/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* Левая часть: приветствие, баланс и кнопки */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold tracking-wide border border-white/20">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                  Программа лояльности «Азия Бонус»
                </span>
                {activeOrders.length > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-black shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                    Активных заказов: {activeOrders.length}
                  </span>
                )}
              </div>

              <div>
                <h1 className="text-xl sm:text-2xl font-medium text-white/90">
                  Здравствуйте, <span className="font-bold text-white">{user.name}</span>!
                </h1>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-sm sm:text-base text-white/80 font-medium">У вас</span>
                  <span className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-sm">
                    {formattedBonus} ₸
                  </span>
                  <span className="text-base sm:text-lg font-bold text-yellow-200">бонусами</span>
                </div>
              </div>

              {/* Кнопки "Мои заказы" и "Как потратить бонусы?" прямо на главном баннере */}
              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                <Link
                  href="/profile/orders"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-brand hover:bg-gray-100 text-xs sm:text-sm font-black shadow-md transition-all active:scale-95"
                >
                  <Truck className="w-4 h-4 text-brand" />
                  <span>Мои заказы и доставка ({orders.length})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={() => setIsBonusModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/25 text-xs sm:text-sm font-semibold transition-all active:scale-95 cursor-pointer"
                >
                  <Coins className="w-4 h-4 text-yellow-300" />
                  <span>Как потратить бонусы?</span>
                </button>
              </div>
            </div>

            {/* Правая часть: Виртуальная карта покупателя */}
            <div className="bg-black/25 backdrop-blur-md border border-white/20 rounded-2xl p-4 sm:p-5 flex flex-col justify-between max-w-xs w-full shadow-inner">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <Image
                    src="/logo.png"
                    alt="Азия"
                    width={80}
                    height={24}
                    loading="lazy"
                    className="h-6 w-auto object-contain brightness-0 invert"
                  />
                  <span className="text-xs font-bold tracking-wider uppercase text-white/90">
                    Бонус
                  </span>
                </div>
                <QrCode className="w-6 h-6 text-white/90" />
              </div>

              <div className="space-y-1">
                <div className="text-[10px] tracking-wider uppercase text-white/60 font-semibold">
                  Номер карты
                </div>
                <div className="font-mono text-base sm:text-lg font-black tracking-widest text-white">
                  {bonusCardNumber}
                </div>
              </div>
              <div className="text-[10px] text-white/70 mt-2 flex items-center justify-between">
                <span>Кешбэк 2% с каждого заказа</span>
                <span className="text-yellow-300 font-bold">1 бонус = 1 ₸</span>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================================
            2. ЖИВОЙ БЛОК: МОИ ЗАКАЗЫ И ОТСЛЕЖИВАНИЕ ДОСТАВКИ ПРЯМО В КАБИНЕТЕ
           ===================================================================== */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-premium space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-red-50 text-brand flex items-center justify-center shrink-0">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-black text-textMain tracking-tight">
                    Мои заказы и отслеживание доставки
                  </h2>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-red-50 text-brand">
                    {orders.length}
                  </span>
                </div>
                <p className="text-xs text-textMuted">
                  Статус сборки в ЖК «Жана Кала» и прямая ссылка на курьера Яндекс Go
                </p>
              </div>
            </div>

            <Link
              href="/profile/orders"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline shrink-0"
            >
              <span>Все заказы и чеки</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Быстрый поиск заказа по #номеру */}
          <form onSubmit={handleQuickTrack} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="Проверить статус заказа по номеру (например: #1 или #5)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs sm:text-sm text-textMain placeholder:text-gray-400 focus:bg-white focus:border-brand outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={isTracking}
              className="px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-brand text-white font-bold text-xs transition-colors cursor-pointer shrink-0 flex items-center justify-center gap-1.5"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>{isTracking ? 'Поиск...' : 'Найти заказ'}</span>
            </button>
          </form>

          {/* Список последних 3 заказов с трекером этапов и кнопкой Яндекс Такси */}
          {ordersLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-28 rounded-2xl bg-gray-100 animate-pulse" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="p-6 rounded-2xl bg-gray-50 border border-gray-100 text-center space-y-3">
              <Package className="w-10 h-10 text-gray-400 mx-auto" />
              <div className="text-sm font-bold text-textMain">У вас пока нет активных заказов</div>
              <p className="text-xs text-textMuted max-w-sm mx-auto">
                Выберите свежие продукты в каталоге — доставим за 40 минут из ЖК «Жана Кала»!
              </p>
              <Link
                href="/catalog"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand text-white font-bold text-xs shadow-sm"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Перейти к покупкам</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.slice(0, 3).map((order) => {
                const step = getOrderProgressStep(order.status);
                const totalNum = parseFloat(String(order.total_amount || 0));
                const hasTaxiLink = Boolean(order.tracking_url) || order.status === 'delivering';

                return (
                  <div
                    key={order.id}
                    className="p-4 sm:p-5 rounded-2xl bg-gray-50/80 border border-gray-200/80 space-y-4 hover:border-brand/30 transition-all"
                  >
                    {/* Шапка заказа */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1.5 rounded-xl bg-brand text-white font-black text-xs sm:text-sm shadow-2xs">
                          Заказ #{order.id}
                        </span>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                order.status === 'delivered'
                                  ? 'bg-green-100 text-green-700'
                                  : order.status === 'delivering'
                                  ? 'bg-purple-100 text-purple-700'
                                  : order.status === 'assembling'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-blue-100 text-blue-700'
                              }`}
                            >
                              {order.status === 'delivering' && (
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                              )}
                              <span>{order.status_display || order.status}</span>
                            </span>
                            <span className="text-xs text-textMuted">
                              {new Date(order.created_at).toLocaleString('ru-RU', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <div className="text-xs text-gray-600 mt-0.5 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
                            <span className="truncate">{order.delivery_address || 'г. Костанай'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-base sm:text-lg font-black text-textMain">
                          {totalNum.toLocaleString('ru-RU')} ₸
                        </div>
                        <div className="text-[11px] font-bold text-emerald-600">
                          +{Math.round(totalNum * 0.02)} Б кэшбэк
                        </div>
                      </div>
                    </div>

                    {/* Шкала этапов доставки (1..4) */}
                    <div className="grid grid-cols-4 gap-1.5 sm:gap-2 pt-1">
                      {[
                        { s: 1, label: '1. Принят' },
                        { s: 2, label: '2. В сборке' },
                        { s: 3, label: '3. В пути (Такси)' },
                        { s: 4, label: '4. Доставлен' },
                      ].map((st) => {
                        const active = step >= st.s;
                        return (
                          <div key={st.s} className="space-y-1">
                            <div
                              className={`h-1.5 rounded-full transition-all ${
                                active
                                  ? step === 4
                                    ? 'bg-emerald-500'
                                    : 'bg-brand'
                                  : 'bg-gray-200'
                              }`}
                            />
                            <div
                              className={`text-[10px] sm:text-[11px] font-bold truncate ${
                                active ? 'text-gray-900' : 'text-gray-400'
                              }`}
                            >
                              {st.label}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Если прикреплена ссылка на Яндекс Такси — показываем яркий баннер отслеживания! */}
                    {hasTaxiLink && (
                      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-950 via-indigo-900 to-purple-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">🚕</span>
                          <div>
                            <div className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                              <span>Курьер Яндекс Доставки привязан к заказу</span>
                            </div>
                            <div className="text-xs text-purple-100 mt-0.5 truncate max-w-md">
                              {order.tracking_url || 'https://taxi.yandex.kz'}
                            </div>
                          </div>
                        </div>

                        <a
                          href={order.tracking_url || 'https://taxi.yandex.kz'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shrink-0 shadow-sm transition-all active:scale-95"
                        >
                          <span>Открыть карту такси</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}

                    {/* Миниатюры товаров заказа и кнопки */}
                    <div className="pt-2 border-t border-gray-200/70 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                        {order.items?.slice(0, 5).map((it) => {
                          const img = getProductImageUrl(
                            it.product.sku,
                            it.product.name,
                            undefined,
                            it.product.image
                          );
                          return (
                            <div
                              key={it.id}
                              className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-xl border border-gray-200 shrink-0"
                              title={it.product.name}
                            >
                              <div className="relative w-7 h-7 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                                <Image
                                  src={img}
                                  alt={it.product.name}
                                  fill
                                  unoptimized
                                  sizes="28px"
                                  className="object-cover"
                                />
                              </div>
                              <span className="text-[11px] font-semibold text-gray-800 max-w-[110px] truncate">
                                {it.product.name}
                              </span>
                              <span className="text-[10px] font-bold text-brand">
                                {it.quantity} {it.product.is_weight ? 'кг' : 'шт'}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-2 ml-auto">
                        <button
                          type="button"
                          onClick={() => handleRepeatOrder(order)}
                          disabled={repeatingId === order.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-700 transition-colors cursor-pointer"
                        >
                          <RotateCcw className={`w-3.5 h-3.5 ${repeatingId === order.id ? 'animate-spin' : ''}`} />
                          <span>Повторить</span>
                        </button>

                        <Link
                          href="/profile/orders"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand/10 hover:bg-brand/20 text-brand text-xs font-bold transition-colors"
                        >
                          <span>Подробнее</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. Меню навигации (Grid из 4 плиток) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* 1. Мои заказы и доставка */}
          <Link
            href="/profile/orders"
            className="group bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-premium hover:shadow-cardHover transition-all flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-13 h-13 rounded-2xl bg-red-50 text-brand flex items-center justify-center transition-transform group-hover:scale-110 shadow-xs">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-textMain group-hover:text-brand transition-colors">
                    Мои заказы и доставка
                  </h3>
                  {orders.length > 0 && (
                    <span className="text-xs font-black px-2 py-0.5 rounded-full bg-red-50 text-brand">
                      {orders.length}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-textMuted mt-0.5">
                  Отслеживание курьера Яндекс Go, чеки и повтор покупок
                </p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-brand group-hover:bg-red-50 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>

          {/* 2. Избранное */}
          <Link
            href="/profile/favorites"
            className="group bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-premium hover:shadow-cardHover transition-all flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-13 h-13 rounded-2xl bg-red-50 text-brand flex items-center justify-center transition-transform group-hover:scale-110 shadow-xs">
                <Heart className="w-6 h-6 fill-brand text-brand" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-textMain group-hover:text-brand transition-colors">
                  Избранные товары
                </h3>
                <p className="text-xs sm:text-sm text-textMuted mt-0.5">
                  Сохраненные и любимые продукты супермаркета
                </p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-brand group-hover:bg-red-50 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>

          {/* 3. Мои скидки / Промокоды */}
          <div
            onClick={() => setIsPromoModalOpen(true)}
            className="group bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-premium hover:shadow-cardHover transition-all flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-13 h-13 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center transition-transform group-hover:scale-110 shadow-xs">
                <Percent className="w-6 h-6 font-bold" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-textMain group-hover:text-brand transition-colors">
                    Мои скидки и промокоды
                  </h3>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                    ASIYA10 (-10%)
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-textMuted mt-0.5">
                  Персональные купоны и промокоды на скидку
                </p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-brand group-hover:bg-red-50 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          {/* 4. Настройки профиля */}
          <Link
            href="/profile/settings"
            className="group bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-premium hover:shadow-cardHover transition-all flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-13 h-13 rounded-2xl bg-gray-100 text-gray-700 flex items-center justify-center transition-transform group-hover:scale-110 shadow-xs">
                <Settings className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-textMain group-hover:text-brand transition-colors">
                  Настройки и адрес доставки
                </h3>
                <p className="text-xs sm:text-sm text-textMuted mt-0.5">
                  Имя, телефон, домашний адрес в Костанае и пароль
                </p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-brand group-hover:bg-red-50 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>
        </div>

        {/* 4. Информационный блок поддержки и даркстора */}
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-textMain">
                Центр онлайн-сборки: Супермаркет «Азия» — ЖК «Жана Кала»
              </div>
              <div className="text-xs text-textMuted">
                г. Костанай, пр. Абая, 111 • Ежедневно 08:00 – 23:00 • Бесплатная доставка от 5 000 ₸
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="tel:+77142541280"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-800 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-brand" />
              <span>+7 (7142) 54-12-80</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-brand font-bold transition-colors cursor-pointer py-2 px-3 rounded-xl hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" />
              <span>Выйти</span>
            </button>
          </div>
        </div>
      </div>

      {/* Модальное окно "Как потратить бонусы?" */}
      {isBonusModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setIsBonusModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-14 h-14 bg-red-50 text-brand rounded-2xl flex items-center justify-center mb-4">
              <Coins className="w-7 h-7" />
            </div>

            <h3 className="text-xl font-bold text-textMain mb-2">
              Программа «Азия Бонус»
            </h3>
            <p className="text-textMuted text-sm leading-relaxed mb-6">
              Совершайте покупки в интернет-магазине или филиалах супермаркета «Азия» в Костанае и копите выгоду с каждым заказом!
            </p>

            <div className="space-y-4 mb-6">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-gray-50 border border-gray-100">
                <span className="w-7 h-7 rounded-xl bg-brand text-white flex items-center justify-center text-xs font-black flex-shrink-0">
                  1
                </span>
                <div className="text-xs sm:text-sm text-textMain">
                  <span className="font-bold">1 бонус = 1 ₸</span>. Бонусы не сгорают при регулярных покупках.
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-gray-50 border border-gray-100">
                <span className="w-7 h-7 rounded-xl bg-brand text-white flex items-center justify-center text-xs font-black flex-shrink-0">
                  2
                </span>
                <div className="text-xs sm:text-sm text-textMain">
                  <span className="font-bold">2% кешбэк</span> начисляется на каждый доставленный заказ автоматически.
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-gray-50 border border-gray-100">
                <span className="w-7 h-7 rounded-xl bg-brand text-white flex items-center justify-center text-xs font-black flex-shrink-0">
                  3
                </span>
                <div className="text-xs sm:text-sm text-textMain">
                  <span className="font-bold">Оплата бонусами</span>: списывайте бонусы в корзине при оформлении заказа до 100% от суммы.
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsBonusModalOpen(false)}
              className="w-full bg-brand hover:bg-brandHover text-white font-bold py-3.5 rounded-2xl shadow-md shadow-brand/20 transition-all cursor-pointer"
            >
              Понятно, спасибо!
            </button>
          </div>
        </div>
      )}

      {/* Модальное окно "Мои скидки и промокоды" */}
      {isPromoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setIsPromoModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-4">
              <Percent className="w-7 h-7" />
            </div>

            <h3 className="text-xl font-bold text-textMain mb-2">
              Ваши промокоды на скидку
            </h3>
            <p className="text-textMuted text-sm leading-relaxed mb-6">
              Скопируйте промокод и примените его в корзине при оформлении заказа:
            </p>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Скидка 10% на весь заказ
                </span>
                <span className="text-[10px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full font-bold">
                  Активен
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 bg-white rounded-xl p-2.5 border border-amber-200">
                <span className="font-mono text-base font-black tracking-wider text-textMain">
                  ASIYA10
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyPromo('ASIYA10')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-bold hover:bg-brandHover transition-colors cursor-pointer"
                >
                  {copiedPromo ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Скопировано</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Скопировать</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsPromoModalOpen(false);
                router.push('/catalog');
              }}
              className="w-full bg-buy hover:bg-buyHover text-white font-bold py-3.5 rounded-2xl shadow-md transition-all cursor-pointer"
            >
              Перейти к покупкам
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
