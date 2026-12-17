'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import useStore from '@/store/useStore';
import api from '@/lib/api';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import EmptyState from '@/components/ui/EmptyState';
import {
  ShoppingBag,
  ChevronDown,
  RotateCcw,
  CheckCircle2,
  Clock,
  Package,
  Truck,
  XCircle,
  Coins,
  MapPin,
  ArrowRight,
  Store as StoreIcon,
  Check,
  Search,
  ExternalLink,
  ArrowUpRight,
} from 'lucide-react';
import { getProductImageUrl } from '@/lib/productImages';

interface OrderItemData {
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

interface OrderData {
  id: number;
  store_name?: string;
  store_address?: string;
  total_amount: string | number;
  applied_bonuses?: string | number;
  accrued_bonuses?: string | number;
  client_name: string;
  client_phone: string;
  delivery_address: string;
  status: string;
  status_display: string;
  tracking_url?: string;
  items: OrderItemData[];
  created_at: string;
}

export default function ProfileOrdersPage() {
  const { user, addToCart, setIsCartOpen, setIsAuthOpen } = useStore();

  const [orders, setOrders] = useState<OrderData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);
  const [repeatingOrderId, setRepeatingOrderId] = useState<number | null>(null);
  const [repeatSuccessMessage, setRepeatSuccessMessage] = useState<string | null>(null);

  // Поиск / отслеживание заказа по номеру
  const [trackInput, setTrackInput] = useState<string>('');
  const [isSearchingTrack, setIsSearchingTrack] = useState<boolean>(false);
  const [trackError, setTrackError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    api.get('/orders/')
      .then((res) => {
        if (!isMounted) return;
        if (Array.isArray(res.data?.results)) {
          setOrders(res.data.results);
        } else if (Array.isArray(res.data)) {
          setOrders(res.data);
        }
      })
      .catch((err) => {
        console.error('Ошибка загрузки заказов:', err);
        setOrders([]);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Поиск и отслеживание по номеру заказа
  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = trackInput.replace(/\D/g, '');
    if (!cleanId) {
      setTrackError('Введите номер заказа (например: #1024)');
      return;
    }

    setTrackError(null);
    const existing = orders.find((o) => o.id === Number(cleanId));
    if (existing) {
      setExpandedOrderId(existing.id);
      setTimeout(() => {
        const el = document.getElementById(`order-card-${existing.id}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }

    setIsSearchingTrack(true);
    try {
      const res = await api.get(`/orders/?track_id=${cleanId}`);
      let foundList: OrderData[] = [];
      if (Array.isArray(res.data)) foundList = res.data;
      else if (Array.isArray(res.data?.results)) foundList = res.data.results;

      if (foundList.length > 0) {
        const found = foundList[0];
        setOrders((prev) => [found, ...prev.filter((o) => o.id !== found.id)]);
        setExpandedOrderId(found.id);
        setTimeout(() => {
          const el = document.getElementById(`order-card-${found.id}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      } else {
        setTrackError(`Заказ #${cleanId} не найден в базе данных.`);
      }
    } catch (err: unknown) {
      console.error('Ошибка поиска заказа:', err);
      setTrackError(`Заказ #${cleanId} не найден или недоступен.`);
    } finally {
      setIsSearchingTrack(false);
    }
  };

  const toggleAccordion = (orderId: number) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  // Повторить заказ (добавить все товары в корзину)
  const handleRepeatOrder = async (order: OrderData) => {
    setRepeatingOrderId(order.id);
    try {
      for (const item of order.items) {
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
      setRepeatSuccessMessage(`Товары из заказа #${order.id} добавлены в корзину!`);
      setTimeout(() => {
        setRepeatSuccessMessage(null);
        setIsCartOpen(true);
      }, 800);
    } catch (err) {
      console.error('Ошибка повтора заказа:', err);
    } finally {
      setRepeatingOrderId(null);
    }
  };

  const getStatusBadge = (status: string, statusDisplay: string) => {
    switch (status) {
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{statusDisplay || 'Выдан'}</span>
          </span>
        );
      case 'delivering':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <Truck className="w-3.5 h-3.5" />
            <span>{statusDisplay || 'В пути (Яндекс Доставка)'}</span>
          </span>
        );
      case 'assembling':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
            <Package className="w-3.5 h-3.5" />
            <span>{statusDisplay || 'Собирается'}</span>
          </span>
        );
      case 'accepted':
      case 'paid':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
            <Clock className="w-3.5 h-3.5" />
            <span>{statusDisplay || 'Оплачен'}</span>
          </span>
        );
      case 'canceled':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
            <XCircle className="w-3.5 h-3.5" />
            <span>{statusDisplay || 'Отменен'}</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700">
            <Clock className="w-3.5 h-3.5" />
            <span>{statusDisplay || 'Новый'}</span>
          </span>
        );
    }
  };

  const formatDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoStr;
    }
  };

  // Неавторизованный пользователь
  if (!user) {
    return (
      <main className="min-h-screen bg-background pb-20 pt-6">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center">
          <Breadcrumbs
            items={[
              { label: 'Личный кабинет', href: '/profile' },
              { label: 'История заказов' },
            ]}
            className="mb-6"
          />
          <div className="bg-surface rounded-2xl p-4 sm:p-6 shadow-premium border border-gray-100">
            <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-textMain mb-2">История покупок</h1>
            <p className="text-textMuted text-sm mb-6">
              Войдите в личный кабинет, чтобы просматривать детали и повторять прошлые заказы.
            </p>
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="w-full bg-brand hover:bg-brandHover text-white font-bold py-3.5 rounded-xl shadow-md transition-all cursor-pointer"
            >
              Войти по номеру телефона
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background pb-24 sm:pb-16 pt-4 sm:pt-6">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Хлебные крошки */}
        <Breadcrumbs
          items={[
            { label: 'Личный кабинет', href: '/profile' },
            { label: 'История заказов' },
          ]}
        />

        {/* Заголовок страницы */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-textMain tracking-tight">
              История заказов
            </h1>
            <p className="text-sm text-textMuted mt-1">
              Все ваши чеки и история покупок в сети супермаркетов «Азия»
            </p>
          </div>

          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:text-brandHover transition-colors"
          >
            <span>В каталог товаров</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Блок поиска и отслеживания заказа по номеру */}
        <div className="bg-surface rounded-2xl border border-gray-100 shadow-premium p-4 sm:p-5">
          <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={trackInput}
                onChange={(e) => {
                  setTrackInput(e.target.value);
                  if (trackError) setTrackError(null);
                }}
                placeholder="Отследить заказ: введите #номер (например #1024)..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm text-textMain placeholder:text-gray-400 focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={isSearchingTrack}
              className="px-6 py-3 rounded-xl bg-brand hover:bg-brandHover text-white font-bold text-sm shadow-md shadow-brand/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSearchingTrack ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Truck className="w-4 h-4" />
                  <span>Отследить доставку</span>
                </>
              )}
            </button>
          </form>

          {trackError && (
            <div className="mt-3 text-xs text-red-600 font-semibold flex items-center gap-1.5">
              <span>⚠️</span>
              <span>{trackError}</span>
            </div>
          )}
        </div>

        {/* Сообщение об успешном повторе */}
        {repeatSuccessMessage && (
          <div className="p-4 rounded-2xl bg-green-50 border border-green-200 text-green-800 text-sm font-semibold flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 text-green-600" />
            <span>{repeatSuccessMessage}</span>
          </div>
        )}

        {/* Список заказов в виде аккордеонов (UI-скелетоны повторяют структуру заказа) */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-surface rounded-2xl border border-gray-100 shadow-premium p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pulse select-none"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gray-200/70 flex-shrink-0" />
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="h-5 w-28 bg-gray-200/80 rounded-md" />
                      <div className="h-5 w-20 bg-gray-100 rounded-full" />
                    </div>
                    <div className="h-3.5 w-44 bg-gray-100 rounded-md" />
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-6 pt-2 sm:pt-0 border-t sm:border-0 border-gray-50">
                  <div className="space-y-1 sm:text-right">
                    <div className="h-6 w-24 bg-gray-200/80 rounded-md" />
                    <div className="h-3 w-16 bg-gray-100 rounded-md" />
                  </div>
                  <div className="w-8 h-8 rounded-full bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            type="orders"
            title="Вы еще ничего не заказывали"
            description="Заказывайте свежие овощи, фрукты, мясо и выпечку с быстрой доставкой за 45 минут по Костанаю."
            actionText="Перейти в каталог"
            actionHref="/catalog"
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isExpanded = expandedOrderId === order.id;
              const totalAmountNum = parseFloat(String(order.total_amount || 0));
              const appliedBonusesNum = parseFloat(String(order.applied_bonuses || 0));
              const accruedBonusesNum = parseFloat(String(order.accrued_bonuses || 0));

              return (
                <div
                  key={order.id}
                  id={`order-card-${order.id}`}
                  className="bg-surface rounded-2xl border border-gray-100 shadow-premium overflow-hidden transition-all duration-200"
                >
                  {/* Свернутый вид (Header аккордеона) */}
                  <div
                    onClick={() => toggleAccordion(order.id)}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-gray-50/60 transition-colors select-none"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-red-50 text-brand flex items-center justify-center font-black text-sm flex-shrink-0">
                        #{order.id}
                      </div>

                      <div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-bold text-textMain text-base sm:text-lg">
                            Заказ #{order.id}
                          </span>
                          {getStatusBadge(order.status, order.status_display)}
                        </div>
                        <div className="text-xs text-textMuted mt-1">
                          {formatDate(order.created_at)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5">
                      <div className="text-right">
                        <div className="text-xs text-textMuted font-medium">Сумма заказа</div>
                        <div className="text-lg sm:text-xl font-black text-textMain tracking-tight">
                          {totalAmountNum.toLocaleString('ru-RU')} ₸
                        </div>
                      </div>

                      <div
                        className={`w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 transition-transform duration-300 ${
                          isExpanded ? 'rotate-180 bg-red-50 text-brand' : ''
                        }`}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  {/* Развернутый вид (детали заказа) */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 p-5 sm:p-6 bg-gray-50/40 space-y-6 animate-in fade-in duration-200">
                      {/* Блок Яндекс Доставки: Десктопная панель + Мобильное WhatsApp превью */}
                      {(order.status === 'delivering' || order.tracking_url) && (
                        <div className="space-y-3">
                          {/* ДЕСКТОП: Интерактивный премиум-баннер */}
                          <div className="hidden sm:flex items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-purple-950 via-indigo-900 to-purple-900 text-white shadow-xl relative overflow-hidden border border-purple-800/40">
                            <div className="space-y-1.5 relative z-10">
                              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-black">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                                <span>ЗАКАЗ В ПУТИ • ЯНДЕКС ДОСТАВКА</span>
                              </div>
                              <h4 className="text-lg font-black text-white tracking-tight">
                                Курьер везет ваш заказ прямо сейчас!
                              </h4>
                              <p className="text-xs text-purple-200">
                                Адрес доставки:{' '}
                                <span className="text-white font-semibold">
                                  {order.delivery_address || 'г. Костанай'}
                                </span>
                              </p>
                            </div>

                            <a
                              href={order.tracking_url || 'https://taxi.yandex.kz'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl shadow-amber-400/25 active:scale-95 transition-all flex items-center gap-2 shrink-0 cursor-pointer"
                            >
                              <span>Отследить курьера на карте</span>
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </div>

                          {/* МОБИЛЬНАЯ ВЕРСИЯ: ПРЕВЬЮ-КАРТОЧКА КАК В WHATSAPP */}
                          <div className="block sm:hidden">
                            <div className="text-[11px] font-black text-emerald-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                              <span>Отслеживание доставки (Ссылка из WhatsApp)</span>
                            </div>

                            <a
                              href={order.tracking_url || 'https://taxi.yandex.kz'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block rounded-2xl border-l-[5px] border-l-emerald-500 bg-[#efeae2]/50 border border-gray-200/90 overflow-hidden shadow-sm active:scale-[0.99] transition-all"
                            >
                              {/* Картинка-превью как в WhatsApp */}
                              <div className="relative w-full h-36 bg-slate-900 overflow-hidden">
                                <Image
                                  src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&auto=format&fit=crop&q=80"
                                  alt="Яндекс Доставка — Маршрут курьера"
                                  fill
                                  unoptimized
                                  sizes="100vw"
                                  className="object-cover opacity-85"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                                {/* Бейдж Яндекс Go */}
                                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-md">
                                  <span>🚕 Яндекс Go</span>
                                  <span className="text-black/40">•</span>
                                  <span>Доставка</span>
                                </div>

                                <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-white">
                                  <span className="text-xs font-black drop-shadow-md">
                                    Курьер везет заказ #{order.id}
                                  </span>
                                  <span className="text-[10px] bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-full font-mono font-bold">
                                    Онлайн карта
                                  </span>
                                </div>
                              </div>

                              {/* Текстовая подложка превью ссылки WhatsApp */}
                              <div className="p-3 bg-white space-y-1">
                                <div className="text-xs font-black text-gray-900 flex items-center justify-between">
                                  <span>Яндекс Доставка — Заказ #{order.id}</span>
                                  <ArrowUpRight className="w-4 h-4 text-emerald-600 shrink-0 ml-1" />
                                </div>
                                <div className="text-[11px] text-gray-600 line-clamp-2 leading-relaxed">
                                  Курьер из супермаркета «Азия» в пути по адресу: {order.delivery_address || 'г. Костанай'}. Нажмите для просмотра движения такси на карте.
                                </div>
                                <div className="pt-1 text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                                  <span>taxi.yandex.kz</span>
                                  <span>•</span>
                                  <span className="underline">Открыть отслеживание</span>
                                </div>
                              </div>
                            </a>
                          </div>
                        </div>
                      )}

                      {/* Информация о доставке и филиале */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                        <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-surface border border-gray-100">
                          <MapPin className="w-4 h-4 text-brand flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-textMain block">Адрес доставки:</span>
                            <span className="text-textMuted">{order.delivery_address || 'г. Костанай'}</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-surface border border-gray-100">
                          <StoreIcon className="w-4 h-4 text-brand flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-textMain block">Филиал сборки:</span>
                            <span className="text-textMuted">{order.store_name || 'Супермаркет «Азия»'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Список товаров в заказе */}
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-textMuted mb-3">
                          Товары в заказе ({order.items.length})
                        </h4>
                        <div className="space-y-2">
                          {order.items.map((item) => {
                            const unit = item.product.is_weight ? 'кг' : 'шт';
                            const imgUrl = getProductImageUrl(
                              item.product.sku,
                              item.product.name,
                              undefined,
                              item.product.image
                            );
                            const itemTotal = parseFloat(String(item.total_price || 0));

                            return (
                              <div
                                key={item.id}
                                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-surface border border-gray-100"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="relative w-12 h-12 rounded-xl bg-gray-50 p-1 flex-shrink-0 flex items-center justify-center overflow-hidden">
                                    <Image
                                      src={imgUrl}
                                      alt={item.product.name}
                                      fill
                                      unoptimized
                                      sizes="48px"
                                      loading="lazy"
                                      className="object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="font-medium text-textMain text-sm truncate">
                                      {item.product.name}
                                    </div>
                                    <div className="text-xs text-textMuted mt-0.5">
                                      {item.quantity} {unit} × {parseFloat(String(item.price_at_moment))} ₸
                                    </div>
                                  </div>
                                </div>

                                <div className="font-bold text-textMain text-sm sm:text-base flex-shrink-0">
                                  {itemTotal.toLocaleString('ru-RU')} ₸
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Бонусный блок: сколько начислено / списано */}
                      <div className="p-4 rounded-2xl bg-surface border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
                        <div className="flex items-center gap-2">
                          <Coins className="w-4 h-4 text-yellow-500" />
                          <span className="font-semibold text-textMain">Программа лояльности:</span>
                        </div>

                        <div className="flex items-center gap-4 flex-wrap">
                          {appliedBonusesNum > 0 && (
                            <div className="text-red-600 font-semibold">
                              Списано бонусов:{' '}
                              <span className="font-bold">-{appliedBonusesNum} ₸</span>
                            </div>
                          )}
                          <div className="text-green-700 font-semibold">
                            Начислено за заказ (2%):{' '}
                            <span className="font-bold">+{accruedBonusesNum || Math.round(totalAmountNum * 0.02)} ₸</span>
                          </div>
                        </div>
                      </div>

                      {/* Кнопка "Повторить заказ" */}
                      <div className="flex justify-end pt-2">
                        <button
                          type="button"
                          onClick={() => handleRepeatOrder(order)}
                          disabled={repeatingOrderId === order.id}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand hover:bg-brandHover text-white font-bold text-sm shadow-md shadow-brand/20 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
                        >
                          <RotateCcw className={`w-4 h-4 ${repeatingOrderId === order.id ? 'animate-spin' : ''}`} />
                          <span>Повторить заказ</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
