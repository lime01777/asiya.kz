/**
 * Фотографии высокого качества для каталога супермаркета «Азия».
 * Если у товара нет изображения из базы данных, используется сопоставление
 * по артикулу (SKU), названию или категории.
 */

export const PRODUCT_IMAGE_MAP: Record<string, string> = {
  // Выпечка
  'AZ-BAK-001': 'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?w=600&auto=format&fit=crop&q=80', // Хлеб формовой
  'AZ-BAK-002': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80', // Багет французский
  'AZ-BAK-003': 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop&q=80', // Рулет сдобный маковый
  'AZ-BAK-004': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80', // Самса с говядиной

  // Овощи и фрукты
  'AZ-PRD-001': 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&auto=format&fit=crop&q=80', // Бананы
  'AZ-PRD-002': 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80', // Яблоки Апорт
  'AZ-PRD-003': 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&auto=format&fit=crop&q=80', // Картофель
  'AZ-PRD-004': 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80', // Томаты
  'AZ-PRD-005': 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=600&auto=format&fit=crop&q=80', // Огурцы

  // Молочные продукты
  'AZ-DRY-001': 'https://images.unsplash.com/photo-1576186726188-c9d70843790f?w=600&auto=format&fit=crop&q=80', // Молоко ДЕП
  'AZ-DRY-002': 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=600&auto=format&fit=crop&q=80', // Кефир ДЕП
  'AZ-DRY-003': 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600&auto=format&fit=crop&q=80', // Сметана
  'AZ-DRY-004': 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=600&auto=format&fit=crop&q=80', // Масло сливочное
  'AZ-DRY-005': 'https://images.unsplash.com/photo-1559561853-08451507cbe7?w=600&auto=format&fit=crop&q=80', // Творог

  // Мясо и птица
  'AZ-MET-001': 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=600&auto=format&fit=crop&q=80', // Говядина мякоть
  'AZ-MET-002': 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=600&auto=format&fit=crop&q=80', // Филе куриной грудки
  'AZ-MET-003': 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=600&auto=format&fit=crop&q=80', // Пельмени домашние

  // Бакалея
  'AZ-GRO-001': 'https://images.unsplash.com/photo-1714842981153-ffeaf74e7a1a?w=600&auto=format&fit=crop&q=80', // Мука
  'AZ-GRO-002': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80', // Гречневая крупа
  'AZ-GRO-003': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80', // Масло подсолнечное

  // Напитки
  'AZ-BEV-001': 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&auto=format&fit=crop&q=80', // Чай Ассам
  'AZ-BEV-002': 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600&auto=format&fit=crop&q=80', // Вода Tassay
};

export const CATEGORY_IMAGE_MAP: Record<string, string> = {
  bakery: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
  produce: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600&auto=format&fit=crop&q=80',
  dairy: 'https://images.unsplash.com/photo-1576186726188-c9d70843790f?w=600&auto=format&fit=crop&q=80',
  meat: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=600&auto=format&fit=crop&q=80',
  grocery: 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=600&auto=format&fit=crop&q=80',
  beverages: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=600&auto=format&fit=crop&q=80',
};

export const CATEGORY_ICON_MAP: Record<string, string> = {
  bakery: '🥐',
  produce: '🍏',
  dairy: '🥛',
  meat: '🥩',
  grocery: '🌾',
  beverages: '🥤',
};

export function getProductImageUrl(sku?: string | null, name?: string | null, categorySlug?: string | null, backendImage?: string | null): string {
  if (backendImage && backendImage.trim().length > 0) {
    if (backendImage.includes('http%3A') || backendImage.includes('https%3A')) {
      const decoded = decodeURIComponent(backendImage.replace(/^.*\/media\//, ''));
      return decoded;
    }
    if (backendImage.startsWith('http://') || backendImage.startsWith('https://')) {
      return backendImage;
    }
  }

  if (sku && PRODUCT_IMAGE_MAP[sku]) {
    return PRODUCT_IMAGE_MAP[sku];
  }

  const lowerName = (name || '').toLowerCase();
  if (lowerName.includes('багет') || lowerName.includes('хлеб') || lowerName.includes('самса') || lowerName.includes('рулет')) {
    return 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80';
  }
  if (lowerName.includes('банан')) {
    return 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&auto=format&fit=crop&q=80';
  }
  if (lowerName.includes('яблок')) {
    return 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80';
  }
  if (lowerName.includes('томат') || lowerName.includes('помидор')) {
    return 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80';
  }
  if (lowerName.includes('огур')) {
    return 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=600&auto=format&fit=crop&q=80';
  }
  if (lowerName.includes('картоф')) {
    return 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&auto=format&fit=crop&q=80';
  }
  if (lowerName.includes('молок') || lowerName.includes('кефир') || lowerName.includes('творог') || lowerName.includes('сметан')) {
    return 'https://images.unsplash.com/photo-1576186726188-c9d70843790f?w=600&auto=format&fit=crop&q=80';
  }
  if (lowerName.includes('говядин') || lowerName.includes('мясо') || lowerName.includes('куриц') || lowerName.includes('филе') || lowerName.includes('пельмен')) {
    return 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=600&auto=format&fit=crop&q=80';
  }
  if (lowerName.includes('вод') || lowerName.includes('tassay') || lowerName.includes('чай') || lowerName.includes('сок')) {
    return 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600&auto=format&fit=crop&q=80';
  }
  if (lowerName.includes('масло') || lowerName.includes('мука') || lowerName.includes('гречк') || lowerName.includes('круп')) {
    return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80';
  }

  if (categorySlug && CATEGORY_IMAGE_MAP[categorySlug]) {
    return CATEGORY_IMAGE_MAP[categorySlug];
  }

  return 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80';
}

export function getProductGallery(
  sku?: string | null,
  name?: string | null,
  categorySlug?: string | null,
  backendImage?: string | null
): string[] {
  const mainImage = getProductImageUrl(sku, name, categorySlug, backendImage);
  const lowerName = (name || '').toLowerCase();

  if (lowerName.includes('томат') || lowerName.includes('помидор')) {
    return [
      mainImage,
      'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1582284540020-8acbe03f4924?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1561136594-7f68413baa99?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1518977822534-7049a61ee0c2?w=800&auto=format&fit=crop&q=80',
    ];
  }

  if (lowerName.includes('огур')) {
    return [
      mainImage,
      'https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590779033100-9f60a05a013d?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1627916607164-7b20241db935?w=800&auto=format&fit=crop&q=80',
    ];
  }

  if (lowerName.includes('банан')) {
    return [
      mainImage,
      'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1481349518771-20055b2a7b24?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=800&auto=format&fit=crop&q=80',
    ];
  }

  if (lowerName.includes('яблок')) {
    return [
      mainImage,
      'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=800&auto=format&fit=crop&q=80',
    ];
  }

  if (lowerName.includes('картоф')) {
    return [
      mainImage,
      'https://images.unsplash.com/photo-1508747703725-719777637510?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=800&auto=format&fit=crop&q=80',
    ];
  }

  if (lowerName.includes('молок') || lowerName.includes('кефир') || lowerName.includes('творог') || lowerName.includes('сметан')) {
    return [
      mainImage,
      'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1576186726188-c9d70843790f?w=800&auto=format&fit=crop&q=80',
    ];
  }

  if (lowerName.includes('хлеб') || lowerName.includes('багет') || lowerName.includes('выпечк') || lowerName.includes('рулет')) {
    return [
      mainImage,
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?w=800&auto=format&fit=crop&q=80',
    ];
  }

  if (lowerName.includes('говядин') || lowerName.includes('мясо') || lowerName.includes('куриц') || lowerName.includes('филе')) {
    return [
      mainImage,
      'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1558030006-450675393462?w=800&auto=format&fit=crop&q=80',
    ];
  }

  // Общий фоллбэк с 3 ракурсами на основе главного изображения
  return [
    mainImage,
    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800&auto=format&fit=crop&q=80',
  ];
}
