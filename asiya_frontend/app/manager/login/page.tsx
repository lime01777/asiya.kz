'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, User, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';
import useStore from '@/store/useStore';

export default function ManagerLoginPage() {
  const router = useRouter();
  const { setTokens, setUser } = useStore();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMessage('Заполните логин и пароль');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await api.post('/manager/login/', {
        username: username.trim(),
        password,
      });

      if (res.data?.success && res.data?.access) {
        setTokens(res.data.access, res.data.refresh);
        setUser({
          id: res.data.user.id,
          username: res.data.user.username,
          name: res.data.user.full_name || res.data.user.username,
          phone: '',
          is_staff: Boolean(res.data.user.is_staff),
          bonus_points: 0,
        });

        toast.success(`Добро пожаловать, ${res.data.user.full_name || res.data.user.username}!`);
        router.push('/manager');
      } else {
        setErrorMessage('Не удалось войти. Проверьте введенные данные.');
      }
    } catch (err: unknown) {
      console.error('Ошибка входа менеджера:', err);
      const apiErr = err as { response?: { data?: { error?: string; detail?: string } } };
      const msg = apiErr.response?.data?.error || apiErr.response?.data?.detail || 'Неверный логин или пароль';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoManager = () => {
    setUsername('mgr_nurzhan');
    setPassword('manager123');
    setErrorMessage(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Логотип и заголовок */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-3 group">
            <div className="w-12 h-12 rounded-2xl bg-brand flex items-center justify-center text-white font-black text-xl shadow-lg shadow-brand/30 group-hover:scale-105 transition-transform">
              А
            </div>
            <div className="text-left">
              <span className="text-2xl font-black text-slate-900 tracking-tight block">АЗИЯ</span>
              <span className="text-[11px] font-bold text-brand uppercase tracking-widest block -mt-1">
                Супермаркет
              </span>
            </div>
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Служебный портал сборки и логистики</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Вход для менеджеров
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Управление заказами, сборка чеклистов и отправка курьером
          </p>
        </div>

        {/* Форма входа */}
        <div className="mt-8 bg-white py-8 px-5 sm:px-8 shadow-xl shadow-slate-200/50 rounded-3xl border border-slate-100">
          {errorMessage && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-800 text-sm">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Логин или номер телефона
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="mgr_nurzhan"
                  required
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Пароль сотрудника
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 rounded-xl bg-brand hover:bg-brandHover text-white font-bold text-base shadow-lg shadow-brand/25 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Войти в панель сборщика</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Быстрый вход для тестирования */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <div className="text-xs text-slate-500 mb-2 font-medium text-center">
              Быстрый вход для сотрудников смены:
            </div>
            <button
              type="button"
              onClick={fillDemoManager}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer text-center"
            >
              Заполнить данные менеджера (mgr_nurzhan)
            </button>
          </div>
        </div>

        {/* Ссылка на витрину */}
        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-slate-500 hover:text-brand transition-colors inline-flex items-center gap-1.5"
          >
            <span>← Вернуться на главную витрину магазина</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
