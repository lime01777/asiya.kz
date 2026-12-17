'use client';

import React, { useState, useEffect } from 'react';
import useStore from '@/store/useStore';
import api from '@/lib/api';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Lock,
  CheckCircle2,
  AlertCircle,
  Save,
  KeyRound,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';

export default function ProfileSettingsPage() {
  const { user, setUser, setIsAuthOpen } = useStore();

  // Состояния личных данных
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [address, setAddress] = useState<string>('');

  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);
  const [profileErrorMsg, setProfileErrorMsg] = useState<string | null>(null);

  // Состояния смены пароля
  const [oldPassword, setOldPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showOldPassword, setShowOldPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);

  const [isChangingPassword, setIsChangingPassword] = useState<boolean>(false);
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState<string | null>(null);
  const [passwordErrorMsg, setPasswordErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setPhone(user.phone || '');
    setEmail(user.email || '');
    setAddress(user.address || 'г. Костанай');

    // Загрузка актуальных данных с бэкенда
    api.get('/users/profile/')
      .then((res) => {
        if (res.data) {
          if (res.data.name || res.data.first_name) {
            setName(res.data.name || res.data.first_name);
          }
          if (res.data.phone_number) {
            setPhone(res.data.phone_number);
          }
          if (res.data.email) {
            setEmail(res.data.email);
          }
        }
      })
      .catch(() => {
        // Fallback на локальный стор
      });
  }, [user]);

  // Сохранение личных данных
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccessMsg(null);
    setProfileErrorMsg(null);

    if (!name.trim()) {
      setProfileErrorMsg('Пожалуйста, укажите имя.');
      return;
    }

    try {
      setIsSavingProfile(true);
      const res = await api.patch('/users/profile/', {
        name: name.trim(),
        phone_number: phone.trim(),
        email: email.trim(),
      });

      if (user) {
        setUser({
          ...user,
          name: res.data?.name || name.trim(),
          phone: res.data?.phone_number || phone.trim(),
          email: res.data?.email || email.trim(),
          address: address.trim(),
        });
      }

      setProfileSuccessMsg('Данные профиля успешно сохранены!');
      setTimeout(() => setProfileSuccessMsg(null), 3500);
    } catch (err: unknown) {
      console.error('Ошибка сохранения профиля:', err);
      const resData = (err as { response?: { data?: Record<string, unknown> } })?.response?.data;
      const errorMsg =
        resData?.detail ||
        (Array.isArray(resData?.phone_number) ? resData.phone_number[0] : null) ||
        'Не удалось сохранить данные профиля. Попробуйте снова.';
      setProfileErrorMsg(String(errorMsg));
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Смена пароля
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSuccessMsg(null);
    setPasswordErrorMsg(null);

    if (!oldPassword) {
      setPasswordErrorMsg('Введите ваш текущий пароль.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordErrorMsg('Новый пароль должен содержать минимум 6 символов.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordErrorMsg('Новый пароль и подтверждение не совпадают.');
      return;
    }

    try {
      setIsChangingPassword(true);
      await api.post('/users/change-password/', {
        old_password: oldPassword,
        new_password: newPassword,
      });

      setPasswordSuccessMsg('Пароль успешно изменен!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccessMsg(null), 4000);
    } catch (err: unknown) {
      console.error('Ошибка смены пароля:', err);
      const resData = (err as { response?: { data?: Record<string, unknown> } })?.response?.data;
      const errorMsg =
        (Array.isArray(resData?.old_password) ? resData.old_password[0] : null) ||
        (Array.isArray(resData?.new_password) ? resData.new_password[0] : null) ||
        resData?.error ||
        'Ошибка смены пароля. Проверьте правильность текущего пароля.';
      setPasswordErrorMsg(String(errorMsg));
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Неавторизованный экран
  if (!user) {
    return (
      <main className="min-h-screen bg-background pb-20 pt-6">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center">
          <Breadcrumbs
            items={[
              { label: 'Личный кабинет', href: '/profile' },
              { label: 'Настройки' },
            ]}
            className="mb-6"
          />
          <div className="bg-surface rounded-2xl p-4 sm:p-6 shadow-premium border border-gray-100">
            <Lock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-textMain mb-2">Настройки профиля</h1>
            <p className="text-textMuted text-sm mb-6">
              Войдите в систему для управления персональными данными и безопасностью.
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
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Хлебные крошки */}
        <Breadcrumbs
          items={[
            { label: 'Личный кабинет', href: '/profile' },
            { label: 'Настройки' },
          ]}
        />

        {/* Заголовок */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-textMain tracking-tight">
            Настройки аккаунта
          </h1>
          <p className="text-sm text-textMuted mt-1">
            Управляйте персональной информацией и настройками безопасности
          </p>
        </div>

        {/* Блок 1: Личные данные */}
        <div className="bg-surface rounded-2xl p-4 sm:p-6 border border-gray-100 shadow-premium">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-brand flex items-center justify-center font-bold">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-textMain">Личные данные</h2>
              <p className="text-xs text-textMuted">Контакты для доставки и уведомлений о заказах</p>
            </div>
          </div>

          {profileSuccessMsg && (
            <div className="mb-6 p-4 rounded-2xl bg-green-50 border border-green-200 text-green-800 text-sm font-semibold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
              <span>{profileSuccessMsg}</span>
            </div>
          )}

          {profileErrorMsg && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <span>{profileErrorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Имя */}
              <div>
                <label className="block text-xs font-semibold text-textMuted mb-1.5">
                  Ваше имя
                </label>
                <div className="relative flex items-center">
                  <User className="absolute left-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Например, Айбек"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-base sm:text-sm text-textMain focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Телефон */}
              <div>
                <label className="block text-xs font-semibold text-textMuted mb-1.5">
                  Номер телефона
                </label>
                <div className="relative flex items-center">
                  <Phone className="absolute left-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+7 (7XX) XXX-XX-XX"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-base sm:text-sm text-textMain focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-textMuted mb-1.5">
                  Электронная почта
                </label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.kz"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-base sm:text-sm text-textMain focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Адрес доставки */}
              <div>
                <label className="block text-xs font-semibold text-textMuted mb-1.5">
                  Основной адрес доставки
                </label>
                <div className="relative flex items-center">
                  <MapPin className="absolute left-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="г. Костанай, ул. Каирбекова, 84"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-base sm:text-sm text-textMain focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand hover:bg-brandHover text-white font-bold text-sm shadow-md shadow-brand/20 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingProfile ? 'Сохранение...' : 'Сохранить изменения'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Блок 2: Безопасность и смена пароля */}
        <div className="bg-surface rounded-2xl p-4 sm:p-6 border border-gray-100 shadow-premium">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-textMain">Безопасность и смена пароля</h2>
              <p className="text-xs text-textMuted">Защитите аккаунт надежным паролем</p>
            </div>
          </div>

          {passwordSuccessMsg && (
            <div className="mb-6 p-4 rounded-2xl bg-green-50 border border-green-200 text-green-800 text-sm font-semibold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
              <span>{passwordSuccessMsg}</span>
            </div>
          )}

          {passwordErrorMsg && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <span>{passwordErrorMsg}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            {/* Текущий пароль */}
            <div>
              <label className="block text-xs font-semibold text-textMuted mb-1.5">
                Текущий пароль
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 w-4 h-4 text-gray-400" />
                <input
                  type={showOldPassword ? 'text' : 'password'}
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Введите ваш текущий пароль"
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm text-textMain focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowOldPassword(!showOldPassword)}
                  className="absolute right-3.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showOldPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Новый пароль */}
              <div>
                <label className="block text-xs font-semibold text-textMuted mb-1.5">
                  Новый пароль
                </label>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Минимум 6 символов"
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm text-textMain focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Подтверждение */}
              <div>
                <label className="block text-xs font-semibold text-textMuted mb-1.5">
                  Повторите новый пароль
                </label>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Повторите новый пароль"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm text-textMain focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isChangingPassword}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-sm shadow-md active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isChangingPassword ? 'Обновление...' : 'Обновить пароль'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
