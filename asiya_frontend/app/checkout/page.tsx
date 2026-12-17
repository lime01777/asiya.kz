'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'react-hot-toast';
import { Bug } from 'lucide-react';
import { useForm, Controller, FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '@/lib/api';
import useStore, { formatPrice, roundMoney } from '@/store/useStore';
import { trackPurchase } from '@/lib/analytics';
import {
  checkoutFormSchema,
  CheckoutFormData,
  formatKazakhstanPhone,
  cleanKazakhstanPhone,
} from '@/lib/phoneMask';
import {
  CheckCircleIcon,
  ShoppingBagIcon,
  ArrowLeftIcon,
  ShieldCheckIcon,
  TagIcon,
} from '@heroicons/react/24/outline';
import { getProductImageUrl } from '@/lib/productImages';
import EmptyState from '@/components/ui/EmptyState';

interface QrPaymentData {
  order_id: number;
  total_amount: string | number;
  currency: string;
  status: string;
  status_display: string;
  qr_text: string;
  qr_code_base64: string;
  qr_code_data_uri: string;
}

export default function CheckoutPage() {
  const {
    cart,
    selectedStore,
    clearCart,
    user,
    promoCode,
    discountAmount,
    applyPromo,
    removePromo,
  } = useStore();

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isAutofilled, setIsAutofilled] = useState<boolean>(Boolean(user?.name || user?.phone));

  // Инициализация React Hook Form с валидацией через Zod
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      clientName: user?.name || '',
      clientPhone: user?.phone ? formatKazakhstanPhone(user.phone) : '',
      deliveryAddress: user?.address || '',
    },
    mode: 'onTouched',
  });

  // Промокод
  const [promoInput, setPromoInput] = useState<string>('');
  const [isApplyingPromo, setIsApplyingPromo] = useState<boolean>(false);
  const [promoError, setPromoError] = useState<string | null>(null);

  const rawSubtotal = cart.reduce((sum, item) => sum + (Number(item.total_price) || 0), 0);
  const subtotal = roundMoney(rawSubtotal);
  const effectiveDiscount = promoCode ? Math.min(subtotal, roundMoney(discountAmount)) : 0;
  const grandTotal = roundMoney(Math.max(0, subtotal - effectiveDiscount));

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setIsApplyingPromo(true);
    setPromoError(null);
    const res = await applyPromo(promoInput.trim());
    setIsApplyingPromo(false);
    if (!res.success) {
      setPromoError(res.error || 'Неверный промокод');
      toast.error(res.error || 'Неверный промокод');
    } else {
      setPromoInput('');
      toast.success('Промокод успешно применен!');
    }
  };

  // Автозаполнение данных из профиля авторизованного пользователя
  useEffect(() => {
    // 1. Заполнение из текущего состояния пользователя
    if (user) {
      if (user.name) setValue('clientName', user.name, { shouldValidate: true });
      if (user.phone) setValue('clientPhone', formatKazakhstanPhone(user.phone), { shouldValidate: true });
      if (user.address) setValue('deliveryAddress', user.address, { shouldValidate: true });
      if (user.name || user.phone) setIsAutofilled(true);
    }

    // 2. Дополнительный запрос к профилю на бэкенде при наличии токена
    const token = typeof window !== 'undefined' ? localStorage.getItem('asiya_access_token') : null;
    if (token) {
      api.get('/users/profile/')
        .then((res) => {
          if (res.data) {
            const pName = res.data.name || res.data.first_name || '';
            const pPhone = res.data.phone_number || res.data.phone || '';
            const pAddress = res.data.address || '';
            if (pName) setValue('clientName', pName, { shouldValidate: true });
            if (pPhone) setValue('clientPhone', formatKazakhstanPhone(pPhone), { shouldValidate: true });
            if (pAddress) setValue('deliveryAddress', pAddress, { shouldValidate: true });
            if (pName || pPhone) setIsAutofilled(true);
          }
        })
        .catch(() => {});
    }
  }, [user, setValue]);

  // Состояние после создания заказа (QR-оплата)
  const [orderCreated, setOrderCreated] = useState<boolean>(false);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [qrBase64, setQrBase64] = useState<string | null>(null);
  const [isQrLoading, setIsQrLoading] = useState<boolean>(false);
  const [orderTotal, setOrderTotal] = useState<number | string>(0);
  const [orderStatus, setOrderStatus] = useState<string>('awaiting_payment');
  const [orderStatusDisplay, setOrderStatusDisplay] = useState<string>('Ожидает оплаты');
  const [isSimulatingPayment, setIsSimulatingPayment] = useState<boolean>(false);
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState<string | null>(null);
  const [orderedItems, setOrderedItems] = useState<typeof cart>([]);
  const isPurchaseTrackedRef = useRef<boolean>(false);

  // Ecommerce purchase tracking upon payment success
  useEffect(() => {
    if (orderStatus === 'paid' && orderId && !isPurchaseTrackedRef.current) {
      isPurchaseTrackedRef.current = true;
      trackPurchase({
        order_id: orderId,
        total_amount: orderTotal || grandTotal,
        items: orderedItems.length > 0 ? orderedItems : cart,
      });
    }
  }, [orderStatus, orderId, orderTotal, grandTotal, orderedItems, cart]);

  // Гарантированная очистка состояния корзины в Zustand store при отображении экрана созданного заказа
  useEffect(() => {
    if (orderCreated && cart.length > 0) {
      clearCart();
    }
  }, [orderCreated, cart.length, clearCart]);

  // Логика кнопки «Оформить заказ» (с блокировкой от двойного нажатия)
  const onCheckoutSubmit = async (data: CheckoutFormData) => {
    if (isSubmitting) return;

    if (cart.length === 0) {
      setErrorMessage('Ваша корзина пуста. Невозможно оформить заказ.');
      toast.error('Ваша корзина пуста');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      // 1. Отправляем POST запрос на /api/orders/checkout/ с валидными данными формы
      const checkoutPayload = {
        client_name: data.clientName.trim(),
        client_phone: cleanKazakhstanPhone(data.clientPhone),
        delivery_address: data.deliveryAddress.trim(),
        store_id: selectedStore,
        items: cart.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
        })),
      };

      // Сохраняем снимок товаров перед очисткой корзины для аналитики
      const itemsSnapshot = [...cart];
      setOrderedItems(itemsSnapshot);

      const res = await api.post('/orders/checkout/', checkoutPayload);
      const createdOrderId = res.data.order_id;
      setOrderId(createdOrderId);
      setOrderTotal(res.data.total_amount || grandTotal);

      // 2. После получения order_id очищаем корзину
      clearCart();
      toast.success(`Заказ #${createdOrderId} успешно создан!`);

      // 3. Делаем GET запрос на /api/orders/{order_id}/pay-qr/ для генерации QR-кода
      setIsQrLoading(true);
      setOrderCreated(true);

      const qrRes = await api.get<QrPaymentData>(`/orders/${createdOrderId}/pay-qr/`);
      setQrBase64(qrRes.data.qr_code_base64);
      setOrderStatus(qrRes.data.status);
      setOrderStatusDisplay(qrRes.data.status_display);
    } catch (err: unknown) {
      console.error('Ошибка оформления заказа:', err);
      let msg = 'Ошибка оформления, попробуйте еще раз';
      if (typeof err === 'object' && err !== null && 'response' in err) {
        const errorData = (err as { response?: { data?: { error?: string; detail?: string; details?: string[] } } }).response?.data;
        if (errorData?.details && Array.isArray(errorData.details)) {
          msg = errorData.details.join(' ');
        } else if (errorData?.error) {
          msg = errorData.error;
        } else if (errorData?.detail) {
          msg = errorData.detail;
        }
      }
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
      setIsQrLoading(false);
    }
  };

  const onFormError = (formErrors: FieldErrors<CheckoutFormData>) => {
    console.warn('Ошибки валидации чекаута:', formErrors);
    if (formErrors.clientName) {
      toast.error(formErrors.clientName.message || 'Укажите ваше имя');
      const el = document.getElementById('clientName');
      if (el) el.focus();
    } else if (formErrors.clientPhone) {
      toast.error(formErrors.clientPhone.message || 'Введите полный номер телефона (+7 7XX XXX-XX-XX)');
      const el = document.getElementById('clientPhone');
      if (el) el.focus();
    } else if (formErrors.deliveryAddress) {
      toast.error(formErrors.deliveryAddress.message || 'Укажите адрес доставки в Костанае');
      const el = document.getElementById('deliveryAddress');
      if (el) el.focus();
    } else {
      toast.error('Пожалуйста, заполните обязательные поля');
    }
  };

  const handleMockSuccess = async () => {
    if (!orderId || isSimulatingPayment) return;

    try {
      setIsSimulatingPayment(true);
      const res = await api.post(`/orders/${orderId}/mock-success/`);
      setOrderStatus('paid');
      setOrderStatusDisplay(res.data.status_display || 'Оплачен');
      setPaymentSuccessMsg(res.data.message || 'Оплата успешно подтверждена!');

      if (!isPurchaseTrackedRef.current) {
        isPurchaseTrackedRef.current = true;
        trackPurchase({
          order_id: orderId,
          total_amount: orderTotal || grandTotal,
          items: orderedItems.length > 0 ? orderedItems : cart,
        });
      }
    } catch (err) {
      console.error('Ошибка подтверждения оплаты:', err);
      alert('Ошибка при подтверждении оплаты.');
    } finally {
      setIsSimulatingPayment(false);
    }
  };

  // =========================================================================
  // Экран после создания заказа: "Заказ #{order_id} создан!" и QR-код оплаты
  // =========================================================================
  if (orderCreated && orderId) {
    return (
      <div className="max-w-2xl mx-auto py-8 sm:py-12 animate-in fade-in zoom-in-95 duration-500 ease-out">
        <div className="bg-surface rounded-3xl shadow-premium border border-gray-100 overflow-hidden text-center p-6 sm:p-10 space-y-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 text-3xl shadow-sm">
            {orderStatus === 'paid' ? '🎉' : '📱'}
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              Заказ #{orderId} создан!
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Сеть супермаркетов «Азия» в г. Костанай
            </p>
          </div>

          {/* Статус заказа */}
          <div>
            <span
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                orderStatus === 'paid'
                  ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                  : 'bg-amber-100 text-amber-800 ring-1 ring-amber-300 animate-pulse'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  orderStatus === 'paid' ? 'bg-emerald-600' : 'bg-amber-600'
                }`}
              />
              {orderStatusDisplay}
            </span>
          </div>

          {/* Сумма заказа */}
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 max-w-sm mx-auto">
            <div className="text-xs text-gray-500 uppercase tracking-wider font-semibold">
              Сумма к оплате
            </div>
            <div className="text-3xl font-black text-gray-900 mt-1">
              {formatPrice(orderTotal)} ₸
            </div>
          </div>

          {/* Вывод изображения QR-кода оплаты */}
          {orderStatus !== 'paid' ? (
            <div className="flex flex-col items-center space-y-4 pt-2">
              {isQrLoading ? (
                <div className="w-60 h-60 bg-gray-100 rounded-2xl flex flex-col items-center justify-center animate-pulse gap-3 border border-gray-200">
                  <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs text-gray-500 font-medium">Генерация QR-кода оплаты...</span>
                </div>
              ) : qrBase64 ? (
                <div className="p-4 bg-white rounded-2xl border-2 border-emerald-500/30 shadow-xl shadow-emerald-500/10">
                  <Image
                    src={"data:image/png;base64," + qrBase64}
                    alt={`QR-код оплаты заказа #${orderId}`}
                    width={224}
                    height={224}
                    unoptimized
                    className="w-56 h-56 object-contain rounded-lg"
                  />
                  <div className="mt-2 text-xs font-bold text-gray-600 flex items-center justify-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    <span>Kaspi QR / Halyk QR</span>
                  </div>
                </div>
              ) : null}

              <p className="text-xs text-gray-500 max-w-sm">
                Отсканируйте QR-код в мобильном приложении Kaspi.kz или Halyk для завершения оплаты.
              </p>

              {/* Техническая кнопка-заглушка симуляции оплаты (Sandbox / Test Mode) */}
              <div className="w-full max-w-md pt-3 mx-auto space-y-2.5">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-1.5">
                  <div className="flex items-center gap-1.5 text-slate-800 text-xs font-bold font-mono">
                    <Bug className="w-4 h-4 text-slate-500 flex-shrink-0" />
                    <span>ТЕСТОВЫЙ РЕЖИМ (SANDBOX)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Для демонстрации заказчику: реальный банковский шлюз (Kaspi Pay / Halyk) отправляет вебхук об оплате автоматически. Кнопка ниже эмулирует успешный ответ банка.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleMockSuccess}
                  disabled={isSimulatingPayment}
                  className="w-full py-3 px-4 rounded-xl font-mono text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-95 border border-slate-300 shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 select-none duration-100"
                >
                  {isSimulatingPayment ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-slate-600 border-t-transparent rounded-full animate-spin flex-shrink-0" />
                      <span>[TEST API] Симуляция ответа банка...</span>
                    </>
                  ) : (
                    <>
                      <Bug className="w-4 h-4 text-slate-500" />
                      <span>Симулировать успешную оплату (Kaspi Webhook)</span>
                    </>
                  )}
                </button>
                <div className="text-[10px] text-slate-400 font-mono text-center">
                  POST /api/orders/{orderId}/mock-success/
                </div>
              </div>
            </div>
          ) : (
            /* Экран успешной оплаты */
            <div className="space-y-6 pt-2">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm max-w-md mx-auto space-y-1">
                <div className="font-bold flex items-center justify-center gap-1.5 text-emerald-800">
                  <CheckCircleIcon className="w-5 h-5 text-emerald-600" />
                  <span>{paymentSuccessMsg || 'Оплата подтверждена!'}</span>
                </div>
                <p className="text-xs text-emerald-700">
                  Заказ передан в супермаркет «Азия» на комплектацию. Курьер доставит продукты по указанному адресу.
                </p>
              </div>

              <div>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white bg-brand hover:bg-brandHover transition-colors shadow-md shadow-brand/20"
                >
                  <span>Вернуться в каталог</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Если корзина пуста и заказ еще не оформлен
  if (cart.length === 0 && !orderCreated) {
    return (
      <div className="py-12 max-w-lg mx-auto text-center space-y-4">
        <EmptyState
          type="cart"
          title="Ваша корзина пуста"
          description="Добавьте продукты из каталога перед оформлением заказа."
          actionText="Перейти в каталог товаров"
          actionHref="/catalog"
        />
      </div>
    );
  }

  // =========================================================================
  // Экран оформления: 2 колонки (Форма слева + Итоговая корзина справа)
  // =========================================================================
  return (
    <div className="py-6 space-y-6">
      {/* Навигация назад */}
      <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500">
        <Link href="/" className="hover:text-brand transition-colors flex items-center gap-1">
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          <span>Каталог</span>
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">Оформление заказа</span>
      </div>

      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          Оформление заказа
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Заполните данные для экспресс-доставки продуктов по Костанаю
        </p>
      </div>

      {/* Ошибка валидации / сервера */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          ⚠️ {errorMessage}
        </div>
      )}

      {/* 2 Колонки: Слева — Форма заказа, Справа — Итоговая корзина */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-start transition-opacity duration-300 ${isSubmitting ? 'opacity-60 pointer-events-none select-none' : 'opacity-100'}`}>
        {/* ================================================================= */}
        {/* Слева: Форма заказа (Имя, Телефон, Адрес доставки)                */}
        {/* ================================================================= */}
        <div className="lg:col-span-7 bg-surface rounded-2xl border border-gray-100 shadow-premium p-4 sm:p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-50 text-brand flex items-center justify-center font-bold text-sm">
                1
              </div>
              <h2 className="text-lg font-bold text-gray-900">Форма заказа</h2>
            </div>
            {isAutofilled && (
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/80 inline-flex items-center gap-1 shadow-xs">
                ✓ Автозаполнено из профиля
              </span>
            )}
          </div>

          <form id="checkout-form" onSubmit={handleSubmit(onCheckoutSubmit, onFormError)} className="space-y-5" noValidate>
            {/* Имя */}
            <div>
              <label htmlFor="clientName" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Имя получателя <span className="text-red-500">*</span>
              </label>
              <input
                id="clientName"
                type="text"
                {...register('clientName')}
                placeholder="Введите ваше имя"
                className={`w-full px-4 py-2.5 text-base sm:text-sm bg-gray-50 hover:bg-gray-100/70 focus:bg-white border rounded-xl focus:outline-none focus:ring-2 transition-all text-gray-900 ${
                  errors.clientName
                    ? 'border-red-500 focus:ring-red-200 focus:border-red-500 bg-red-50/20'
                    : 'border-gray-300 focus:ring-brand focus:border-brand'
                }`}
              />
              {errors.clientName && (
                <p className="text-sm text-red-500 mt-1.5 font-medium animate-in fade-in slide-in-from-top-1 duration-200">
                  {errors.clientName.message}
                </p>
              )}
            </div>

            {/* Телефон с маской Казахстана */}
            <div>
              <label htmlFor="clientPhone" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Телефон (Казахстан) <span className="text-red-500">*</span>
              </label>
              <Controller
                name="clientPhone"
                control={control}
                render={({ field }) => (
                  <div>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 flex items-center gap-1 pointer-events-none select-none">
                        <span className="text-base">🇰🇿</span>
                      </div>
                      <input
                        {...field}
                        id="clientPhone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="+7 (7__) ___-__-__"
                        value={field.value || ''}
                        onChange={(e) => field.onChange(formatKazakhstanPhone(e.target.value))}
                        className={`w-full pl-11 pr-4 py-2.5 text-base sm:text-sm font-medium bg-gray-50 hover:bg-gray-100/70 focus:bg-white border rounded-xl focus:outline-none focus:ring-2 transition-all text-gray-900 font-mono tracking-wide ${
                          errors.clientPhone
                            ? 'border-red-500 focus:ring-red-200 focus:border-red-500 bg-red-50/20'
                            : 'border-gray-300 focus:ring-brand focus:border-brand'
                        }`}
                      />
                    </div>
                    {errors.clientPhone && (
                      <p className="text-sm text-red-500 mt-1.5 font-medium animate-in fade-in slide-in-from-top-1 duration-200">
                        {errors.clientPhone.message}
                      </p>
                    )}
                  </div>
                )}
              />
            </div>

            {/* Адрес доставки */}
            <div>
              <label htmlFor="deliveryAddress" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Адрес доставки в г. Костанай <span className="text-red-500">*</span>
              </label>
              <textarea
                id="deliveryAddress"
                rows={3}
                {...register('deliveryAddress')}
                placeholder="г. Костанай, улица, дом, квартира..."
                className={`w-full px-4 py-2.5 text-base sm:text-sm bg-gray-50 hover:bg-gray-100/70 focus:bg-white border rounded-xl focus:outline-none focus:ring-2 transition-all text-gray-900 ${
                  errors.deliveryAddress
                    ? 'border-red-500 focus:ring-red-200 focus:border-red-500 bg-red-50/20'
                    : 'border-gray-300 focus:ring-brand focus:border-brand'
                }`}
              />
              {errors.deliveryAddress && (
                <p className="text-sm text-red-500 mt-1.5 font-medium animate-in fade-in slide-in-from-top-1 duration-200">
                  {errors.deliveryAddress.message}
                </p>
              )}
            </div>

            {/* Инфо о магазине сборки */}
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs space-y-1">
              <span className="font-semibold text-gray-600 block">Центр онлайн-сборки и отправки:</span>
              <div className="font-bold text-gray-900 text-sm">
                Супермаркет «Азия» — ЖК «Жана Кала»
              </div>
              <div className="text-gray-500">
                г. Костанай, пр. Абая, 111 • Единый склад • Доставка за 40 минут
              </div>
            </div>

            {/* Кнопка оформления внутри формы (для мобильных устройств) */}
            <div className="block lg:hidden pt-2">
              <button
                type="submit"
                disabled={isSubmitting || cart.length === 0}
                className="w-full py-4 px-6 rounded-xl font-bold text-base text-white bg-brand hover:bg-brandHover active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand/25 transition-all flex items-center justify-center gap-2 cursor-pointer select-none"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin flex-shrink-0" />
                    <span>Оформление заказа...</span>
                  </>
                ) : (
                  <>
                    <span>Оформить заказ • {formatPrice(grandTotal)} ₸</span>
                    <ShieldCheckIcon className="w-5 h-5 text-red-200" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* ================================================================= */}
        {/* Справа: Итоговая корзина (список товаров, количество/вес,          */}
        {/* сумма по каждой позиции и кнопка "Оформить заказ")                */}
        {/* ================================================================= */}
        <div className="lg:col-span-5 bg-surface rounded-2xl border border-gray-100 shadow-premium p-4 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-gray-900">Итоговая корзина</h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-50 text-brand border border-red-200">
              {cart.length} поз.
            </span>
          </div>

          {/* Список товаров корзины */}
          {cart.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <ShoppingBagIcon className="w-12 h-12 text-gray-300 mx-auto" />
              <p className="text-sm text-gray-500">В вашей корзине нет товаров.</p>
              <Link href="/" className="inline-block text-xs font-semibold text-brand hover:underline">
                ← Вернуться в каталог
              </Link>
            </div>
          ) : (
            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={item.product_id}
                  className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-none"
                >
                  {/* Иконка / Фото */}
                  <div className="relative w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center flex-shrink-0 border border-gray-100 overflow-hidden">
                    <Image
                      src={getProductImageUrl(undefined, item.name, undefined, item.image)}
                      alt={item.name}
                      fill
                      sizes="48px"
                      loading="lazy"
                      className="object-cover"
                    />
                  </div>

                  {/* Название и количество / вес */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-semibold text-gray-900 truncate" title={item.name}>
                      {item.name}
                    </h4>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      <span className="font-medium text-gray-700">
                        {item.quantity} {item.is_weight ? 'кг' : 'шт'}
                      </span>
                      {' '}× {formatPrice(item.unit_price)} ₸
                    </div>
                  </div>

                  {/* Сумма по позиции */}
                  <div className="text-right font-bold text-xs sm:text-sm text-gray-900">
                    {formatPrice(item.total_price)} ₸
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Блок «Есть промокод?» */}
          {!promoCode ? (
            <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <TagIcon className="w-4 h-4 text-brand" />
                  Есть промокод?
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value);
                    setPromoError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyPromo();
                    }
                  }}
                  placeholder="Введите промокод..."
                  className="flex-1 px-3 py-2 text-base sm:text-xs font-semibold uppercase bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand text-gray-900 placeholder:text-gray-400 placeholder:normal-case transition-all"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  disabled={isApplyingPromo || !promoInput.trim()}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-white bg-gray-900 hover:bg-black disabled:bg-gray-200 disabled:text-gray-400 transition-all cursor-pointer shadow-xs"
                >
                  {isApplyingPromo ? '...' : 'Применить'}
                </button>
              </div>
              {promoError && (
                <p className="text-[11px] text-red-500 font-medium pl-0.5">{promoError}</p>
              )}
            </div>
          ) : (
            <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                  ✓
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      if (promoCode) {
                        navigator.clipboard.writeText(promoCode);
                        toast.success(`Промокод ${promoCode} скопирован в буфер!`);
                      }
                    }}
                    className="text-xs font-black text-emerald-800 uppercase tracking-wide flex items-center gap-1 hover:underline cursor-pointer"
                    title="Нажмите, чтобы скопировать"
                  >
                    {promoCode}
                  </button>
                  <div className="text-[11px] text-emerald-600 font-medium">
                    Промокод применен (нажмите для копирования)
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-emerald-600">
                  - {formatPrice(effectiveDiscount)} ₸
                </span>
                <button
                  type="button"
                  onClick={removePromo}
                  className="w-6 h-6 rounded-full hover:bg-emerald-200/60 flex items-center justify-center text-emerald-700 transition-colors cursor-pointer text-xs"
                  title="Удалить промокод"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Итоги */}
          <div className="pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-500">
            <div className="flex justify-between">
              <span>Стоимость товаров:</span>
              <span className="font-semibold text-gray-900">{formatPrice(subtotal)} ₸</span>
            </div>
            {effectiveDiscount > 0 && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Скидка по промокоду ({promoCode}):</span>
                <span>- {formatPrice(effectiveDiscount)} ₸</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Доставка по г. Костанай:</span>
              <span className="font-semibold text-brand">Бесплатно</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-gray-200 text-sm font-bold text-gray-900">
              <span className="text-base">Итого к оплате:</span>
              <span className="text-xl text-brand font-extrabold">
                {formatPrice(grandTotal)} ₸
              </span>
            </div>
          </div>

          {/* Кнопка "Оформить заказ" в правой колонке */}
          <button
            type="button"
            onClick={() => handleSubmit(onCheckoutSubmit, onFormError)()}
            disabled={isSubmitting || cart.length === 0}
            className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-brand hover:bg-brandHover active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand/25 transition-all duration-100 flex items-center justify-center gap-2 cursor-pointer mt-4 select-none"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin flex-shrink-0" />
                <span>Оформление заказа...</span>
              </>
            ) : (
              <>
                <span>Оформить заказ</span>
                <ShieldCheckIcon className="w-5 h-5 text-red-200" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
