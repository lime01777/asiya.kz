import type { Metadata } from 'next';
import CategoryDetailClient from './CategoryDetailClient';

const API_BASE = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://asiya.kz';

interface Props {
  params: {
    categorySlug: string;
  };
}

interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  children?: CategoryItem[];
}

const CATEGORY_NAMES_FALLBACK: Record<string, string> = {
  bakery: 'Собственная пекарня и сдоба',
  produce: 'Фрукты, овощи и зелень',
  dairy: 'Молочные продукты и сыры',
  meat: 'Мясо, птица и гастрономия',
  grocery: 'Бакалея и крупы',
  beverages: 'Напитки, соки и воды',
};

async function getCategory(slug: string): Promise<CategoryItem | null> {
  try {
    const res = await fetch(`${API_BASE}/categories/`, { next: { revalidate: 300 } });
    if (res.ok) {
      const categories: CategoryItem[] = await res.json();
      const findCategory = (cats: CategoryItem[]): CategoryItem | null => {
        for (const cat of cats) {
          if (cat.slug === slug) return cat;
          if (cat.children && Array.isArray(cat.children)) {
            const foundChild = findCategory(cat.children);
            if (foundChild) return foundChild;
          }
        }
        return null;
      };
      const found = findCategory(categories);
      if (found) return found;
    }
  } catch (err) {
    console.error('Ошибка получения категории для generateMetadata:', err);
  }
  return null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory(params.categorySlug);
  const catName = category?.name || CATEGORY_NAMES_FALLBACK[params.categorySlug] || params.categorySlug;

  const title = `${catName} купить с доставкой в Костанае | Азия`;
  const description = `Купить ${catName.toLowerCase()} с быстрой доставкой на дом в Костанае. Большой ассортимент свежих продуктов из сети супермаркетов «Азия» по выгодным ценам.`;
  const ogImageUrl = `${SITE_URL}/og-category.jpg`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/catalog/${params.categorySlug}`,
      siteName: 'Азия — Сеть супермаркетов Костанай',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: catName,
        },
      ],
      type: 'website',
      locale: 'ru_RU',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default function Page() {
  return <CategoryDetailClient />;
}
