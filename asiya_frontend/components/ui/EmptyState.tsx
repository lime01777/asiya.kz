import React from 'react';
import Link from 'next/link';
import { ShoppingCart, ShoppingBag, SearchX, ArrowRight, PackageX } from 'lucide-react';

export interface EmptyStateProps {
  type?: 'cart' | 'orders' | 'search' | 'generic';
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionText?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
  children?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  type = 'generic',
  icon,
  title,
  description,
  actionText,
  actionHref,
  onAction,
  className = '',
  children,
}) => {
  // Иконка по умолчанию в зависимости от типа
  const renderIcon = () => {
    if (icon) return icon;

    switch (type) {
      case 'cart':
        return (
          <div className="w-20 h-20 rounded-full bg-red-50 text-brand flex items-center justify-center shadow-inner">
            <ShoppingCart className="w-10 h-10 stroke-[1.8]" />
          </div>
        );
      case 'orders':
        return (
          <div className="w-20 h-20 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center shadow-inner">
            <PackageX className="w-10 h-10 stroke-[1.8]" />
          </div>
        );
      case 'search':
        return (
          <div className="w-20 h-20 rounded-full bg-red-50 text-brand flex items-center justify-center shadow-inner">
            <SearchX className="w-10 h-10 stroke-[1.8]" />
          </div>
        );
      default:
        return (
          <div className="w-20 h-20 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center shadow-inner">
            <ShoppingBag className="w-10 h-10 stroke-[1.8]" />
          </div>
        );
    }
  };

  return (
    <div
      className={`bg-surface rounded-3xl border border-gray-100 p-6 sm:p-10 text-center max-w-xl mx-auto shadow-premium space-y-5 ${className}`}
    >
      {/* Иконка */}
      <div className="flex justify-center">{renderIcon()}</div>

      {/* Текстовый блок */}
      <div className="space-y-2">
        <h2 className="text-xl sm:text-2xl font-black text-textMain tracking-tight">
          {title}
        </h2>
        {description && (
          <p className="text-xs sm:text-sm text-textMuted max-w-md mx-auto leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {/* Кастомный дополнительный контент (например, теги или популярные категории) */}
      {children}

      {/* Кнопка действия */}
      {(actionText || actionHref || onAction) && (
        <div className="pt-2 flex justify-center">
          {actionHref ? (
            <Link
              href={actionHref}
              onClick={onAction}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand hover:bg-brandHover text-white font-bold text-sm shadow-md shadow-brand/20 transition-all cursor-pointer active:scale-95"
            >
              <span>{actionText || 'Перейти в каталог'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand hover:bg-brandHover text-white font-bold text-sm shadow-md shadow-brand/20 transition-all cursor-pointer active:scale-95"
            >
              <span>{actionText || 'Перейти в каталог'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
