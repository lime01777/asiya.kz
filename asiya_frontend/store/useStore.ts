import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';
import { CartItem, Product, UserProfile } from '@/types';

/**
 * Округление денежных сумм (в тенге) с гарантией отсутствия хвостов float (например, 1282.5000000000002).
 */
export const roundMoney = (val: number | string): number => {
  const sanitized = typeof val === 'string' ? val.replace(',', '.').trim() : val;
  const num = typeof sanitized === 'number' ? sanitized : parseFloat(String(sanitized ?? 0));
  if (isNaN(num) || num < 0) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
};

/**
 * Округление количества: до 3 знаков (грамм) для весовых товаров или целое для штучных.
 * Поддерживает запятую и точку для ввода пользователем (например 1,5 кг или 0.25 кг).
 */
export const roundQty = (qty: number | string, isWeight: boolean): number => {
  const sanitized = typeof qty === 'string' ? qty.replace(',', '.').trim() : qty;
  const num = typeof sanitized === 'number' ? sanitized : parseFloat(String(sanitized ?? (isWeight ? 0.5 : 1)));
  if (isNaN(num) || num < 0) return isWeight ? 0.5 : 1;
  return isWeight ? Math.round((num + Number.EPSILON) * 1000) / 1000 : Math.round(num);
};

/**
 * Форматирование цен для вывода в UI (с разделением тысяч и корректным отображением тиынов).
 */
export const formatPrice = (amount: number | string): string => {
  const num = roundMoney(amount);
  return num.toLocaleString('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
};

/**
 * Преобразует элемент корзины (как локальный, так и полученный от Django REST API)
 * к строго типизированной структуре CartItem с гарантированными числовыми полями,
 * правильным product_id и именем.
 */
export const normalizeCartItem = (item: any): CartItem => {
  const product = item.product || {};
  const productId = item.product_id ?? product.id ?? item.id;
  const name = item.name ?? product.name ?? 'Товар';
  const isWeight = Boolean(item.is_weight ?? product.is_weight ?? false);
  const quantity = roundQty(item.quantity ?? (isWeight ? 0.5 : 1), isWeight);
  const unitPrice = roundMoney(item.unit_price ?? item.price ?? product.price ?? 0);
  const calculatedTotal = roundMoney(quantity * unitPrice);
  const totalPrice = item.total_price != null ? roundMoney(item.total_price) : calculatedTotal;
  const image = item.image ?? product.image ?? null;

  // Извлекаем актуальный остаток на складе
  let stock: number | undefined = undefined;
  if (item.available_stock !== undefined && item.available_stock !== null) {
    stock = roundQty(item.available_stock, isWeight);
  } else if (product.stock !== undefined && product.stock !== null && product.stock !== '') {
    stock = roundQty(product.stock, isWeight);
  }

  return {
    id: item.id,
    product_id: Number(productId),
    name,
    quantity,
    unit_price: unitPrice,
    total_price: totalPrice,
    is_weight: isWeight,
    image,
    available_stock: stock,
    product: {
      id: Number(productId),
      name,
      sku: product.sku || '',
      barcode: product.barcode || '',
      is_weight: isWeight,
      category_name: product.category_name,
      image,
    },
  };
};

export interface StoreState {
  selectedStore: number | null;
  setSelectedStore: (storeId: number | null) => void;
  switchStore: (storeId: number) => Promise<{
    success: boolean;
    status?: string;
    message?: string;
    warnings?: string[];
    removedItems?: string[];
    adjustedItems?: string[];
    priceChanges?: string[];
    error?: string;
  }>;
  cart: CartItem[];
  setCart: (cart: CartItem[] | any[] | ((prev: CartItem[]) => CartItem[] | any[])) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isAuthOpen: boolean;
  setIsAuthOpen: (open: boolean) => void;
  quickViewProduct: Product | any | null;
  setQuickViewProduct: (product: Product | any | null) => void;
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  accessToken: string | null;
  refreshToken: string | null;
  setTokens: (accessToken: string | null, refreshToken: string | null) => void;
  logout: () => void;

  // Действия с корзиной
  addToCart: (product: Product | any, quantity?: number) => Promise<{ success: boolean; message?: string; error?: string }>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  clearCart: () => void;
  syncCartWithBackend: (storeId?: number | null) => Promise<void>;

  // Промокод
  promoCode: string | null;
  discountAmount: number;
  applyPromo: (code: string) => Promise<{ success: boolean; message?: string; error?: string; discount?: number }>;
  removePromo: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      selectedStore: 7, // Единый центральный склад онлайн-сборки: ЖК «Жана Кала» (id: 7)
      setSelectedStore: (storeId) => {
        const prevStore = get().selectedStore;
        set({ selectedStore: storeId });
        if (storeId && storeId !== prevStore) {
          if (get().cart.length > 0) {
            get().switchStore(storeId).then((result) => {
              if (result.removedItems?.length) {
                toast.error(`Из корзины удалены товары, отсутствующие в новом филиале (${result.removedItems.length})`);
              }
              if (result.adjustedItems?.length) {
                toast(`Количество некоторых позиций скорректировано по остатку на складе филиала`);
              }
            });
          } else {
            get().syncCartWithBackend(storeId);
          }
        }
      },

      switchStore: async (newStoreId: number) => {
        try {
          const payload = {
            store_id: newStoreId,
            items: get().cart.map((i) => ({
              product_id: i.product_id,
              quantity: i.quantity,
            })),
          };
          const res = await api.post('/cart/switch-store/', payload);
          set({ selectedStore: newStoreId });

          if (res.data?.cart?.items && Array.isArray(res.data.cart.items)) {
            set({ cart: res.data.cart.items.map(normalizeCartItem) });
          } else {
            set({ cart: [] });
          }

          if (res.data?.cart?.promo_code) {
            const pCode = typeof res.data.cart.promo_code === 'object'
              ? res.data.cart.promo_code.code
              : res.data.cart.promo_code;
            const pDisc = roundMoney(res.data.cart.discount_amount || 0);
            set({ promoCode: pCode || null, discountAmount: pDisc });
          } else if (!res.data?.cart?.items?.length) {
            set({ promoCode: null, discountAmount: 0 });
          }

          return {
            success: true,
            status: res.data?.status,
            message: res.data?.message,
            warnings: res.data?.warnings || [],
            removedItems: res.data?.removed_items || [],
            adjustedItems: res.data?.adjusted_items || [],
            priceChanges: res.data?.price_changes || [],
          };
        } catch (err) {
          console.error('Ошибка переключения филиала:', err);
          set({ selectedStore: newStoreId });
          await get().syncCartWithBackend(newStoreId);
          return { success: false, error: 'Ошибка переключения филиала на сервере' };
        }
      },

      cart: [],
      setCart: (cart) =>
        set((state) => {
          const raw = typeof cart === 'function' ? cart(state.cart) : cart;
          let items: any[] = [];
          if (Array.isArray(raw)) {
            items = raw;
          } else if (raw && Array.isArray((raw as any).items)) {
            items = (raw as any).items;
          }
          return { cart: items.map(normalizeCartItem) };
        }),

      isCartOpen: false,
      setIsCartOpen: (open) => set({ isCartOpen: open }),

      isAuthOpen: false,
      setIsAuthOpen: (open) => set({ isAuthOpen: open }),

      quickViewProduct: null,
      setQuickViewProduct: (product) => set({ quickViewProduct: product }),

      user: null,
      setUser: (user) => set({ user }),
      accessToken: null,
      refreshToken: null,
      setTokens: (accessToken, refreshToken) => {
        if (typeof window !== 'undefined') {
          if (accessToken) localStorage.setItem('asiya_access_token', accessToken);
          else localStorage.removeItem('asiya_access_token');

          if (refreshToken) localStorage.setItem('asiya_refresh_token', refreshToken);
          else localStorage.removeItem('asiya_refresh_token');
        }
        set({ accessToken, refreshToken });
      },
      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('asiya_access_token');
          localStorage.removeItem('asiya_refresh_token');
        }
        set({ user: null, accessToken: null, refreshToken: null });
      },

      syncCartWithBackend: async (storeId) => {
        try {
          const targetStore = storeId ?? get().selectedStore;
          const params = targetStore ? { store_id: targetStore } : undefined;
          const res = await api.get('/cart/', { params });
          if (res.data?.items && Array.isArray(res.data.items)) {
            if (res.data.items.length > 0) {
              set({ cart: res.data.items.map(normalizeCartItem) });
            } else if (get().cart.length > 0) {
              // Если на сервере корзина пуста (новая сессия), отправляем локально сохраненную корзину
              await get().switchStore(targetStore || 1);
            }
          }
          if (res.data?.promo_code) {
            const pCode = typeof res.data.promo_code === 'object' ? res.data.promo_code.code : res.data.promo_code;
            const pDisc = parseFloat(String(res.data.discount_amount || '0'));
            set({
              promoCode: pCode || null,
              discountAmount: isNaN(pDisc) ? 0 : pDisc,
            });
          }
        } catch (err) {
          console.warn('Не удалось синхронизировать корзину с сервером:', err);
        }
      },

      addToCart: async (product, quantity) => {
        const storeId = get().selectedStore;
        const isWeight = Boolean(product.is_weight);
        const priceNum = roundMoney(product.price || 0);
        const defaultQty = isWeight ? 0.5 : 1;
        const qty = quantity !== undefined
          ? roundQty(quantity, isWeight)
          : defaultQty;

        // 1. Оптимистичное мгновенное обновление локальной корзины
        const currentCart = [...get().cart];
        const existingIndex = currentCart.findIndex(
          (item) => item.product_id === product.id || item.product?.id === product.id
        );

        if (existingIndex > -1) {
          const newQty = roundQty(currentCart[existingIndex].quantity + qty, isWeight);
          const unitPrice = roundMoney(currentCart[existingIndex].unit_price);

          currentCart[existingIndex] = {
            ...currentCart[existingIndex],
            quantity: newQty,
            total_price: roundMoney(newQty * unitPrice),
          };
        } else {
          currentCart.push(
            normalizeCartItem({
              product_id: product.id,
              name: product.name,
              quantity: qty,
              unit_price: priceNum,
              total_price: roundMoney(qty * priceNum),
              is_weight: isWeight,
              image: product.image,
              available_stock: parseFloat(String(product.stock || '0')),
              product,
            })
          );
        }
        set({ cart: currentCart });

        // 2. Синхронизация с бэкендом
        try {
          const payload: { product_id: number; quantity: number; store_id?: number } = {
            product_id: product.id,
            quantity: qty,
          };
          if (storeId) {
            payload.store_id = storeId;
          }

          const res = await api.post('/cart/add/', payload);
          if (res.data?.cart?.items) {
            set({ cart: res.data.cart.items.map(normalizeCartItem) });
          }
          return {
            success: true,
            message: res.data?.message || `Товар «${product.name}» добавлен в корзину`,
          };
        } catch (err: unknown) {
          console.error('Ошибка добавления товара в корзину на сервере:', err);
          let errorMsg = 'Не удалось добавить товар в корзину';
          if (typeof err === 'object' && err !== null && 'response' in err) {
            const data = (err as { response?: { data?: { error?: string; detail?: string; details?: string[] } } }).response?.data;
            if (data?.details && Array.isArray(data.details)) errorMsg = data.details.join(' ');
            else if (data?.error) errorMsg = data.error;
            else if (data?.detail) errorMsg = data.detail;
          }
          return { success: false, error: errorMsg };
        }
      },

      updateQuantity: async (productId, quantity) => {
        const currentCart = [...get().cart];
        const itemIndex = currentCart.findIndex(
          (i) => i.product_id === productId || i.product?.id === productId
        );
        if (itemIndex === -1) return;

        const item = currentCart[itemIndex];
        const newQty = roundQty(quantity, item.is_weight);

        if (newQty <= 0) {
          get().removeFromCart(productId);
          return;
        }

        // Защита от превышения доступного остатка на складе
        if (
          item.available_stock !== undefined &&
          item.available_stock > 0 &&
          newQty > item.available_stock
        ) {
          const unit = item.is_weight ? 'кг' : 'шт';
          toast.error(`Доступно только ${item.available_stock} ${unit}`);
          return;
        }

        const unitPrice = roundMoney(item.unit_price);
        currentCart[itemIndex] = {
          ...item,
          quantity: newQty,
          total_price: roundMoney(newQty * unitPrice),
        };
        // Мгновенный пересчет в Zustand store (без задержек и моргания UI)
        set({ cart: currentCart });

        // Фоновая синхронизация с бэкендом
        if (item.id) {
          try {
            const res = await api.patch(`/cart/update/${item.id}/`, { quantity: newQty });
            // Предотвращаем состояние гонки при быстрых кликах:
            // обновляем корзину из ответа только если локальное количество не изменилось повторно
            const latestItem = get().cart.find((ci) => ci.product_id === productId);
            if (latestItem && latestItem.quantity === newQty && res.data?.cart?.items) {
              set({ cart: res.data.cart.items.map(normalizeCartItem) });
            }
          } catch (err: unknown) {
            console.error('Ошибка изменения количества на сервере:', err);
            const errData = (err as { response?: { data?: { available_stock?: number | string; error?: string; detail?: string } } })?.response?.data;
            const maxStock = errData?.available_stock !== undefined
              ? parseFloat(String(errData.available_stock))
              : undefined;

            if (maxStock !== undefined) {
              const unit = item.is_weight ? 'кг' : 'шт';
              toast.error(`Доступно только ${maxStock} ${unit}`);
              // Корректируем корзину под актуальный остаток на складе
              set((state) => ({
                cart: state.cart.map((ci) =>
                  ci.product_id === productId
                    ? {
                        ...ci,
                        available_stock: maxStock,
                        quantity: Math.min(ci.quantity, maxStock),
                        total_price: roundMoney(Math.min(ci.quantity, maxStock) * ci.unit_price),
                      }
                    : ci
                ),
              }));
            } else if (errData?.error) {
              toast.error(errData.error);
            }
          }
        }
      },

      removeFromCart: async (productId) => {
        const itemToRemove = get().cart.find(
          (i) => i.product_id === productId || i.product?.id === productId
        );
        const filtered = get().cart.filter(
          (item) => item.product_id !== productId && item.product?.id !== productId
        );
        set({ cart: filtered });

        if (itemToRemove?.id) {
          try {
            const res = await api.delete(`/cart/remove/${itemToRemove.id}/`);
            if (res.data?.cart?.items) {
              set({ cart: res.data.cart.items.map(normalizeCartItem) });
            }
          } catch (err) {
            console.error('Ошибка удаления позиции на сервере:', err);
          }
        }
      },

      clearCart: () => {
        set({ cart: [], promoCode: null, discountAmount: 0 });
        api.delete('/cart/clear/').catch(() => {});
      },

      promoCode: null,
      discountAmount: 0,

      applyPromo: async (code: string) => {
        const cleanCode = (code || '').trim();
        if (!cleanCode) {
          return { success: false, error: 'Пожалуйста, введите промокод' };
        }

        try {
          const res = await api.post('/cart/apply-promo/', { code: cleanCode });
          const discount = parseFloat(String(res.data?.discount_amount || '0'));
          const promo = res.data?.promo_code || cleanCode;

          set({
            promoCode: promo,
            discountAmount: isNaN(discount) ? 0 : discount,
          });

          if (res.data?.cart?.items && Array.isArray(res.data.cart.items)) {
            set({ cart: res.data.cart.items.map(normalizeCartItem) });
          }

          return {
            success: true,
            message: res.data?.message || `Промокод «${promo}» успешно применен!`,
            discount,
          };
        } catch (err: unknown) {
          console.error('Ошибка применения промокода:', err);
          let errorMsg = 'Неверный или недействительный промокод';
          if (typeof err === 'object' && err !== null && 'response' in err) {
            const data = (err as { response?: { data?: { error?: string; detail?: string } } }).response?.data;
            if (data?.error) errorMsg = data.error;
            else if (data?.detail) errorMsg = data.detail;
          }
          return { success: false, error: errorMsg };
        }
      },

      removePromo: () => {
        set({ promoCode: null, discountAmount: 0 });
      },
    }),
    {
      name: 'asiya-store-state',
      partialize: (state) => ({
        selectedStore: state.selectedStore,
        cart: state.cart,
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        promoCode: state.promoCode,
        discountAmount: state.discountAmount,
      }),
    }
  )
);

export default useStore;
