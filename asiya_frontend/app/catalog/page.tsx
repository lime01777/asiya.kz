import type { Metadata } from 'next';
import CategoryDetailClient from './[categorySlug]/CategoryDetailClient';

export const metadata: Metadata = {
  title: 'Каталог товаров с доставкой в Костанае | Супермаркет «Азия»',
  description:
    'Полный каталог продуктов питания и товаров супермаркета «Азия» в Костанае. Свежие овощи, фрукты, мясо, выпечка, бакалея и напитки с быстрой доставкой за 40 минут на дом.',
};

export default function CatalogRootPage() {
  return <CategoryDetailClient initialCategorySlug="" />;
}
