export interface Category {
  id: number;
  name: string;
  slug: string;
  parent?: number | null;
  children?: Array<{ id: number; name: string; slug: string }>;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  barcode: string;
  description: string;
  image: string | null;
  is_weight: boolean;
  category: Category | null;
  price: string | null;
  stock: string;
}

export interface Store {
  id: number;
  name: string;
  address: string;
  phone: string;
  is_active: boolean;
}

export interface UserProfile {
  id: number;
  phone: string;
  name: string;
  username?: string;
  email?: string;
  address?: string;
  is_staff?: boolean;
  bonus_card_number?: string;
  bonus_points?: number;
  created?: boolean;
}

export interface CartItem {
  id?: number;
  product_id: number;
  product?: Product | {
    id: number;
    name: string;
    sku: string;
    barcode: string;
    is_weight: boolean;
    category_name?: string;
    image?: string | null;
  };
  name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  is_weight: boolean;
  image?: string | null;
  available_stock?: number;
}

export interface Review {
  id: number;
  user: number;
  user_name: string;
  product: number;
  rating: number;
  text: string;
  created_at: string;
  is_approved: boolean;
}

export interface PromoCodeInfo {
  code: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  discount_amount?: number;
}

