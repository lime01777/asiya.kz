'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useDebounceValue } from 'usehooks-ts';
import { Search, X, Loader2, ArrowRight, PackageOpen } from 'lucide-react';
import api from '@/lib/api';
import useStore from '@/store/useStore';
import { getProductImageUrl } from '@/lib/productImages';

export interface SuggestItem {
  id: number;
  name: string;
  sku: string;
  image?: string | null;
  price?: number | null;
  category_name?: string | null;
}

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  initialQuery?: string;
  autoFocus?: boolean;
}

/**
 * Выделяет жирным шрифтом совпавшую часть слова в названии товара
 */
function highlightMatch(text: string, query: string): React.ReactNode {
  const trimmed = query.trim();
  if (!trimmed) {
    return <span className="font-medium text-textMain">{text}</span>;
  }

  // Разбиваем запрос на отдельные слова (для мультисловного поиска)
  const words = trimmed
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (words.length === 0) {
    return <span className="font-medium text-textMain">{text}</span>;
  }

  const regex = new RegExp(`(${words.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <span className="text-textMain">
      {parts.map((part, i) => {
        const isMatch = words.some((w) => new RegExp(`^${w}$`, 'i').test(part));
        return isMatch ? (
          <strong
            key={i}
            className="font-black text-gray-950 underline decoration-brand/50 underline-offset-2"
          >
            {part}
          </strong>
        ) : (
          <span key={i} className="font-medium text-textMuted">
            {part}
          </span>
        );
      })}
    </span>
  );
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = 'Искать товары (молоко, багет, мясо, сыр)...',
  className = '',
  inputClassName = '',
  initialQuery = '',
  autoFocus = false,
}) => {
  const router = useRouter();
  const { selectedStore } = useStore();

  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [debouncedQuery] = useDebounceValue(searchQuery, 300);

  const [suggestions, setSuggestions] = useState<SuggestItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Синхронизация initialQuery, если меняется извне (например, при переходе между страницами)
  useEffect(() => {
    if (initialQuery !== undefined) {
      setSearchQuery(initialQuery);
    }
  }, [initialQuery]);

  // Запрос подсказок при изменении debouncedQuery (300мс)
  useEffect(() => {
    const trimmed = debouncedQuery.trim();

    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    api
      .get<SuggestItem[]>('/search/suggest/', {
        params: {
          q: trimmed,
          store_id: selectedStore || undefined,
        },
      })
      .then((res) => {
        if (isMounted) {
          const results = Array.isArray(res.data) ? res.data : [];
          setSuggestions(results.slice(0, 5));
          setIsLoading(false);
          setSelectedIndex(-1);
        }
      })
      .catch((err) => {
        console.error('Ошибка загрузки подсказок поиска:', err);
        if (isMounted) {
          setSuggestions([]);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [debouncedQuery, selectedStore]);

  // Управление видимостью выпадающего списка
  useEffect(() => {
    const shouldBeOpen = isFocused && searchQuery.trim().length >= 2;
    setIsOpen(shouldBeOpen);
  }, [isFocused, searchQuery]);

  // Закрытие при клике вне компонента
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setIsFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleNavigateToSearch = (query: string) => {
    const cleanQuery = query.trim();
    if (!cleanQuery) return;

    setIsOpen(false);
    setIsFocused(false);
    inputRef.current?.blur();
    router.push(`/search?q=${encodeURIComponent(cleanQuery)}`);
  };

  const handleSelectProduct = (item: SuggestItem) => {
    setIsOpen(false);
    setIsFocused(false);
    inputRef.current?.blur();
    router.push(`/product/${item.sku || item.id}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
      handleSelectProduct(suggestions[selectedIndex]);
    } else if (searchQuery.trim()) {
      handleNavigateToSearch(searchQuery);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    }
  };

  const handleClear = () => {
    setSearchQuery('');
    setSuggestions([]);
    setSelectedIndex(-1);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const isSearching =
    isLoading ||
    (searchQuery.trim().length >= 2 && searchQuery !== debouncedQuery);

  const formatPrice = (price?: number | null) => {
    if (price === undefined || price === null) return null;
    return `${Math.round(price).toLocaleString('ru-RU')} ₸`;
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Форма поиска */}
      <form
        onSubmit={handleSubmit}
        className={`relative flex items-center bg-gray-100 rounded-xl px-3.5 sm:px-4 py-2 border transition-all shadow-xs ${
          isOpen || isFocused
            ? 'border-brand bg-white ring-2 ring-brand/10'
            : 'border-transparent hover:bg-gray-200/70'
        } ${inputClassName}`}
      >
        <button
          type="submit"
          className="mr-2.5 text-gray-400 hover:text-brand transition-colors cursor-pointer flex-shrink-0"
          aria-label="Искать"
        >
          <Search className="w-4 h-4" />
        </button>

        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoFocus={autoFocus}
          autoComplete="off"
          className="w-full bg-transparent outline-none text-base sm:text-sm text-textMain placeholder:text-gray-400 font-medium"
        />

        {/* 2. Состояние загрузки (элегантный спиннер) и 4. Кнопка очистки (крестик X) */}
        <div className="flex items-center gap-1.5 ml-1 flex-shrink-0">
          {isSearching && (
            <div className="flex items-center justify-center p-0.5 animate-in fade-in duration-150" title="Поиск товаров...">
              <Loader2 className="w-4 h-4 text-brand animate-spin" />
            </div>
          )}

          {searchQuery && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-200/80 active:scale-95 transition-all cursor-pointer select-none"
              aria-label="Очистить поиск"
              title="Очистить строку поиска"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>

      {/* Выпадающий список подсказок (Suggest Dropdown) */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-surface rounded-2xl shadow-premium border border-gray-100 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
          {isLoading && suggestions.length === 0 ? (
            <div className="p-5 flex items-center justify-center gap-2.5 text-textMuted text-xs">
              <Loader2 className="w-4 h-4 animate-spin text-brand" />
              <span>Поиск свежих продуктов в «Азия»...</span>
            </div>
          ) : suggestions.length > 0 ? (
            <div className="p-1.5 space-y-1">
              <div className="px-3 pt-2 pb-1 text-[11px] font-bold text-textMuted uppercase tracking-wider flex items-center justify-between">
                <span>Товары в наличии</span>
                <span className="text-[10px] lowercase text-gray-400 font-normal">
                  найдено: {suggestions.length}
                </span>
              </div>

              {suggestions.map((item, index) => {
                const isSelected = selectedIndex === index;
                const imageUrl = getProductImageUrl(
                  item.sku,
                  item.name,
                  null,
                  item.image
                );

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectProduct(item)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`w-full flex items-center gap-3 p-2 rounded-xl transition-all text-left cursor-pointer ${
                      isSelected
                        ? 'bg-red-50/80 text-brand'
                        : 'hover:bg-gray-50 text-textMain'
                    }`}
                  >
                    {/* Миниатюра фото товара */}
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-50 border border-gray-100 flex items-center justify-center">
                      <Image
                        src={imageUrl}
                        alt={item.name}
                        fill
                        sizes="40px"
                        loading="lazy"
                        className="object-cover"
                      />
                    </div>

                    {/* Название с подсветкой совпадений и категория */}
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="text-xs sm:text-sm line-clamp-1">
                        {highlightMatch(item.name, searchQuery)}
                      </div>
                      {item.category_name && (
                        <div className="text-[11px] text-textMuted line-clamp-1 mt-0.5">
                          {item.category_name}
                        </div>
                      )}
                    </div>

                    {/* Актуальная цена */}
                    {item.price !== undefined && item.price !== null && (
                      <div className="text-right flex-shrink-0">
                        <span className="text-xs sm:text-sm font-extrabold text-emerald-700">
                          {formatPrice(item.price)}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}

              {/* Кнопка "Все результаты по запросу" */}
              <div className="pt-1.5 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => handleNavigateToSearch(searchQuery)}
                  className="w-full py-2.5 px-3 text-center text-xs font-bold text-brand hover:text-brandHover hover:bg-red-50/70 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer group"
                >
                  <Search className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                  <span>
                    Все результаты по запросу «
                    <span className="underline underline-offset-2">
                      {searchQuery.trim()}
                    </span>
                    »
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          ) : (
            /* Пустое состояние в выпадашке */
            <div className="p-6 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-inner border border-amber-200/60">
                <PackageOpen className="w-6 h-6 stroke-[1.8]" />
              </div>
              <p className="text-xs sm:text-sm font-bold text-textMain">
                Мы не нашли &laquo;{searchQuery.trim()}&raquo;, но у нас много других свежих продуктов
              </p>
              <p className="text-[11px] text-textMuted max-w-xs mx-auto">
                Попробуйте проверить опечатки или нажать Enter для перехода в каталог
              </p>
              <button
                type="button"
                onClick={() => handleNavigateToSearch(searchQuery)}
                className="mt-2 text-xs font-bold text-brand hover:text-brandHover underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Смотреть все предложения</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
