import { Order, InventoryMovement, StoreSettings } from '../types';

export const INITIAL_SETTINGS: StoreSettings = {
  storeName: 'Avatar Meatshop',
  whatsappNumber: '6281234567890',
  storeAddress: 'Jl. Raya Daging Segar No. 88, Kebayoran Baru, Jakarta Selatan 12160',
  operationalHours: 'Senin - Minggu: 07.00 - 18.00 WIB',
  deliveryFee: 15000,
  lowStockThreshold: 10,
};

export const INITIAL_ORDERS: Order[] = [];

export const INITIAL_MOVEMENTS: InventoryMovement[] = [];
