import { Product, Order, InventoryMovement, StoreSettings, CartItem, CustomerUser } from '../types';
import { INITIAL_PRODUCTS } from '../data/products';
import { INITIAL_ORDERS, INITIAL_MOVEMENTS, INITIAL_SETTINGS } from '../data/initialInventory';

const STORAGE_KEYS = {
  PRODUCTS: 'avatar_meatshop_products_v4',
  LEGACY_PRODUCTS_V3: 'avatar_meatshop_products_v3',
  ORDERS: 'avatar_meatshop_orders_prod_v1',
  MOVEMENTS: 'avatar_meatshop_movements_prod_v1',
  SETTINGS: 'avatar_meatshop_settings_v3',
  CART: 'avatar_meatshop_cart_v3',
  ADMIN_AUTH: 'admin_auth',
  CUSTOMER_AUTH: 'customer_auth',
  CUSTOMER_ACCOUNTS: 'avatar_meatshop_customers_v1',
};

export interface StoredCustomerAccount extends CustomerUser {
  password: string;
}

function safeGetItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    console.error(`Error reading ${key} from localStorage:`, e);
    return fallback;
  }
}

function safeSetItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving ${key} to localStorage:`, e);
  }
}

function syncDefaultCatalogImages(items: Product[]): { items: Product[]; changed: boolean } {
  let changed = false;
  const synced = items.map((item) => {
    const freshDefault = INITIAL_PRODUCTS.find((p) => p.id === item.id);
    if (freshDefault && !item.imageId && item.image.includes('unsplash.com') && item.image !== freshDefault.image) {
      changed = true;
      return { ...item, image: freshDefault.image };
    }
    return item;
  });
  return { items: synced, changed };
}

export function loadProducts(): Product[] {
  const data = safeGetItem<Product[]>(STORAGE_KEYS.PRODUCTS, []);
  if (!data || data.length === 0) {
    const legacyV3 = safeGetItem<Product[]>(STORAGE_KEYS.LEGACY_PRODUCTS_V3, []);
    if (legacyV3 && legacyV3.length > 0) {
      const { items: migrated } = syncDefaultCatalogImages(legacyV3);
      safeSetItem(STORAGE_KEYS.PRODUCTS, migrated);
      return migrated;
    }
    safeSetItem(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  }
  const { items: synced, changed } = syncDefaultCatalogImages(data);
  if (changed) {
    safeSetItem(STORAGE_KEYS.PRODUCTS, synced);
  }
  return synced;
}

export function saveProducts(products: Product[]): void {
  safeSetItem(STORAGE_KEYS.PRODUCTS, products);
}

export function loadOrders(): Order[] {
  return safeGetItem<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
}

export function saveOrders(orders: Order[]): void {
  safeSetItem(STORAGE_KEYS.ORDERS, orders);
}

export function loadMovements(): InventoryMovement[] {
  return safeGetItem<InventoryMovement[]>(STORAGE_KEYS.MOVEMENTS, INITIAL_MOVEMENTS);
}

export function saveMovements(movements: InventoryMovement[]): void {
  safeSetItem(STORAGE_KEYS.MOVEMENTS, movements);
}

export function loadSettings(): StoreSettings {
  return safeGetItem<StoreSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
}

export function saveSettings(settings: StoreSettings): void {
  safeSetItem(STORAGE_KEYS.SETTINGS, settings);
}

export function loadCart(): CartItem[] {
  return safeGetItem<CartItem[]>(STORAGE_KEYS.CART, []);
}

export function saveCart(cart: CartItem[]): void {
  safeSetItem(STORAGE_KEYS.CART, cart);
}

export function loadAdminAuth(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true';
}

export function saveAdminAuth(isAuthed: boolean): void {
  if (typeof window === 'undefined') return;
  if (isAuthed) {
    localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
  } else {
    localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
  }
}

export function loadCustomerAuth(): CustomerUser | null {
  return safeGetItem<CustomerUser | null>(STORAGE_KEYS.CUSTOMER_AUTH, null);
}

export function saveCustomerAuth(user: CustomerUser | null): void {
  if (typeof window === 'undefined') return;
  if (user) {
    safeSetItem(STORAGE_KEYS.CUSTOMER_AUTH, user);
  } else {
    localStorage.removeItem(STORAGE_KEYS.CUSTOMER_AUTH);
  }
}

export function loadCustomerAccounts(): StoredCustomerAccount[] {
  return safeGetItem<StoredCustomerAccount[]>(STORAGE_KEYS.CUSTOMER_ACCOUNTS, []);
}

export function saveCustomerAccounts(accounts: StoredCustomerAccount[]): void {
  safeSetItem(STORAGE_KEYS.CUSTOMER_ACCOUNTS, accounts);
}
