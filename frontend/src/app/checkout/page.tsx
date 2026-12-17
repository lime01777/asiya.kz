'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import { api } from '@/lib/api';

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
  const { cart, selectedStore, setCart, fetchCart } = useStore();

  // Form State
  const [clientName, setClientName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Success / Payment Screen State
  const [orderCreated, setOrderCreated] = useState<boolean>(false);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [qrData, setQrData] = useState<QrPaymentData | null>(null);
  const [isQrLoading, setIsQrLoading] = useState<boolean>(false);
  const [orderStatus, setOrderStatus] = useState<string>('awaiting_payment');
  const [orderStatusDisplay, setOrderStatusDisplay] = useState<string>('Ожидает оплаты');
  const [isSimulatingPayment, setIsSimulatingPayment] = useState<boolean>(false);
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState<string | null>(null);

  const items = cart?.items || [];
  const totalPriceNum = parseFloat(String(cart?.total_price || '0'));

  // Ensure cart is loaded on page open / refresh
  React.useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const getCategoryIcon = (categoryName?: string) => {
    const lower = (categoryName || '').toLowerCase();
    if (lower.includes('молоч') || lower.includes('сыр') || lower.includes('кефир')) return '🥛';
    if (lower.includes('пекар') || lower.includes('хлеб') || lower.includes('выпеч')) return '🥖';
    if (lower.includes('фрукт') || lower.includes('овощ')) return '🍎';
    if (lower.includes('мясо') || lower.includes('птиц') || lower.includes('колбас')) return '🥩';
    if (lower.includes('напит') || lower.includes('сок') || lower.includes('вода')) return '🧃';
    if (lower.includes('бакале')) return '🌾';
    return '🛒';
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim() || !deliveryAddress.trim()) {
      setErrorMessage('Пожалуйста, заполните все обязательные поля формы.');
      return;
    }

    if (items.length === 0) {
      setErrorMessage('Ваша корзина пуста. Невозможно оформить заказ.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      // 1. Отправляем POST запрос на /api/orders/checkout/ с данными клиента и ID магазина
      const checkoutPayload = {
        client_name: clientName.trim(),
        client_phone: clientPhone.trim(),
        delivery_address: deliveryAddress.trim(),
        store_id: selectedStore,
      };

      const res = await api.post('/orders/checkout/', checkoutPayload);
      const createdOrderId = res.data.order_id;
      setOrderId(createdOrderId);

      // 2. Очищаем корзину на фронтенде
      setCart(null);
      fetchCart();

      // 3. Сразу отправляем GET запрос на /api/orders/{order_id}/pay-qr/ для получения QR-кода
      setIsQrLoading(true);
      setOrderCreated(true);

      const qrRes = await api.get<QrPaymentData>(`/orders/${createdOrderId}/pay-qr/`);
      setQrData(qrRes.data);
      setOrderStatus(qrRes.data.status);
      setOrderStatusDisplay(qrRes.data.status_display);
    } catch (err: unknown) {
      console.error('Checkout error:', err);
      let msg = 'Произошла ошибка при оформлении заказа.';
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
    } finally {
      setIsSubmitting(false);
      setIsQrLoading(false);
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
    } catch (err: unknown) {
      console.error('Mock payment error:', err);
      alert('Ошибка подтверждения оплаты.');
    } finally {
      setIsSimulatingPayment(false);
    }
  };

  // Screen 2: SUCCESS & QR PAYMENT
  if (orderCreated && orderId) {
    return (
      <div className="max-w-2xl mx-auto py-6 sm:py-10">
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden text-center p-6 sm:p-10">
          {/* Header Status */}
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 text-3xl mb-4 shadow-sm">
            {orderStatus === 'paid' ? '🎉' : '📱'}
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            {orderStatus === 'paid' ? 'Заказ успешно оплачен!' : 'Успех! Оплатите заказ'}
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Номер заказа: <strong className="text-gray-900 font-mono text-base">#{orderId}</strong>
          </p>

          {/* Status Badge */}
          <div className="mt-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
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

          {/* Amount Box */}
          <div className="mt-6 p-4 rounded-2xl bg-gray-50 border border-gray-100 max-w-sm mx-auto">
            <div className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Сумма к оплате</div>
            <div className="text-3xl font-black text-gray-900 mt-1">
              {parseFloat(String(qrData?.total_amount || totalPriceNum)).toLocaleString('ru-RU')} ₸
            </div>
            <div className="text-xs text-gray-400 mt-0.5">Сеть супермаркетов «Азия» Костанай</div>
          </div>

          {/* QR Code Section */}
          {orderStatus !== 'paid' ? (
            <div className="mt-8 flex flex-col items-center">
              {isQrLoading ? (
                <div className="w-56 h-56 bg-gray-100 rounded-2xl flex flex-col items-center justify-center animate-pulse gap-3 border border-gray-200">
                  <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs text-gray-500 font-medium">Генерация Kaspi QR...</span>
                </div>
              ) : qrData?.qr_code_data_uri ? (
                <div className="p-4 bg-white rounded-2xl border-2 border-emerald-500/30 shadow-xl shadow-emerald-500/10">
                  <img
                    src={qrData.qr_code_data_uri}
                    alt={`QR-код для оплаты заказа #${orderId}`}
                    className="w-56 h-56 object-contain rounded-lg"
                  />
                  <div className="mt-2 text-xs font-bold text-gray-600 flex items-center justify-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    <span>Kaspi QR / Halyk QR</span>
                  </div>
                </div>
              ) : null}

              <p className="text-xs text-gray-500 mt-4 max-w-sm">
                Отсканируйте QR-код в мобильном приложении Kaspi.kz или Halyk Bank для мгновенной оплаты без комиссии.
              </p>

              {/* Mock Payment Simulation Button */}
              <div className="mt-6 w-full max-w-sm">
                <button
                  type="button"
                  onClick={handleMockSuccess}
                  disabled={isSimulatingPayment}
                  className="w-full py-3.5 px-6 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 active:scale-[0.99] shadow-lg shadow-teal-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSimulatingPayment ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Подтверждение оплаты...</span>
                    </>
                  ) : (
                    <>
                      <span>⚡ Симулировать успешную оплату</span>
                    </>
                  )}
                </button>
                <div className="text-[11px] text-gray-400 mt-2">
                  (Тестовый эндпоинт POST /api/orders/{orderId}/mock-success/)
                </div>
              </div>
            </div>
          ) : (
            /* Paid state */
            <div className="mt-8 space-y-6">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm max-w-md mx-auto space-y-1">
                <div className="font-bold flex items-center justify-center gap-1.5 text-emerald-800">
                  <span>✓</span> {paymentSuccessMsg || 'Оплата подтверждена!'}
                </div>
                <p className="text-xs text-emerald-700">
                  Заказ передан сотрудникам супермаркета на сборку и комплектацию. Курьер доставит его по указанному адресу.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-600/20"
                >
                  <span>Вернуться в каталог</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Screen 1: CHECKOUT FORM & SUMMARY
  return (
    <div className="py-6 space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500">
        <Link href="/" className="hover:text-emerald-700 transition-colors">
          Главная
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">Оформление заказа</span>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Оформление заказа
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Заполните контактные данные для доставки продуктов
          </p>
        </div>
      </div>

      {/* Error alert */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start justify-between gap-3">
          <span>⚠️ {errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="text-red-500 font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Two columns: Form on left, Summary on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: Client Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
              1
            </div>
            <h2 className="text-lg font-bold text-gray-900">Данные получателя и адрес</h2>
          </div>

          <form onSubmit={handleCheckoutSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label htmlFor="clientName" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Ваше имя <span className="text-red-500">*</span>
              </label>
              <input
                id="clientName"
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Например: Айгуль Серикова"
                className="w-full px-4 py-2.5 text-sm bg-gray-50 hover:bg-gray-100/70 focus:bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-gray-900"
              />
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="clientPhone" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Номер телефона <span className="text-red-500">*</span>
              </label>
              <input
                id="clientPhone"
                type="tel"
                required
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="+7 (777) 123-45-67"
                className="w-full px-4 py-2.5 text-sm bg-gray-50 hover:bg-gray-100/70 focus:bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-gray-900"
              />
            </div>

            {/* Address */}
            <div>
              <label htmlFor="deliveryAddress" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Адрес доставки в г. Костанай <span className="text-red-500">*</span>
              </label>
              <textarea
                id="deliveryAddress"
                rows={3}
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Улица, дом, подъезд, этаж, номер квартиры..."
                className="w-full px-4 py-2.5 text-sm bg-gray-50 hover:bg-gray-100/70 focus:bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-gray-900"
              />
            </div>

            {/* Selected Branch Info Card */}
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs space-y-1">
              <span className="font-semibold text-gray-600 block">Филиал супермаркета сборки:</span>
              <div className="font-bold text-gray-900 text-sm">{cart?.store_name || 'Супермаркет «Азия»'}</div>
              <div className="text-gray-500">{cart?.store_address}</div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || items.length === 0}
              className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Создание заказа и генерация QR...</span>
                </>
              ) : (
                <>
                  <span>Подтвердить заказ и перейти к оплате</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right column: Cart Summary */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-gray-900">Состав заказа</h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              {items.length} позиций
            </span>
          </div>

          {items.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <span className="text-4xl inline-block">🛒</span>
              <p className="text-sm text-gray-500">В вашей корзине нет товаров.</p>
              <Link
                href="/"
                className="inline-block text-xs font-semibold text-emerald-700 hover:underline"
              >
                ← Вернуться в каталог
              </Link>
            </div>
          ) : (
            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {items.map((item) => {
                const unitPriceNum = parseFloat(String(item.unit_price));
                const totalPosPrice = parseFloat(String(item.total_price));
                const qtyNum = parseFloat(String(item.quantity));

                return (
                  <div key={item.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-none">
                    <div className="w-12 h-12 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0 text-xl border border-gray-100">
                      {item.product.image ? (
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span>{getCategoryIcon(item.product.category_name)}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-gray-900 truncate" title={item.product.name}>
                        {item.product.name}
                      </h4>
                      <div className="text-[11px] text-gray-500">
                        {qtyNum} {item.product.is_weight ? 'кг' : 'шт'} × {unitPriceNum.toLocaleString('ru-RU')} ₸
                      </div>
                    </div>
                    <div className="text-right font-bold text-xs sm:text-sm text-gray-900">
                      {totalPosPrice.toLocaleString('ru-RU')} ₸
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pricing Totals */}
          <div className="pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-500">
            <div className="flex justify-between">
              <span>Стоимость товаров:</span>
              <span className="font-semibold text-gray-900">{totalPriceNum.toLocaleString('ru-RU')} ₸</span>
            </div>
            <div className="flex justify-between">
              <span>Доставка по Костанаю:</span>
              <span className="font-semibold text-emerald-700">Бесплатно</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-gray-200 text-sm font-bold text-gray-900">
              <span className="text-base">Итого к оплате:</span>
              <span className="text-xl text-emerald-700 font-extrabold">
                {totalPriceNum.toLocaleString('ru-RU')} ₸
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
