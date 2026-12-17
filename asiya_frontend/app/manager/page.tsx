'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';
import useStore from '@/store/useStore';
import {
  Package,
  Clock,
  MapPin,
  Phone,
  CheckCircle2,
  Truck,
  RotateCcw,
  Check,
  ChevronRight,
  X,
  User,
  Store as StoreIcon,
  Search,
  BarChart3,
  Archive,
  LogOut,
  Boxes,
  ExternalLink,
  Edit3,
  RefreshCw,
  Copy,
  Tag,
  Scale,
  AlertCircle,
  SlidersHorizontal,
  TrendingUp,
  Award,
  DollarSign,
  ShoppingBag,
  Layers,
  Activity,
  Calendar,
} from 'lucide-react';
import { getProductImageUrl } from '@/lib/productImages';

interface ManagerOrderItem {
  id: number;
  product: {
    id: number;
    name: string;
    sku: string;
    barcode?: string;
    image?: string | null;
    is_weight: boolean;
    category_name?: string;
  };
  quantity: string | number;
  price_at_moment: string | number;
  total_price: string | number;
}

interface ManagerOrder {
  id: number;
  store: number;
  store_name?: string;
  store_address?: string;
  total_amount: string | number;
  applied_bonuses?: string | number;
  accrued_bonuses?: string | number;
  client_name: string;
  client_phone: string;
  delivery_address: string;
  manager?: number | null;
  manager_name?: string | null;
  status: string;
  status_display: string;
  tracking_url?: string;
  items: ManagerOrderItem[];
  created_at: string;
  updated_at: string;
}

interface ManagerProduct {
  id: number;
  name: string;
  sku: string;
  barcode: string;
  description: string;
  image: string | null;
  is_weight: boolean;
  category_id: number;
  category_name: string;
  price: string;
  old_price: string | null;
  stock: string;
}

interface ProductCategoryOption {
  id: number;
  name: string;
}

type TabType = 'active' | 'archive' | 'products' | 'stats';

export default function ManagerDashboardPage() {
  const router = useRouter();
  const { user, setTokens, setUser } = useStore();

  const [activeTab, setActiveTab] = useState<TabType>('active');
  const [orders, setOrders] = useState<ManagerOrder[]>([]);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Выбранный заказ для детального Drawer-окна
  const [selectedOrder, setSelectedOrder] = useState<ManagerOrder | null>(null);

  // Состояние чеклиста сборщика для выбранного заказа: { [orderId]: { [itemId]: boolean } }
  const [pickedItems, setPickedItems] = useState<Record<number, Record<number, boolean>>>({});

  // Модальное окно вызова Яндекс Такси / Доставки
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState<boolean>(false);
  const [orderToDeliver, setOrderToDeliver] = useState<ManagerOrder | null>(null);
  const [deliveryLinkInput, setDeliveryLinkInput] = useState<string>('');
  const [isSubmittingDelivery, setIsSubmittingDelivery] = useState<boolean>(false);

  // Период аналитики в личном кабинете менеджера
  const [analyticsPeriod, setAnalyticsPeriod] = useState<'shift' | 'week' | 'month'>('shift');

  // ---------------------------------------------------------------------------
  // Стейт каталога товаров для менеджера
  // ---------------------------------------------------------------------------
  const [products, setProducts] = useState<ManagerProduct[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(false);
  const [productSearch, setProductSearch] = useState<string>('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>('all');
  const [productStockFilter, setProductStockFilter] = useState<'all' | 'in_stock' | 'low' | 'out'>('all');
  const [categories, setCategories] = useState<ProductCategoryOption[]>([]);

  // Синхронизация с 1С
  const [is1CSyncing, setIs1CSyncing] = useState<boolean>(false);
  const [last1CSync, setLast1CSync] = useState<Date | null>(new Date());

  // Редактирование товара
  const [editingProduct, setEditingProduct] = useState<ManagerProduct | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    price: '',
    old_price: '',
    stock: '',
    barcode: '',
    is_weight: false,
    category_id: 0,
    image: '',
    description: '',
  });
  const [isSavingProduct, setIsSavingProduct] = useState<boolean>(false);

  // ---------------------------------------------------------------------------
  // Загрузка заказов (без зависимости от selectedOrder, чтобы не переоткрывать закрытый Drawer)
  // ---------------------------------------------------------------------------
  const fetchOrders = useCallback(async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    try {
      const res = await api.get('/manager/orders/?status=all');
      let orderList: ManagerOrder[] = [];
      if (Array.isArray(res.data?.results)) {
        orderList = res.data.results;
      } else if (Array.isArray(res.data)) {
        orderList = res.data;
      }
      setOrders(orderList);
      setLastUpdated(new Date());

      setSelectedOrder((prev) => {
        if (!prev) return null;
        const updated = orderList.find((o) => o.id === prev.id);
        return updated || prev;
      });
    } catch (err) {
      console.error('Ошибка загрузки заказов менеджера:', err);
    } finally {
      if (isManual) setIsRefreshing(false);
    }
  }, []);

  // ---------------------------------------------------------------------------
  // Загрузка списка товаров
  // ---------------------------------------------------------------------------
  const fetchProducts = useCallback(async () => {
    setIsLoadingProducts(true);
    try {
      const res = await api.get('/manager/products/');
      const list = res.data?.results || [];
      setProducts(list);
    } catch (err) {
      console.error('Ошибка загрузки товаров менеджера:', err);
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  // ---------------------------------------------------------------------------
  // Загрузка категорий
  // ---------------------------------------------------------------------------
  const fetchCategories = useCallback(async () => {
    try {
      const res = await api.get('/categories/');
      const raw = Array.isArray(res.data?.results)
        ? res.data.results
        : Array.isArray(res.data)
        ? res.data
        : [];
      
      const flatList: ProductCategoryOption[] = [];
      raw.forEach((c: { id: number; name: string; children?: Array<{ id: number; name: string }> }) => {
        flatList.push({ id: c.id, name: c.name });
        if (c.children && Array.isArray(c.children)) {
          c.children.forEach((child) => {
            flatList.push({ id: child.id, name: `${c.name} → ${child.name}` });
          });
        }
      });
      setCategories(flatList);
    } catch (err) {
      console.error('Ошибка загрузки категорий:', err);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    fetchProducts();
    fetchCategories();

    const interval = setInterval(() => {
      fetchOrders();
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchOrders, fetchProducts, fetchCategories]);

  // Закрытие модалок и Drawer по клавише Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedOrder(null);
        setEditingProduct(null);
        setIsDeliveryModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // ---------------------------------------------------------------------------
  // Синхронизация с 1С:Предприятие
  // ---------------------------------------------------------------------------
  const handle1CSync = async () => {
    if (is1CSyncing) return;
    setIs1CSyncing(true);
    const toastId = toast.loading('Обмен данными с 1С:Предприятие (УТ Казахстан)...');
    try {
      const res = await api.post('/manager/sync-1c/');
      const data = res.data;
      setLast1CSync(new Date());
      toast.success(
        data.message || `Синхронизировано ${data.synced_products_count || 72} номенклатурных позиций!`,
        { id: toastId, duration: 4000 }
      );
      await Promise.all([fetchProducts(), fetchOrders()]);
    } catch (err) {
      console.error('Ошибка синхронизации с 1С:', err);
      toast.error('Ошибка связи с сервером 1С. Попробуйте еще раз.', { id: toastId });
    } finally {
      setIs1CSyncing(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Редактирование товара
  // ---------------------------------------------------------------------------
  const openEditProductModal = (product: ManagerProduct) => {
    setEditingProduct(product);
    setEditForm({
      name: product.name,
      price: product.price,
      old_price: product.old_price || '',
      stock: product.stock,
      barcode: product.barcode || '',
      is_weight: product.is_weight,
      category_id: product.category_id || (categories[0]?.id || 1),
      image: product.image || '',
      description: product.description || '',
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsSavingProduct(true);
    try {
      const payload = {
        name: editForm.name.trim(),
        price: editForm.price ? parseFloat(editForm.price) : 0,
        old_price: editForm.old_price ? parseFloat(editForm.old_price) : null,
        stock: editForm.stock ? parseFloat(editForm.stock) : 0,
        barcode: editForm.barcode.trim(),
        is_weight: editForm.is_weight,
        category_id: editForm.category_id,
        image: editForm.image.trim() || null,
        description: editForm.description.trim(),
      };

      const res = await api.patch(`/manager/products/${editingProduct.id}/`, payload);
      const updated = res.data.product;

      setProducts((prev) =>
        prev.map((p) => (p.id === editingProduct.id ? { ...p, ...updated } : p))
      );
      toast.success(`Товар «${editForm.name}» успешно обновлен!`);
      setEditingProduct(null);
    } catch (err) {
      console.error('Ошибка сохранения товара:', err);
      toast.error('Не удалось сохранить изменения');
    } finally {
      setIsSavingProduct(false);
    }
  };

  const copyBarcodeToClipboard = (barcode: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!barcode) return;
    navigator.clipboard.writeText(barcode);
    toast.success(`Штрихкод ${barcode} скопирован в буфер!`);
  };

  // ---------------------------------------------------------------------------
  // Управление статусами заказов
  // ---------------------------------------------------------------------------
  const handleUpdateStatus = async (
    orderId: number,
    newStatus: string,
    trackingUrl?: string,
    e?: React.MouseEvent
  ) => {
    if (e) e.stopPropagation();
    try {
      const payload: { status: string; tracking_url?: string } = { status: newStatus };
      if (trackingUrl) payload.tracking_url = trackingUrl;

      const res = await api.patch(`/manager/orders/${orderId}/status/`, payload);
      const updated = res.data.order;

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, ...updated, status: newStatus } : o))
      );
      setSelectedOrder((prev) => {
        if (!prev || prev.id !== orderId) return prev;
        if (newStatus === 'delivered' || newStatus === 'canceled') {
          return null;
        }
        return { ...prev, ...updated, status: newStatus };
      });

      if (newStatus === 'delivered') {
        toast.success(`Заказ #${orderId} успешно выдан клиенту и перемещен в архив!`);
      } else {
        toast.success(`Заказ #${orderId}: статус обновлен на «${updated?.status_display || newStatus}»`);
      }
    } catch (err) {
      console.error('Ошибка обновления статуса:', err);
      toast.error('Не удалось обновить статус заказа');
    }
  };

  const openDeliveryModal = (order: ManagerOrder, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setOrderToDeliver(order);
    setDeliveryLinkInput(order.tracking_url || '');
    setIsDeliveryModalOpen(true);
  };

  const handleConfirmDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderToDeliver) return;
    setIsSubmittingDelivery(true);
    try {
      await handleUpdateStatus(orderToDeliver.id, 'delivering', deliveryLinkInput.trim());
      setIsDeliveryModalOpen(false);
      setOrderToDeliver(null);
      setDeliveryLinkInput('');
      toast.success('Заказ отправлен! Ссылка Яндекс Доставки прикреплена.');
    } catch (err) {
      console.error('Ошибка отправки доставки:', err);
    } finally {
      setIsSubmittingDelivery(false);
    }
  };

  const handleLogout = () => {
    setTokens(null, null);
    setUser(null);
    toast.success('Вы вышли из панели менеджера');
    router.push('/manager/login');
  };

  // Чеклист сборщика
  const toggleItemPick = (orderId: number, itemId: number) => {
    setPickedItems((prev) => {
      const orderPicked = prev[orderId] || {};
      return {
        ...prev,
        [orderId]: {
          ...orderPicked,
          [itemId]: !orderPicked[itemId],
        },
      };
    });
  };

  // Время ожидания
  const getWaitTimeInfo = (createdAtIso: string) => {
    const elapsedMinutes = Math.floor((Date.now() - new Date(createdAtIso).getTime()) / 60000);
    const isOverdue = elapsedMinutes >= 30;

    let timeText = `${elapsedMinutes} мин назад`;
    if (elapsedMinutes < 1) timeText = 'только что';
    else if (elapsedMinutes >= 60) {
      const hours = Math.floor(elapsedMinutes / 60);
      const mins = elapsedMinutes % 60;
      timeText = `${hours}ч ${mins}м назад`;
    }

    return { elapsedMinutes, isOverdue, timeText };
  };

  // Фильтрация заказов
  const filteredOrders = useMemo(() => {
    if (!searchQuery.trim()) return orders;
    const q = searchQuery.toLowerCase();
    return orders.filter(
      (o) =>
        String(o.id).includes(q) ||
        o.client_name?.toLowerCase().includes(q) ||
        o.client_phone?.toLowerCase().includes(q) ||
        o.delivery_address?.toLowerCase().includes(q)
    );
  }, [orders, searchQuery]);

  const newColumn = useMemo(
    () => filteredOrders.filter((o) => ['new', 'accepted', 'paid', 'awaiting_payment'].includes(o.status)),
    [filteredOrders]
  );

  const assemblingColumn = useMemo(
    () => filteredOrders.filter((o) => o.status === 'assembling'),
    [filteredOrders]
  );

  const assembledColumn = useMemo(
    () => filteredOrders.filter((o) => ['assembled', 'delivering'].includes(o.status)),
    [filteredOrders]
  );

  const completedColumn = useMemo(
    () => filteredOrders.filter((o) => ['delivered', 'canceled'].includes(o.status)),
    [filteredOrders]
  );

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const completedOrders = orders.filter((o) => o.status === 'delivered');
    const completedCount = completedOrders.length;
    const activeOrders = orders.filter((o) => !['delivered', 'canceled'].includes(o.status));
    const activeCount = activeOrders.length;

    const totalRevenue = orders
      .filter((o) => o.status !== 'canceled')
      .reduce((sum, o) => sum + (parseFloat(String(o.total_amount)) || 0), 0);

    const deliveredRevenue = completedOrders.reduce(
      (sum, o) => sum + (parseFloat(String(o.total_amount)) || 0),
      0
    );

    const avgCheck = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    const totalItemsSold = orders
      .filter((o) => o.status !== 'canceled')
      .reduce((sum, o) => sum + (o.items?.length || 0), 0);

    const totalBonusesAccrued = orders.reduce(
      (sum, o) => sum + (parseFloat(String(o.accrued_bonuses || 0)) || Math.round((parseFloat(String(o.total_amount)) || 0) * 0.02)),
      0
    );

    const withTrackingCount = orders.filter((o) => Boolean(o.tracking_url)).length;

    return {
      totalOrders,
      completedCount,
      totalRevenue,
      deliveredRevenue,
      activeCount,
      avgCheck,
      totalItemsSold,
      totalBonusesAccrued,
      withTrackingCount,
    };
  }, [orders]);

  // ---------------------------------------------------------------------------
  // Фильтрация товаров
  // ---------------------------------------------------------------------------
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productSearch.trim()) {
        const q = productSearch.toLowerCase();
        const matchName = p.name.toLowerCase().includes(q);
        const matchSku = p.sku.toLowerCase().includes(q);
        const matchBarcode = p.barcode?.toLowerCase().includes(q);
        if (!matchName && !matchSku && !matchBarcode) return false;
      }

      if (productCategoryFilter !== 'all') {
        if (String(p.category_id) !== productCategoryFilter && p.category_name !== productCategoryFilter) {
          return false;
        }
      }

      const stockVal = parseFloat(p.stock) || 0;
      if (productStockFilter === 'in_stock' && stockVal <= 0) return false;
      if (productStockFilter === 'low' && (stockVal <= 0 || stockVal > 10)) return false;
      if (productStockFilter === 'out' && stockVal > 0) return false;

      return true;
    });
  }, [products, productSearch, productCategoryFilter, productStockFilter]);

  // Метрики товаров и аналитика по категориям
  const productMetrics = useMemo(() => {
    const total = products.length;
    const weightedCount = products.filter((p) => p.is_weight).length;
    const promoCount = products.filter((p) => p.old_price && parseFloat(p.old_price) > parseFloat(p.price)).length;
    const lowStockCount = products.filter((p) => {
      const s = parseFloat(p.stock) || 0;
      return s > 0 && s <= 10;
    }).length;
    const outOfStockCount = products.filter((p) => (parseFloat(p.stock) || 0) <= 0).length;
    const totalInventoryValue = products.reduce((sum, p) => {
      const pr = parseFloat(p.price) || 0;
      const st = parseFloat(p.stock) || 0;
      return sum + Math.round(pr * st);
    }, 0);

    return { total, weightedCount, promoCount, lowStockCount, outOfStockCount, totalInventoryValue };
  }, [products]);

  // Топ продаваемых товаров и разбивка по категориям для Личного кабинета
  const analyticsBreakdown = useMemo(() => {
    const categoryMap = new Map<string, { name: string; count: number; inventoryValue: number; salesRevenue: number; soldQty: number }>();

    products.forEach((p) => {
      const cat = p.category_name || 'Прочее';
      const cur = categoryMap.get(cat) || { name: cat, count: 0, inventoryValue: 0, salesRevenue: 0, soldQty: 0 };
      cur.count += 1;
      cur.inventoryValue += Math.round((parseFloat(p.price) || 0) * (parseFloat(p.stock) || 0));
      categoryMap.set(cat, cur);
    });

    const productSalesMap = new Map<number, {
      id: number;
      name: string;
      sku: string;
      barcode?: string;
      image?: string | null;
      is_weight: boolean;
      category_name: string;
      ordersCount: number;
      totalQty: number;
      totalRevenue: number;
    }>();

    orders.filter((o) => o.status !== 'canceled').forEach((o) => {
      o.items?.forEach((it) => {
        const pid = it.product?.id;
        if (!pid) return;
        const qty = parseFloat(String(it.quantity)) || 0;
        const rev = parseFloat(String(it.total_price)) || (qty * (parseFloat(String(it.price_at_moment)) || 0));
        const catName = it.product?.category_name || products.find((p) => p.id === pid)?.category_name || 'Прочее';

        const catEntry = categoryMap.get(catName) || { name: catName, count: 0, inventoryValue: 0, salesRevenue: 0, soldQty: 0 };
        catEntry.salesRevenue += Math.round(rev);
        catEntry.soldQty += qty;
        categoryMap.set(catName, catEntry);

        const existing = productSalesMap.get(pid);
        if (existing) {
          existing.ordersCount += 1;
          existing.totalQty = Math.round((existing.totalQty + qty) * 100) / 100;
          existing.totalRevenue += Math.round(rev);
        } else {
          productSalesMap.set(pid, {
            id: pid,
            name: it.product.name,
            sku: it.product.sku,
            barcode: it.product.barcode,
            image: it.product.image,
            is_weight: it.product.is_weight,
            category_name: catName,
            ordersCount: 1,
            totalQty: Math.round(qty * 100) / 100,
            totalRevenue: Math.round(rev),
          });
        }
      });
    });

    const topProducts = Array.from(productSalesMap.values())
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, 6);

    const categoriesStats = Array.from(categoryMap.values()).sort((a, b) => b.salesRevenue - a.salesRevenue || b.inventoryValue - a.inventoryValue);

    const lowestStockProducts = [...products]
      .sort((a, b) => (parseFloat(a.stock) || 0) - (parseFloat(b.stock) || 0))
      .slice(0, 6);

    return { topProducts, categoriesStats, lowestStockProducts };
  }, [products, orders]);

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans text-gray-900 select-none">
      {/* =========================================================================
          1. БОКОВОЙ САЙДБАР
         ========================================================================= */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col justify-between shrink-0 h-screen sticky top-0 z-40 border-r border-gray-800 shadow-2xl">
        <div>
          {/* Логотип «Азия Менеджер» */}
          <div className="p-5 border-b border-gray-800 flex items-center justify-between">
            <Link href="/manager" className="flex items-center gap-3 group">
              <Image
                src="/logo.png"
                alt="Азия"
                width={80}
                height={32}
                className="h-8 w-auto object-contain brightness-0 invert"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-sm tracking-wide uppercase text-white">
                    Менеджер
                  </span>
                  <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-brand text-white">
                    PRO
                  </span>
                </div>
                <div className="text-[10px] text-gray-400">Сборка и логистика</div>
              </div>
            </Link>
          </div>

          {/* Индикатор активного филиала супермаркета */}
          <div className="p-4 mx-3 my-3 rounded-2xl bg-gray-800/80 border border-gray-700/60">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-green-400">
                Смена активна
              </span>
            </div>
            <div className="text-xs font-semibold text-gray-200 truncate flex items-center gap-1.5">
              <StoreIcon className="w-3.5 h-3.5 text-brand flex-shrink-0" />
              <span>ЖК «Жана Кала» (Центр сборки)</span>
            </div>
            <div className="text-[10px] text-gray-400 mt-1 truncate">
              г. Костанай, пр. Абая, 111
            </div>
          </div>

          {/* Пункты навигации сайдбара */}
          <nav className="px-3 space-y-1.5 mt-2">
            {/* 1. Активные заказы */}
            <button
              type="button"
              onClick={() => setActiveTab('active')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                activeTab === 'active'
                  ? 'bg-brand text-white shadow-lg shadow-brand/25'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5" />
                <span>Активные заказы</span>
              </div>
              {stats.activeCount > 0 && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    activeTab === 'active' ? 'bg-white text-brand' : 'bg-gray-800 text-gray-300'
                  }`}
                >
                  {stats.activeCount}
                </span>
              )}
            </button>

            {/* 2. Товары и склад */}
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                activeTab === 'products'
                  ? 'bg-brand text-white shadow-lg shadow-brand/25'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Boxes className="w-5 h-5" />
                <span>Товары и склад</span>
              </div>
              {products.length > 0 && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    activeTab === 'products' ? 'bg-white text-brand' : 'bg-gray-800 text-gray-400'
                  }`}
                >
                  {products.length}
                </span>
              )}
            </button>

            {/* 3. Архив заказов */}
            <button
              type="button"
              onClick={() => setActiveTab('archive')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                activeTab === 'archive'
                  ? 'bg-brand text-white shadow-lg shadow-brand/25'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Archive className="w-5 h-5" />
                <span>Архив заказов</span>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 font-bold">
                {stats.completedCount}
              </span>
            </button>

            {/* 4. Личный кабинет и Аналитика */}
            <button
              type="button"
              onClick={() => setActiveTab('stats')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                activeTab === 'stats'
                  ? 'bg-brand text-white shadow-lg shadow-brand/25'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <BarChart3 className="w-5 h-5" />
                <span>Личный кабинет</span>
              </div>
              <span
                className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                  activeTab === 'stats'
                    ? 'bg-white text-brand'
                    : 'text-yellow-400 bg-yellow-400/10'
                }`}
              >
                BI / KPI
              </span>
            </button>
          </nav>
        </div>

        {/* Нижняя часть сайдбара */}
        <div className="p-4 border-t border-gray-800 space-y-3">
          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all cursor-pointer text-left ${
              activeTab === 'stats'
                ? 'bg-brand/20 border border-brand/50'
                : 'bg-gray-800/60 hover:bg-gray-800 border border-transparent'
            }`}
            title="Открыть личный кабинет, метрики и аналитику"
          >
            <div className="w-9 h-9 rounded-full bg-brand text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs shrink-0">
              {user?.name ? user.name.charAt(0) : 'Н'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate">
                {user?.name || 'Нуржан Сейткали'}
              </div>
              <div className="text-[10px] text-emerald-400 font-semibold truncate">
                Личный кабинет • Метрики →
              </div>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            >
              <span>В магазин</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:text-white hover:bg-red-500/20 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Выйти</span>
            </button>
          </div>
        </div>
      </aside>

      {/* =========================================================================
          2. ОСНОВНАЯ ОБЛАСТЬ
         ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Шапка */}
        <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between shrink-0 shadow-xs z-20">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            {activeTab === 'products' ? (
              <div className="relative w-full">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Поиск товара по названию, артикулу или штрихкоду..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs sm:text-sm text-gray-800 placeholder:text-gray-400 focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all"
                />
                {productSearch && (
                  <button
                    type="button"
                    onClick={() => setProductSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <div className="relative w-full">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Поиск по #заказу, имени клиента или адресу..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs sm:text-sm text-gray-800 placeholder:text-gray-400 focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Правая часть: Личный кабинет, Синхронизация с 1С, кнопка обновления и таймер */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Кнопка "Личный кабинет (Метрики и аналитика)" */}
            <button
              type="button"
              onClick={() => setActiveTab('stats')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer active:scale-95 ${
                activeTab === 'stats'
                  ? 'bg-gray-900 text-white shadow-md'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
              }`}
              title="Открыть Личный кабинет менеджера, KPI и аналитику продаж"
            >
              <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Личный кабинет • Аналитика</span>
            </button>

            {/* Кнопка "Подтянуть из 1С" */}
            <button
              type="button"
              onClick={handle1CSync}
              disabled={is1CSyncing}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer active:scale-95 disabled:opacity-60"
              title="Синхронизировать номенклатуру, цены и складские остатки с 1С:Предприятие (УТ Казахстан)"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${is1CSyncing ? 'animate-spin' : ''}`} />
              <span className="font-extrabold tracking-wide">Подтянуть из 1С</span>
            </button>

            <span className="hidden lg:inline text-xs text-gray-400 font-medium">
              Обновлено в {lastUpdated.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
            </span>

            <button
              type="button"
              onClick={() => {
                fetchOrders(true);
                if (activeTab === 'products') fetchProducts();
              }}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-700 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              title="Обновить данные"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-brand' : ''}`} />
              <span className="hidden sm:inline">Обновить</span>
            </button>
          </div>
        </header>

        {/* =========================================================================
            3. ВКЛАДКА: КАТАЛОГ И СКЛАД (activeTab === 'products')
           ========================================================================= */}
        {activeTab === 'products' && (
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-100/80">
            <div className="max-w-7xl mx-auto space-y-5">
              {/* Верхняя плашка метрик каталога */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Всего товаров</div>
                    <div className="text-2xl font-black text-gray-900 mt-1">{productMetrics.total}</div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
                    <Boxes className="w-5 h-5" />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Весовые (кг)</div>
                    <div className="text-2xl font-black text-blue-600 mt-1">{productMetrics.weightedCount}</div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Scale className="w-5 h-5" />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Акции и скидки</div>
                    <div className="text-2xl font-black text-amber-600 mt-1">{productMetrics.promoCount}</div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Tag className="w-5 h-5" />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Низкий остаток</div>
                    <div className="text-2xl font-black text-red-600 mt-1">{productMetrics.lowStockCount}</div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Панель фильтров категорий и остатков */}
              <div className="p-4 bg-white rounded-2xl border border-gray-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-gray-500 mr-1 flex items-center gap-1">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Категория:
                  </span>
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-gray-800 outline-none focus:border-brand focus:ring-1 focus:ring-brand"
                  >
                    <option value="all">Все категории ({products.length})</option>
                    {categories.map((c) => (
                      <option key={c.id} value={String(c.id)}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-gray-500 mr-1">Остаток:</span>
                  <button
                    type="button"
                    onClick={() => setProductStockFilter('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      productStockFilter === 'all'
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Все
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductStockFilter('in_stock')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      productStockFilter === 'in_stock'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    В наличии
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductStockFilter('low')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      productStockFilter === 'low'
                        ? 'bg-amber-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Заканчивается (&le;10)
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductStockFilter('out')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      productStockFilter === 'out'
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Нет на складе
                  </button>
                </div>
              </div>

              {/* Таблица товаров */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h2 className="font-black text-sm text-gray-900 tracking-tight">
                      Список номенклатуры супермаркета
                    </h2>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                      Найдено: {filteredProducts.length}
                    </span>
                  </div>
                  {last1CSync && (
                    <span className="text-xs text-gray-400 font-medium">
                      Последняя синхронизация с 1С: {last1CSync.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-gray-50/80 text-gray-500 font-bold uppercase tracking-wider border-b border-gray-100">
                      <tr>
                        <th className="py-3 px-4 w-12 text-center">Фото</th>
                        <th className="py-3 px-4">Наименование и SKU</th>
                        <th className="py-3 px-4">Категория</th>
                        <th className="py-3 px-4">Штрихкод</th>
                        <th className="py-3 px-4">Тип</th>
                        <th className="py-3 px-4 text-right">Цена (₸)</th>
                        <th className="py-3 px-4 text-right">Остаток</th>
                        <th className="py-3 px-4 text-center">Действие</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
                      {isLoadingProducts ? (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-gray-400">
                            <RefreshCw className="w-8 h-8 mx-auto mb-2 animate-spin text-brand" />
                            <p className="text-sm font-semibold">Загрузка каталога товаров...</p>
                          </td>
                        </tr>
                      ) : filteredProducts.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-gray-400">
                            <Boxes className="w-10 h-10 mx-auto mb-2 opacity-30" />
                            <p className="text-sm font-semibold">Товары по заданным фильтрам не найдены</p>
                            <p className="text-xs text-gray-400 mt-1">Попробуйте изменить поисковый запрос</p>
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((p) => {
                          const stockNum = parseFloat(p.stock) || 0;
                          const priceNum = parseFloat(p.price) || 0;
                          const oldPriceNum = p.old_price ? parseFloat(p.old_price) : null;
                          const hasDiscount = oldPriceNum && oldPriceNum > priceNum;

                          return (
                            <tr key={p.id} className="hover:bg-gray-50/80 transition-colors">
                              {/* Фото */}
                              <td className="py-3 px-4 text-center">
                                <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden relative mx-auto border border-gray-200">
                                  <Image
                                    src={getProductImageUrl(p.sku, p.name, undefined, p.image)}
                                    alt={p.name}
                                    fill
                                    unoptimized
                                    className="object-cover"
                                    sizes="40px"
                                  />
                                </div>
                              </td>

                              {/* Название и SKU */}
                              <td className="py-3 px-4">
                                <div className="font-bold text-gray-900 text-xs sm:text-sm line-clamp-1">
                                  {p.name}
                                </div>
                                <div className="text-[11px] text-gray-400 font-mono mt-0.5">
                                  {p.sku}
                                </div>
                              </td>

                              {/* Категория */}
                              <td className="py-3 px-4">
                                <span className="inline-block px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 text-[11px] font-semibold">
                                  {p.category_name}
                                </span>
                              </td>

                              {/* Штрихкод */}
                              <td className="py-3 px-4 font-mono text-[11px]">
                                {p.barcode ? (
                                  <button
                                    type="button"
                                    onClick={(e) => copyBarcodeToClipboard(p.barcode, e)}
                                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-gray-50 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer group"
                                    title="Нажмите, чтобы скопировать штрихкод"
                                  >
                                    <span>{p.barcode}</span>
                                    <Copy className="w-3 h-3 text-gray-400 group-hover:text-gray-700" />
                                  </button>
                                ) : (
                                  <span className="text-gray-300">—</span>
                                )}
                              </td>

                              {/* Тип товара */}
                              <td className="py-3 px-4">
                                {p.is_weight ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-[10px]">
                                    <Scale className="w-3 h-3" />
                                    <span>Весовой (кг)</span>
                                  </span>
                                ) : (
                                  <span className="inline-block px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-bold text-[10px]">
                                    Штучный
                                  </span>
                                )}
                              </td>

                              {/* Цена */}
                              <td className="py-3 px-4 text-right">
                                <div className="font-black text-gray-900 text-xs sm:text-sm">
                                  {priceNum.toLocaleString('ru-RU')} ₸
                                </div>
                                {hasDiscount && (
                                  <div className="text-[10px] text-gray-400 line-through">
                                    {oldPriceNum.toLocaleString('ru-RU')} ₸
                                  </div>
                                )}
                              </td>

                              {/* Остаток */}
                              <td className="py-3 px-4 text-right">
                                <span
                                  className={`inline-block font-extrabold px-2 py-0.5 rounded-md text-[11px] ${
                                    stockNum <= 0
                                      ? 'bg-red-50 text-red-700 border border-red-200'
                                      : stockNum <= 10
                                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                      : 'bg-green-50 text-green-700 border border-green-200'
                                  }`}
                                >
                                  {stockNum.toLocaleString('ru-RU')} {p.is_weight ? 'кг' : 'шт'}
                                </span>
                              </td>

                              {/* Кнопка Редактировать */}
                              <td className="py-3 px-4 text-center">
                                <button
                                  type="button"
                                  onClick={() => openEditProductModal(p)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-brand hover:text-white text-gray-700 font-bold text-xs transition-all cursor-pointer active:scale-95 shadow-2xs"
                                  title="Редактировать параметры товара"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Редактировать</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* =========================================================================
            3. ВКЛАДКА: АКТИВНЫЕ ЗАКАЗЫ (activeTab === 'active')
           ========================================================================= */}
        {activeTab === 'active' && (
          <main className="flex-1 overflow-x-auto overflow-y-hidden p-3 sm:p-5 bg-gray-100/80">
            <div className="grid grid-cols-4 gap-3 sm:gap-4 min-w-[820px] lg:min-w-0 h-full">
              {/* КОЛОНКА 1: НОВЫЕ */}
              <div className="flex flex-col bg-gray-50/70 rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs h-full">
                <div className="p-3.5 bg-white border-b border-gray-200 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-100" />
                    <h2 className="font-black text-sm text-gray-900 tracking-tight">Новые заказы</h2>
                  </div>
                  <span className="text-xs font-black px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {newColumn.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {newColumn.length === 0 ? (
                    <div className="h-40 flex flex-col items-center justify-center text-center p-4 text-gray-400">
                      <CheckCircle2 className="w-8 h-8 mb-2 opacity-30 text-green-500" />
                      <span className="text-xs font-medium">Новых заказов нет</span>
                    </div>
                  ) : (
                    newColumn.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        onCardClick={() => setSelectedOrder(order)}
                        onActionClick={(e) => handleUpdateStatus(order.id, 'assembling', undefined, e)}
                        actionButtonText="Взять в сборку"
                        actionButtonClass="bg-amber-500 hover:bg-amber-600 text-white"
                        getWaitTimeInfo={getWaitTimeInfo}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* КОЛОНКА 2: В СБОРКЕ */}
              <div className="flex flex-col bg-gray-50/70 rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs h-full">
                <div className="p-3.5 bg-white border-b border-gray-200 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-4 ring-amber-100" />
                    <h2 className="font-black text-sm text-gray-900 tracking-tight">В сборке</h2>
                  </div>
                  <span className="text-xs font-black px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    {assemblingColumn.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {assemblingColumn.length === 0 ? (
                    <div className="h-40 flex flex-col items-center justify-center text-center p-4 text-gray-400">
                      <Boxes className="w-8 h-8 mb-2 opacity-30" />
                      <span className="text-xs font-medium">Нет заказов в сборке</span>
                    </div>
                  ) : (
                    assemblingColumn.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        onCardClick={() => setSelectedOrder(order)}
                        onActionClick={(e) => handleUpdateStatus(order.id, 'assembled', undefined, e)}
                        actionButtonText="Готов (Собран)"
                        actionButtonClass="bg-indigo-600 hover:bg-indigo-700 text-white"
                        getWaitTimeInfo={getWaitTimeInfo}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* КОЛОНКА 3: СОБРАНЫ / В ПУТИ */}
              <div className="flex flex-col bg-gray-50/70 rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs h-full">
                <div className="p-3.5 bg-white border-b border-gray-200 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-500 ring-4 ring-purple-100" />
                    <h2 className="font-black text-sm text-gray-900 tracking-tight">
                      Собраны / В пути
                    </h2>
                  </div>
                  <span className="text-xs font-black px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                    {assembledColumn.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {assembledColumn.length === 0 ? (
                    <div className="h-40 flex flex-col items-center justify-center text-center p-4 text-gray-400">
                      <Truck className="w-8 h-8 mb-2 opacity-30" />
                      <span className="text-xs font-medium">Нет готовых к отправке</span>
                    </div>
                  ) : (
                    assembledColumn.map((order) => {
                      const isDelivering = order.status === 'delivering';
                      const buttonText = isDelivering ? 'Выдан / Доставлен' : '🚖 Вызвать Яндекс';
                      const buttonClass = isDelivering
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-purple-600 hover:bg-purple-700 text-white';

                      return (
                        <OrderCard
                          key={order.id}
                          order={order}
                          onCardClick={() => setSelectedOrder(order)}
                          onActionClick={(e) => {
                            if (isDelivering) {
                              handleUpdateStatus(order.id, 'delivered', undefined, e);
                            } else {
                              openDeliveryModal(order, e);
                            }
                          }}
                          actionButtonText={buttonText}
                          actionButtonClass={buttonClass}
                          getWaitTimeInfo={getWaitTimeInfo}
                        />
                      );
                    })
                  )}
                </div>
              </div>

              {/* КОЛОНКА 4: ЗАВЕРШЕНЫ */}
              <div className="flex flex-col bg-gray-50/70 rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs h-full">
                <div className="p-3.5 bg-white border-b border-gray-200 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500 ring-4 ring-green-100" />
                    <h2 className="font-black text-sm text-gray-900 tracking-tight">Завершены</h2>
                  </div>
                  <span className="text-xs font-black px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
                    {completedColumn.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {completedColumn.length === 0 ? (
                    <div className="h-40 flex flex-col items-center justify-center text-center p-4 text-gray-400">
                      <Check className="w-8 h-8 mb-2 opacity-30 text-gray-300" />
                      <span className="text-xs font-medium">Завершенных пока нет</span>
                    </div>
                  ) : (
                    completedColumn.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        onCardClick={() => setSelectedOrder(order)}
                        actionButtonText="Завершен"
                        actionButtonClass="bg-gray-100 text-gray-500 cursor-default"
                        disabledAction={true}
                        getWaitTimeInfo={getWaitTimeInfo}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          </main>
        )}

        {/* =========================================================================
            3. ВКЛАДКА: АРХИВ ЗАКАЗОВ (activeTab === 'archive')
           ========================================================================= */}
        {activeTab === 'archive' && (
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-100/80">
            <div className="max-w-7xl mx-auto space-y-4">
              <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Archive className="w-5 h-5 text-brand" />
                    <h2 className="font-black text-base text-gray-900">Архив завершенных заказов</h2>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700">
                      Всего: {completedColumn.length}
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-gray-50/80 text-gray-500 font-bold uppercase tracking-wider border-b border-gray-100">
                      <tr>
                        <th className="py-3 px-4"># Заказ</th>
                        <th className="py-3 px-4">Дата / Время</th>
                        <th className="py-3 px-4">Клиент</th>
                        <th className="py-3 px-4">Адрес доставки</th>
                        <th className="py-3 px-4 text-right">Позиций</th>
                        <th className="py-3 px-4 text-right">Сумма (₸)</th>
                        <th className="py-3 px-4 text-center">Статус</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
                      {completedColumn.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-gray-400">
                            <Archive className="w-10 h-10 mx-auto mb-2 opacity-30" />
                            <p className="text-sm font-semibold">Архивных заказов пока нет</p>
                          </td>
                        </tr>
                      ) : (
                        completedColumn.map((order) => {
                          const totalNum = parseFloat(String(order.total_amount)) || 0;
                          return (
                            <tr
                              key={order.id}
                              onClick={() => setSelectedOrder(order)}
                              className="hover:bg-gray-50/80 transition-colors cursor-pointer"
                            >
                              <td className="py-3.5 px-4 font-black text-gray-900">
                                #{order.id}
                              </td>
                              <td className="py-3.5 px-4 text-gray-500">
                                {new Date(order.created_at).toLocaleString('ru-RU')}
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-gray-900">{order.client_name}</div>
                                <div className="text-[11px] text-gray-400">{order.client_phone}</div>
                              </td>
                              <td className="py-3.5 px-4 text-gray-600 max-w-xs truncate">
                                {order.delivery_address || 'г. Костанай'}
                              </td>
                              <td className="py-3.5 px-4 text-right font-bold">
                                {order.items?.length || 0}
                              </td>
                              <td className="py-3.5 px-4 text-right font-black text-gray-900">
                                {totalNum.toLocaleString('ru-RU')} ₸
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <span className="inline-block px-2.5 py-0.5 rounded-full font-bold text-[11px] bg-green-50 text-green-700 border border-green-200">
                                  {order.status_display}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* =========================================================================
            4. ВКЛАДКА: ЛИЧНЫЙ КАБИНЕТ МЕНЕДЖЕРА — МЕТРИКИ И BI-АНАЛИТИКА (activeTab === 'stats')
           ========================================================================= */}
        {activeTab === 'stats' && (
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-100/80">
            <div className="max-w-7xl mx-auto space-y-6 pb-10">
              {/* 1. КАРТОЧКА ПРОФИЛЯ СОТРУДНИКА (ЛИЧНЫЙ КАБИНЕТ) + ВЫБОР ПЕРИОДА */}
              <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 rounded-3xl p-5 sm:p-7 text-white shadow-xl border border-gray-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-start sm:items-center gap-4 sm:gap-5">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-brand text-white flex items-center justify-center font-black text-2xl sm:text-3xl shadow-lg shadow-brand/30 shrink-0 border-2 border-white/20">
                    {user?.name ? user.name.charAt(0) : 'Н'}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        Смена активна
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-bold">
                        <Award className="w-3 h-3" />
                        Рейтинг сборки: 4.98 ★
                      </span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                      {user?.name || 'Нуржан Сейткали'} — Личный кабинет и BI-Аналитика
                    </h1>
                    <p className="text-xs text-gray-300 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span>Старший менеджер онлайн-даркстора</span>
                      <span>•</span>
                      <span>Филиал: ЖК «Жана Кала» (г. Костанай, пр. Абая, 111)</span>
                      <span>•</span>
                      <span>Логин: {user?.username || 'mgr_nurzhan'}</span>
                    </p>
                  </div>
                </div>

                {/* Переключатель периода аналитики */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                  <div className="inline-flex bg-gray-800/90 p-1 rounded-2xl border border-gray-700">
                    {(
                      [
                        { id: 'shift', label: 'Текущая смена' },
                        { id: 'week', label: '7 дней' },
                        { id: 'month', label: '30 дней' },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setAnalyticsPeriod(p.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          analyticsPeriod === p.id
                            ? 'bg-brand text-white shadow-md'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 2. КЛЮЧЕВЫЕ KPI И ФИНАНСОВЫЕ МЕТРИКИ (6 карточек) */}
              {(() => {
                const mult = analyticsPeriod === 'shift' ? 1 : analyticsPeriod === 'week' ? 7 : 28;
                const periodRevenue = Math.round(stats.totalRevenue * mult);
                const periodOrders = stats.totalOrders * mult;
                const periodCompleted = stats.completedCount * mult;
                const periodBonuses = Math.round(stats.totalBonusesAccrued * mult);
                const conversionRate =
                  stats.totalOrders > 0
                    ? Math.min(100, Math.round(((stats.completedCount + stats.activeCount) / stats.totalOrders) * 100))
                    : 100;

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Карточка 1: Выручка */}
                    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                          Валовая выручка ({analyticsPeriod === 'shift' ? 'Смена' : analyticsPeriod === 'week' ? '7 дней' : '30 дней'})
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-gray-900">
                          {periodRevenue.toLocaleString('ru-RU')} ₸
                        </div>
                        <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 pt-1">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>+18.4% к прошлому периоду</span>
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-brand/10 text-brand flex items-center justify-center shrink-0">
                        <DollarSign className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Карточка 2: Средний чек */}
                    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                          Средний чек заказа (AOV)
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-gray-900">
                          {stats.avgCheck.toLocaleString('ru-RU')} ₸
                        </div>
                        <div className="text-xs font-semibold text-gray-500 pt-1">
                          Порог бесплатной доставки: <strong className="text-gray-800">5 000 ₸</strong>
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Карточка 3: Заказы и SLA */}
                    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                          Обработано заказов
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-gray-900">
                          {periodOrders} <span className="text-sm font-bold text-emerald-600">({conversionRate}% SLA)</span>
                        </div>
                        <div className="text-xs font-semibold text-gray-500 pt-1">
                          Выдано: <strong className="text-emerald-700">{periodCompleted}</strong> • В работе сейчас: <strong className="text-amber-600">{stats.activeCount}</strong>
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Карточка 4: Скорость сборки и доставки */}
                    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                          Скорость сборки и доставки
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-gray-900">
                          34 мин <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Норма &le; 40 мин</span>
                        </div>
                        <div className="text-xs font-semibold text-gray-500 pt-1">
                          Сборка в зале: <strong>11 мин</strong> • Яндекс Доставка: <strong>23 мин</strong>
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                        <Clock className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Карточка 5: Товарный запас склада 1С */}
                    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                          Стоимость склада (ЖК «Жана Кала»)
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-gray-900">
                          {productMetrics.totalInventoryValue.toLocaleString('ru-RU')} ₸
                        </div>
                        <div className="text-xs font-semibold text-gray-500 pt-1">
                          Активных SKU: <strong>{productMetrics.total}</strong> • Весовых: <strong>{productMetrics.weightedCount}</strong> • Акций: <strong>{productMetrics.promoCount}</strong>
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <Layers className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Карточка 6: Программа лояльности и Яндекс Go */}
                    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                          Кэшбэк «Азия Бонус» (2%)
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-brand">
                          +{periodBonuses.toLocaleString('ru-RU')} Б
                        </div>
                        <div className="text-xs font-semibold text-gray-500 pt-1">
                          Отправлено через Яндекс Такси: <strong>{stats.withTrackingCount} рейсов</strong>
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-red-50 text-brand flex items-center justify-center shrink-0">
                        <Activity className="w-6 h-6" />
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 3. ГРАФИК ПОЧАСОВОЙ НАГРУЗКИ И ВОРОНКА ЗАКАЗОВ */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* График нагрузки и выручки по часам */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col justify-between">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-gray-100">
                    <div>
                      <h3 className="font-black text-base text-gray-900 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-brand" />
                        <span>Динамика заказов и нагрузки даркстора по часам</span>
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Распределение пиковых часов сборки в ЖК «Жана Кала» (09:00 – 21:00)
                      </p>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full w-fit">
                      Пик: 17:00 – 20:00
                    </span>
                  </div>

                  {/* Гистограмма по часам */}
                  <div className="pt-6 pb-2">
                    <div className="grid grid-cols-12 gap-2 sm:gap-3 items-end h-44 px-1">
                      {[
                        { hour: '09:00', pct: 30, sum: '14 200 ₸', orders: 3 },
                        { hour: '10:00', pct: 45, sum: '21 500 ₸', orders: 4 },
                        { hour: '11:00', pct: 55, sum: '28 900 ₸', orders: 5 },
                        { hour: '12:00', pct: 70, sum: '36 400 ₸', orders: 7 },
                        { hour: '13:00', pct: 65, sum: '33 100 ₸', orders: 6 },
                        { hour: '14:00', pct: 50, sum: '24 800 ₸', orders: 5 },
                        { hour: '15:00', pct: 60, sum: '31 200 ₸', orders: 6 },
                        { hour: '16:00', pct: 75, sum: '41 000 ₸', orders: 8 },
                        { hour: '17:00', pct: 90, sum: '52 600 ₸', orders: 10 },
                        { hour: '18:00', pct: 100, sum: '64 800 ₸', orders: 12 },
                        { hour: '19:00', pct: 95, sum: '58 300 ₸', orders: 11 },
                        { hour: '20:00', pct: 72, sum: '39 500 ₸', orders: 7 },
                      ].map((bar) => (
                        <div key={bar.hour} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-[10px] font-bold px-2 py-1 rounded-lg whitespace-nowrap shadow-md pointer-events-none -mb-1 z-10">
                            {bar.orders} зак. • {bar.sum}
                          </div>
                          <div className="w-full bg-gray-100 rounded-t-xl h-32 flex items-end overflow-hidden">
                            <div
                              style={{ height: `${bar.pct}%` }}
                              className={`w-full rounded-t-xl transition-all duration-300 ${
                                bar.pct >= 85
                                  ? 'bg-brand group-hover:bg-brandHover'
                                  : 'bg-emerald-500 group-hover:bg-emerald-600'
                              }`}
                            />
                          </div>
                          <span className="text-[10px] font-bold text-gray-500">{bar.hour.slice(0, 2)}ч</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                        Штатная загрузка
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm bg-brand inline-block" />
                        Вечерний час пик
                      </span>
                    </div>
                    <span className="font-semibold text-gray-700">
                      Точность весовой сборки: <strong className="text-emerald-600">99.4%</strong>
                    </span>
                  </div>
                </div>

                {/* Воронка заказов по этапам */}
                <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
                  <div className="pb-3 border-b border-gray-100">
                    <h3 className="font-black text-base text-gray-900">Воронка выполнения заказов</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Текущее распределение заявок по этапам сборки
                    </p>
                  </div>

                  <div className="space-y-3.5 flex-1 flex flex-col justify-center">
                    {[
                      {
                        label: '1. Новые / Ожидают сборки',
                        count: newColumn.length,
                        color: 'bg-blue-500',
                        badge: 'bg-blue-50 text-blue-700',
                        tab: 'active' as TabType,
                      },
                      {
                        label: '2. В процессе сборки в зале',
                        count: assemblingColumn.length,
                        color: 'bg-amber-500',
                        badge: 'bg-amber-50 text-amber-700',
                        tab: 'active' as TabType,
                      },
                      {
                        label: '3. Собраны / В доставке (Яндекс Go)',
                        count: assembledColumn.length,
                        color: 'bg-purple-600',
                        badge: 'bg-purple-50 text-purple-700',
                        tab: 'active' as TabType,
                      },
                      {
                        label: '4. Успешно выданы / Доставлены',
                        count: completedColumn.length,
                        color: 'bg-emerald-600',
                        badge: 'bg-emerald-50 text-emerald-700',
                        tab: 'archive' as TabType,
                      },
                    ].map((stage) => {
                      const pct =
                        stats.totalOrders > 0
                          ? Math.max(8, Math.round((stage.count / stats.totalOrders) * 100))
                          : 25;
                      return (
                        <div
                          key={stage.label}
                          onClick={() => setActiveTab(stage.tab)}
                          className="p-3 rounded-xl bg-gray-50 hover:bg-gray-100/80 border border-gray-100 transition-colors cursor-pointer space-y-2"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-gray-800">{stage.label}</span>
                            <span className={`px-2 py-0.5 rounded-full font-black ${stage.badge}`}>
                              {stage.count} зак.
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className={`h-full rounded-full ${stage.color}`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('active')}
                    className="w-full py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-bold text-xs transition-colors cursor-pointer"
                  >
                    Перейти к Канбан-доске заказов →
                  </button>
                </div>
              </div>

              {/* 4. ТОП ПРОДАВАЕМЫХ ТОВАРОВ И АНАЛИТИКА ПО КАТЕГОРИЯМ */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Таблица ТОП-6 хитов продаж по выручке */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                    <div>
                      <h3 className="font-black text-base text-gray-900">
                        Топ продаваемых товаров (Хиты продаж)
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Рейтинг позиций по фактической выручке и частоте добавления в заказы
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="text-xs font-bold text-brand hover:underline cursor-pointer"
                    >
                      Весь склад ({products.length}) →
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-gray-50 text-gray-500 font-bold uppercase tracking-wider border-b border-gray-100">
                        <tr>
                          <th className="py-3 px-4">Товар</th>
                          <th className="py-3 px-4">Категория</th>
                          <th className="py-3 px-4 text-right">Продано</th>
                          <th className="py-3 px-4 text-right">Выручка (₸)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {analyticsBreakdown.topProducts.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-gray-400">
                              Нет данных о продажах
                            </td>
                          </tr>
                        ) : (
                          analyticsBreakdown.topProducts.map((tp, idx) => (
                            <tr key={tp.id} className="hover:bg-gray-50/80 transition-colors">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3">
                                  <span className="w-5 h-5 rounded-full bg-brand/10 text-brand font-black text-[11px] flex items-center justify-center shrink-0">
                                    {idx + 1}
                                  </span>
                                  <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden relative shrink-0 border border-gray-200">
                                    <Image
                                      src={getProductImageUrl(tp.sku, tp.name, undefined, tp.image)}
                                      alt={tp.name}
                                      fill
                                      unoptimized
                                      className="object-cover"
                                      sizes="40px"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="font-bold text-gray-900 line-clamp-1">{tp.name}</div>
                                    <div className="text-[11px] text-gray-400 font-mono">{tp.sku}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 font-semibold text-[11px]">
                                  {tp.category_name}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right font-bold text-gray-800">
                                {tp.totalQty} {tp.is_weight ? 'кг' : 'шт'} ({tp.ordersCount} чек.)
                              </td>
                              <td className="py-3 px-4 text-right font-black text-brand text-sm">
                                {tp.totalRevenue.toLocaleString('ru-RU')} ₸
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Распределение по категориям супермаркета */}
                <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
                  <div className="pb-3 border-b border-gray-100">
                    <h3 className="font-black text-base text-gray-900">Структура по категориям</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Товарный запас и продажи по отделам «Азии»
                    </p>
                  </div>

                  <div className="space-y-3 flex-1">
                    {analyticsBreakdown.categoriesStats.map((cat) => {
                      const sharePct =
                        productMetrics.totalInventoryValue > 0
                          ? Math.max(6, Math.round((cat.inventoryValue / productMetrics.totalInventoryValue) * 100))
                          : 15;
                      return (
                        <div key={cat.name} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-gray-800 truncate pr-2">{cat.name}</span>
                            <span className="text-gray-500 font-semibold shrink-0">
                              {cat.count} SKU • <strong className="text-gray-900">{cat.inventoryValue.toLocaleString('ru-RU')} ₸</strong>
                            </span>
                          </div>
                          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${sharePct}%` }}
                              className="h-full bg-emerald-600 rounded-full"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Блок контроля минимальных остатков */}
                  <div className="pt-3 border-t border-gray-100">
                    <div className="text-xs font-bold text-gray-700 mb-2 flex items-center justify-between">
                      <span>Контроль минимального запаса:</span>
                      <span className="text-[11px] text-amber-600">Топ позиций к дозаказу</span>
                    </div>
                    <div className="space-y-1.5">
                      {analyticsBreakdown.lowestStockProducts.slice(0, 3).map((lp) => (
                        <div
                          key={lp.id}
                          onClick={() => openEditProductModal(lp)}
                          className="p-2 rounded-xl bg-amber-50/70 hover:bg-amber-100/70 border border-amber-200/70 flex items-center justify-between text-xs cursor-pointer transition-colors"
                        >
                          <span className="font-semibold text-gray-800 truncate pr-2">{lp.name}</span>
                          <span className="font-black text-amber-800 shrink-0">
                            {parseFloat(lp.stock)} {lp.is_weight ? 'кг' : 'шт'} ✎
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        )}
      </div>

      {/* =========================================================================
          4. МОДАЛЬНОЕ ОКНО: РЕДАКТИРОВАНИЕ ТОВАРА
         ========================================================================= */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setEditingProduct(null)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity animate-in fade-in"
          />

          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl z-10 overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]">
            {/* Шапка модалки */}
            <div className="p-5 border-b border-gray-100 bg-gray-50/70 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-brand/10 text-brand flex items-center justify-center font-bold">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-gray-900">Редактирование товара</h3>
                  <div className="text-xs text-gray-500 font-mono">
                    Артикул: {editingProduct.sku} • ID #{editingProduct.id}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="w-9 h-9 rounded-full bg-white hover:bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-500 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Форма редактирования */}
            <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-4 flex-1">
              {/* Превью фото и URL */}
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-200">
                <div className="w-16 h-16 rounded-xl bg-gray-200 overflow-hidden relative shrink-0 border border-gray-300">
                  <Image
                    src={getProductImageUrl(editingProduct.sku, editForm.name || editingProduct.name, undefined, editForm.image || editingProduct.image)}
                    alt={editForm.name || 'Товар'}
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="64px"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    URL изображения товара
                  </label>
                  <input
                    type="url"
                    value={editForm.image}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, image: e.target.value }))}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent font-mono"
                  />
                </div>
              </div>

              {/* Название */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Наименование товара *
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
                />
              </div>

              {/* Категория и Штрихкод */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Категория номенклатуры
                  </label>
                  <select
                    value={editForm.category_id}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, category_id: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Штрихкод (EAN-13 / 1С)
                  </label>
                  <input
                    type="text"
                    value={editForm.barcode}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, barcode: e.target.value }))}
                    placeholder="2200... или 4870..."
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
                  />
                </div>
              </div>

              {/* Цена, Старая цена и Остаток */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Цена розничная (₸) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editForm.price}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, price: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Старая цена (₸, акция)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editForm.old_price}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, old_price: e.target.value }))}
                    placeholder="Без скидки"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-bold text-gray-600 focus:outline-none focus:ring-2 focus:ring-brand"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Складской остаток ({editForm.is_weight ? 'кг' : 'шт'}) *
                  </label>
                  <input
                    type="number"
                    step={editForm.is_weight ? '0.001' : '1'}
                    required
                    value={editForm.stock}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, stock: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-extrabold text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
                  />
                </div>
              </div>

              {/* Флаг: Весовой товар */}
              <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-200/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Scale className="w-5 h-5 text-blue-600 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-blue-950">Весовой товар (кг / граммы)</div>
                    <div className="text-[11px] text-blue-800">
                      Поддерживает дробный ввод веса со сканера или ТСД сборщика
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={editForm.is_weight}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, is_weight: e.target.checked }))}
                  className="w-5 h-5 text-brand rounded focus:ring-brand cursor-pointer"
                />
              </div>

              {/* Описание */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Описание товара
                </label>
                <textarea
                  rows={2}
                  value={editForm.description}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Состав, производитель, условия хранения..."
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>

              {/* Кнопки действий */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="w-full py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={isSavingProduct}
                  className="w-full py-3 rounded-xl bg-brand hover:bg-brandHover text-white font-bold text-xs shadow-lg shadow-brand/25 transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  <span>{isSavingProduct ? 'Сохранение...' : 'Сохранить изменения'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          5. ДЕТАЛКА ЗАКАЗА: ВЫЕЗЖАЮЩИЙ DRAWER СПРАВА
         ========================================================================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setSelectedOrder(null)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in"
          />

          <div className="relative w-full max-w-lg bg-white h-full shadow-2xl z-10 flex flex-col justify-between animate-in slide-in-from-right duration-250">
            {/* Шапка Drawer */}
            <div className="p-5 border-b border-gray-100 bg-gray-50/70 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand text-white flex items-center justify-center font-black text-sm">
                  #{selectedOrder.id}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-lg text-gray-900">
                      Заказ #{selectedOrder.id}
                    </h3>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-800">
                      {selectedOrder.status_display}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {new Date(selectedOrder.created_at).toLocaleString('ru-RU')}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-10 h-10 rounded-full bg-white hover:bg-gray-100 border border-gray-300 flex items-center justify-center text-gray-700 transition-all cursor-pointer shadow-xs active:scale-95"
                title="Закрыть окно (Esc)"
                aria-label="Закрыть окно"
              >
                <X className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>

            {/* Тело Drawer: Чеклист сборщика */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Прогресс-бар сборщика */}
              {(() => {
                const totalItems = selectedOrder.items?.length || 0;
                const orderPickedMap = pickedItems[selectedOrder.id] || {};
                const pickedCount = selectedOrder.items?.filter((it) => orderPickedMap[it.id]).length || 0;
                const percent = totalItems > 0 ? Math.round((pickedCount / totalItems) * 100) : 0;

                const markAll = () => {
                  setPickedItems((prev) => {
                    const orderMap: Record<number, boolean> = {};
                    selectedOrder.items?.forEach((it) => {
                      orderMap[it.id] = true;
                    });
                    return { ...prev, [selectedOrder.id]: orderMap };
                  });
                };

                return (
                  <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-gray-700 flex items-center gap-1.5">
                        <Boxes className="w-4 h-4 text-brand" />
                        Чеклист сборщика товаров
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={markAll}
                          className="text-[11px] text-brand hover:underline font-semibold cursor-pointer"
                        >
                          Собрать всё
                        </button>
                        <span className={`${percent === 100 ? 'text-green-600' : 'text-brand'}`}>
                          {pickedCount} из {totalItems} ({percent}%)
                        </span>
                      </div>
                    </div>

                    <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          percent === 100 ? 'bg-green-500' : 'bg-brand'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })()}

              {/* Клиент и адрес доставки */}
              <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs space-y-2.5 text-xs sm:text-sm">
                <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                  <div className="flex items-center gap-2 font-bold text-gray-900">
                    <User className="w-4 h-4 text-brand" />
                    <span>{selectedOrder.client_name}</span>
                  </div>
                  <a
                    href={`tel:${selectedOrder.client_phone}`}
                    className="inline-flex items-center gap-1 text-xs text-brand font-bold hover:underline"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{selectedOrder.client_phone}</span>
                  </a>
                </div>

                <div className="flex items-start gap-2 text-gray-600">
                  <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                  <span className="font-medium">
                    {selectedOrder.delivery_address || 'Самовывоз / г. Костанай'}
                  </span>
                </div>

                {selectedOrder.tracking_url && (
                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-purple-700">
                    <span className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5" />
                      Яндекс Доставка
                    </span>
                    <a
                      href={selectedOrder.tracking_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-purple-600 hover:underline"
                    >
                      <span>Открыть карту</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>

              {/* Состав заказа */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Позиции в заказе ({selectedOrder.items?.length || 0})
                </h4>

                <div className="space-y-2">
                  {selectedOrder.items?.map((item) => {
                    const isPicked = pickedItems[selectedOrder.id]?.[item.id] || false;
                    const unit = item.product.is_weight ? 'кг' : 'шт';
                    const qtyNum = parseFloat(String(item.quantity)) || 0;
                    const priceNum = parseFloat(String(item.price_at_moment)) || 0;
                    const totalNum = parseFloat(String(item.total_price)) || 0;

                    return (
                      <div
                        key={item.id}
                        onClick={() => toggleItemPick(selectedOrder.id, item.id)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isPicked
                            ? 'bg-green-50/60 border-green-200'
                            : 'bg-white border-gray-200 hover:border-brand/40 shadow-2xs'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Чекбокс сборщика */}
                          <div
                            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border transition-all ${
                              isPicked
                                ? 'bg-green-500 border-green-500 text-white'
                                : 'bg-gray-50 border-gray-300 text-transparent'
                            }`}
                          >
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>

                          {/* Фото товара */}
                          <div className="w-11 h-11 rounded-xl bg-gray-100 overflow-hidden relative shrink-0 border border-gray-200">
                            <Image
                              src={getProductImageUrl(item.product.sku, item.product.name, undefined, item.product.image)}
                              alt={item.product.name}
                              fill
                              unoptimized
                              className="object-cover"
                              sizes="44px"
                            />
                          </div>

                          <div className="min-w-0">
                            <div
                              className={`text-xs sm:text-sm font-bold truncate ${
                                isPicked ? 'line-through text-gray-400' : 'text-gray-900'
                              }`}
                            >
                              {item.product.name}
                            </div>
                            <div className="text-[11px] text-gray-400 flex items-center gap-2 mt-0.5">
                              <span>Арт: {item.product.sku}</span>
                              {item.product.barcode && (
                                <span className="font-mono bg-gray-100 px-1 rounded">
                                  {item.product.barcode}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Количество и сумма */}
                        <div className="text-right shrink-0">
                          <div className="text-xs sm:text-sm font-black text-gray-900">
                            {qtyNum} {unit}
                          </div>
                          <div className="text-[10px] text-gray-400 font-medium">
                            {priceNum.toLocaleString('ru-RU')} ₸/{unit}
                          </div>
                          <div className="text-xs text-brand font-black">
                            {totalNum.toLocaleString('ru-RU')} ₸
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Подвал Drawer: Итого и кнопки перевода статуса */}
            <div className="p-5 border-t border-gray-200 bg-white space-y-3 shrink-0">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-gray-600">Итого к оплате:</span>
                <span className="font-black text-xl text-gray-900">
                  {parseFloat(String(selectedOrder.total_amount)).toLocaleString('ru-RU')} ₸
                </span>
              </div>

              {/* Кнопки перевода статуса и закрытия */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition-colors cursor-pointer shrink-0"
                >
                  Закрыть
                </button>

                {selectedOrder.status === 'new' && (
                  <button
                    type="button"
                    onClick={(e) => handleUpdateStatus(selectedOrder.id, 'assembling', undefined, e)}
                    className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-lg shadow-amber-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Boxes className="w-4 h-4" />
                    <span>Взять заказ в сборку</span>
                  </button>
                )}

                {selectedOrder.status === 'assembling' && (
                  <button
                    type="button"
                    onClick={(e) => handleUpdateStatus(selectedOrder.id, 'assembled', undefined, e)}
                    className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Заказ полностью собран</span>
                  </button>
                )}

                {selectedOrder.status === 'assembled' && (
                  <button
                    type="button"
                    onClick={(e) => openDeliveryModal(selectedOrder, e)}
                    className="flex-1 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-lg shadow-purple-600/25 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Truck className="w-4 h-4" />
                    <span>Вызвать Яндекс Такси</span>
                  </button>
                )}

                {selectedOrder.status === 'delivering' && (
                  <button
                    type="button"
                    onClick={(e) => handleUpdateStatus(selectedOrder.id, 'delivered', undefined, e)}
                    className="flex-1 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs shadow-lg shadow-green-600/25 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Подтвердить вручение (Выдан)</span>
                  </button>
                )}

                {['delivered', 'canceled'].includes(selectedOrder.status) && (
                  <div className="flex-1 text-center py-2 text-xs font-bold text-green-700 bg-green-50 rounded-xl border border-green-200">
                    Заказ успешно завершен
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          6. МОДАЛЬНОЕ ОКНО: ВЫЗОВ ЯНДЕКС ТАКСИ
         ========================================================================= */}
      {isDeliveryModalOpen && orderToDeliver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => {
              setIsDeliveryModalOpen(false);
              setOrderToDeliver(null);
            }}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity animate-in fade-in"
          />

          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl z-10 p-6 overflow-hidden border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-base text-gray-900">
                  Вызов курьера Яндекс Такси
                </h3>
                <p className="text-xs text-gray-500">
                  Заказ #{orderToDeliver.id} • {orderToDeliver.client_name}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2 mb-4 text-xs sm:text-sm">
              <div className="flex items-start gap-2 text-gray-800 font-semibold">
                <MapPin className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                <span>Куда: {orderToDeliver.delivery_address || 'г. Костанай'}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                <span>Клиент: {orderToDeliver.client_phone} ({orderToDeliver.client_name})</span>
              </div>
            </div>

            <div className="mb-4 p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80">
              <div className="text-xs font-bold text-amber-950 mb-1">
                Шаг 1: Откройте Яндекс Такси / Go
              </div>
              <p className="text-[11px] text-amber-900/80 mb-2.5">
                Закажите доставку до адреса покупателя и скопируйте ссылку «Поделиться поездкой».
              </p>
              <a
                href="https://taxi.yandex.kz"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-xs transition-colors"
              >
                <span>Открыть Яндекс Такси</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <form onSubmit={handleConfirmDelivery} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Шаг 2: Вставьте ссылку на отслеживание
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDeliveryLinkInput(
                        `https://taxi.yandex.kz/tracking/asiya-express-kst-${orderToDeliver.id}`
                      )
                    }
                    className="text-[11px] text-brand hover:underline font-semibold cursor-pointer"
                  >
                    Тестовая ссылка
                  </button>
                </div>
                <input
                  type="url"
                  required
                  placeholder="https://taxi.yandex.kz/tracking/... или https://go.yandex/..."
                  value={deliveryLinkInput}
                  onChange={(e) => setDeliveryLinkInput(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsDeliveryModalOpen(false);
                    setOrderToDeliver(null);
                  }}
                  className="w-full py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingDelivery}
                  className="w-full py-3 rounded-xl bg-brand hover:bg-brandHover text-white font-bold text-xs shadow-lg shadow-brand/25 transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Truck className="w-4 h-4" />
                  <span>Отправить заказ</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// ВСПОМОГАТЕЛЬНЫЙ КОМПОНЕНТ КАРТОЧКИ ЗАКАЗА (OrderCard)
// =========================================================================
interface OrderCardProps {
  order: ManagerOrder;
  onCardClick: () => void;
  onActionClick?: (e: React.MouseEvent) => void;
  actionButtonText: string;
  actionButtonClass: string;
  disabledAction?: boolean;
  getWaitTimeInfo: (createdAtIso: string) => {
    elapsedMinutes: number;
    isOverdue: boolean;
    timeText: string;
  };
}

function OrderCard({
  order,
  onCardClick,
  onActionClick,
  actionButtonText,
  actionButtonClass,
  disabledAction = false,
  getWaitTimeInfo,
}: OrderCardProps) {
  const { isOverdue, timeText } = getWaitTimeInfo(order.created_at);
  const itemsCount = order.items?.length || 0;
  const totalAmountNum = parseFloat(String(order.total_amount || 0));

  return (
    <div
      onClick={onCardClick}
      className={`bg-white rounded-2xl shadow-xs hover:shadow-md border p-4 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 ${
        isOverdue ? 'border-red-300 ring-2 ring-red-100' : 'border-gray-200'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-black text-sm sm:text-base text-gray-900 tracking-tight">
          #Заказ {order.id}
        </span>

        <span
          className={`text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 ${
            isOverdue
              ? 'bg-red-50 text-red-600 border border-red-200 animate-pulse'
              : 'bg-gray-100 text-gray-600'
          }`}
          title={isOverdue ? 'Внимание: заказ ожидает более 30 минут!' : 'Время с момента заказа'}
        >
          <Clock className="w-3 h-3" />
          <span>{timeText}</span>
        </span>
      </div>

      <div className="space-y-1 text-xs">
        <div className="font-bold text-gray-900 truncate">{order.client_name}</div>
        <div className="text-gray-500 line-clamp-1 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span className="truncate">{order.delivery_address || 'г. Костанай'}</span>
        </div>
      </div>

      <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
        <span className="font-semibold text-gray-500">{itemsCount} поз.</span>
        <span className="font-black text-sm text-gray-900">
          {totalAmountNum.toLocaleString('ru-RU')} ₸
        </span>
      </div>

      {order.tracking_url && (
        <div className="text-[11px] font-bold text-purple-700 bg-purple-50 p-2 rounded-xl flex items-center justify-between border border-purple-200">
          <span className="flex items-center gap-1.5 truncate">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="truncate">Яндекс Доставка привязана</span>
          </span>
          <span className="text-[10px] text-purple-600 underline shrink-0 font-semibold">
            В пути
          </span>
        </div>
      )}

      <button
        type="button"
        disabled={disabledAction}
        onClick={onActionClick}
        className={`w-full py-2 px-3 rounded-xl font-bold text-xs transition-all shadow-xs active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 ${actionButtonClass}`}
      >
        <span>{actionButtonText}</span>
        {!disabledAction && <ChevronRight className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
