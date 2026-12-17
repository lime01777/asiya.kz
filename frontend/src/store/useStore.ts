import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';
import { Cart } from '@/types/cart';

export interface StoreItem {
  id: number;
  name: string;
  address: string;
  phone: string;
  is_active: boolean;
}

export interface StoreState {
  selectedStore: number | null;
  setSelectedStore: (storeId: number | null) => void;

  // Cart state
  cart: Cart | null;
  isCartOpen: boolean;
  isCartLoading: boolean;
  setIsCartOpen: (open: boolean) => void;
  setCart: (cart: Cart | null) => void;

  // Cart API actions
  fetchCart: (storeId?: number | null) => Promise<Cart | null>;
  addToCart: (
    productId: number,
    quantity: number,
    storeId?: number | null
  ) => Promise<{ success: boolean; message?: string; error?: string }>;
  updateCartItemQuantity: (
    itemId: number,
    quantity: number
  ) => Promise<{ success: boolean; error?: string }>;
  removeCartItem: (
    itemId: number
  ) => Promise<{ success: boolean; error?: string }>;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      selectedStore: null,
      setSelectedStore: (storeId) => {
        set({ selectedStore: storeId });
        // Automatically sync cart for the new store
        if (storeId) {
          get().fetchCart(storeId);
        }
      },

      cart: null,
      isCartOpen: false,
      isCartLoading: false,

      setIsCartOpen: (open) => set({ isCartOpen: open }),
      setCart: (cart) => set({ cart }),

      fetchCart: async (storeId) => {
        try {
          set({ isCartLoading: true });
          const targetStore = storeId ?? get().selectedStore;
          const params = targetStore ? { store_id: targetStore } : undefined;
          const res = await api.get<Cart>('/cart/', { params });
          set({ cart: res.data, isCartLoading: false });
          return res.data;
        } catch (err) {
          console.error('Failed to fetch cart:', err);
          set({ isCartLoading: false });
          return null;
        }
      },

      addToCart: async (productId, quantity, storeId) => {
        try {
          const targetStore = storeId ?? get().selectedStore;
          const payload: { product_id: number; quantity: number; store_id?: number } = {
            product_id: productId,
            quantity: quantity,
          };
          if (targetStore) {
            payload.store_id = targetStore;
          }

          const res = await api.post('/cart/add/', payload);
          // Backend returns { message, item, cart }
          if (res.data?.cart) {
            set({ cart: res.data.cart });
          } else {
            // Refetch to be completely in sync
            await get().fetchCart(targetStore);
          }

          return { success: true, message: res.data?.message || 'Товар добавлен в корзину' };
        } catch (err: unknown) {
          console.error('Error adding to cart:', err);
          let errorMsg = 'Не удалось добавить товар в корзину';
          if (typeof err === 'object' && err !== null && 'response' in err) {
            const data = (err as { response?: { data?: { error?: string; detail?: string } } }).response?.data;
            if (data?.error) errorMsg = data.error;
            else if (data?.detail) errorMsg = data.detail;
          }
          return { success: false, error: errorMsg };
        }
      },

      updateCartItemQuantity: async (itemId, quantity) => {
        try {
          const res = await api.patch(`/cart/update/${itemId}/`, { quantity });
          if (res.data?.cart) {
            set({ cart: res.data.cart });
          } else {
            await get().fetchCart();
          }
          return { success: true };
        } catch (err: unknown) {
          console.error('Error updating cart item:', err);
          let errorMsg = 'Не удалось изменить количество товара';
          if (typeof err === 'object' && err !== null && 'response' in err) {
            const data = (err as { response?: { data?: { error?: string; detail?: string } } }).response?.data;
            if (data?.error) errorMsg = data.error;
            else if (data?.detail) errorMsg = data.detail;
          }
          return { success: false, error: errorMsg };
        }
      },

      removeCartItem: async (itemId) => {
        try {
          const res = await api.delete(`/cart/remove/${itemId}/`);
          if (res.data?.cart) {
            set({ cart: res.data.cart });
          } else {
            await get().fetchCart();
          }
          return { success: true };
        } catch (err: unknown) {
          console.error('Error removing cart item:', err);
          let errorMsg = 'Не удалось удалить товар из корзины';
          if (typeof err === 'object' && err !== null && 'response' in err) {
            const data = (err as { response?: { data?: { error?: string; detail?: string } } }).response?.data;
            if (data?.error) errorMsg = data.error;
          }
          return { success: false, error: errorMsg };
        }
      },
    }),
    {
      name: 'asiya-store-storage',
      // Persist selectedStore, keep cart in sync via API
      partialize: (state) => ({ selectedStore: state.selectedStore }),
    }
  )
);
