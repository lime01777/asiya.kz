import { MetadataRoute } from 'next';

const API_BASE = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://asiya.kz';

interface BackendCategory {
  id: number;
  name: string;
  slug: string;
  parent?: number | null;
  children?: BackendCategory[];
}

interface BackendProduct {
  id: number;
  name: string;
  sku: string;
  updated_at?: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // 1. Статические страницы
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/catalog`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/delivery`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/contacts`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ];

  // 2. Категории каталога (динамически с бэкенда)
  let categoryRoutes: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${API_BASE}/categories/`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const categories: BackendCategory[] = await res.json();
      const flattenCategories = (cats: BackendCategory[]): BackendCategory[] => {
        let result: BackendCategory[] = [];
        for (const cat of cats) {
          result.push(cat);
          if (cat.children && Array.isArray(cat.children)) {
            result = result.concat(flattenCategories(cat.children));
          }
        }
        return result;
      };

      const flat = flattenCategories(categories);
      categoryRoutes = flat.map((cat) => ({
        url: `${SITE_URL}/catalog/${cat.slug}`,
        lastModified: now,
        changeFrequency: 'daily' as const,
        priority: 0.8,
      }));
    }
  } catch (err) {
    console.error('Ошибка получения категорий для sitemap:', err);
  }

  // 3. Товары (динамически с бэкенда)
  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${API_BASE}/products/`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = await res.json();
      const products: BackendProduct[] = Array.isArray(data) ? data : data.results || [];
      productRoutes = products.map((prod) => ({
        url: `${SITE_URL}/product/${prod.id}`,
        lastModified: now,
        changeFrequency: 'daily' as const,
        priority: 0.8,
      }));
    }
  } catch (err) {
    console.error('Ошибка получения товаров для sitemap:', err);
  }

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
