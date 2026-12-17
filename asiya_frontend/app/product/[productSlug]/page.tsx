import type { Metadata } from 'next';
import ProductDetailClient from './ProductDetailClient';

const API_BASE = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://asiya.kz';

interface Props {
  params: {
    productSlug: string;
  };
}

interface ProductResponse {
  id: number;
  name: string;
  sku: string;
  description?: string;
  image?: string | null;
  price?: number | null;
}

async function getProduct(slugOrId: string): Promise<ProductResponse | null> {
  try {
    // 1. Если слаг числовой, запрашиваем детальную карточку напрямую
    if (/^\d+$/.test(slugOrId)) {
      const res = await fetch(`${API_BASE}/products/${slugOrId}/`, { next: { revalidate: 60 } });
      if (res.ok) {
        return (await res.json()) as ProductResponse;
      }
    }

    // 2. Иначе ищем в каталоге товаров
    const listRes = await fetch(`${API_BASE}/products/`, { next: { revalidate: 60 } });
    if (listRes.ok) {
      const listData = await listRes.json();
      const list: ProductResponse[] = Array.isArray(listData) ? listData : listData.results || [];
      const found = list.find(
        (p) =>
          String(p.id) === slugOrId ||
          p.sku?.toLowerCase() === slugOrId.toLowerCase() ||
          encodeURIComponent(p.name?.toLowerCase()) === slugOrId.toLowerCase()
      );
      if (found) return found;
    }
  } catch (err) {
    console.error('Ошибка получения данных товара для generateMetadata:', err);
  }
  return null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct(params.productSlug);

  if (!product) {
    return {
      title: 'Товар купить с доставкой в Костанае | Азия',
      description: 'Доставка свежих продуктов и товаров для дома в Костанае из сети супермаркетов «Азия».',
    };
  }

  const name = product.name || 'Товар';
  const price = product.price ? `${Math.round(product.price)}` : '';
  const rawDesc = (product.description || 'Свежие качественные продукты в супермаркетах «Азия» в Костанае')
    .replace(/\s+/g, ' ')
    .trim();
  const description = price ? `${rawDesc}. Цена: ${price} тенге.` : rawDesc;
  const title = `${name} купить с доставкой в Костанае | Азия`;

  // Подготовка абсолютного URL изображения для превью в WhatsApp, Telegram и соцсетях
  let imageUrl = product.image || '/og-image.jpg';
  if (imageUrl && !imageUrl.startsWith('http://') && !imageUrl.startsWith('https://')) {
    imageUrl = `${SITE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  }

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/product/${params.productSlug}`,
      siteName: 'Азия — Сеть супермаркетов Костанай',
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 800,
          alt: name,
        },
      ],
      type: 'website',
      locale: 'ru_RU',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default function Page() {
  return <ProductDetailClient />;
}
