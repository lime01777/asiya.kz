/**
 * Модуль аналитики и электронной коммерции (Ecommerce) для Яндекс.Метрики
 * Сеть супермаркетов «Азия» (asiya.kz)
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    ym?: (counterId: number | string, action: string, ...args: unknown[]) => void;
  }
}

export interface AnalyticsProduct {
  id: number | string;
  name: string;
  price?: number | string | null;
  sku?: string;
  category?: { name: string } | string | null;
  brand?: string;
  is_weight?: boolean;
}

export interface AnalyticsOrderItem {
  id?: number | string;
  product_id?: number | string;
  product?: {
    id: number | string;
    name: string;
    sku?: string;
    category?: { name: string } | string | null;
  };
  name?: string;
  price?: number | string;
  price_at_moment?: number | string;
  unit_price?: number | string;
  total_price?: number | string;
  quantity?: number | string;
}

export interface AnalyticsOrder {
  order_id?: number | string;
  id?: number | string;
  total_amount?: number | string;
  amount?: number | string;
  items?: AnalyticsOrderItem[];
}

export const YANDEX_METRIKA_ID =
  process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID || '99999999';

/**
 * Отправка события добавления товара в корзину (Ecommerce add)
 */
export function trackAddToCart(product: AnalyticsProduct, quantity: number = 1): void {
  if (typeof window === 'undefined') return;

  window.dataLayer = window.dataLayer || [];

  const priceNum = parseFloat(String(product.price || '0')) || 0;
  const categoryName =
    typeof product.category === 'object' && product.category?.name
      ? product.category.name
      : typeof product.category === 'string'
      ? product.category
      : 'Продукты';

  const productData = {
    id: String(product.sku || product.id),
    name: product.name,
    price: priceNum,
    brand: product.brand || 'Азия',
    category: categoryName,
    quantity: quantity,
  };

  const payload = {
    ecommerce: {
      currencyCode: 'KZT',
      add: {
        products: [productData],
      },
    },
  };

  window.dataLayer.push(payload);

  if (process.env.NODE_ENV !== 'production') {
    console.log('[Analytics Ecommerce] trackAddToCart:', payload);
  }

  if (typeof window.ym === 'function') {
    try {
      window.ym(YANDEX_METRIKA_ID, 'reachGoal', 'ADD_TO_CART', payload);
    } catch (e) {
      console.warn('[Analytics] ym reachGoal error:', e);
    }
  }
}

/**
 * Отправка события успешной покупки (Ecommerce purchase)
 */
export function trackPurchase(order: AnalyticsOrder): void {
  if (typeof window === 'undefined') return;

  window.dataLayer = window.dataLayer || [];

  const orderId = String(order.order_id || order.id || Date.now());
  const revenue = parseFloat(String(order.total_amount || order.amount || '0')) || 0;

  const products = (order.items || []).map((item) => {
    const id = String(
      item.product?.sku || item.product?.id || item.product_id || item.id || ''
    );
    const name = item.product?.name || item.name || `Товар #${id}`;
    const price =
      parseFloat(String(item.price_at_moment || item.unit_price || item.price || 0)) || 0;
    const qty = parseFloat(String(item.quantity || 1)) || 1;

    return {
      id,
      name,
      price,
      quantity: qty,
      brand: 'Азия',
    };
  });

  const payload = {
    ecommerce: {
      currencyCode: 'KZT',
      purchase: {
        actionField: {
          id: orderId,
          revenue: revenue,
        },
        products: products,
      },
    },
  };

  window.dataLayer.push(payload);

  if (process.env.NODE_ENV !== 'production') {
    console.log('[Analytics Ecommerce] trackPurchase:', payload);
  }

  if (typeof window.ym === 'function') {
    try {
      window.ym(YANDEX_METRIKA_ID, 'reachGoal', 'ORDER_PURCHASE', payload);
    } catch (e) {
      console.warn('[Analytics] ym reachGoal error:', e);
    }
  }
}

const analytics = {
  trackAddToCart,
  trackPurchase,
  YANDEX_METRIKA_ID,
};

export default analytics;
