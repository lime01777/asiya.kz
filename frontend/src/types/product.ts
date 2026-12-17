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

export interface ProductsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Product[];
}
