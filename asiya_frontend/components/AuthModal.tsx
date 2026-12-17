'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import useStore from '@/store/useStore';
import api from '@/lib/api';
import {
  authPhoneFormSchema,
  AuthPhoneFormData,
  formatKazakhstanPhone,
  cleanKazakhstanPhone,
  isKazakhstanPhoneComplete,
} from '@/lib/phoneMask';
import {
  X,
  Smartphone,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  User,
  MapPin,
  Sparkles,
  LogOut,
  Gift,
  QrCode,
  RotateCcw,
  Loader2,
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { isAuthOpen, setIsAuthOpen, user, setUser, setTokens, logout, syncCartWithBackend } = useStore();

  const [step, setStep] = useState<'phone' | 'code' | 'success'>('phone');

  // React Hook Form для первого шага (Имя + Телефон)
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm<AuthPhoneFormData>({
    resolver: zodResolver(authPhoneFormSchema),
    defaultValues: {
      userName: '',
      phone: '',
    },
    mode: 'onTouched',
  });

  const watchedPhone = watch('phone');

  // Сохраненные данные для шага 2 (подтверждение SMS)
  const [submittedPhone, setSubmittedPhone] = useState<string>('');
  const [submittedUserName, setSubmittedUserName] = useState<string>('');
  const [code, setCode] = useState<string[]>(['', '', '', '']);

  // Состояния загрузки, ошибок и таймера
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(60);
  const [serverHint, setServerHint] = useState<string | null>(null);

  const codeInputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  // Обратный отсчет для повторной отправки SMS
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 'code' && countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  // Жест «свайп вниз» для закрытия шторки на мобильных
  const [authTouchStartY, setAuthTouchStartY] = useState<number | null>(null);
  const [authDragOffsetY, setAuthDragOffsetY] = useState<number>(0);
  const isAuthDraggingRef = useRef<boolean>(false);

  // Аппаратная кнопка «Назад» на Android: перехват popstate
  useEffect(() => {
    if (!isAuthOpen) return;

    window.history.pushState({ modal: 'auth-modal' }, '');

    const handlePopState = () => {
      setIsAuthOpen(false);
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isAuthOpen, setIsAuthOpen]);

  // Фокус на первом инпуте кода при переходе на шаг 2
  useEffect(() => {
    if (step === 'code') {
      setTimeout(() => {
        codeInputRefs[0]?.current?.focus();
      }, 100);
    }
  }, [step]);

  if (!isAuthOpen) return null;

  const handleClose = () => {
    if (typeof window !== 'undefined' && window.history.state?.modal === 'auth-modal') {
      window.history.back();
    } else {
      setIsAuthOpen(false);
    }
    setTimeout(() => {
      setStep('phone');
      reset({ userName: '', phone: '' });
      setSubmittedPhone('');
      setSubmittedUserName('');
      setCode(['', '', '', '']);
      setErrorMessage(null);
      setServerHint(null);
      setCountdown(60);
    }, 300);
  };

  const handleAuthTouchStart = (e: React.TouchEvent) => {
    setAuthTouchStartY(e.touches[0].clientY);
    isAuthDraggingRef.current = true;
  };

  const handleAuthTouchMove = (e: React.TouchEvent) => {
    if (!isAuthDraggingRef.current || authTouchStartY === null) return;
    const currentY = e.touches[0].clientY;
    const diff = currentY - authTouchStartY;
    if (diff > 0) {
      setAuthDragOffsetY(diff);
    }
  };

  const handleAuthTouchEnd = () => {
    if (authDragOffsetY > 70) {
      handleClose();
    }
    setAuthDragOffsetY(0);
    setAuthTouchStartY(null);
    isAuthDraggingRef.current = false;
  };

  // 1. Отправка SMS-кода через React Hook Form
  const onPhoneSubmit = async (data: AuthPhoneFormData) => {
    setErrorMessage(null);
    setServerHint(null);

    const cleanPhone = cleanKazakhstanPhone(data.phone);
    setSubmittedPhone(cleanPhone);
    setSubmittedUserName(data.userName || '');

    try {
      setIsLoading(true);
      const res = await api.post('/auth/send-code/', {
        phone_number: cleanPhone,
      });

      if (res.data?.debug_code) {
        setServerHint(`Код отправлен в консоль сервера (для теста: ${res.data.debug_code})`);
      }

      toast.success('SMS-код отправлен');
      setStep('code');
      setCode(['', '', '', '']);
      setCountdown(60);
    } catch (err: unknown) {
      console.error('Ошибка отправки SMS:', err);
      const errData = (err as { response?: { data?: { phone_number?: string[]; detail?: string } } })?.response?.data;
      const msg =
        errData?.phone_number?.[0] ||
        errData?.detail ||
        'Не удалось отправить SMS-код. Пожалуйста, попробуйте еще раз.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Повторная отправка SMS-кода
  const handleResendCode = async () => {
    if (!submittedPhone) return;
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const res = await api.post('/auth/send-code/', {
        phone_number: submittedPhone,
      });

      if (res.data?.debug_code) {
        setServerHint(`Код отправлен в консоль сервера (для теста: ${res.data.debug_code})`);
      }

      toast.success('SMS-код отправлен повторно');
      setCode(['', '', '', '']);
      setCountdown(60);
    } catch (err: unknown) {
      console.error('Ошибка повторной отправки SMS:', err);
      const errData = (err as { response?: { data?: { detail?: string } } })?.response?.data;
      const msg = errData?.detail || 'Не удалось отправить код повторно.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Обработка ввода цифры SMS-кода
  const handleCodeChange = (index: number, val: string) => {
    setErrorMessage(null);
    const cleanVal = val.replace(/\D/g, '');
    const char = cleanVal.length > 0 ? cleanVal[cleanVal.length - 1] : '';

    const newCode = [...code];
    newCode[index] = char;
    setCode(newCode);

    // Автоматический переход к следующему инпуту
    if (char && index < 3) {
      codeInputRefs[index + 1]?.current?.focus();
    }

    // Если заполнены все 4 цифры — автоматически отправляем верификацию
    if (char && index === 3 && newCode.every((c) => c !== '')) {
      submitVerification(newCode.join(''));
    }
  };

  // Обработка клавиш в инпуте кода (BackSpace для возврата к предыдущему)
  const handleCodeKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      codeInputRefs[index - 1]?.current?.focus();
    }
  };

  // Вставка кода из буфера обмена (Paste)
  const handleCodePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (!pasted) return;

    const newCode = ['', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      newCode[i] = pasted[i];
    }
    setCode(newCode);

    if (pasted.length === 4) {
      codeInputRefs[3]?.current?.focus();
      submitVerification(pasted);
    } else {
      codeInputRefs[pasted.length]?.current?.focus();
    }
  };

  // 3. Быстрая вставка демо-кода «1234»
  const handleQuickDemoFill = () => {
    const demo = ['1', '2', '3', '4'];
    setCode(demo);
    setErrorMessage(null);
    submitVerification('1234');
  };

  // 4. Проверка кода и авторизация
  const submitVerification = async (enteredCode: string) => {
    if (enteredCode.length < 4) {
      setErrorMessage('Введите все 4 цифры кода подтверждения.');
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage(null);

      const res = await api.post('/auth/verify-code/', {
        phone_number: submittedPhone,
        code: enteredCode,
        name: submittedUserName.trim() || undefined,
      });

      // Сохраняем JWT access и refresh токены
      const accessToken = res.data?.access || res.data?.tokens?.access;
      const refreshToken = res.data?.refresh || res.data?.tokens?.refresh;
      if (accessToken) {
        setTokens(accessToken, refreshToken || null);
      }

      // Обновляем состояние пользователя в Zustand
      if (res.data?.user) {
        setUser(res.data.user);
      }

      // Синхронизируем корзину с сервером под новой авторизацией
      syncCartWithBackend();

      toast.success('Вы успешно вошли в аккаунт!');
      setStep('success');
      setTimeout(() => {
        handleClose();
      }, 1600);
    } catch (err: unknown) {
      console.error('Ошибка верификации:', err);
      const errData = (err as { response?: { data?: { detail?: string } } })?.response?.data;
      const msg = errData?.detail || 'Неверный SMS-код';
      setErrorMessage(msg);
      toast.error('Неверный SMS-код');
      // Очищаем код для повторного ввода
      setCode(['', '', '', '']);
      codeInputRefs[0]?.current?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitVerification(code.join(''));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center overflow-y-auto p-0 sm:p-4">
      {/* Затемнение фона */}
      <div
        onClick={handleClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
      />

      {/* Модальное окно: Bottom Sheet на телефонах, скругленная карточка на ПК */}
      <div
        style={{
          transform: authDragOffsetY > 0 ? `translateY(${authDragOffsetY}px)` : undefined,
          transition: authDragOffsetY === 0 ? 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
        }}
        className="relative w-full sm:max-w-md bg-surface rounded-t-3xl sm:rounded-3xl shadow-premium p-4 sm:p-6 pb-safe z-10 animate-in slide-in-from-bottom sm:zoom-in-95 duration-300 max-h-[92vh] overflow-y-auto no-scrollbar"
      >
        {/* Кнопка закрытия */}
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
          aria-label="Закрыть"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Шторка-тягалка для мобилок со свайпом вниз */}
        <div
          onTouchStart={handleAuthTouchStart}
          onTouchMove={handleAuthTouchMove}
          onTouchEnd={handleAuthTouchEnd}
          className="pt-1 pb-3 flex justify-center sm:hidden cursor-grab active:cursor-grabbing touch-none select-none"
        >
          <div className="w-12 h-1.5 bg-gray-300 hover:bg-gray-400 rounded-full transition-colors" />
        </div>

        {/* =========================================================================
            СЛУЧАЙ 1: ПОЛЬЗОВАТЕЛЬ УЖЕ АВТОРИЗОВАН (ЛИЧНЫЙ КАБИНЕТ + КАРТА ЛОЯЛЬНОСТИ)
           ========================================================================= */}
        {user ? (
          <div className="space-y-6 pt-1">
            <div className="text-center space-y-1">
              <span className="text-xs font-bold text-brand uppercase tracking-widest bg-red-50 px-3 py-1 rounded-full border border-red-200">
                Личный кабинет
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight pt-1">
                {user.name}
              </h2>
              <p className="text-xs text-gray-500 font-medium">{user.phone}</p>
            </div>

            {/* Виртуальная карта лояльности «Азия Бонус» */}
            <div className="relative rounded-2xl bg-gradient-to-br from-red-700 via-brand to-rose-950 text-white p-5 shadow-xl overflow-hidden border border-red-500/30">
              <div className="relative z-10 flex flex-col justify-between h-40">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Image
                      src="/logo.png"
                      alt="Азия Бонус"
                      width={80}
                      height={24}
                      loading="lazy"
                      className="h-6 w-auto brightness-0 invert object-contain"
                    />
                    <div>
                      <div className="text-xs font-black tracking-wider uppercase">
                        АЗИЯ БОНУС
                      </div>
                      <div className="text-[9px] text-red-100">Карта постоянного покупателя</div>
                    </div>
                  </div>
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </div>

                {/* Баланс бонусов */}
                <div className="my-auto">
                  <div className="text-[10px] uppercase font-bold text-red-100 tracking-wider">
                    Бонусный баланс
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-baseline gap-1.5">
                    <span>{user.bonus_points ?? 0}</span>
                    <span className="text-sm font-bold text-red-200">₸ бонусов</span>
                  </div>
                </div>

                {/* Номер карты и штрихкод */}
                <div className="flex items-end justify-between pt-2 border-t border-white/10">
                  <div>
                    <div className="text-[10px] text-red-100 font-mono">
                      {user.bonus_card_number || 'AZ-777-9021'}
                    </div>
                    <div className="text-[9px] text-white/70">Кэшбэк на каждую покупку</div>
                  </div>
                  <div className="flex items-center gap-1 bg-white/15 backdrop-blur px-2 py-1 rounded-lg">
                    <QrCode className="w-3.5 h-3.5 text-white" />
                    <span className="text-[10px] font-bold">Для кассы</span>
                  </div>
                </div>
              </div>

              {/* Декоративное свечение */}
              <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-red-400/20 rounded-full blur-2xl pointer-events-none" />
            </div>

            {/* Детали адреса */}
            {user.address && (
              <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-gray-500 font-semibold">
                  <MapPin className="w-4 h-4 text-brand" />
                  <span>Адрес доставки:</span>
                </div>
                <p className="font-bold text-gray-800 pl-6">{user.address}</p>
              </div>
            )}

            {/* Привилегии */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-gray-600">
                <Gift className="w-4 h-4 text-amber-500" />
                <span>1 бонус = 1 тенге. Оплачивайте до 100% покупки бонусами.</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Персональные скидки в супермаркетах «Азия» в Костанае.</span>
              </div>
            </div>

            {/* Кнопка выхода */}
            <button
              type="button"
              onClick={() => {
                logout();
                handleClose();
              }}
              className="w-full py-3 px-4 rounded-xl font-bold text-xs text-red-600 bg-red-50 hover:bg-red-100 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Выйти из аккаунта</span>
            </button>
          </div>
        ) : step === 'phone' ? (
          /* =========================================================================
              ШАГ 1: ВВОД НОМЕРА ТЕЛЕФОНА (МАСКА КАЗАХСТАН)
             ========================================================================= */
          <div className="space-y-5">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-brand flex items-center justify-center mx-auto mb-2">
                <Smartphone className="w-6 h-6 text-brand" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                Вход или регистрация
              </h2>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">
                Введите номер телефона для входа по бесплатному SMS-коду в супермаркете «Азия»
              </p>
            </div>

            {/* Промо-плашка бонусов */}
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-amber-50 to-red-50 border border-amber-200/80">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                <Gift className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <div className="font-black text-gray-900">500 приветственных бонусов</div>
                <div className="text-gray-500 text-[11px]">
                  Начисляются на карту «Азия Бонус» при первой авторизации
                </div>
              </div>
            </div>

            {/* Ошибка */}
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                ⚠️ {errorMessage}
              </div>
            )}

            {/* Форма Шаг 1 */}
            <form onSubmit={handleSubmit(onPhoneSubmit)} className="space-y-3.5">
              {/* Поле Имени (опционально) */}
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                  Ваше имя (необязательно)
                </label>
                <div className="relative flex items-center">
                  <User className="absolute left-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Например, Айдар или Алия"
                    {...register('userName')}
                    className="w-full pl-10 pr-4 py-2.5 text-base sm:text-sm font-semibold text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand transition-all"
                  />
                </div>
              </div>

              {/* Поле Телефона с маской Казахстана */}
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                  Номер телефона (Казахстан) *
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 flex items-center gap-1 pointer-events-none select-none">
                    <span className="text-base">🇰🇿</span>
                  </div>
                  <Controller
                    name="phone"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        autoFocus
                        placeholder="+7 (7__) ___-__-__"
                        value={field.value}
                        onChange={(e) => field.onChange(formatKazakhstanPhone(e.target.value))}
                        className={`w-full pl-11 pr-4 py-2.5 text-base font-bold text-gray-900 bg-gray-50 border rounded-xl focus:bg-white focus:outline-none transition-all font-mono tracking-wide ${
                          errors.phone
                            ? 'border-red-500 focus:ring-2 focus:ring-red-200 focus:border-red-500 bg-red-50/20'
                            : 'border-gray-200 focus:ring-2 focus:ring-brand'
                        }`}
                      />
                    )}
                  />
                </div>
                {errors.phone ? (
                  <p className="text-sm text-red-500 mt-1.5 font-medium animate-in fade-in slide-in-from-top-1">
                    {errors.phone.message}
                  </p>
                ) : (
                  <p className="text-[10px] text-gray-400 mt-1 pl-1">
                    Формат: +7 (705) 123-45-67 (Kcell, Beeline, Tele2, Altel)
                  </p>
                )}
              </div>

              {/* Кнопка получения кода */}
              <button
                type="submit"
                disabled={isLoading || !isKazakhstanPhoneComplete(watchedPhone || '')}
                className="w-full h-12 rounded-xl font-black text-sm text-white bg-brand hover:bg-brandHover active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Отправка SMS...</span>
                  </div>
                ) : (
                  <>
                    <span>Получить код</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-center gap-2 text-[11px] text-gray-400">
              <ShieldCheck className="w-4 h-4 text-brand" />
              <span>Безопасная авторизация по JWT • Супермаркет «Азия»</span>
            </div>
          </div>
        ) : step === 'code' ? (
          /* =========================================================================
              ШАГ 2: ВВОД 4 КРУПНЫХ ИНПУТОВ ДЛЯ SMS-КОДА
             ========================================================================= */
          <div className="space-y-6 pt-1">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-brand flex items-center justify-center mx-auto mb-2">
                <Smartphone className="w-6 h-6 text-brand" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                Введите SMS-код
              </h2>
              <p className="text-xs text-gray-500">
                Код отправлен на номер{' '}
                <strong className="text-gray-900 font-bold">{submittedPhone}</strong>
              </p>
            </div>

            {/* Подсказка для быстрой демонстрации */}
            <div className="p-3 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-red-800">
                <Sparkles className="w-4 h-4 text-brand" />
                <span>
                  {serverHint || (
                    <>
                      Код в консоли сервера (тестовый: <strong>1234</strong>)
                    </>
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={handleQuickDemoFill}
                className="text-xs font-bold text-brand hover:text-brandHover underline cursor-pointer ml-2 flex-shrink-0"
              >
                Вставить 1234
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                ⚠️ {errorMessage}
              </div>
            )}

            <form onSubmit={handleVerifySubmit} className="space-y-6">
              {/* 4 крупных инпута для цифр кода */}
              <div className="flex items-center justify-center gap-2.5 sm:gap-3.5">
                {code.map((digit, i) => (
                  <input
                    key={i}
                    ref={codeInputRefs[i]}
                    id={`sms-code-input-${i}`}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleCodeChange(i, e.target.value)}
                    onKeyDown={(e) => handleCodeKeyDown(i, e)}
                    onPaste={handleCodePaste}
                    className={`w-14 h-16 sm:w-16 sm:h-20 text-2xl sm:text-3xl font-black text-center rounded-2xl border-2 outline-none transition-all shadow-xs ${
                      digit
                        ? 'border-brand bg-white text-brand ring-4 ring-brand/10'
                        : 'border-gray-200 bg-gray-50 text-gray-900 focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10'
                    }`}
                  />
                ))}
              </div>

              {/* Таймер повторной отправки */}
              <div className="text-center text-xs text-gray-400">
                {countdown > 0 ? (
                  <span>
                    Запросить код повторно через 0:{countdown < 10 ? '0' : ''}
                    {countdown}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleResendCode()}
                    className="text-brand font-bold hover:underline cursor-pointer flex items-center justify-center gap-1 mx-auto"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Отправить SMS повторно</span>
                  </button>
                )}
              </div>

              {/* Кнопка верификации */}
              <button
                type="submit"
                disabled={isLoading || code.some((c) => !c)}
                className="w-full h-12 rounded-xl font-black text-sm text-white bg-brand hover:bg-brandHover active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Проверка кода...</span>
                  </div>
                ) : (
                  <span>Войти в аккаунт</span>
                )}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setErrorMessage(null);
                  }}
                  className="text-xs font-semibold text-gray-500 hover:text-gray-900 cursor-pointer"
                >
                  ← Изменить номер телефона
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* =========================================================================
              ШАГ 3: ЭКРАН УСПЕХА
             ========================================================================= */
          <div className="py-8 text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-black text-gray-900">
                Добро пожаловать в «Азию»!
              </h3>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">
                Вы успешно вошли. На вашу карту «Азия Бонус» начислены{' '}
                <strong className="text-amber-600 font-bold">
                  бонусы за авторизацию
                </strong>
                .
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthModal;
