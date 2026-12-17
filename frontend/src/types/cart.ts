export interface CartProductShort {
  id: number;
  name: string;
  sku: string;
  barcode: string;
  is_weight: boolean;
  category_name?: string;
  image?: string | null;
}

export interface CartItem {
  id: number;
  product: CartProductShort;
  quantity: string | number;
  unit_price: string | number;
  total_price: string | number;
  available_stock: string | number;
  created_at: string;
  updated_at: string;
}

export interface Cart {
  id: number;
  store: number;
  store_name: string;
  store_address: string;
  session_key: string;
  total_items_count: number;
  total_price: string | number;
  items: CartItem[];
  created_at: string;
  updated_at: string;
}
